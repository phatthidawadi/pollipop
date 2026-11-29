# Lab 6: Incoming UAT Defect Triage & Disposition (`docs/labs/lab-06/defect-triage.md`)

**Product:** Pollipop — University Review, Feedback, and Survey System (Theme 10)  
**Course:** CPE 334 Software Engineering (Semester 1/2026) — Lab 6 Part C Incoming  
**Product Team:** Team TH-024 (`No Mercy`)  
- **Triage Owner (Author):** ภัทร์ธิดาวดี อุ่นคำ (Phatthidawadi Aunkham) — `67070505225` (`@phatthidawadi`)  
- **Reviewer:** ปทิตญา แก้ววิเชียร (Patitaya Kaewwichian) — `67070505220` (`@lmaybelgracel`)  

**Independent UAT Partner Team:** ทีม `แพรและแพรว` (`Pocket48`, `https://github.com/il0lk3/pocKet48`)  
- **Reporters:** นายธนาการ พหุลรัตน์ (`@il0lk3`), นางสาวอชิรญา อินตา (`@Achikan`)  

**Assessed Baseline Release:** `main` @ `049a2203620ef935fe1325a3ee471f57fa0235ec` | Cloud Run Revision: `sda0ec11f-00007-ngv` | URL: `https://sda0ec11f-4d7hbszvwq-as.a.run.app`  
**Linked Issue:** Issue 21 (`#44`, label `lab6`)

---

## 1. Triage Summary & Disposition Policy

Following independent UAT execution of [`docs/labs/lab-06/uat-plan.md`](./uat-plan.md) (`UAT-01` – `UAT-06`) by Team `Pocket48`, our repository received **3 genuine UAT findings** (`#50`, `#51`, `#52`), all reproduced directly against the live baseline `049a220` (`sda0ec11f-00007-ngv`) and cross-checked against [`docs/sprints/sprint-1/contracts.md`](../../sprints/sprint-1/contracts.md).

| Metric | Count | Details |
| :--- | :---: | :--- |
| **Total Incoming Findings** | **3** | `#50` (`DEF-P-01`), `#51` (`DEF-P-02`), `#52` (`DEF-P-03`) |
| **Accepted Defects** | **3** | All 3 reproduced and verified against Sprint 1 contracts (`F-01`, `F-02`, `F-03`) |
| **Duplicates / Not-Defect / Enhancements** | **0** | None dismissed or relabeled |
| **Critical / Major (Release-Blocking)** | **0** | Core domain workflows, RBAC, and Cloud SQL data integrity all passed |
| **Minor (Scheduled for Fix)** | **3** | All 3 Minor defects accepted for full RED → GREEN resolution in **Issue 22 (`#45`)** so Pollipop achieves clean `Accepted` sign-off with zero known limitations |

> **No-Special-Exercise Determination:** Because independent UAT identified 3 legitimate, reproducible Sprint 1 defects (`#50`, `#51`, `#52`), the team will execute the standard Lab 6 Part D workflow (RED automated regression tests → GREEN fixes → full regression suite → PR review → CI/CD deployment → independent partner retest) on these real defects rather than using a synthetic Special Exercise.

---

## 2. Incoming UAT Findings Triage Table (Handout Section 3.3)

| Finding ID | GitHub Issue | Reporter (`Pocket48`) | Linked Case / Sprint 1 AC | Classification | Severity & User Impact | Assigned Owner | Fix Status | Disposition |
| :--- | :---: | :--- | :--- | :---: | :--- | :---: | :---: | :--- |
| **`DEF-P-01`** | [`#50`](https://github.com/phatthidawadi/pollipop/issues/50) | `@il0lk3`, `@Achikan` | `UAT-01`, `UAT-03`, `UAT-04`, `UAT-06` (`F-02` / `AC-17`, `AC-18`) | **Accepted defect** | **Minor** — Every survey card on `/owner/surveys` and `/surveys` renders a blank count (`•  คำถาม`), preventing users from gauging survey length before opening it; no data loss or workflow blockage. | `@lmaybelgracel` (Issue `#45`) | `Triaged / Ready for Fix` | **Fix in Lab 6 (`Issue #45`)** — Add `questionCount` to `GET /api/surveys` for both `OWNER` and `RESPONDENT` responses. |
| **`DEF-P-02`** | [`#51`](https://github.com/phatthidawadi/pollipop/issues/51) | `@il0lk3`, `@Achikan` | `UAT-02` Steps 4 & 7, `UAT-06` Step 4 (`F-03` / `AC-21`, `AC-22`, `AC-36`) | **Accepted defect** | **Minor** — Backend strictly blocks duplicate (`409 ALREADY_SUBMITTED`) and closed (`409 SURVEY_NOT_OPEN`) submissions with zero invalid DB writes, but `/surveys/:id` renders an interactive form until Submit, causing wasted user effort. | `@lmaybelgracel` (Issue `#45`) | `Triaged / Ready for Fix` | **Fix in Lab 6 (`Issue #45`)** — Return `answered` & `responseId` in `GET /api/surveys/:id` for `RESPONDENT` and render a clear status notice with locked/hidden submission controls when `answered === true` or `status === 'CLOSED'`. |
| **`DEF-P-03`** | [`#52`](https://github.com/phatthidawadi/pollipop/issues/52) | `@Achikan` | `UAT-05` (`F-01` / `AC-02` *(401 `INVALID_CREDENTIALS`)*) | **Accepted defect** | **Minor** — Both wrong-password and unknown-email login attempts return `401 INVALID_CREDENTIALS`, but differing Thai error text subtly leaks whether an email exists in the database. | `@lmaybelgracel` (Issue `#45`) | `Triaged / Ready for Fix` | **Fix in Lab 6 (`Issue #45`)** — Unify the `401 INVALID_CREDENTIALS` error message in `POST /api/auth/login` to the identical generic string `"อีเมลหรือรหัสผ่านไม่ถูกต้อง"` for both branches. |

---

## 3. Code-Level Reproduction & Root-Cause Verification

All 3 findings were reproduced and traced to exact source lines on baseline commit `049a2203620ef935fe1325a3ee471f57fa0235ec`:

### 3.1 `DEF-P-01` (Issue [`#50`](https://github.com/phatthidawadi/pollipop/issues/50)) — Blank Question Count (`•  คำถาม`)
- **Verified Root Cause:**
  - Frontend interfaces in [`client/src/App.tsx`](../../../client/src/App.tsx) (lines `543` and `1148`) declare `questionCount: number` and render `<span>{s.questionCount} คำถาม</span>` on `/owner/surveys` (line `776`) and `/surveys` (line `1303`).
  - Backend [`server/src/routes/survey.routes.ts`](../../../server/src/routes/survey.routes.ts) (`GET /api/surveys`, lines `95`–`149`) queries `_count.responses` for `OWNER` and participations/responses for `RESPONDENT`, but omits `_count: { select: { questions: true } }` and never includes `questionCount` in the JSON payload.
- **Planned Fix & Regression Test (Issue `#45`):**
  - **RED Test:** Add integration assertion in server tests verifying `GET /api/surveys` returns numeric `questionCount` matching `questions.length` for both `OWNER` and `RESPONDENT` roles (fails against `049a220` where `questionCount` is `undefined`).
  - **GREEN Fix:** Include `_count: { select: { questions: true } }` in both `OWNER` and `RESPONDENT` queries in `survey.routes.ts` and expose `questionCount: s._count.questions`.

### 3.2 `DEF-P-02` (Issue [`#51`](https://github.com/phatthidawadi/pollipop/issues/51)) — Interactive Form Rendered on Already-Answered / `CLOSED` `/surveys/:id`
- **Verified Root Cause:**
  - Backend [`server/src/routes/survey.routes.ts`](../../../server/src/routes/survey.routes.ts) (`GET /api/surveys/:id`, lines `162`–`220`) returns the raw `survey` record for `RESPONDENT` without querying `participations`/`responses` to attach `answered: boolean` and `responseId: string | null`.
  - Frontend [`client/src/App.tsx`](../../../client/src/App.tsx) (`Take Survey Page`, lines `1360`–`1627`; form rendering & submit button at lines `1490`–`1622`) renders interactive radio/rating controls and an enabled **`ส่งคำตอบแบบสอบถาม`** button (`line 1616`) regardless of `survey.status === 'CLOSED'` or prior participation, only surfacing the backend `409 Conflict` error after submission.
- **Planned Fix & Regression Test (Issue `#45`):**
  - **RED Test:** Add server integration test asserting `GET /api/surveys/:id` for a `RESPONDENT` returns `answered: true` (and `responseId` in `IDENTIFIED` mode, `null` in `ANONYMOUS` mode) after submission, plus client unit test verifying `/surveys/:id` displays a clear status banner and disables/hides submission controls when `answered === true` or `status === 'CLOSED'`.
  - **GREEN Fix:** Annotate `answered` & `responseId` in `GET /api/surveys/:id` for `RESPONDENT` and guard the form UI in `client/src/App.tsx` with clear Thai notices for both `CLOSED` and already-answered states (including a link to **`ตรวจสอบคำตอบของฉัน`** when `responseId` exists).

### 3.3 `DEF-P-03` (Issue [`#52`](https://github.com/phatthidawadi/pollipop/issues/52)) — Differing `401` Login Error Messages (`UAT-05`)
- **Verified Root Cause:**
  - In [`server/src/app.ts`](../../../server/src/app.ts), `POST /api/auth/login` returns `"อีเมลหรือรหัสผ่านไม่ถูกต้อง หรือบัญชีถูกระงับการใช้งาน"` when `!user || !user.isActive` (line `82`), but returns `"อีเมลหรือรหัสผ่านไม่ถูกต้อง"` when `!passwordMatch` (line `92`).
- **Planned Fix & Regression Test (Issue `#45`):**
  - **RED Test:** Add integration test asserting that `POST /api/auth/login` with an existing email + wrong password and with an unknown email both return HTTP `401`, `code: 'INVALID_CREDENTIALS'`, and byte-for-byte identical `error.message` (fails against `049a220`).
  - **GREEN Fix:** Unify line `82` of `server/src/app.ts` to return `"อีเมลหรือรหัสผ่านไม่ถูกต้อง"`, matching line `92`.

---

## 4. Handoff to Resolution Phase (`Issue 22 / #45`)

- All 3 incoming GitHub Issues (`#50`, `#51`, `#52`) have been labeled `lab6` and `bug` and assigned for unified resolution in **Issue 22 (`#45`)** by `@lmaybelgracel` (reviewed by `@phatthidawadi`).
- Once fixed via RED → GREEN tests, peer-reviewed, merged into `lab-6-staging`, and released to `main` via **Issue 23 (`#46`)**, the new commit SHA and Cloud Run revision will be handed back to Team `Pocket48` for independent re-testing and final Sprint 1 acceptance sign-off.
