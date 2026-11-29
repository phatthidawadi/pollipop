# Requirements Traceability Matrix (`docs/traceability.md`)
**Product Name:** Pollipop — University Review, Feedback, and Survey System  
**Repository:** `https://github.com/phatthidawadi/pollipop`  
**Team Members:**  
- **Student 1 (Author / Collaborator):** ภัทร์ธิดาวดี อุ่นคำ / Phatthidawadi Aunkham (67070505225, GitHub: `@phatthidawadi`)  
- **Student 2 (Author / Collaborator):** ปทิตญา แก้ววิเชียร / Patitaya Kaewwichian (67070505220, GitHub: `@lmaybelgracel`)  
**Document Version:** 1.2 (Updated for Deliverable 2 — Sprint 2 `F-05`–`F-07` & Sprint 3 Slice `F-08` Verified; `F-09` Explicitly Marked Planned)  

---

## 1. Requirements-to-Feature-to-Sprint Traceability Matrix

This matrix establishes bidirectional traceability linking every **Functional Requirement (`FR-01`..`FR-16`)**, **Business Rule (`BR-01`..`BR-13`)**, and **Non-Functional Requirement (`NFR-01`..`NFR-05`)** from `docs/srs.md` (`v1.2`) to its implementing Feature ID, targeted Sprint, Acceptance Criteria (`AC-xx`), Test Specifications (`TEST-xx`), and current Verification Result / Release Version:

### 1.1 Functional Requirements (FR) Traceability

| Requirement ID | Requirement Summary | Feature / Component | Target Sprint | Verification (AC IDs / TEST IDs) | Result / Version |
| :--- | :--- | :--- | :---: | :--- | :---: |
| **FR-01** | User Login & DB Session Creation (`POST /api/auth/login`) | **F-01** Authentication & Roles | **Sprint 1** | `AC-01`–`AC-03` / `TEST-01`–`TEST-03` (`server/tests/auth.test.ts`) | ✅ Pass (`v1.0` / `v1.2`) |
| **FR-02** | Current User Profile (`GET /api/auth/me`) & Logout (`POST /api/auth/logout`) + Back Guard | **F-01** Authentication & Roles | **Sprint 1** | `AC-04`–`AC-06`, `AC-38` / `TEST-04`–`TEST-06`, `TEST-39`–`TEST-40` | ✅ Pass (`v1.0` / `v1.2`) |
| **FR-03** | System Health (`/api/health`) & DB Readiness (`/api/ready`) Probes | **S-01** System Foundation | **Sprint 1** | `AC-07`, `AC-08` / `TEST-07`, `TEST-08` (`server/tests/probes.test.ts`) | ✅ Pass (`v1.0` / `v1.2`) |
| **FR-04** | Create Draft Survey (`POST /api/surveys`) by `OWNER` (with optional future `closesAt` & `targetDepartment`) | **F-02** Survey Creation & Lifecycle | **Sprint 1 (v1.1/v1.2)** | `AC-09`–`AC-11`, `AC-39` / `TEST-09`–`TEST-11`, `TEST-41` | ✅ Pass (`v1.1` / `v1.2`) |
| **FR-05** | Sprint 1 Question Types (`SINGLE_CHOICE` 2–10 options, `RATING` 1–5, `required` flag) | **F-02** Survey Creation & Lifecycle | **Sprint 1** | `AC-09`, `AC-12`, `AC-13` / `TEST-09`, `TEST-12`, `TEST-13` | ✅ Pass (`v1.0` / `v1.2`) |
| **FR-06** | Publish Survey (`POST /api/surveys/:id/publish`: `DRAFT` $\rightarrow$ `PUBLISHED`, with `closesAt` deadline guard) | **F-02** Survey Creation & Lifecycle | **Sprint 1 (v1.1)** | `AC-14`–`AC-16`, `AC-40` / `TEST-14`–`TEST-16`, `TEST-42` | ✅ Pass (`v1.1` / `v1.2`) |
| **FR-07** | List Surveys by Role (`GET /api/surveys` with `questionCount`, `targetDepartment`, `closesAt`, `isExpired`, `answered`, `responseId`) | **F-02** Survey Creation & Lifecycle | **Sprint 1 (v1.1/v1.2)** | `AC-17`–`AC-19`, `AC-42`, `AC-51` / `TEST-17`–`TEST-19`, `TEST-44`, `TEST-53` | ✅ Pass (`v1.2`) |
| **FR-08** | Submit Validated Response (`POST /api/surveys/:id/responses`) in Atomic Transaction (with `closesAt` & dept guards) | **F-03** Response Submission | **Sprint 1 (v1.1/v1.2)** | `AC-20`–`AC-26`, `AC-41`, `AC-52` / `TEST-20`–`TEST-26`, `TEST-43`, `TEST-54` | ✅ Pass (`v1.2`) |
| **FR-09** | View Own Submitted Response (`GET /api/responses/:id`, all 4 question types) | **F-03**, **F-07** Response Inspection | **Sprint 1 / 2** | `AC-27`–`AC-29`, `AC-53` / `TEST-27`–`TEST-29`, `TEST-55` | ✅ Pass (`v1.2`) |
| **FR-10** | View Survey Aggregate Summary (`GET /api/surveys/:id/summary`) by `OWNER` | **F-04**, **F-07** Aggregate Summary | **Sprint 1 / 2** | `AC-30`–`AC-34`, `AC-54`, `AC-56` / `TEST-30`–`TEST-34`, `TEST-56`, `TEST-58` | ✅ Pass (`v1.2`) |
| **FR-11** | Edit Draft Survey (`PUT /api/surveys/:id`, modify only — no `DELETE`, atomic `$transaction`, `EditSurveyPage` UI) | **F-05** Draft Survey Editing | **Sprint 2** | `AC-43`–`AC-46` / `TEST-45`–`TEST-48` (`server/tests/f05-edit-draft.test.ts`, `client/src/App.test.ts` `TEST-46-UI`) | ✅ Pass (`v1.2` / PR #77) |
| **FR-12** | Close Survey (`POST /api/surveys/:id/close`) & Automatic Expiration (`closesAt`, `now >= closesAt`) | **F-02**, **F-03** (Manual + `closesAt`) | **Sprint 1 (Maintained Lab 7)** | `AC-22`, `AC-35`, `AC-39`–`AC-42` / `TEST-22`, `TEST-35`, `TEST-41`–`TEST-44` (`server/tests/lab7-closes-at.test.ts`) | ✅ Pass (`v1.1` / `v1.2`) |
| **FR-13** | True Anonymous Mode, Cozy UI Real-Data Wiring (`NoticeBoard`, `DeskCalendar` pins, filtered `CozyDeskScene`) & 24h In-App Reminder | **F-03**, **F-06** Anonymous & Cozy UI | **Sprint 1 / 2** | `AC-36` / `TEST-36` (`server/tests/responses.test.ts`); `AC-47`–`AC-50` / `TEST-49`–`TEST-52` (`client/src/f06-cozy-ui.test.ts`) | ✅ Pass (`v1.2` / PR #76) |
| **FR-14** | Department Eligibility Control (`targetDepartment` filtering on `GET /api/surveys`, `403 DEPARTMENT_INELIGIBLE` on `GET /:id` & `POST /responses`) | **F-07** Department Eligibility | **Sprint 2** | `AC-51`, `AC-52` / `TEST-53`, `TEST-54` (`server/tests/f07-dept-eligibility.test.ts`) | ✅ Pass (`v1.2` / PR #79) |
| **FR-15** | Extended Question Types (`MULTIPLE_CHOICE` Option B `selectedOptionIds TEXT[]` & `SHORT_TEXT` max 1,000 chars + PII-free summary) | **F-07** Extended Question Types | **Sprint 2** | `AC-53`–`AC-56` / `TEST-55`–`TEST-58` (`server/tests/f07-validation-summary.test.ts`, `server/tests/f07-dept-eligibility.test.ts`) | ✅ Pass (`v1.2` / PR #79) |
| **FR-16** | Export Aggregate & Raw Results CSV (`GET /api/surveys/:id/export?type=summary\|raw`, `ANONYMOUS` PII guard, RFC-4180 + formula-injection sanitization, Summary UI buttons) | **F-08** CSV Export | **Sprint 3 (Deliverable 2 Slice)** | `AC-57`–`AC-62` / `TEST-59`–`TEST-64` (`server/tests/f08-csv-export.test.ts`, `server/tests/csvBuilder.test.ts`) | ✅ Pass (`v1.2` / PR #78) |

---

### 1.2 Business Rules (BR) Traceability

| Rule ID | Business Rule Summary | Feature / Component | Target Sprint | Verification (AC IDs / TEST IDs) | Result / Version |
| :--- | :--- | :--- | :---: | :--- | :---: |
| **BR-01** | **Single Submission per Respondent:** Duplicate submissions rejected with `409 ALREADY_SUBMITTED` backed by DB unique constraint `(surveyId, userId)`. | **F-03** Response Submission | **Sprint 1** | `AC-21` / `TEST-21`, `TEST-37` | ✅ Pass (`v1.0` / `v1.2`) |
| **BR-02** | **Responses Allowed Only on Published & Unexpired Surveys:** `DRAFT` $\rightarrow$ `404`; `CLOSED` $\rightarrow$ `409 SURVEY_NOT_OPEN`; `now >= closesAt` $\rightarrow$ `409 SURVEY_EXPIRED`. | **F-03** Response Submission | **Sprint 1 (Lab 7)** | `AC-22`, `AC-41` / `TEST-22`, `TEST-43` | ✅ Pass (`v1.1` / `v1.2`) |
| **BR-03** | **One-Way Survey Lifecycle State Machine & Deadline Guard:** `DRAFT` $\rightarrow$ `PUBLISHED` $\rightarrow$ `CLOSED` strictly forward; publish past `closesAt` $\rightarrow$ `409 SURVEY_DEADLINE_PASSED`. | **F-02**, **F-05** Survey Lifecycle | **Sprint 1 / 2** | `AC-15`, `AC-35`, `AC-40`, `AC-44` / `TEST-15`, `TEST-35`, `TEST-42`, `TEST-46` | ✅ Pass (`v1.2`) |
| **BR-04** | **Survey Ownership Isolation:** `OWNER` can only view, edit, publish, close, view summaries, or export CSV of own surveys (`403 FORBIDDEN` otherwise). | **F-02**, **F-04**, **F-05**, **F-08** | **Sprint 1 / 2 / 3** | `AC-16`, `AC-32`, `AC-45`, `AC-61` / `TEST-16`, `TEST-32`, `TEST-47`, `TEST-63` | ✅ Pass (`v1.2`) |
| **BR-05** | **Role Segregation:** `RESPONDENT` forbidden from owner routes/export; `OWNER` forbidden from submitting responses (`403 FORBIDDEN`). | **F-01**–**F-05**, **F-08** | **Sprint 1 / 2 / 3** | `AC-10`, `AC-23`, `AC-33`, `AC-45`, `AC-61` / `TEST-10`, `TEST-23`, `TEST-33`, `TEST-47b`, `TEST-63b` | ✅ Pass (`v1.2`) |
| **BR-06** | **Cross-Response Privacy Restriction:** `RESPONDENT` cannot inspect (`GET /api/responses/:id`) another respondent's submission (`403 FORBIDDEN`). | **F-03** Response Submission | **Sprint 1** | `AC-28`, `AC-29` / `TEST-28`, `TEST-29` | ✅ Pass (`v1.0` / `v1.2`) |
| **BR-07** | **Draft Survey Visibility Restriction:** `RESPONDENT` cannot view or retrieve `DRAFT` surveys in listings, Cozy UI NoticeBoard, or details (`404 NOT_FOUND`). | **F-02**, **F-03**, **F-06** | **Sprint 1 / 2** | `AC-18`, `AC-19`, `AC-22`, `AC-47` / `TEST-18`, `TEST-19`, `TEST-22`, `TEST-49` | ✅ Pass (`v1.2`) |
| **BR-08** | **Question & Option Structural Constraints:** Titles 1–200 chars, 1–50 questions, `SINGLE_CHOICE` / `MULTIPLE_CHOICE` 2–10 options, `SHORT_TEXT` $\le 1{,}000$ chars (`400 VALIDATION_ERROR`). | **F-02**, **F-05**, **F-07** | **Sprint 1 / 2** | `AC-11`–`AC-13`, `AC-46`, `AC-55` / `TEST-11`–`TEST-13`, `TEST-48`, `TEST-57` | ✅ Pass (`v1.2`) |
| **BR-09** | **Answer Completeness & Validity:** Required questions answered, cross-question option checks, `MULTIPLE_CHOICE` deduplication, `RATING` 1–5, `SHORT_TEXT` trimmed non-empty; optional skipped cleanly. | **F-03**, **F-07** | **Sprint 1 / 2** | `AC-24`–`AC-26`, `AC-53`, `AC-55` / `TEST-24`–`TEST-26`, `TEST-55`, `TEST-57` | ✅ Pass (`v1.2`) |
| **BR-10** | **Server-Side Aggregate Accuracy:** Accurate server-side counts, percentages (`MULTIPLE_CHOICE` may exceed 100%), rating mean (2 decimals), and matching summary CSV export. | **F-04**, **F-07**, **F-08** | **Sprint 1 / 2 / 3** | `AC-30`, `AC-31`, `AC-34`, `AC-54`, `AC-57` / `TEST-30`, `TEST-31`, `TEST-34`, `TEST-56`, `TEST-59` | ✅ Pass (`v1.2`) |
| **BR-11** | **Immutability After Publication:** Editing a `PUBLISHED` or `CLOSED` survey via `PUT /api/surveys/:id` is rejected with `409 SURVEY_NOT_DRAFT`. | **F-02**, **F-05** | **Sprint 1 / 2** | `AC-15`, `AC-44` / `TEST-15`, `TEST-46`, `TEST-46b`, `TEST-46-UI` | ✅ Pass (`v1.2`) |
| **BR-12** | **Department Eligibility Enforcement:** `targetDepartment === null` allows all respondents; mismatched department is excluded from listing and rejected with `403 DEPARTMENT_INELIGIBLE`. | **F-03**, **F-06**, **F-07** | **Sprint 1 / 2** | `AC-18`, `AC-20`, `AC-47`, `AC-51`, `AC-52` / `TEST-18`, `TEST-20`, `TEST-49`, `TEST-53`, `TEST-54` | ✅ Pass (`v1.2`) |
| **BR-13** | **True Anonymity Separation:** `Response.respondentId` strictly `NULL` in `ANONYMOUS` mode; `SHORT_TEXT` summary omits PII; raw CSV replaces PII with `"Anonymous #N"` and shuffles rows. | **F-03**, **F-04**, **F-06**, **F-07**, **F-08** | **Sprint 1 / 2 / 3** | `AC-36`, `AC-56`, `AC-59` / `TEST-36`, `TEST-58`, `TEST-61` | ✅ Pass (`v1.2`) |

---

### 1.3 Non-Functional Requirements (NFR) Traceability

| NFR ID | Category & Target Summary | Feature / Component | Target Sprint | Verification (AC IDs / TEST IDs) | Result / Version |
| :--- | :--- | :--- | :---: | :--- | :---: |
| **NFR-01** | **Authentication, Session & Cache Security:** Reject unauthenticated requests with `401`, send `Cache-Control: no-store`, handle `pageshow` bfcache guard; Sprint 3 session-expiry auto-redirect. | **F-01**, **F-09b** | **Sprint 1 / 3** | Sprint 1: `AC-05`, `AC-06`, `AC-38` / `TEST-05`, `TEST-06`, `TEST-39`–`TEST-40` (✅ Pass)<br>Sprint 3 (`F-09b`): `AC-66` / `TEST-68` | ✅ Sprint 1 Pass<br>📋 `AC-66` **Planned** (10 Dec) |
| **NFR-02** | **Password Storage, Secret Hygiene & CSV Safety:** Password hashing via `bcrypt` ($\ge 10$ rounds), zero secrets in Git, and CSV formula-injection sanitization (`=`, `+`, `-`, `@`). | **S-01**, **F-01**, **F-08** | **Sprint 1 / 3** | `AC-01`, `AC-37`, `AC-60` / `TEST-01`, `TEST-38`, `TEST-62` | ✅ Pass (`v1.2`) |
| **NFR-03** | **Data Integrity & Concurrency:** Atomic database transactions (`$transaction`), `(surveyId, userId)` unique constraint, and Sprint 3 client double-submit guard. | **F-03**, **F-05**, **F-09b** | **Sprint 1 / 2 / 3** | Sprint 1–2: `AC-21`, `AC-24`, `AC-43` / `TEST-21`, `TEST-37`, `TEST-45` (✅ Pass)<br>Sprint 3 (`F-09b`): `AC-65` / `TEST-67` | ✅ Sprint 1–2 Pass<br>📋 `AC-65` **Planned** (10 Dec) |
| **NFR-04** | **Validation, Error Standards & Accessibility:** Structured Zod `400 VALIDATION_ERROR` responses; Sprint 3 WCAG AA contrast ($\ge 4.5:1$) and keyboard-only navigation polish on Cozy UI. | **F-01**–**F-08**, **F-09a** | **Sprint 1 / 2 / 3** | Sprint 1–3 APIs: `AC-03`, `AC-11`, `AC-24`, `AC-46`, `AC-55`, `AC-62` / `TEST-03`, `TEST-11`, `TEST-24`, `TEST-48`, `TEST-57`, `TEST-64` (✅ Pass)<br>Sprint 3 (`F-09a`): `AC-63`, `AC-64` / `TEST-65`, `TEST-66` | ✅ API Validation Pass<br>📋 `AC-63`–`AC-64` **Planned** (7 Dec) |
| **NFR-05** | **Cloud-Readiness, Persistence & Full Regression:** Env-var config, `/api/health` & `/api/ready` $< 500\text{ ms}$, Cloud Run + Cloud SQL persistence, and Sprint 3 full E2E regression suite. | **S-01**, **F-01**, **F-09c** | **Sprint 1 / 3** | Sprint 1 & Lab 5: `AC-07`, `AC-08`, `AC-37` / `TEST-07`, `TEST-08`, `TEST-38` (✅ Pass)<br>Sprint 3 (`F-09c`): `AC-67` / `TEST-69` | ✅ Cloud Probes Pass<br>📋 `AC-67` **Planned** (13 Dec) |

---

## 2. Coverage Gaps, Planned Sprint 3 Items, and Approved Specification Changes

### 2.1 Coverage Status & Explicitly Planned Items (Deliverable 2 Transparency)
* **Sprint 1 & Lab 6–7 Continuity Coverage (`AC-01`–`AC-42` / `TEST-01`–`TEST-44`):** **100% Verified (Pass).**
* **Sprint 2 Expansion Coverage (`F-05`, `F-06`, `F-07`: `AC-43`–`AC-56` / `TEST-45`–`TEST-58`):** **100% Implemented & Verified (Pass).**
* **Sprint 3 Deliverable 2 Slice (`F-08` CSV Export: `AC-57`–`AC-62` / `TEST-59`–`TEST-64`):** **100% Implemented & Verified (Pass).**
* **Sprint 3 Remaining Scope (`F-09`: `AC-63`–`AC-67` / `TEST-65`–`TEST-69`):** Explicitly marked **Planned (Not Yet Executed)** — none of these items are claimed as Done in Deliverable 2. Target completion is **13 December 2026** (Deliverable 3).

### 2.2 Approved Specification Changes
| Change ID | Date | Affected Artifacts | Description of Change & Engineering Justification | Approved By |
| :--- | :---: | :--- | :--- | :---: |
| **CHG-01** | 2026-11-09 | `docs/srs.md`, `docs/features.md`, `docs/sprints/sprint-1/contracts.md` | Added System Responsibility `S-01` (`/api/health`, `/api/ready`, and idempotent `upsert` seed script) to align Sprint 1 baseline directly with Lab 5 Cloud Run smoke test requirements (`A-08`). | Both Students (`@phatthidawadi`, `@lmaybelgracel`) |
| **CHG-02** | 2026-11-09 | `docs/srs.md`, `docs/system-sds.md`, `docs/sprints/sprint-1/contracts.md` | Standardized `GET /api/surveys` for `RESPONDENT` to include `answered: boolean` and `responseId: string \| null` (`DEC-06`, `AC-18`) so respondents can navigate directly to their submitted response (`GET /api/responses/:id`). | Both Students (`@phatthidawadi`, `@lmaybelgracel`) |
| **CHG-03** | 2026-11-10 | `docs/srs.md`, `docs/traceability.md`, `docs/sprints/sprint-1/contracts.md` | Clarified `BR-02` / `AC-22` HTTP status codes (`404 Not Found` when submitting to `DRAFT` surveys vs `409 Conflict SURVEY_NOT_OPEN` when submitting to `CLOSED` surveys) and added `AC-38` / `TEST-39`–`TEST-40` for `Cache-Control: no-store` and `pageshow` back-button protection. | Both Students (`@phatthidawadi`, `@lmaybelgracel`) |
| **CHG-04** (`CR-01`) | 2026-11-29 | `docs/labs/lab-07/change-impact.md`, `docs/srs.md` (`v1.1`), `docs/system-sds.md` (`v1.1`), `docs/sprints/sprint-1/contracts.md` (`v1.1`), `docs/traceability.md` (`v1.1`) | **Lab 7 Sprint 1 Maintenance (`Issue #59`):** Enforced optional `closesAt` automatic deadline rule on `F-02` and `F-03` (`AC-39`–`AC-42`, `TEST-41`–`TEST-44`) with exact boundary `now >= closesAt` returning `409 SURVEY_DEADLINE_PASSED` on publish and `409 SURVEY_EXPIRED` on response submission while preserving `closesAt === null` manual-close behavior. | Both Students (`@phatthidawadi`, `@lmaybelgracel`) — per Instructor Lab 7 Spec Sheet Announcement waiving TA approval |
| **CHG-05** (`D2-SCOPE`) | 2026-11-29 | `docs/sprints/sprint-2/contracts.md` (`v1.1`), `docs/sprints/sprint-3/contracts.md` (`v1.1`), `docs/srs.md` (`v1.2`), `docs/features.md` (`v1.2`), `docs/system-sds.md` (`v1.2`), `docs/traceability.md` (`v1.2`) | **Deliverable 2 Scope & Architecture Decisions (PR #74):** (1) Scoped `F-05` (`FR-11`) to `PUT /api/surveys/:id` modify-only (no `DELETE`); (2) Adopted **Option B** (`Answer.selectedOptionIds String[] @default([])`) for `MULTIPLE_CHOICE` to preserve `@@unique([responseId, questionId])`; (3) Standardized RFC-4180 quoting + formula-injection sanitization on `F-08` CSV export; (4) Separated `F-06` Cozy UI integration + 24h reminder (Sprint 2) from `F-09a` WCAG contrast/keyboard polish (Sprint 3, target 7 Dec 2026). | Both Students (`@phatthidawadi`, `@lmaybelgracel`) |
