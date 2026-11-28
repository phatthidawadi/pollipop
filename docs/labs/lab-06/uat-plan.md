# Lab 6: Sprint 1 UAT Plan & Safe Handoff Package (`docs/labs/lab-06/uat-plan.md`)

**Product:** Pollipop — University Review, Feedback, and Survey System (Theme 10)  
**Course:** CPE 334 Software Engineering (Semester 1/2026) — Lab 6 Part A  
**Product Team:** Team TH-024 (`No Mercy`)  
- **Student 1 (Owner / Author):** ภัทร์ธิดาวดี อุ่นคำ (Phatthidawadi Aunkham) — `67070505225` (`@phatthidawadi`)  
- **Student 2 (Collaborator / Reviewer):** ปทิตญา แก้ววิเชียร (Patitaya Kaewwichian) — `67070505220` (`@lmaybelgracel`)  

**Independent UAT Partner Team:** ทีม `แพรและแพรว` (`Pocket48`, `https://github.com/il0lk3/pocKet48`)  
- **Partner Tester 1:** นายธนาการ พหุลรัตน์ (`@Achikan`)  
- **Partner Tester 2:** นางสาวอชิรญา อินตา (`@il0lk3`)  

**Linked Issue:** Issue 19 (`#42`, label `lab6`)

---

## 1. Safe Handoff Metadata & Version Freeze Policy

### 1.1 Assessed Deployment & Baseline Version
| Field | Value |
| :--- | :--- |
| **Public Production URL** | `https://sda0ec11f-4d7hbszvwq-as.a.run.app` |
| **Pre-flight Health Probe** | `GET https://sda0ec11f-4d7hbszvwq-as.a.run.app/api/health` → `200 OK` (`{"status":"ok","service":"Pollipop API",...}`) |
| **Pre-flight DB Readiness Probe** | `GET https://sda0ec11f-4d7hbszvwq-as.a.run.app/api/ready` → `200 OK` (`{"status":"ready","db":"connected"}`) |
| **Repository URL (Public)** | `https://github.com/phatthidawadi/pollipop` |
| **Baseline Branch & Commit SHA** | `main` @ `049a2203620ef935fe1325a3ee471f57fa0235ec` (Final Lab 5 Release PR #41; serving Release 2 SPA bundle `index-D4qqVP1v.js` from `c32283750945d4d07e641868ee5d81e32b2f4888`) |
| **Deployed Cloud Run Revision** | `sda0ec11f-00007-ngv` (serving 100% traffic — [`Deploy demo` Run #45005493841](https://github.com/phatthidawadi/pollipop/actions/runs/45005493841)) |
| **GCP Infrastructure** | Project `cpe-se-course-2026` \| Region `asia-southeast1` \| Cloud Run Service `sda0ec11f` \| Cloud SQL PostgreSQL 16 `sda0ec11f-pg` |
| **Contract & Specification Reference** | [`docs/sprints/sprint-1/specification.md`](../../sprints/sprint-1/specification.md) & [`docs/sprints/sprint-1/contracts.md`](../../sprints/sprint-1/contracts.md) (`AC-01`–`AC-38`) |

> **Version Freeze Policy (Lab 6 Section 2):**  
> During active UAT execution by `Pocket48`, the Product Team (`No Mercy`) freezes deployments to `main` (`sda0ec11f`). No code or configuration change affecting the tested deployment will be deployed without notifying `Pocket48` in advance and recording the new commit SHA / Cloud Run revision.

### 1.2 Accepted-for-Test Sprint 1 Scope
Only the agreed **Sprint 1** functionality is in scope for UAT acceptance:
- **`S-01`**: Public liveness/readiness probes (`/api/health`, `/api/ready`) and idempotent seeded accounts.
- **`F-01`**: Email/password authentication (`POST /api/auth/login`), database-backed `HttpOnly` cookie session (`pollipop_sid`), role-based access control (`OWNER` vs. `RESPONDENT`), logout (`POST /api/auth/logout`), `Cache-Control: no-store`, and `pageshow` back-button guard.
- **`F-02`**: Survey creation (`SINGLE_CHOICE` with 2–10 options, `RATING` 1–5 scale, `required` flag, `IDENTIFIED` / `ANONYMOUS` mode), role-scoped survey listing, and lifecycle transitions (`DRAFT` → `PUBLISHED` → `CLOSED`).
- **`F-03`**: Validated single-submission response recording (`POST /api/surveys/:id/responses`), optional question skipping, and own response inspection (`GET /api/responses/:id` in `IDENTIFIED` mode).
- **`F-04`**: Owner-only aggregate summary dashboard (`GET /api/surveys/:id/summary`) with exact counts, percentages (2 decimals), and rating averages (2 decimals).
- **Out of Scope:** Sprint 2 / Sprint 3 features (e.g., open-ended text questions, CSV export, survey editing after publish, user self-registration).

### 1.3 Safe Test Accounts (Credentials Delivered Privately)
> **Security Hygiene Notice:** No real passwords, connection strings, or tokens are committed in this repository or included in any PDF. The Product Team delivers the passwords for the accounts below to `Pocket48` exclusively through private direct messaging.

| Account Label | Email | Role | Purpose in UAT |
| :--- | :--- | :---: | :--- |
| **Owner A** | `owner1@pollipop.local` | `OWNER` | Primary survey creator, publisher, closer, and summary viewer (`UAT-01`, `UAT-02`, `UAT-03`, `UAT-04`, `UAT-06`) |
| **Owner B** | `owner2@pollipop.local` | `OWNER` | Cross-owner isolation & unauthorized access verification (`UAT-03`) |
| **Respondent A** | `student1@pollipop.local` | `RESPONDENT` | Primary survey respondent, duplicate-vote & own-submission checks (`UAT-01`, `UAT-02`, `UAT-03`, `UAT-04`) |
| **Respondent B** | `student2@pollipop.local` | `RESPONDENT` | Cross-respondent isolation, required-field validation, closed-survey & anonymous mode checks (`UAT-02`, `UAT-03`, `UAT-06`) |

### 1.4 Data Setup, Execution Sequence & Cleanup / Reset Instructions
- **Pre-flight Check (Before starting):** Open `/api/health` and `/api/ready` and confirm both return HTTP `200 OK` (`db: "connected"`). Note that Cloud Run scales to zero when idle (`min-instances = 0`), so the very first request after idle time may take 5–8 seconds to cold-start.
- **Recommended Execution Order:**
  1. `UAT-05` *(Independent — unauthenticated)*
  2. `UAT-01` *(Creates & publishes synthetic survey `[UAT-01] ...`, records `student1`'s submission, and captures `surveyId` & `responseId`)*
  3. `UAT-04` *(Verifies Cloud SQL persistence of `UAT-01` data across Hard Refresh, Logout, Back-Button, and Re-Login)*
  4. `UAT-03` *(Verifies role/ownership isolation using `UAT-01`'s survey & response plus a fresh `DRAFT` survey)*
  5. `UAT-02` *(Tests creation validation, duplicate submission on `UAT-01`, missing required answer, and closes `UAT-01` to verify `CLOSED` rejection)*
  6. `UAT-06` *(Independent — creates & tests an `ANONYMOUS` survey)*
- **Reset / Cleanup:** Because Pollipop isolates each survey by unique ID and every UAT survey uses synthetic data prefixed with `[UAT-xx]`, no destructive database reset is needed to re-run tests. To re-run any case cleanly, create a new survey with a timestamped suffix (e.g., `[UAT-01-R2]`) and close prior UAT surveys when finished so they no longer accept responses.

---

## 2. Executable Sprint 1 UAT Cases (`UAT-01` – `UAT-06`)

### `UAT-01` — Normal Domain Journey: Survey Creation, Publishing, Validated Submission & Aggregate Summary
- **Category:** Normal Domain Journey (Required Category 1)
- **Linked Requirements / ACs:** `F-01`, `F-02`, `F-03`, `F-04` | `AC-01`, `AC-09`, `AC-14`, `AC-18`, `AC-20`, `AC-26`, `AC-27`, `AC-30`, `AC-34`
- **Purpose:** Verify the complete end-to-end Sprint 1 survey lifecycle across UI, API, and Cloud SQL PostgreSQL, including optional question skipping and exact aggregate math.
- **Roles:** `Owner A` (`owner1@pollipop.local`), `Respondent A` (`student1@pollipop.local`)
- **Preconditions:** Live service healthy (`/api/ready` → `200 OK`); tester starts logged out at `/login`.
- **Sequence / Independence:** Independent entry point; creates a fresh survey whose ID (`<UAT01_SURVEY_ID>`) and submission ID (`<UAT01_RESPONSE_ID>`) can be reused by `UAT-02`, `UAT-03`, and `UAT-04`.
- **Synthetic Inputs:**
  - Survey Title: `[UAT-01] Campus Study Space Feedback`
  - Description: `Synthetic UAT survey for Sprint 1 verification`
  - Mode: `IDENTIFIED`
  - Question 1 (`SINGLE_CHOICE`, `required: true`): `How often do you use campus study rooms?` — Options: `Daily`, `Weekly`, `Rarely`
  - Question 2 (`RATING`, `required: true`): `Overall satisfaction with lighting (1-5)`
  - Question 3 (`RATING`, `required: false` / Optional): `Optional: Air conditioning comfort (1-5)`
  - Respondent A Answers: Q1 = `Daily`, Q2 = `5`, Q3 = *(left blank / skipped)*
- **Numbered User Actions:**
  1. Navigate to `https://sda0ec11f-4d7hbszvwq-as.a.run.app/login` and sign in (**เข้าสู่ระบบ**) as `owner1@pollipop.local`.
  2. Confirm redirect to `/owner/surveys`, then click **`+ สร้างแบบสอบถามใหม่`** (`/owner/surveys/new`).
  3. Fill in the synthetic survey title, description, mode (`IDENTIFIED`), and the 3 questions above; submit the form.
  4. On `/owner/surveys`, verify the new survey appears with status `DRAFT` and **`ยังไม่มีผู้ตอบ`** (`0` responses). Record its `<UAT01_SURVEY_ID>`.
  5. Click **`เผยแพร่ (Publish)`** on `[UAT-01] Campus Study Space Feedback` and confirm status transitions to **`เปิดรับคำตอบ (PUBLISHED)`**.
  6. Click **`ออกจากระบบ`**, then sign in as `student1@pollipop.local`.
  7. On `/surveys`, locate `[UAT-01] Campus Study Space Feedback` (status badge: **`ยังไม่ได้ตอบ`**) and open it.
  8. Select `Daily` for Q1, `5` for Q2, leave optional Q3 blank, and click **`ส่งคำตอบแบบสอบถาม`**.
  9. On the confirmation screen / `/surveys` list, confirm the survey is now marked **`ตอบแล้ว`**, then click **`ตรวจสอบคำตอบของฉัน`** (`/responses/<UAT01_RESPONSE_ID>`). Record `<UAT01_RESPONSE_ID>`.
  10. Click **`ออกจากระบบ`**, sign back in as `owner1@pollipop.local`, and open **`ดูผลสรุป (Summary)`** (`/owner/surveys/<UAT01_SURVEY_ID>/summary`).
- **Expected Results:**
  - Step 1: Login succeeds (`200 OK`), redirects to `/owner/surveys`, displays `OWNER` role badge.
  - Step 3–4: Survey created (`201 Created`) with status `DRAFT` and response count `0`.
  - Step 5: Publish succeeds (`200 OK`); status changes to `PUBLISHED`.
  - Step 8: Submission succeeds (`201 Created`) even though optional Q3 is omitted (`AC-26`).
  - Step 9: Own submission page (`/responses/<UAT01_RESPONSE_ID>`) displays `Q1: Daily`, `Q2: 5`, and Q3 unanswered.
  - Step 10: Summary dashboard displays `totalResponses = 1`; Q1 shows `Daily: 1 (100.00%)`, `Weekly: 0 (0.00%)`, `Rarely: 0 (0.00%)`; Q2 shows `averageRating = 5.00` (`totalAnswered = 1`); optional Q3 shows `totalAnswered = 0` without division-by-zero errors (`AC-30`, `AC-34`).

---

### `UAT-02` — Business-Rule & Boundary Validation: Invalid Creation, Duplicate Vote, Required Fields & Closed Survey
- **Category:** Business-Rule / Boundary Case (Required Category 2)
- **Linked Requirements / ACs:** `F-02`, `F-03` | `AC-11`, `AC-12`, `AC-21`, `AC-22`, `AC-24`, `AC-25`, `AC-35`
- **Purpose:** Verify that invalid survey definitions, missing required answers, duplicate submissions, and submissions to `CLOSED` surveys are rejected with accurate errors and zero unintended database writes.
- **Roles:** `Owner A` (`owner1@pollipop.local`), `Respondent A` (`student1@pollipop.local`), `Respondent B` (`student2@pollipop.local`)
- **Preconditions:** Survey `<UAT01_SURVEY_ID>` from `UAT-01` is `PUBLISHED` and already answered by `student1@pollipop.local` (but NOT yet answered by `student2@pollipop.local`).
- **Sequence / Independence:** Run after `UAT-01`, `UAT-03`, and `UAT-04` (because Step 6 closes `<UAT01_SURVEY_ID>`).
- **Synthetic Inputs:**
  - Invalid Survey 1: Empty title `""`
  - Invalid Survey 2: Title `[UAT-02] Invalid Options`, `SINGLE_CHOICE` with only 1 option (`"Only One"`)
  - Incomplete Response (`student2`): Q1 = `Weekly`, Q2 (`required: true`) = *(omitted)*
- **Numbered User Actions:**
  1. Sign in as `owner1@pollipop.local` and click **`+ สร้างแบบสอบถามใหม่`** (`/owner/surveys/new`).
  2. Test invalid survey creation:
     - **Via UI:** Attempt to submit a survey with an empty title, and attempt to submit a `SINGLE_CHOICE` question with one of the option inputs left blank *(note: the UI intentionally hides the delete-option button when only 2 options remain)*.
     - **Via Browser DevTools Console (to directly verify the `< 2 options` API contract `AC-12` while logged in as `owner1`):** Run:
       ```js
       fetch('/api/surveys', {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         credentials: 'include',
         body: JSON.stringify({
           title: '[UAT-02] Invalid Options',
           mode: 'IDENTIFIED',
           questions: [{ text: 'Q1', type: 'SINGLE_CHOICE', required: true, options: ['Only One'] }]
         })
       }).then(async r => console.log(r.status, await r.json()));
       ```
  3. Click **`ออกจากระบบ`** and sign in as `student1@pollipop.local`.
  4. Attempt to submit `[UAT-01] Campus Study Space Feedback` a second time (via UI or direct URL `/surveys/<UAT01_SURVEY_ID>` / `POST /api/surveys/<UAT01_SURVEY_ID>/responses`).
  5. Click **`ออกจากระบบ`** and sign in as `student2@pollipop.local`. Open `/surveys/<UAT01_SURVEY_ID>`, select Q1 = `Weekly`, leave required Q2 blank, and click **`ส่งคำตอบแบบสอบถาม`**.
  6. Click **`ออกจากระบบ`**, sign in as `owner1@pollipop.local`, and click **`ปิดรับคำตอบ (Close)`** on `[UAT-01] Campus Study Space Feedback` (`เปิดรับคำตอบ (PUBLISHED)` → `ปิดรับคำตอบ (CLOSED)`). Verify **`ผู้ตอบแล้ว 1 คน`** (`responseCount = 1`).
  7. Click **`ออกจากระบบ`**, sign in as `student2@pollipop.local`, and attempt to open/submit `/surveys/<UAT01_SURVEY_ID>` now that it is **`ปิดรับคำตอบ (CLOSED)`**.
- **Expected Results:**
  - Step 2: Both UI validation checks block submission, and the DevTools `POST /api/surveys` call with 1 option returns HTTP `400 Bad Request` (`VALIDATION_ERROR`, `questions.0.options`); no invalid survey is created.
  - Step 4: Duplicate submission is blocked — UI prevents re-submission / shows completed state, and API rejects repeat `POST` with `409 Conflict` (`ALREADY_SUBMITTED`, `"คุณได้ส่งคำตอบสำหรับแบบสอบถามนี้ไปแล้ว"`).
  - Step 5: Missing required Q2 is rejected (`400 VALIDATION_ERROR`); no response or participation record is written.
  - Step 6: Survey transitions to `CLOSED` (`200 OK`); `responseCount` remains `1` (unchanged by rejected attempts).
  - Step 7: Submitting to a `CLOSED` survey is rejected (`409 Conflict`, `SURVEY_NOT_OPEN`, `"แบบสอบถามนี้ปิดรับคำตอบแล้ว"`), and total responses remain `1`.

---

### `UAT-03` — Forbidden Role, Cross-Owner & Cross-Respondent Access Control
- **Category:** Forbidden Role / Ownership Case (Required Category 3)
- **Linked Requirements / ACs:** `F-01`, `F-02`, `F-03`, `F-04` | `AC-05`, `AC-10`, `AC-16`, `AC-17`, `AC-19`, `AC-23`, `AC-28`, `AC-29`, `AC-32`, `AC-33`
- **Purpose:** Confirm strict RBAC and resource-ownership isolation so unauthorized users cannot view, mutate, or leak protected surveys or individual responses.
- **Roles:** `Owner A` (`owner1@pollipop.local`), `Owner B` (`owner2@pollipop.local`), `Respondent A` (`student1@pollipop.local`), `Respondent B` (`student2@pollipop.local`), and Anonymous (logged out)
- **Preconditions:** `<UAT01_SURVEY_ID>` (`PUBLISHED`, owned by `owner1`) and `<UAT01_RESPONSE_ID>` (owned by `student1`) exist from `UAT-01`.
- **Sequence / Independence:** Run after `UAT-01` and before `UAT-02` closes the survey.
- **Synthetic Inputs:**
  - Draft Survey (`owner1`): Title `[UAT-03] Confidential Draft`, 1 required `RATING` question (kept in `DRAFT`, NOT published). Record `<UAT03_DRAFT_ID>`.
- **Numbered User Actions:**
  1. As `owner1@pollipop.local`, create `[UAT-03] Confidential Draft` and leave it in `DRAFT` status. Record `<UAT03_DRAFT_ID>`.
  2. Attempt to directly open `/responses/<UAT01_RESPONSE_ID>` (or `GET /api/responses/<UAT01_RESPONSE_ID>`) as `owner1@pollipop.local`.
  3. Click **`ออกจากระบบ`** and sign in as `owner2@pollipop.local`.
  4. Verify `/owner/surveys` does NOT list `owner1`'s surveys. Navigate directly to `/owner/surveys/<UAT01_SURVEY_ID>/summary` and test `GET /api/surveys/<UAT01_SURVEY_ID>/summary` or `POST /api/surveys/<UAT03_DRAFT_ID>/publish` as `owner2`.
  5. Click **`ออกจากระบบ`** and sign in as `student1@pollipop.local`.
  6. Navigate directly to `/owner/surveys` and `/owner/surveys/<UAT01_SURVEY_ID>/summary`. Also verify `[UAT-03] Confidential Draft` does NOT appear on `/surveys` and `GET /api/surveys/<UAT03_DRAFT_ID>` is rejected.
  7. Click **`ออกจากระบบ`** and sign in as `student2@pollipop.local`.
  8. Navigate directly to `/responses/<UAT01_RESPONSE_ID>` (or `GET /api/responses/<UAT01_RESPONSE_ID>`) belonging to `student1`.
  9. Click **`ออกจากระบบ`** (Anonymous) and navigate directly to `/owner/surveys` and `/surveys`, and call `GET /api/auth/me`.
- **Expected Results:**
  - Step 2: `OWNER` cannot inspect individual responses (`403 Forbidden`); owners may only view aggregate summaries (`AC-29`).
  - Step 4: `owner2` sees only their own surveys (`AC-17`); accessing or mutating `owner1`'s survey/summary returns `403 Forbidden` (`AC-16`, `AC-32`), and `[UAT-03] Confidential Draft` remains `DRAFT`.
  - Step 6: `RESPONDENT` is denied owner pages/summary (`403 Forbidden` / redirected away, `AC-10`, `AC-33`) and `DRAFT` survey returns `404 Not Found` (`AC-19`).
  - Step 8: `student2` receives `403 Forbidden` (`AC-28`); none of `student1`'s answers are disclosed.
  - Step 9: Anonymous visitor is redirected to `/login` and `GET /api/auth/me` returns `401 Unauthorized` (`AC-05`).

---

### `UAT-04` — State, History, Cloud SQL Persistence & Post-Logout Back-Button Defense
- **Category:** State / History / Persistence Case (Required Category 4)
- **Linked Requirements / ACs:** `S-01`, `F-01`, `F-03`, `F-04` | `AC-04`, `AC-06`, `AC-08`, `AC-20`, `AC-27`, `AC-30`, `AC-38`
- **Purpose:** Confirm that survey records, submission status, and aggregate results persist durably in external Cloud SQL (`sda0ec11f-pg`) across hard refreshes and new sessions, and that logout invalidates sessions and blocks cached back-button views.
- **Roles:** `Respondent A` (`student1@pollipop.local`), `Owner A` (`owner1@pollipop.local`)
- **Preconditions:** `UAT-01` has completed (`student1` answered `[UAT-01] Campus Study Space Feedback`).
- **Sequence / Independence:** Run immediately after `UAT-01`.
- **Synthetic Inputs:** None (verifies persisted state from `UAT-01`).
- **Numbered User Actions:**
  1. Sign in as `student1@pollipop.local` and open `/surveys`, then click **`ตรวจสอบคำตอบของฉัน`** (`/responses/<UAT01_RESPONSE_ID>`).
  2. Perform a **Hard Refresh** (`Ctrl+Shift+R` / `F5`).
  3. Click **`ออกจากระบบ`** in the top navigation bar.
  4. Immediately click the browser **Back** button (`←`).
  5. Sign back in as `student1@pollipop.local` and check `/surveys` and `/responses/<UAT01_RESPONSE_ID>`.
  6. Click **`ออกจากระบบ`**, sign in as `owner1@pollipop.local`, open **`ดูผลสรุป (Summary)`** (`/owner/surveys/<UAT01_SURVEY_ID>/summary`), and perform a **Hard Refresh**.
- **Expected Results:**
  - Step 2: Session remains valid (`GET /api/auth/me` → `200 OK`); submitted answers (`Daily`, rating `5`) persist intact.
  - Step 3–4: Logout clears `pollipop_sid` and deletes the DB session (`AC-06`); pressing browser **Back** immediately redirects back to `/login` without displaying cached survey or response data (`AC-38`, `Cache-Control: no-store`).
  - Step 5: After re-login, `[UAT-01] Campus Study Space Feedback` still displays **`ตอบแล้ว`** and `/responses/<UAT01_RESPONSE_ID>` shows the exact persisted answers from Cloud SQL.
  - Step 6: Owner summary still shows `totalResponses = 1`, `Daily: 100.00%`, and `averageRating = 5.00` after hard refresh.

---

### `UAT-05` — Authentication Error Handling (Negative Login Checks)
- **Category:** Negative Authentication / Security Check (Supplemental)
- **Linked Requirements / ACs:** `F-01` | `AC-02`, `AC-03`
- **Purpose:** Verify that wrong passwords, non-existent emails, and empty/malformed credentials are rejected cleanly without creating a session.
- **Roles:** Anonymous (logged out)
- **Preconditions:** Tester is logged out at `https://sda0ec11f-4d7hbszvwq-as.a.run.app/login`.
- **Sequence / Independence:** Fully independent; may be executed first.
- **Synthetic Inputs:**
  - Case A (Wrong password): `owner1@pollipop.local` / `wrong-uat-password-123`
  - Case B (Unknown email): `unknown.uat@pollipop.local` / `any-password-123`
  - Case C (Empty password / malformed email): `not-an-email` / `""`
- **Numbered User Actions:**
  1. On `/login`, submit Case A (`owner1@pollipop.local` + `wrong-uat-password-123`).
  2. Submit Case B (`unknown.uat@pollipop.local` + `any-password-123`).
  3. Attempt Case C (malformed email or empty password).
  4. Verify via DevTools Network/Application tab that no `pollipop_sid` cookie was issued and `GET /api/auth/me` returns `401 Unauthorized`.
- **Expected Results:**
  - Step 1–2: Both return HTTP `401 Unauthorized` (`INVALID_CREDENTIALS`) and display a clear error alert on `/login`.
  - Step 3: Blocked by HTML5/Zod validation (`400 VALIDATION_ERROR`).
  - Step 4: No session cookie is created; user stays on `/login`.

---

### `UAT-06` — Anonymous Survey Privacy & Single-Submission Enforcement
- **Category:** Domain Privacy Rule (Supplemental)
- **Linked Requirements / ACs:** `F-02`, `F-03`, `F-04` | `AC-21`, `AC-36`
- **Purpose:** Verify that `ANONYMOUS` surveys record aggregate answers and prevent duplicate voting while decoupling individual respondent identity (`Response.respondentId = null`).
- **Roles:** `Owner A` (`owner1@pollipop.local`), `Respondent B` (`student2@pollipop.local`)
- **Preconditions:** Live service healthy.
- **Sequence / Independence:** Fully independent.
- **Synthetic Inputs:**
  - Survey Title: `[UAT-06] Anonymous Cafeteria Feedback`
  - Mode: `ANONYMOUS`
  - Question 1 (`RATING`, `required: true`): `Food cleanliness rating (1-5)`
  - Respondent B Answer: `4`
- **Numbered User Actions:**
  1. Sign in as `owner1@pollipop.local`, click **`+ สร้างแบบสอบถามใหม่`**, create `[UAT-06] Anonymous Cafeteria Feedback` with mode `ANONYMOUS` and Q1 above, then click **`เผยแพร่ (Publish)`**.
  2. Click **`ออกจากระบบ`** and sign in as `student2@pollipop.local`.
  3. Open `[UAT-06] Anonymous Cafeteria Feedback`, select rating `4`, and click **`ส่งคำตอบแบบสอบถาม`**.
  4. Return to `/surveys` and verify the survey shows **`ตอบแล้ว`** (with no individual **`ตรวจสอบคำตอบของฉัน`** link exposed because it is anonymous), then attempt to submit again.
  5. Click **`ออกจากระบบ`**, sign in as `owner1@pollipop.local`, and open **`ดูผลสรุป (Summary)`** for `[UAT-06] Anonymous Cafeteria Feedback`.
- **Expected Results:**
  - Step 3: Submission succeeds (`201 Created`).
  - Step 4: Repeat submission is blocked (`409 Conflict`, `ALREADY_SUBMITTED`) via `SurveyParticipation`, while individual identity is not linked (`responseId: null`, `AC-36`).
  - Step 5: Owner summary displays `totalResponses = 1` and `averageRating = 4.00` without exposing `student2`'s identity.

---

## 3. Defect Reporting & Acceptance Decision Handoff (`Pocket48` → `No Mercy`)

- **Exploratory Testing Encouraged:** In addition to executing `UAT-01`–`UAT-06`, `Pocket48` is welcome to perform exploratory checks (boundary inputs, invalid payloads, unauthorized route/API calls, unusual user actions) against the Sprint 1 scope.
- **How to Report Defects:** For any actual failure, please open a GitHub Issue directly on [`https://github.com/phatthidawadi/pollipop/issues`](https://github.com/phatthidawadi/pollipop/issues) (or notify us via our agreed chat channel) including:
  - Linked UAT Case ID / Sprint 1 AC, tested commit (`049a220`) & URL
  - Preconditions/inputs, numbered reproduction steps, expected vs. actual result, severity (with user-impact explanation), and screenshot/log evidence
- **Final Sprint 1 Acceptance Decision:** After initial UAT (and independent re-testing of any fixes), please record one explicit decision:
  - `Accepted`
  - `Accepted with explicitly documented minor limitations`
  - `Not Accepted`  
  along with both testers' names, tested release commit/revision, date, and reasons/conditions.
