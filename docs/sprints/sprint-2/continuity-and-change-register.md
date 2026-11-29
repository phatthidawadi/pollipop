# Deliverable 2 — Sprint 1 Continuity Report, Change/Defect Register & Readiness Plan
**Product Name:** Pollipop — University Review, Feedback, and Survey System  
**Repository:** `https://github.com/phatthidawadi/pollipop`  
**Team Members:**  
- **Student 1:** ภัทร์ธิดาวดี อุ่นคำ / Phatthidawadi Aunkham (67070505225, GitHub: `@phatthidawadi`)  
- **Student 2:** ปทิตญา แก้ววิเชียร / Patitaya Kaewwichian (67070505220, GitHub: `@lmaybelgracel`)  
**Document Date:** 2026-11-29  

---

## 1. Sprint 1 Continuity Evidence (Part A)

All Sprint 1 vertical-slice capabilities (`S-01`, `F-01`–`F-04`) established at baseline commit `ab640f5` and deployed to Google Cloud Run (`sda0ec11f`, `asia-southeast1`) remain fully intact and regression-tested through Labs 6–7 and Deliverable 2 (`sprint-2-staging`):

| Continuity Dimension | Baseline (Sprint 1 / Lab 5) | Preserved & Verified in Deliverable 2 |
| :--- | :--- | :--- |
| **Auth & Session (`F-01`)** | `pollipop_sid` HTTP-only DB session, `bcrypt` ($\ge 10$ rounds), `Cache-Control: no-store`, `pageshow` back-button guard | Preserved — `server/tests/auth.test.ts` passes 100% |
| **Health & Readiness (`S-01`)** | `GET /api/health` (`200 ok`) & `GET /api/ready` (`SELECT 1` $\rightarrow$ `200 ready`) | Preserved — `server/tests/probes.test.ts` passes 100% |
| **Survey Lifecycle (`F-02`)** | `DRAFT` $\rightarrow$ `PUBLISHED` $\rightarrow$ `CLOSED`, owner isolation (`403`), `closesAt` auto-expiry (Lab 7 `CR-01`) | Preserved & extended (`PUT /api/surveys/:id` for `DRAFT` only; `409 SURVEY_NOT_DRAFT` on `PUBLISHED`/`CLOSED`) |
| **Response Submission & Own View (`F-03`)** | Atomic `$transaction`, `(surveyId, userId)` duplicate lock (`409`), `GET /api/responses/:id` privacy (`403`), `getTakeSurveyLockState` (Lab 6 `#51`) | Preserved & extended (`NoticeBoard` keeps `answered === true` items for View My Submission; `ResponseDetailPage` renders all 4 question types) |
| **Aggregate Summary (`F-04`)** | Server-side counts, percentages, rating mean (2 decimals), `403` non-owner guard | Preserved & extended (`MULTIPLE_CHOICE` `multiple_select: true`, PII-free `SHORT_TEXT`, CSV Export `F-08`) |

---

## 2. Change & Defect Register (Labs 6–7 & Deliverable 2)

| ID | Source | Affected Req / Feature | Engineering Decision | Status | Fix / Delivery Release | Re-test Outcome |
| :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| **DEF-P-01** (`#50`) | Lab 6 UAT | `FR-04`, `FR-08`, `NFR-04` (`F-02`, `F-03`) | Standardized Thai validation & error messages and inline error alerts across auth/survey forms. | ✅ Closed | `lab-6-staging` $\rightarrow$ `main` | Pass (`server/tests/lab6-uat-regressions.test.ts`) |
| **DEF-P-02** (`#51`) | Lab 6 UAT | `FR-07`, `FR-08`, `FR-09`, `BR-01`, `BR-02` (`F-03`) | Added `getTakeSurveyLockState` UI guard + `GET /api/surveys/:id` participation annotation so already-answered and `CLOSED` surveys lock submission cleanly while keeping "View My Submission" accessible. | ✅ Closed | `lab-6-staging` $\rightarrow$ `main` | Pass (`REG-51-UI` in `client/src/App.test.ts` + `lab6-uat-regressions.test.ts`) |
| **DEF-P-03** (`#52`) | Lab 6 UAT | `F-01`–`F-04` Regression | Added dedicated Lab 6 UAT automated regression suite (`lab6-uat-regressions.test.ts`) running in CI. | ✅ Closed | `lab-6-staging` $\rightarrow$ `main` | Pass (100% green in CI) |
| **CR-01** (`#59`–`#62`) | Lab 7 Change Request | `FR-04`, `FR-06`, `FR-07`, `FR-08`, `FR-12`, `BR-02`, `BR-03` (`F-02`, `F-03`) | Implemented optional ISO-8601 UTC `closesAt` deadline with exact boundary `now >= closesAt` (`409 SURVEY_DEADLINE_PASSED` on publish, `409 SURVEY_EXPIRED` on submit, `isExpired` DTO field). | ✅ Closed | PR `#64`–`#67` $\rightarrow$ `main` (Cloud Run `sda0ec11f-00009-j6d`) | Pass (`TEST-41`–`TEST-44` in `lab7-closes-at.test.ts` + `TEST-44-UI`) |
| **CHG-05a** (`#68`, PR `#74`) | Deliverable 2 Contract Review | `FR-11` (`F-05`) | Scoped `F-05` strictly to `PUT /api/surveys/:id` (modify only, no `DELETE` endpoint) to prevent accidental data loss and match `FR-11`. | ✅ Approved & Implemented | PR `#74` (contract) + PR `#77` (`F-05`) | Pass (`f05-edit-draft.test.ts` 10/10 + `TEST-46-UI`) |
| **CHG-05b** (`#68`, PR `#74`) | Deliverable 2 Contract Review | `FR-15` (`F-07`) | Selected **Option B** (`Answer.selectedOptionIds String[] @default([])` PostgreSQL `TEXT[]`) to preserve `@@unique([responseId, questionId])` without mutating Sprint 1 rows. | ✅ Approved & Implemented | PR `#74` (contract) + PR `#79` (`F-07`) | Pass (`f07-validation-summary.test.ts` + `f07-dept-eligibility.test.ts` on PG 16) |
| **CHG-05c** (`#68`, PR `#74`) | Deliverable 2 Contract Review | `FR-16` (`F-08`) | Added RFC-4180 CSV quoting/escaping and spreadsheet formula-injection sanitization (`=`, `+`, `-`, `@` $\rightarrow$ `'` prefix) plus Fisher-Yates row shuffle for `ANONYMOUS` raw export. | ✅ Approved & Implemented | PR `#74` (contract) + PR `#78` (`F-08`) | Pass (`f08-csv-export.test.ts` 9/9 + `csvBuilder.test.ts` 4/4) |

---

## 3. Deliverable 2 Issue / PR Peer-Review Chains (Part B & Part E)

All Sprint 2 & Sprint 3 slice work followed **Contracts-First $\rightarrow$ TDD RED $\rightarrow$ GREEN $\rightarrow$ Cross-Peer Review**:

| Issue | Feature | Branch | Author | Reviewer | PR | Key Commits (RED $\rightarrow$ GREEN $\rightarrow$ Fix) |
| :---: | :--- | :--- | :--- | :--- | :---: | :--- |
| `#68` | Sprint 2 & 3 Contracts (`v1.1`) | `docs/sprint2-3-contracts` | `@lmaybelgracel` | `@phatthidawadi` | `#74` (Merged) | `336fc52` $\rightarrow$ `d98f3d3` $\rightarrow$ `2900d75` (before all `feat/*`) |
| `#71` | `F-06` Cozy UI, Real-Data Wiring & 24h Reminder | `feat/F-06-cozy-ui-anonymous` | `@phatthidawadi` | `@lmaybelgracel` | `#76` (Merged) | `9c63a1b` (RED) $\rightarrow$ `fde452b` (GREEN) $\rightarrow$ `dae5317` (Review Fix) |
| `#70` | `F-05` Draft Survey Editing (`PUT`) | `feat/F-05-edit-draft-survey` | `@lmaybelgracel` | `@phatthidawadi` | `#77` (Merged) | `7af05c3` (RED) $\rightarrow$ `f251e0c` (GREEN) $\rightarrow$ `f72975e` (Review Fix) |
| `#73` | `F-08` CSV Export (Summary & Raw) | `feat/F-08-csv-export` | `@phatthidawadi` | `@lmaybelgracel` | `#78` (Merged) | `d9a5ae4` (RED) $\rightarrow$ `1323937` (GREEN) $\rightarrow$ `f33e0d4` (Review Fix) |
| `#72` | `F-07` Dept Eligibility + `MULTIPLE_CHOICE` + `SHORT_TEXT` | `feat/F-07-dept-eligibility-extended-types` | `@lmaybelgracel` | `@phatthidawadi` | `#79` (Merged) | `ee4166a` (RED) $\rightarrow$ `44e70e3` (GREEN) $\rightarrow$ `e9c60e3` $\rightarrow$ `a2c5f5b` (Review Fix & CI) |

---

## 4. Environment, Migration & Setup Summary (Part E)

- **Required Environment Variables:** `DATABASE_URL` (PostgreSQL 16 connection string), `PORT` (`3000` local / `8080` Cloud Run), `CORS_ORIGIN`, `DEMO_USER_PASSWORD` (required in production for idempotent seed).
- **Database Migration (Sprint 2 `F-07`):**
  ```bash
  npx prisma migrate deploy
  # Applies 20261129000000_add_multiple_choice_and_department_eligibility
  # ALTER TABLE "Answer" ADD COLUMN "selectedOptionIds" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
  ```
- **Idempotent Seed:** `npx tsx prisma/seed.ts` (uses `prisma.user.upsert`, safe for repeated runs).
- **Container & Cloud Run:** Multi-stage `Dockerfile` builds `client/dist` + `server/dist`; GitHub Actions `.github/workflows/ci-docker.yml` verifies PostgreSQL 16 `migrate deploy` + full server/client test suites + Docker build on `sprint-2-staging` and `main`, deploying automatically to Cloud Run service `sda0ec11f` (`asia-southeast1`).

---

## 5. Readiness Review & Remaining Work Plan to 13 December 2026 (Part E)

| Item | Status | Remaining Action | Owner | Target Date |
| :--- | :---: | :--- | :--- | :---: |
| Release `sprint-2-staging` $\rightarrow$ `main` | 🔄 Ready | PR `#79` (`F-07`) Merged; merge Docs PR (`#80`), open Release PR to `main`, verify CI & Cloud Run `sda0ec11f` live URL | Both | 29 Nov 2026 |
| `F-09a` WCAG AA Contrast & Keyboard Polish | 📋 Planned | Run automated WCAG AA contrast ($\ge 4.5:1$) audit & keyboard-only navigation verification on Cozy UI (`AC-63`, `AC-64`) | `@phatthidawadi` | 7 Dec 2026 |
| `F-09b` Race Condition, Session Timeout & Network Retry | 📋 Planned | Implement client double-submit disable guard, global `401` redirect toast, and fetch network-retry banner (`AC-65`, `AC-66`) | `@lmaybelgracel` | 10 Dec 2026 |
| `F-09c` Full End-to-End Regression Suite | 📋 Planned | Execute full E2E happy-path & rejection suite across `F-01`–`F-08` on `main` / Cloud Run (`AC-67`) | Both | 13 Dec 2026 |
| Deliverable 3 Final Release & PDF Report | 📋 Planned | Tag final release on `main`, capture live evidence, and submit Deliverable 3 PDF on LEB2 | Both | 13 Dec 2026 |
