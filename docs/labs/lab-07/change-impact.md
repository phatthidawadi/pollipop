# Lab 7 Part A: Change Request, Impact Analysis & Contract Revision (`docs/labs/lab-07/change-impact.md`)

**Product:** Pollipop — University Review, Feedback, and Survey System (Theme 10)  
**Course:** CPE 334 Software Engineering (Semester 1/2026) — Lab 7 Part A (25 Points)  
**Team:** Team TH-024 (`No Mercy`)  
- **Author / Part A Owner:** ภัทร์ธิดาวดี อุ่นคำ (Phatthidawadi Aunkham) — `67070505225` (`@phatthidawadi`)  
- **Peer Reviewer:** ปทิตญา แก้ววิเชียร (Patitaya Kaewwichian) — `67070505220` (`@lmaybelgracel`)  
**Repository:** `https://github.com/phatthidawadi/pollipop` (Public)  
**Live Production URL:** `https://sda0ec11f-4d7hbszvwq-as.a.run.app`  
**Linked Change Request Issue:** Issue 25 (`#59`, label `lab7`)  
**Document Version:** `1.0` (`2026-11-29` — Created & reviewed **prior to** any Lab 7 Part B test or code implementation)

---

## 1. Approved Change Request (`CR-01`: `closesAt` Automatic Deadline Enforcement)

### 1.1 Baseline & Governance Metadata

| Field | Value |
| :--- | :--- |
| **Change Request ID** | `CR-01` (Tracked in GitHub Issue `#59` / `Issue 25`) |
| **Affected Sprint 1 Features** | `F-02` (Survey Creation, Listing & Lifecycle Management) and `F-03` (Validated Response Submission) |
| **Accepted Sprint 1 Baseline (Lab 6)** | `main @ fe794183cd54d527b3fe5780e161293cc969cb7e` / Cloud Run Revision `sda0ec11f-00008-2pw` (Officially `Accepted` by Partner Team `Pocket48` on `2026-11-29`, `0` open defects) |
| **Actual Pre-Change Implementation** | `main @ fe794183cd54d527b3fe5780e161293cc969cb7e` (`lab-7-staging` branched directly from `fe794183`; zero intervening Sprint 2/3 code commits between Lab 6 acceptance and Lab 7) |
| **Approval Authority & Date** | **Joint Team Approval (`@phatthidawadi` & `@lmaybelgracel`) on `2026-11-29`** — per official Instructor Lab 7 Spec Sheet Change Announcement (*"You need not get Instructor or TA Approval for your change request to Sprint 1. Think of a good change to Sprint 1 among yourselves, but do try to make it a complex enough added feature and not just a trivial change."*) |

### 1.2 Old vs. New Behavior Specification

- **Original Sprint 1 Behavior (`fe794183`):**  
  A survey created in `F-02` and transitioned to `PUBLISHED` accepts respondent submissions indefinitely until its `OWNER` manually invokes `POST /api/surveys/:id/close` (`status: "CLOSED"`). Although `Survey.closesAt DateTime?` already exists in `server/prisma/schema.prisma` (line 45), `createSurveySchema` (`server/src/validation.ts`), `survey.routes.ts`, `response.routes.ts`, and `client/src/App.tsx` ignore it completely (`closesAt` is always `null`).
- **Reason for Change:**  
  University course evaluations and campus feedback surveys commonly have fixed submission deadlines (e.g., end of semester or end of event). Relying exclusively on manual `OWNER` closure risks accepting late responses after the stated cutoff.
- **Proposed New Rule (`CR-01` — Bounded Maintenance Change):**
  1. **Creation (`POST /api/surveys`, `OWNER` only — `AC-39`):**  
     Accept optional `closesAt` (ISO-8601 timestamp string or `null`).
     - If omitted or `null`: survey behaves identically to Sprint 1 manual-close behavior (`closesAt: null`).
     - If provided as a string: must parse as a valid ISO-8601 date strictly in the future (`closesAt.getTime() > now.getTime()`).
     - Invalid format, non-string non-null value, or timestamp `<= now` $\rightarrow$ **`400 Bad Request`** (`VALIDATION_ERROR`, `details: [{ field: "closesAt", ... }]`).
  2. **Publishing (`POST /api/surveys/:id/publish`, Survey `OWNER` only — `AC-40`):**  
     Before transitioning `DRAFT` $\rightarrow$ `PUBLISHED`, if `survey.closesAt !== null && now >= survey.closesAt` (exact boundary `>=`) $\rightarrow$ reject with **`409 Conflict`** (`SURVEY_DEADLINE_PASSED`, `"ไม่สามารถเผยแพร่แบบสอบถามที่เลยกำหนดเวลาปิดรับคำตอบแล้วได้"`), keeping `status: "DRAFT"` and `publishedAt: null`.
  3. **Response Submission (`POST /api/surveys/:id/responses`, `RESPONDENT` only — `AC-41`):**  
     Enforce after `404 DRAFT` and `409 CLOSED` checks (and before `ALREADY_SUBMITTED` / answer validation / DB transaction):
     - If `survey.closesAt !== null && now >= survey.closesAt` (exact boundary `>=`) $\rightarrow$ reject with **`409 Conflict`** (`SURVEY_EXPIRED`, `"แบบสอบถามนี้หมดเวลารับคำตอบแล้ว"`), writing **zero** rows to `Response`, `Answer`, and `SurveyParticipation`.
     - If `survey.closesAt === null` or `now < survey.closesAt`: submission proceeds normally under existing Sprint 1 rules.
  4. **Read APIs & Frontend UI (`GET /api/surveys`, `GET /api/surveys/:id`, `CreateSurveyPage`, `TakeSurveyPage` — `AC-42`):**  
     - `GET /api/surveys` (both `OWNER` and `RESPONDENT`) and `GET /api/surveys/:id` include `closesAt: string | null` and computed `isExpired: boolean` (`survey.closesAt !== null && now >= survey.closesAt`).
     - `CreateSurveyPage` (`/owner/surveys/new`) provides an optional deadline picker (`datetime-local`, converted to ISO-8601 UTC on submit).
     - `OwnerSurveysPage` (`/owner/surveys`) and `RespondentSurveysPage` (`/surveys`) display deadline / expired status badges when `closesAt` is set.
     - `TakeSurveyPage` (`/surveys/:id`) via `getTakeSurveyLockState` (`client/src/surveyGuard.ts`) locks/hides submission controls with `data-testid="survey-locked-notice"` and reason `'EXPIRED'` when `isExpired === true` (evaluated after `ALREADY_SUBMITTED` and `CLOSED` so existing Lab 6 `#51` & `AC-36` lock behaviors are preserved).

### 1.3 Boundaries, Invalid Cases & Access Expectations

| Dimension | Specification |
| :--- | :--- |
| **Exact Time Boundary** | **Half-open active interval:** active strictly when `now < closesAt`; expired when **`now >= closesAt`** (evaluated in UTC milliseconds server-side via `Date.now()`). |
| **Null / Omitted Boundary** | `closesAt === null` or omitted $\rightarrow$ never expires automatically (`isExpired: false`); governed strictly by manual `status` (`DRAFT`/`PUBLISHED`/`CLOSED`). |
| **Invalid Cases** | Malformed date string (`"not-a-date"`), non-ISO garbage, empty string `""` (treated as validation error if sent as invalid string, or normalized to `null` by UI when blank), past timestamp (`now - 1000ms`), exact current timestamp (`now`) on creation $\rightarrow$ `400 VALIDATION_ERROR`. |
| **Access Expectations** | Only `OWNER` may set `closesAt` on `POST /api/surveys` (`RESPONDENT` $\rightarrow$ `403 FORBIDDEN`); only the survey's own `OWNER` may publish (`other OWNER` $\rightarrow$ `403 FORBIDDEN`); `OWNER` still cannot submit responses (`403 FORBIDDEN`); `RESPONDENT` still receives `404 NOT_FOUND` on `DRAFT` surveys even if `closesAt` is set. |

---

## 2. Change Impact Analysis

### 2.1 End-to-End Traceability & Code Impact Table

| Req ID | Feature | Affected Docs (SRS / Feature SDS / System SDS) | Acceptance Criteria | STS Test IDs | Affected Code Modules (on `fe794183`) |
| :--- | :---: | :--- | :--- | :--- | :--- |
| **FR-04**, **FR-12**, **NFR-04** | **F-02** | `docs/srs.md` (`FR-04`, `FR-12`), `docs/sprints/sprint-1/contracts.md` (`v1.1` §2.3), `docs/traceability.md` (`v1.1` §1.1, §2.2) | `AC-39` (new), `AC-09`–`AC-13` (preserved) | `TEST-41` (new), `TEST-09`–`TEST-13` (regression) | `server/src/validation.ts` (`createSurveySchema`, lines 85–115); `server/src/routes/survey.routes.ts` (`POST /api/surveys`, lines 11–39); `client/src/App.tsx` (`CreateSurveyPage`) |
| **FR-06**, **FR-12**, **BR-03** | **F-02** | `docs/srs.md` (`FR-06`, `BR-03`), `docs/sprints/sprint-1/contracts.md` (`v1.1` §2.3), `docs/traceability.md` (`v1.1`) | `AC-40` (new), `AC-14`–`AC-16` (preserved) | `TEST-42` (new), `TEST-14`–`TEST-16` (regression) | `server/src/routes/survey.routes.ts` (`POST /api/surveys/:id/publish`, lines 245–297) |
| **FR-08**, **FR-12**, **BR-02** | **F-03** | `docs/srs.md` (`FR-08`, `BR-02`), `docs/sprints/sprint-1/contracts.md` (`v1.1` §2.4), `docs/traceability.md` (`v1.1` §1.2) | `AC-41` (new), `AC-20`–`AC-26`, `AC-36` (preserved) | `TEST-43` (new), `TEST-20`–`TEST-26`, `TEST-36`, `TEST-37` (regression) | `server/src/routes/response.routes.ts` (`submitSurveyResponseHandler`, lines 13–50) |
| **FR-07**, **FR-12** | **F-02**, **F-03** | `docs/sprints/sprint-1/contracts.md` (`v1.1` §2.3–§2.4), `docs/system-sds.md` (API Response DTOs) | `AC-42` (new), `AC-17`–`AC-19` (preserved) | `TEST-44` (new), `TEST-17`–`TEST-19`, `REG-50`, `REG-51` (regression) | `server/src/routes/survey.routes.ts` (`GET /api/surveys` lines 89–154 & `GET /api/surveys/:id` lines 167–233); `client/src/surveyGuard.ts` (`getTakeSurveyLockState`, lines 1–45); `client/src/App.tsx` (`OwnerSurveysPage`, `RespondentSurveysPage`, `TakeSurveyPage`); `client/src/App.test.ts` |

### 2.2 Cross-Cutting Impact Assessment (Including Not-Applicable Justifications)

| Impact Area | Applicable? | Analysis / Justification |
| :--- | :---: | :--- |
| **Callers & Dependencies** | **Yes** | `client/src/App.tsx` calls `POST /api/surveys`, `GET /api/surveys`, `GET /api/surveys/:id`, `POST /api/surveys/:id/publish`, and `POST /api/surveys/:id/responses`. Adding optional `closesAt` and `isExpired` is additive and backward-compatible with all existing callers and smoke tests (`deploy/smoke_test.py`). |
| **UI & API Validation** | **Yes** | Server-side Zod validation (`createSurveySchema`) is the source of truth for `closesAt` (`400 VALIDATION_ERROR`). Frontend adds an optional `datetime-local` input on `CreateSurveyPage` and renders locked expired notices via `getTakeSurveyLockState`. |
| **Roles & Ownership** | **Yes** | Existing `requireAuth`, `requireRole('OWNER')`, `requireRole('RESPONDENT')`, and `survey.ownerId !== currentUser.id` (`403`) checks remain strictly enforced before deadline checks so unauthorized callers never bypass RBAC or learn internal state of other owners' drafts. |
| **Persistence & Transactions** | **Yes** | `Survey.closesAt` is stored as PostgreSQL `TIMESTAMP(3)` (nullable). Expired submission rejection occurs **before** `prisma.$transaction()`, guaranteeing zero partial writes to `Response`, `Answer`, or `SurveyParticipation`. |
| **Historical Data** | **Yes** | All pre-existing surveys in Cloud SQL (`sda0ec11f-pg`) have `closesAt = NULL`. Under `CR-01`, `closesAt === null` evaluates `isExpired = false`, preserving 100% compatibility with all existing Lab 5 / Lab 6 surveys and responses. |
| **Database Migrations** | **Not Applicable (`N/A`)** | **Reason:** `Survey.closesAt DateTime?` already exists in `server/prisma/schema.prisma` (line 45) and was created in the initial PostgreSQL migration (`server/prisma/migrations/`). No schema change or DDL migration is required, eliminating deployment migration risk. |
| **Aggregate Summary (`F-04`)** | **Not Applicable (`N/A`)** | **Reason:** `GET /api/surveys/:id/summary` aggregates already-persisted `Response` / `Answer` records regardless of whether the survey is active, expired, or closed. Existing `AC-30`–`AC-34` math is unaffected. |

---

## 3. Preserved Existing Sprint 1 Behavior & Regression Protection Plan

The following accepted Sprint 1 behaviors (verified in Lab 6 on `fe794183` / `sda0ec11f-00008-2pw`) **must remain unchanged**:
1. **Manual Lifecycle (`closesAt === null`):** Creating without `closesAt`, publishing `DRAFT` $\rightarrow$ `PUBLISHED`, accepting responses, and manually closing `PUBLISHED` $\rightarrow$ `CLOSED` (`409 SURVEY_NOT_OPEN`).
2. **RBAC & Isolation:** Unauthenticated `401`, cross-owner `403`, respondent-on-draft `404`, owner-on-submit `403`, cross-respondent `GET /api/responses/:id` `403`.
3. **Anonymous Privacy (`AC-36`):** `ANONYMOUS` surveys record `SurveyParticipation` with `Response.respondentId = null` and `GET /api/surveys/:id` returns `answered: true, responseId: null`.
4. **Lab 6 Verified Fixes (`#50`, `#51`, `#52`):** Numeric `questionCount` on `GET /api/surveys`, locked UI notice for `ALREADY_SUBMITTED` / `CLOSED`, and byte-for-byte identical `401 INVALID_CREDENTIALS` login message.
5. **Regression Suites Protecting These Behaviors:**
   - Full Server PostgreSQL Integration Suite (`npm --prefix server test` — all 6 existing test files / 41 tests: `auth.test.ts`, `probes.test.ts`, `surveys.test.ts`, `responses.test.ts`, `summary.test.ts`, `lab6-uat-regressions.test.ts`, plus new `lab7-closes-at.test.ts`).
   - Full Client Unit Test Suite (`npm --prefix client test` — existing 8 tests in `client/src/App.test.ts` + new expired lock guard tests).
   - Deployment Script & Smoke Unit Tests (`deploy/tests/test_deploy_stub.sh`, `test_release_stub.sh`, `test_smoke.py`) + GitHub Actions `CI (Tests & Docker)` on `lab-7-staging` and `main`.

---

## 4. Revised Engineering Contract Excerpts (Old `v1.0` vs. New `v1.1`)

The full revised contract is maintained consistently across `docs/srs.md` (`v1.1`), `docs/system-sds.md` (`v1.1`), `docs/sprints/sprint-1/contracts.md` (`v1.1`), and `docs/traceability.md` (`v1.1`). Key assessed differences:

### 4.1 `F-02` Creation, Publish & Close (`contracts.md` §2.3)
- **Old (`v1.0` on `fe794183`):** `POST /api/surveys` accepted `{ title, description, mode, questions }` only; `POST /api/surveys/:id/publish` checked only `ownerId` and `status === 'DRAFT'`.
- **New (`v1.1` on `lab-7-staging`):** `POST /api/surveys` accepts optional future ISO-8601 `closesAt` (`<= now` or malformed $\rightarrow$ `400 VALIDATION_ERROR`); `POST /api/surveys/:id/publish` additionally rejects `closesAt !== null && now >= closesAt` with `409 SURVEY_DEADLINE_PASSED`; all survey DTO endpoints (`POST /api/surveys`, `GET /api/surveys`, `GET /api/surveys/:id`, `POST /api/surveys/:id/publish`, `POST /api/surveys/:id/close`) consistently expose `closesAt` and `isExpired`.

### 4.2 `F-03` Response Submission & UI Guard (`contracts.md` §2.4)
- **Old (`v1.0` on `fe794183`):** `POST /api/surveys/:id/responses` checked (1) `DRAFT` $\rightarrow$ `404`, (2) `CLOSED` $\rightarrow$ `409 SURVEY_NOT_OPEN`, (3) `ALREADY_SUBMITTED` $\rightarrow$ `409`; `/surveys/:id` locked only on `answered === true` or `status === 'CLOSED'`.
- **New (`v1.1` on `lab-7-staging`):** Inserts Step 3 enforcement: if `closesAt !== null && now >= closesAt` $\rightarrow$ `409 SURVEY_EXPIRED` (`"แบบสอบถามนี้หมดเวลารับคำตอบแล้ว"`, 0 DB writes); `/surveys/:id` locks via `getTakeSurveyLockState` with `reason: 'EXPIRED'` when `isExpired === true` (after `ALREADY_SUBMITTED` and `CLOSED` priority).

### 4.3 Added Acceptance Criteria & STS Coverage (`contracts.md` §3–§4)
- Added **`AC-39`** (`POST /api/surveys` `closesAt` validation & persistence) $\leftrightarrow$ **`TEST-41`**
- Added **`AC-40`** (`POST /api/surveys/:id/publish` past deadline `409 SURVEY_DEADLINE_PASSED`) $\leftrightarrow$ **`TEST-42`**
- Added **`AC-41`** (`POST /api/surveys/:id/responses` exact boundary `now >= closesAt` `409 SURVEY_EXPIRED`) $\leftrightarrow$ **`TEST-43`**
- Added **`AC-42`** (`GET /api/surveys`, `GET /api/surveys/:id` `isExpired` & `/surveys/:id` expired UI lock) $\leftrightarrow$ **`TEST-44`**
