# Lab 7 Part B: Test-First RED → GREEN & Regression Evidence (`docs/labs/lab-07/red-green-evidence.md`)

**Product:** Pollipop — University Review, Feedback, and Survey System (Theme 10)  
**Course:** CPE 334 Software Engineering (Semester 1/2026) — Lab 7 Part B (Implementation & Regression)  
**Team:** Team TH-024 (`No Mercy`)  
- **Author / Implementation Owner:** ปทิตญา แก้ววิเชียร (Patitaya Kaewwichian) — `67070505220` (`@lmaybelgracel`)  
- **Peer Reviewer:** ภัทร์ธิดาวดี อุ่นคำ (Phatthidawadi Aunkham) — `67070505225` (`@phatthidawadi`)  
**Linked Issue:** Issue 26 (`#60`, label `lab7`)  
**Feature Branch:** `feat/lab7-closes-at` (branched from `lab-7-staging @ c21b6a0` **after** Part A PR `#63` was reviewed, approved, and merged)  
**Accepted Sprint 1 Baseline / Pre-Change Code:** `main @ fe794183cd54d527b3fe5780e161293cc969cb7e` (zero application code changes between `fe794183` and `c21b6a0`)

---

## 1. Verifiable Spec-First → RED → GREEN Commit Sequence

| Stage | Commit SHA | Timestamp (UTC+7) | Description | Verification Outcome |
| :--- | :--- | :--- | :--- | :--- |
| **Part A Merged (Spec & Review)** | `c21b6a0` | `2026-11-29 18:44` | Merge PR `#63` (`CR-01` impact analysis, SRS/SDS/Contracts/Traceability `v1.1`, CI `lab-7-staging`) after peer review by `@lmaybelgracel` | CI `test-and-docker`: `SUCCESS` |
| **Commit 1 (RED)** | `0188881` | `2026-11-29 18:48` | `test(lab7): add RED automated tests for CR-01 closesAt deadline enforcement (#60)` (`server/tests/lab7-closes-at.test.ts`) | **RED (`EV-B01`):** `4 failed / 0 passed / 0 skipped` on untouched pre-change code |
| **Commit 2 (GREEN)** | `4127ca3` | `2026-11-29 18:51` | `feat(lab7): implement CR-01 closesAt deadline enforcement and UI guards (GREEN #60)` | **GREEN (`EV-B02`–`EV-B05`):** `45/45` server tests, `9/9` client tests, `0` build errors; GitHub Actions PostgreSQL 16 CI `#46259476294` `SUCCESS` |
| **Review Follow-Up** | `328b99e` | `2026-11-29 19:05` | Strict ISO-8601 + calendar rollover validation (`parseStrictIso8601Timestamp`) & expanded `TEST-41` invalid-date assertions per `@phatthidawadi` peer review | **GREEN:** `45/45` server tests, `9/9` client tests, `0` build errors; CI `#46260508503` (head `328b99e`) & `#46260972123` (merged `3da4415`) `SUCCESS` |

---

## 2. RED Evidence — New Behavior Failing on Pre-Change Sprint 1 Code (`EV-B01`)

- **Evidence ID:** `EV-B01`
- **Tested Commit:** `0188881` (application code identical to accepted Sprint 1 baseline `fe794183`)
- **Timestamp:** `2026-11-29 18:48:26 +07:00`
- **Test File & IDs:** `server/tests/lab7-closes-at.test.ts` (`TEST-41`, `TEST-42`, `TEST-43`, `TEST-44` covering `AC-39`–`AC-42`)
- **Exact Command:**
  ```bash
  DATABASE_URL="postgresql://pollipop:<password>@localhost:5432/pollipop_test?schema=public" npm --prefix server test -- tests/lab7-closes-at.test.ts
  ```
- **Deterministic Setup & Boundary Strategy:** Uses `prisma.survey.update` and `vi.spyOn(Date, 'now').mockReturnValue(exactMs)` to test the exact millisecond boundary (`now === closesAt`) and past deadlines (`now > closesAt`) deterministically without flaky `setTimeout` sleeps.
- **Counts:** `1 failed suite` | `0 passed`, `4 failed`, `0 skipped` (zero compile errors; all 4 failures are genuine behavioral assertions proving old Sprint 1 code ignored `closesAt` and lacked `isExpired`).

```text
 RUN  v3.2.7 <repo>/server

 ❯ tests/lab7-closes-at.test.ts (4 tests | 4 failed) 550ms
   × TEST-41 (AC-39): POST /api/surveys validates and persists optional future ISO-8601 closesAt ...
     → AssertionError: expected null to be '2026-11-30T11:48:27.023Z' // Object.is equality
   × TEST-42 (AC-40): POST /api/surveys/:id/publish rejects DRAFT survey when now >= closesAt ...
     → AssertionError: expected 200 to be 409 // Object.is equality
   × TEST-43 (AC-41): POST /api/surveys/:id/responses enforces exact boundary now >= closesAt ...
     → AssertionError: expected 201 to be 409 // Object.is equality
   × TEST-44 (AC-42): Survey read & lifecycle APIs expose closesAt and accurate computed isExpired ...
     → AssertionError: expected null to be '2026-11-29T13:48:27.124Z' // Object.is equality

 Test Files  1 failed (1)
      Tests  4 failed (4)
   Duration  1.12s
```

---

## 3. Bounded Implementation Summary (`+281 / -10` across 6 implementation/client-test files since RED commit `0188881`)

No database schema or migration changes were needed (`Survey.closesAt DateTime?` already exists in `server/prisma/schema.prisma` line 45).

| Module | Change Summary | Linked AC / STS |
| :--- | :--- | :--- |
| `server/src/validation.ts` (`+77/-0`) | Added strict ISO-8601 timestamp & calendar-rollover validator `parseStrictIso8601Timestamp` (rejects non-ISO formats like `"2027/12/31"`, `"December 31, 2099"`, and invalid rollover dates like `"2027-02-30T10:00:00Z"`), shared `isSurveyExpired(closesAt, nowMs)` helper (`nowMs >= closesAtMs`), and optional `closesAt` Zod validation on `createSurveySchema` (`<= Date.now()` → `400 VALIDATION_ERROR`, `field: "closesAt"`). | `AC-39`, `TEST-41` |
| `server/src/routes/survey.routes.ts` (`+34/-6`) | Persisted `closesAt` on `POST /api/surveys`; added `409 SURVEY_DEADLINE_PASSED` guard on `POST /api/surveys/:id/publish` when `isSurveyExpired(survey.closesAt)`; standardized all 5 survey DTO endpoints (`POST /`, `GET /`, `GET /:id`, `POST /:id/publish`, `POST /:id/close`) to return `closesAt` and computed `isExpired: boolean`. | `AC-39`, `AC-40`, `AC-42`, `TEST-41`, `TEST-42`, `TEST-44` |
| `server/src/routes/response.routes.ts` (`+12/-1`) | Inserted Step 3 deadline enforcement after `404 DRAFT` and `409 CLOSED` checks (and before `SurveyParticipation` lookup / `$transaction`): returns `409 SURVEY_EXPIRED` (`"แบบสอบถามนี้หมดเวลารับคำตอบแล้ว"`) with `0` DB writes when `isSurveyExpired(survey.closesAt)`. | `AC-41`, `TEST-43` |
| `client/src/surveyGuard.ts` (`+17/-1`) | Extended `getTakeSurveyLockState` with `closesAt` / `isExpired` and `reason: 'EXPIRED'` evaluated strictly after `ALREADY_SUBMITTED` and `CLOSED` to preserve Lab 6 `#51` and `AC-36` anonymous behavior. | `AC-42`, `TEST-44` |
| `client/src/App.tsx` (`+76/-2`) | Added optional `datetime-local` deadline picker (`data-testid="survey-closes-at-input"`) on `CreateSurveyPage`, deadline/expired badges on `OwnerDashboardPage`, `RespondentSurveyListPage`, and `TakeSurveyPage`. | `AC-39`, `AC-42`, `TEST-44` |
| `client/src/App.test.ts` (`+65/-0`) | Added `TEST-44-UI` unit tests verifying `EXPIRED` lock state, `ALREADY_SUBMITTED` (both `IDENTIFIED` and `ANONYMOUS` `responseId: null`) priority, `CLOSED` priority, and active/null unlocked state. | `AC-42`, `TEST-44` |

---

## 4. GREEN Evidence & Full Existing Sprint 1 Regression Results

### 4.1 Targeted Lab 7 Changed-Behavior Suite (`EV-B02`)

- **Evidence ID:** `EV-B02` | **Tested Commit:** `4127ca3` (re-verified after strict ISO-8601 follow-up) | **Timestamp:** `2026-11-29 19:04:39 +07:00`
- **Command:** `DATABASE_URL="postgresql://pollipop:<password>@localhost:5432/pollipop_test?schema=public" npm --prefix server test -- tests/lab7-closes-at.test.ts`
- **Result:** `1 passed suite` | **`4 passed, 0 failed, 0 skipped`** (`1.28s`)

```text
 ✓ tests/lab7-closes-at.test.ts (4 tests) 693ms

 Test Files  1 passed (1)
      Tests  4 passed (4)
   Duration  1.28s
```

### 4.2 Full Server Regression Suite & GitHub Actions PostgreSQL 16 CI (`EV-B03`)

- **Evidence ID:** `EV-B03` | **Timestamp:** `2026-11-29 19:04:39 +07:00`
- **Command:** `DATABASE_URL="postgresql://pollipop:<password>@localhost:5432/pollipop_test?schema=public" npm --prefix server test`
- **Result:** **`7 passed suites` | `45 passed, 0 failed, 0 skipped`** (`7.31s`) — zero existing tests weakened, modified, or skipped.
- **GitHub Actions PostgreSQL 16 CI Verification:** Workflow `CI (Tests & Docker)` (`test-and-docker`) completed **`SUCCESS`** across all Lab 7 Part B stages against PostgreSQL 16 service container: Run `#46259476294` (initial GREEN `ada2f46`), Run `#46260508503` (strict ISO-8601 follow-up `328b99e` on PR `#64`), and Run `#46260972123` (merged `lab-7-staging` `3da4415` on Release PR `#65`) — migrating Prisma schema, seeding, running all 45 server integration tests, 9 client unit tests, production builds, and Docker image build.

| Test Suite File | Test IDs Covered | Passed / Failed / Skipped | Why Relevant to Regression Protection |
| :--- | :--- | :---: | :--- |
| `tests/auth.test.ts` | `TEST-01`–`TEST-06`, `TEST-39` | `6 / 0 / 0` | Protects `F-01` session auth, `401` guards, and `Cache-Control: no-store`. |
| `tests/probes.test.ts` | `S-01`, `TEST-38` | `3 / 0 / 0` | Protects `/api/health`, `/api/ready`, and idempotent `bcrypt` seeding. |
| `tests/surveys.test.ts` | `TEST-09`–`TEST-19`, `TEST-35` | `9 / 0 / 0` | Protects `F-02` survey creation (`closesAt: null`), listing, RBAC (`403`/`404`), publish, and manual close. |
| `tests/responses.test.ts` | `TEST-20`–`TEST-29`, `TEST-36`, `TEST-37` | `11 / 0 / 0` | Protects `F-03` response submission, `404 DRAFT`, `409 CLOSED` (`SURVEY_NOT_OPEN`), `409 ALREADY_SUBMITTED`, `ANONYMOUS` privacy (`AC-36`), and concurrent atomic transactions. |
| `tests/summary.test.ts` | `TEST-30`–`TEST-34` | `9 / 0 / 0` | Protects `F-04` aggregate summary math and owner isolation (`403`). |
| `tests/lab6-uat-regressions.test.ts` | `REG-50`, `REG-51`, `REG-52` | `3 / 0 / 0` | Protects all 3 Lab 6 accepted UAT fixes (`questionCount`, `answered`/`responseId`, identical `401` login message). |
| `tests/lab7-closes-at.test.ts` | `TEST-41`–`TEST-44` | `4 / 0 / 0` | Verifies all new Lab 7 `CR-01` (`AC-39`–`AC-42`) rules, exact boundary `now >= closesAt`, and `0` DB writes on expiry. |

### 4.3 Client Unit Tests & Production Builds (`EV-B04`, `EV-B05`)

- **Evidence ID `EV-B04` (Client Unit Tests on `4127ca3`, `18:50:51 +07:00`):**
  - **Command:** `npm --prefix client test`
  - **Result:** `src/App.test.ts` — **`9 passed, 0 failed, 0 skipped`** (`616ms`; all 8 existing Sprint 1 / Lab 6 tests + new `TEST-44-UI` expired guard tests).
- **Evidence ID `EV-B05` (TypeScript & Vite Builds on `4127ca3`, `18:51:00 +07:00`):**
  - **Commands:** `npm --prefix server run build` and `npm --prefix client run build`
  - **Result:** Server `tsc` exited `0`; Client `tsc -b && vite build` transformed `34 modules` (`dist/assets/index-D-cms0LX.js 222.15 kB`) with `0` errors.
