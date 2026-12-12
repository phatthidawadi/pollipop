# Software Requirements Specification (SRS)
**Project Theme:** 10. Review, Feedback, and Survey System  
**Product Name:** Pollipop — University Review, Feedback, and Survey System  
**Repository:** `https://github.com/phatthidawadi/pollipop`  
**Team Members:**  
- **Student 1 (Lead Author / Collaborator):** ภัทร์ธิดาวดี อุ่นคำ / Phatthidawadi Aunkham (67070505225, GitHub: `@phatthidawadi`)  
- **Student 2 (Co-Author / Collaborator):** ปทิตญา แก้ววิเชียร / Patitaya Kaewwichian (67070505220, GitHub: `@lmaybelgracel`)  
**Document Version:** 1.3 (Final Delivery — All Sprints 1–3 Features `S-01`, `F-01`–`F-09` Delivered & Verified)  

---

## 1. Stakeholder Problem and System Context

### 1.1 Stakeholder Problem
Within higher education institutions, academic departments, instructors, faculty administrators, and student activity organizers (Survey Owners) routinely need to collect feedback and evaluations from students and staff (Respondents) regarding courses, workshops, campus services, and academic facilities. Traditional paper forms and off-the-shelf consumer survey tools exhibit several critical engineering limitations:
1. **Uncontrolled Duplicate Submissions & Identity Leakage:** Generic survey tools either allow unrestricted, untraceable repeat submissions or tightly couple respondent accounts to their submitted responses, making true anonymity impossible when conducting sensitive evaluations.
2. **Absence of Role-Based & Departmental Access Control:** Existing tools lack institutional role boundaries. There is no automated mechanism to enforce departmental survey eligibility (e.g., restricting course feedback strictly to enrolled Computer Engineering students) or to isolate survey management so that one instructor cannot access or modify another instructor's evaluations.
3. **Statistical Inconsistency Caused by Post-Publish Mutations:** Allowing survey questions or choices to be altered after responses have begun flowing into the system invalidates historical submissions and corrupts aggregate summary statistics.

### 1.2 Chosen Domain Context
**Pollipop** is a cloud-ready, three-tier web application specifically tailored for university course evaluations and campus feedback surveys. The system manages the entire survey lifecycle: from structured question design (Single Choice and Rating Scale) and publication, to authenticated response submission with strict validation and atomic concurrency protection, through to server-side aggregate calculation and reporting.

The system is engineered as a Three-Tier Architecture (React Vite SPA → Node.js / Express REST API → PostgreSQL 16 Database managed via Prisma ORM) packaged with multi-stage Docker containers, making it ready for automated CI/CD and deployment onto Google Cloud Platform (Cloud Run and Cloud SQL) per CPE 334 Lab 5 specifications.

---

## 2. Actors and Responsibilities

The system enforces strict role-based access control (RBAC) across two distinct user roles:

| Actor / Role | Role Code | Responsibilities & Allowed Operations | Restrictions (Explicitly Forbidden Operations) |
| :--- | :--- | :--- | :--- |
| **Survey Owner**<br>(Instructor / Department Staff) | `OWNER` | - Create new surveys in `DRAFT` status with configured questions (`SINGLE_CHOICE` and `RATING` in Sprint 1).<br>- Inspect, update (while in `DRAFT` status only), and transition survey state to `PUBLISHED` or `CLOSED`.<br>- View server-side calculated aggregate summaries and statistics of surveys they own. | - **Forbidden:** Accessing, modifying, publishing, closing, or viewing summary results of surveys created by other `OWNER` accounts (`403 Forbidden`).<br>- **Forbidden:** Submitting responses to any survey as a respondent (`403 Forbidden`). |
| **Survey Respondent**<br>(Student / University Member) | `RESPONDENT` | - View the list of currently open (`PUBLISHED`) surveys along with personal completion status (`answered: boolean`) and submission identifier (`responseId`).<br>- Submit a validated response exactly once per survey.<br>- Review their own submitted response history in `IDENTIFIED` survey mode (`GET /api/responses/:id`). | - **Forbidden:** Creating, modifying, publishing, or closing surveys (`403 Forbidden`).<br>- **Forbidden:** Viewing or submitting responses to surveys in `DRAFT` status (`404 Not Found`).<br>- **Forbidden:** Viewing aggregate summary analytics (`403 Forbidden`).<br>- **Forbidden:** Accessing responses submitted by other respondents (`403 Forbidden`). |

---

## 3. Product Scope and Explicit Exclusions

### 3.1 Product Scope by Sprints

* **Sprint 1: Core Vertical Slice & Cloud-Ready Baseline (Deliverable 1 & Lab 5)**
  * **Authentication & RBAC:** Database-backed session authentication (`pollipop_sid` HTTP-only, SameSite=Lax cookie) with `bcrypt` password hashing, role enforcement (`OWNER` vs `RESPONDENT`), and Back-button cache invalidation (`Cache-Control: no-store` + `pageshow` handler).
  * **Survey Lifecycle:** Creation of `IDENTIFIED` and `ANONYMOUS` surveys supporting `SINGLE_CHOICE` (2–10 choices) and `RATING` (integer scale 1–5) questions with `required` flags; state progression from `DRAFT` to `PUBLISHED` and manual `CLOSED`; optional automatic deadline enforcement via `closesAt` (`v1.1` / Lab 7 `CR-01`, exact boundary `now >= closesAt`); immutability guarantee once published.
  * **Respondent Participation:** Listing of published surveys with `answered` status and `responseId`; validated response submission under an atomic database transaction; database-enforced duplicate prevention (`(surveyId, userId)` unique constraint); inspection of own submitted answers.
  * **Aggregate Analytics:** Server-side aggregate summary calculation for survey owners (total response count, option distribution counts and percentages, mean rating calculated to 2 decimal places with rating distributions).
  * **Cloud & Operations Baseline:** System health check (`GET /api/health`) and database readiness probe (`GET /api/ready`), fully idempotent database seeding (`prisma.user.upsert`), and Dockerization for GCP Cloud Run and Cloud SQL.

* **Sprint 2: Core Expansion — Draft Editing, Cozy UI & Anonymous Flow, Department Eligibility, and Extended Question Types (Deliverable 2)**
  * **Draft Survey Editing (`F-05` / `FR-11`):** Atomic `PUT /api/surveys/:id` allowing `OWNER` to update title, description, mode, `targetDepartment`, `closesAt`, and reordered questions strictly while `status === 'DRAFT'` (`409 SURVEY_NOT_DRAFT` on `PUBLISHED`/`CLOSED`; no `DELETE` endpoint per `FR-11` scope).
  * **True Anonymity, Cozy UI Real-Data Wiring & 24h In-App Reminder (`F-06` / `FR-13`):** Clean architectural separation of participation tracking (`SurveyParticipation`) from answers (`Response` where `respondentId = null`), integrated Cozy UI (`NoticeBoard`, `DeskCalendar` deadline pins, `CozyDeskScene` filtered mini-monitor), and 24-hour in-app deadline reminder banner for unanswered `PUBLISHED` surveys.
  * **Department Eligibility & Extended Question Types (`F-07` / `FR-14`, `FR-15`):** Server-enforced `targetDepartment` filtering on `GET /api/surveys` and `403 DEPARTMENT_INELIGIBLE` on `GET /api/surveys/:id` and `POST /api/surveys/:id/responses`; multi-select (`MULTIPLE_CHOICE` using `Answer.selectedOptionIds TEXT[]` Option B) and open-ended (`SHORT_TEXT`, max 1,000 chars) question types with aggregate summary support.

* **Sprint 3: Analytics Export, Hardening, Accessibility & Final Release (Deliverable 3 — `v3.0-final`)**
  * **CSV Data Export (`F-08` / `FR-16` — Delivered in PR #78):** `GET /api/surveys/:id/export?type=summary|raw` exporting aggregate summary and raw response CSVs with `ANONYMOUS` PII stripping (`Anonymous #N` + Fisher-Yates row shuffle), RFC-4180 quoting, and formula-injection sanitization (`=`, `+`, `-`, `@` prefixed with `'`).
  * **Hardening, Accessibility & Full E2E Regression (`F-09` — Delivered in PR #88, PR #89, PR #90):**
    * **`F-09a` (PR #88):** Removed mock `MyPlannerModal` & default mock tasks, upgraded `DeskCalendar` with live survey deadline reminders (`≤ 24h` urgent banner + open no-deadline surveys), full-width `/surveys?view=board`, direct pointer drag-to-reposition photo framing in `StudentProfileCard.tsx`, WCAG AA contrast (`≥ 4.5:1`), high-contrast `:focus-visible`, and `Enter`/`Space`/`Escape` keyboard navigation (`TEST-65`, `TEST-66`).
    * **`F-09b` (PR #89):** Synchronous `createSubmitGuard()` double-submit protection across all form submissions, global `401` session-expiry redirect to `/login` with `"Session expired."` toast (shared across JSON and CSV export via `apiFetchRaw`), and graceful `NETWORK_ERROR` handling (`"Connection error — please try again"`) preserving active user state (`TEST-67`, `TEST-68`).
    * **`F-09c` (PR #90):** Full 3-sprint PostgreSQL 16 end-to-end regression suite (`TEST-69a/b/c`) verifying `S-01` probes (`< 500 ms`), `F-01`–`F-08`, `CR-01` `closesAt` expiry (`409 SURVEY_EXPIRED`), `PUBLISHED → CLOSED` (`409 SURVEY_NOT_OPEN`), and `ANONYMOUS` duplicate guard (`409 ALREADY_SUBMITTED`) with 98/98 total automated tests passing (0 skipped).

### 3.2 Explicit Exclusions
1. **No Public Self-Registration or External Email Verification:** User accounts are provisioned via database seed scripts (`prisma/seed.ts`) reading secure environment variables.
2. **No Complex Skip / Branching Logic:** All respondents view and complete questions in sequential order.
3. **No External University SSO / SMS Integrations:** Authentication is self-contained using secure database sessions.
4. **No Post-Submission Response Editing or Retraction:** Once a response is submitted, it is permanent to protect statistical integrity.

---

## 4. Functional Requirements (FR)

| ID | Requirement Description (Observable Behavior) | Target Sprint |
| :--- | :--- | :---: |
| **FR-01** | **User Login & Session Creation:** The system shall authenticate users via email and password (`POST /api/auth/login`), verify credentials against `bcrypt` password hashes, create a database-backed session, and return a secure HTTP-only cookie (`pollipop_sid`). | Sprint 1 |
| **FR-02** | **Current User Retrieval & Logout:** The system shall return the authenticated user's profile (`GET /api/auth/me`) and allow session termination (`POST /api/auth/logout`), deleting the session from the database, clearing the cookie, and preventing cached browser back-navigation. | Sprint 1 |
| **FR-03** | **Health & Readiness Probes:** The system shall provide `GET /api/health` returning `200 { "status": "ok", "service": "Pollipop API", "timestamp": "..." }` and `GET /api/ready` executing `SELECT 1` on the database returning `200 { "status": "ready", "db": "connected" }` or `503 { "status": "not_ready" }`. | Sprint 1 |
| **FR-04** | **Create Draft Survey:** An `OWNER` can create a new survey (`POST /api/surveys`) specifying title, description, mode (`IDENTIFIED` or `ANONYMOUS`), optional future ISO-8601 `closesAt` deadline (`null` = manual close only; past/malformed → `400 VALIDATION_ERROR`), and at least one question. Initial state is set to `DRAFT`. | Sprint 1 (v1.1) |
| **FR-05** | **Sprint 1 Question Types Support:** The survey creation API shall accept `SINGLE_CHOICE` (2–10 options) and `RATING` (integer scale 1–5) questions with configurable `required: boolean` flags. | Sprint 1 |
| **FR-06** | **Publish Survey:** An `OWNER` can transition their own survey from `DRAFT` to `PUBLISHED` (`POST /api/surveys/:id/publish`), making it active for respondents. If `closesAt !== null && now >= closesAt`, publication is rejected with `409 Conflict` (`SURVEY_DEADLINE_PASSED`). | Sprint 1 (v1.1) |
| **FR-07** | **List Surveys by Role:** The system shall list surveys according to user role (`GET /api/surveys`): `OWNER` sees only their own surveys; `RESPONDENT` sees `PUBLISHED`/`CLOSED` surveys along with `questionCount`, `closesAt`, `isExpired`, `answered: boolean`, and `responseId: string \| null`. | Sprint 1 (v1.1) |
| **FR-08** | **Submit Validated Response:** A `RESPONDENT` can submit answers (`POST /api/surveys/:id/responses`). The system validates status, automatic deadline (`now >= closesAt` → `409 SURVEY_EXPIRED`), and all answers, recording participation and responses atomically in a single database transaction. | Sprint 1 (v1.1) |
| **FR-09** | **View Own Submitted Response:** In `IDENTIFIED` mode, a `RESPONDENT` can retrieve their submitted response details (`GET /api/responses/:id`). | Sprint 1 |
| **FR-10** | **View Survey Aggregate Summary:** The survey `OWNER` can retrieve server-computed statistical summaries (`GET /api/surveys/:id/summary`) including total respondents, choice counts/percentages, and rating mean/distribution. | Sprint 1 |
| **FR-11** | **Edit Draft Survey (Modify Only):** An `OWNER` can update their own survey's `title`, `description`, `mode`, `targetDepartment` (`""`/`"ALL"` normalized to `null`), future `closesAt`, and ordered `questions` (`PUT /api/surveys/:id`) atomically via `prisma.$transaction` strictly while `status === 'DRAFT'`. Attempts on `PUBLISHED`/`CLOSED` surveys return `409 SURVEY_NOT_DRAFT`; non-owners receive `403 FORBIDDEN`. Deletion (`DELETE`) is explicitly out of scope for `FR-11`. | Sprint 2 (v1.2) |
| **FR-12** | **Close Survey & Automatic Expiration (`closesAt`):** An `OWNER` can manually transition a survey from `PUBLISHED` to `CLOSED` (`POST /api/surveys/:id/close`) or configure an optional `closesAt` deadline enforced automatically at `now >= closesAt` (`409 SURVEY_DEADLINE_PASSED` on publish, `409 SURVEY_EXPIRED` on submission). | Sprint 1 (v1.1) |
| **FR-13** | **Anonymous Survey Mode, Cozy UI Real-Data Wiring & 24h In-App Reminder:** The system shall support `ANONYMOUS` surveys where participation is logged in `SurveyParticipation` to prevent duplicates while `Response.respondentId` remains strictly `null`, wire live `GET /api/surveys` data into the Cozy UI (`NoticeBoard`, `DeskCalendar` deadline pins, `CozyDeskScene` filtered mini-monitor while preserving answered survey history), and display an in-app 24-hour deadline reminder banner for unanswered `PUBLISHED` surveys expiring within 24 hours. | Sprint 1 / 2 (v1.2) |
| **FR-14** | **Department Eligibility Control:** An `OWNER` can restrict survey visibility and participation via `targetDepartment` (`null` = all departments, or specific code such as `"CPE"`, `"ECE"`, `"ISE"`, `"CRE"`). `GET /api/surveys` excludes mismatched surveys for `RESPONDENT` users; direct `GET /api/surveys/:id` or `POST /api/surveys/:id/responses` by an ineligible department returns `403 DEPARTMENT_INELIGIBLE`. | Sprint 2 (v1.2) |
| **FR-15** | **Extended Question Types (`MULTIPLE_CHOICE` & `SHORT_TEXT`):** The system shall support `MULTIPLE_CHOICE` questions (2–10 options, `Answer.selectedOptionIds TEXT[]`, duplicate `optionId` deduplication, cross-question validation, summary with `multiple_select: true` where percentages may exceed 100%) and `SHORT_TEXT` questions (trimmed max 1,000 chars, required non-whitespace validation, uniform PII-free `shortTextAnswers: { text }[]` summary across `IDENTIFIED` and `ANONYMOUS` modes). | Sprint 2 (v1.2) |
| **FR-16** | **Export Aggregate & Raw Results (CSV):** The owning `OWNER` can download aggregate summary (`type=summary`) and raw response (`type=raw`) CSV files via `GET /api/surveys/:id/export?type=summary\|raw` (`Content-Type: text/csv; charset=utf-8`, `Content-Disposition: attachment`). In `ANONYMOUS` mode, PII columns (`RespondentId`, `RespondentEmail`, `RespondentName`) are replaced by `"Anonymous #N"` with randomized row order. All exported cells apply formula-injection sanitization (`=`, `+`, `-`, `@` → `'` prefix) and RFC-4180 quoting/escaping. | Sprint 3 — Deliverable 2 Slice (v1.2) |

---

## 5. Business Rules (BR)

| ID | Business Rule Description | Enforced Layer | Target Sprint |
| :--- | :--- | :---: | :---: |
| **BR-01** | **Single Submission per Respondent:** A respondent may submit answers to a survey exactly once. Duplicate attempts shall be rejected with `409 Conflict` (`ALREADY_SUBMITTED`). Enforced in application logic and backed by database unique constraint `(surveyId, userId)` on `SurveyParticipation`. | Application & DB | Sprint 1 |
| **BR-02** | **Responses Allowed Only on Published & Unexpired Surveys:** Submitting responses to a survey in `DRAFT` status shall return `404 Not Found` (masking existence). Submitting responses to a manually `CLOSED` survey shall return `409 Conflict` (`SURVEY_NOT_OPEN`). Submitting responses to a `PUBLISHED` survey with `closesAt !== null && now >= closesAt` (exact boundary `>=`) shall return `409 Conflict` (`SURVEY_EXPIRED`) with zero database writes. | Application | Sprint 1 (v1.1) |
| **BR-03** | **One-Way Survey Lifecycle State Machine & Deadline Guard:** Survey states progress strictly forward: `DRAFT` → `PUBLISHED` → `CLOSED`. Any backward transition shall be rejected with `409 Conflict` (`INVALID_STATE_TRANSITION`). A survey must contain at least 1 question and must not have a passed `closesAt` deadline (`now >= closesAt` → `409 SURVEY_DEADLINE_PASSED`) to be published. | Application | Sprint 1 (v1.1) |
| **BR-04** | **Survey Ownership Isolation:** An `OWNER` can only view, edit, publish, close, or inspect summaries of surveys where `ownerId === currentUser.id`. Unauthorized access to another owner's survey shall return `403 Forbidden` (`FORBIDDEN`). | Application | Sprint 1 |
| **BR-05** | **Role Segregation:** `RESPONDENT` accounts are forbidden from creating, publishing, or inspecting survey summaries (`403 Forbidden`). `OWNER` accounts are forbidden from submitting survey responses (`403 Forbidden`). | Application | Sprint 1 |
| **BR-06** | **Cross-Response Privacy Restriction:** A `RESPONDENT` can only view their own submitted response (`respondentId === currentUser.id`). Attempting to view another user's response shall return `403 Forbidden` (`FORBIDDEN`). | Application | Sprint 1 |
| **BR-07** | **Draft Survey Visibility Restriction:** A `RESPONDENT` shall never see or access `DRAFT` surveys in listing or detail queries (`404 Not Found`). | Application | Sprint 1 |
| **BR-08** | **Question & Option Structural Constraints:** Titles must be 1–200 characters. A survey must have 1–50 questions. `SINGLE_CHOICE` and `MULTIPLE_CHOICE` questions must have 2–10 non-empty choices; `SHORT_TEXT` answers must not exceed 1,000 trimmed characters. Violations return `400 Bad Request` (`VALIDATION_ERROR`). | Application | Sprint 1 / 2 (v1.2) |
| **BR-09** | **Answer Completeness & Validity:** All questions marked `required: true` must be answered. Selected `optionId` / `selectedOptionIds` must belong to the respective question (repeated `selectedOptionIds` are deduplicated). `RATING` values must be integers 1–5; `SHORT_TEXT` required answers must be non-empty after trimming. Optional questions (`required: false`) may be omitted or blank without violating constraints. | Application & DB | Sprint 1 / 2 (v1.2) |
| **BR-10** | **Server-Side Aggregate Accuracy:** All summary statistics (and summary CSV exports) must be calculated server-side from committed database records. Ratings are computed to 2 decimal places; `MULTIPLE_CHOICE` percentages use `totalResponses` as denominator (`multiple_select: true`, sum may exceed 100%). Divisions by zero on unanswered optional questions return 0 or null cleanly. | Application | Sprint 1 / 2 / 3 (v1.2) |
| **BR-11** | **Immutability After Publication:** Once a survey transitions to `PUBLISHED` or `CLOSED`, questions and options cannot be added, edited, or deleted (`409 SURVEY_NOT_DRAFT` / `409 Conflict`). | Application | Sprint 1 / 2 (v1.2) |
| **BR-12** | **Department Eligibility Enforcement:** When `targetDepartment === null`, all authenticated `RESPONDENT` users are eligible. When `targetDepartment` is set (e.g., `"CPE"`), only respondents with matching `user.department` see the survey in `GET /api/surveys` and may access or submit it (`403 DEPARTMENT_INELIGIBLE` otherwise). | Application | Sprint 1 / 2 (v1.2) |
| **BR-13** | **True Anonymity Separation:** In `ANONYMOUS` mode, `respondentId` in the `Response` table must remain strictly `NULL`. Identity must never be correlated with answer records in storage, summary payloads (`shortTextAnswers`), or raw CSV exports (`Anonymous #N` with randomized row order). | Application & DB | Sprint 1 / 2 / 3 (v1.2) |

---

## 6. Non-Functional Requirements (NFR)

| ID | Category | Measurable Target | Practical Verification Method | Target Sprint |
| :--- | :--- | :--- | :--- | :---: |
| **NFR-01** | **Security (Auth, Session & Cache Security)** | Unauthenticated requests to protected endpoints must be rejected with `401 Unauthorized` 100% of the time. All protected endpoints must return `Cache-Control: no-store`. Frontend must detect `pageshow` history traversal and redirect to `/login` when session is invalid. | Verified via Supertest integration tests for `401` and cache headers, combined with Playwright E2E testing browser back navigation post-logout (`TEST-39`, `TEST-40`). | Sprint 1 |
| **NFR-02** | **Security (Password & Secret Hygiene)** | All stored passwords must be hashed using `bcrypt` (salt rounds ≥ 10). Plaintext passwords, connection strings, or private keys must never exist in Git commits or logs. | Unit/Integration tests verifying hash prefixes (`$2b$`) in database records and CI script verifying `.env.example` vs git index. | Sprint 1 |
| **NFR-03** | **Data Integrity & Concurrency** | Concurrent duplicate submissions by the same user on the same survey must result in exactly one recorded response (`201 Created`) and one conflict rejection (`409 Conflict`), with atomic rollback on errors. | Verified via database unique constraint `(surveyId, userId)` on `SurveyParticipation` and `Promise.all` concurrent API tests (`TEST-37`). | Sprint 1 |
| **NFR-04** | **Validation & Error Standards** | Invalid inputs must be caught by Zod schemas, returning `400 Bad Request` with structured dot-path error notations and clear error codes without leaking server stack traces. | Unit and boundary tests against Zod schemas and API payloads (`TEST-11`, `TEST-24`). | Sprint 1 |
| **NFR-05** | **Cloud-Readiness & Persistence** | All configuration must be loaded from environment variables (`PORT`, `DATABASE_URL`, `SESSION_SECRET`). Probes `/api/health` and `/api/ready` must respond in `< 500 ms`. Sessions must survive container restarts. | Verified via API integration tests (`TEST-07`, `TEST-08`, `TEST-69a`), Cloud Run deployment (`sda0ec11f`), and post-redeploy Cloud SQL durability checks. | Sprint 1, Lab 5 & Sprint 3 |

---

## 7. Assumptions, Design Decisions, and Resolved Questions

### 7.1 Assumptions
* **A-01 (Seeded Institutional Accounts):** Sprint 1 utilizes 4 synthetic university accounts seeded via `prisma/seed.ts`:
  - `owner1@pollipop.local` (Instructor A, Role: `OWNER`, Department: `"CPE"`)
  - `owner2@pollipop.local` (Instructor B, Role: `OWNER`, Department: `"ENV"`)
  - `student1@pollipop.local` (Student 1 / Friend, Role: `RESPONDENT`, Department: `"CPE"`)
  - `student2@pollipop.local` (Student 2 / User, Role: `RESPONDENT`, Department: `"ENV"`)
  Default seed password is read from `DEMO_USER_PASSWORD`.
* **A-02 (User Department Attribute):** The `User` model includes a `department` attribute from Sprint 1 to support Sprint 2 eligibility filtering without database schema restructuring.
* **A-03 (Single Role per Account):** Each user account is assigned exactly one institutional role (`OWNER` or `RESPONDENT`).
* **A-04 (Thai End-User UI):** End-user facing UI labels and client validation messages are presented in Thai to match domestic institutional context, while API contracts and internal codes use standard English.
* **A-08 (Idempotent Database Seeding):** The seed script uses `prisma.user.upsert` to allow repeated execution during automated CI/CD and Cloud Run container migrations.

### 7.2 Key Engineering Decisions (DEC)
* **DEC-01 (Domain Specialization):** Selected university course evaluation and feedback system (Theme 10) due to clear role delineation and natural extension into departmental eligibility.
* **DEC-02 (Database-Backed Session & Back-Button Protection):** Utilized database-persisted sessions (`Session` table) with `HTTP-only, SameSite=Lax` cookies, paired with `Cache-Control: no-store` headers and client `pageshow` guards. Ensures instant revocation and container restart resilience on Google Cloud Run.
* **DEC-03 (Sprint 1 Eligibility Scope):** In Sprint 1, all authenticated respondents can answer any published survey. Departmental restrictions are deferred to Sprint 2.
* **DEC-04 (Question Types & Optional Question Storage):** Sprint 1 focuses on `SINGLE_CHOICE` and `RATING` questions. In the `Answer` table, `optionId` and `ratingValue` are nullable to cleanly support optional questions (`required: false`).
* **DEC-05 (Participation and Response Separation):** Architected separate `SurveyParticipation` (participation tracking) and `Response` (answer storage) tables from Sprint 1. In `IDENTIFIED` mode, `Response.respondentId` is populated; in `ANONYMOUS` mode, it is set to `null`.
* **DEC-06 (Exposing `responseId` in Survey List):** `GET /api/surveys` for `RESPONDENT` includes `answered: boolean` and `responseId: string | null` (in `IDENTIFIED` mode) to enable clean navigation to submission reviews.
* **DEC-07 (Three-Tier Stack Architecture):** Standardized on `client/` (React + Vite + TypeScript) and `server/` (Node.js + Express + Prisma + PostgreSQL 16), ensuring 100% compatibility with Lab 5 Dockerization and Cloud Run.

### 7.3 Resolved Questions
| Question ID | Question | Resolution |
| :--- | :--- | :--- |
| **Q-01** | Can respondents inspect their submitted answers? | Yes, in `IDENTIFIED` mode via `GET /api/responses/:id`, with strict ownership protection (`403 Forbidden` for other users). |
| **Q-02** | Can owners edit survey questions after publishing? | Strictly forbidden (`BR-11`, `409 Conflict`) to protect statistical validity. |
| **Q-03** | What HTTP status code is returned when answering `DRAFT` vs `CLOSED` surveys? | `DRAFT` returns `404 Not Found` (masks existence); `CLOSED` returns `409 Conflict` (`SURVEY_NOT_OPEN`). |
| **Q-04** | How are health checks and seeds structured for Lab 5? | `GET /api/health` (liveness) and `GET /api/ready` (readiness with `SELECT 1`); seed script uses `upsert` (`A-08`). |
