# Lab 6: Defect Resolution & Automated RED/GREEN Regression Evidence (`docs/labs/lab-06/defect-resolution.md`)

**Product:** Pollipop — University Review, Feedback, and Survey System (Theme 10)  
**Course:** CPE 334 Software Engineering (Semester 1/2026) — Lab 6 Part D  
**Product Team:** Team TH-024 (`No Mercy`)  
- **Fix Owner (Author):** ปทิตญา แก้ววิเชียร (Patitaya Kaewwichian) — `67070505220` (`@lmaybelgracel`)  
- **Reviewer:** ภัทร์ธิดาวดี อุ่นคำ (Phatthidawadi Aunkham) — `67070505225` (`@phatthidawadi`)  

**Linked Tracking Issue:** Issue 22 (`#45`, label `lab6`)  
**Resolved Incoming UAT Defects:** [`#50`](https://github.com/phatthidawadi/pollipop/issues/50) (`DEF-P-01`), [`#51`](https://github.com/phatthidawadi/pollipop/issues/51) (`DEF-P-02`), [`#52`](https://github.com/phatthidawadi/pollipop/issues/52) (`DEF-P-03`)  
**Fix Branch:** `fix/lab6-uat-defects` (branched from `lab-6-staging` @ `421f60a`)

---

## 1. Version & Commit Traceability Table (Handout Section 4.2)

| Stage | Branch / Tag | Commit SHA | Description |
| :--- | :--- | :---: | :--- |
| **Assessed Sprint 1 Baseline (Defective)** | `main` | `049a220` | Deployed Cloud Run revision `sda0ec11f-00007-ngv` tested by Team `Pocket48` (`#50`, `#51`, `#52` reproduced here) |
| **Lab 6 Staging Before Fix** | `lab-6-staging` | `421f60a` | Includes Part A (`#42`), Part B/C Outgoing (`#43`), and Part C Incoming Triage (`#44`) |
| **RED Regression Test Commit** | `fix/lab6-uat-defects` | `cbaad3e` | Added `server/tests/lab6-uat-regressions.test.ts` (`REG-50`, `REG-51`, `REG-52`) — **3/3 FAILED** against untouched defective code |
| **GREEN Fix Commit** | `fix/lab6-uat-defects` | `d67e019` | Fixed `server/src/app.ts`, `server/src/routes/survey.routes.ts`, `client/src/surveyGuard.ts`, `client/src/App.tsx`, and added `REG-51-UI` in `client/src/App.test.ts` — **41/41 server tests & 8/8 client tests PASSED** |

---

## 2. RED Phase Evidence — Reproducing `#50`, `#51`, `#52` Against Defective Baseline (`cbaad3e`)

- **Tested Commit:** `cbaad3e` (zero application code modified; tests executed directly against baseline implementation from `049a220` / `421f60a`)
- **Command Executed (`2026-11-29 16:25 GMT+7`):**
  ```bash
  DATABASE_URL="postgresql://pollipop:<password>@localhost:5432/pollipop_test?schema=public" npm --prefix server test -- tests/lab6-uat-regressions.test.ts
  ```
  *(Executed locally against the isolated dev test DB; PostgreSQL 16 CI verification recorded in Section 4.1 below.)*
- **Test File & IDs:** `server/tests/lab6-uat-regressions.test.ts` (`REG-50`, `REG-51`, `REG-52`)
- **Counts:** `1 failed (1)` file | **`3 failed | 0 passed | 0 skipped (3)`**
- **Actual RED Assertion Output (`EV-D01`):**
  ```text
  ❯ tests/lab6-uat-regressions.test.ts (3 tests | 3 failed) 384ms
    × REG-50 (DEF-P-01 / Issue #50): GET /api/surveys includes numeric questionCount for both OWNER and RESPONDENT
      → AssertionError: expected undefined to be 3 // Object.is equality
    × REG-51 (DEF-P-02 / Issue #51): GET /api/surveys/:id exposes answered and responseId for RESPONDENT before and after submission
      → AssertionError: expected undefined to be false // Object.is equality
    × REG-52 (DEF-P-03 / Issue #52 / AC-02): POST /api/auth/login returns identical 401 error message for wrong password and unknown email
      → AssertionError: Expected: "อีเมลหรือรหัสผ่านไม่ถูกต้อง"
                        Received: "อีเมลหรือรหัสผ่านไม่ถูกต้อง หรือบัญชีถูกระงับการใช้งาน"

  Test Files  1 failed (1)
       Tests  3 failed (3)
  ```

---

## 3. Code Changes Implemented (`d67e019`)

| Defect / Issue | Files Modified | Summary of Fix |
| :--- | :--- | :--- |
| **`DEF-P-01` (`#50`)** | `server/src/routes/survey.routes.ts` | Added `_count: { select: { questions: true } }` to both `OWNER` and `RESPONDENT` queries in `GET /api/surveys` and returned `questionCount: s._count.questions` so survey cards render exact counts (`• 3 คำถาม`, `• 1 คำถาม`) instead of blank `•  คำถาม`. |
| **`DEF-P-02` (`#51`)** | `server/src/routes/survey.routes.ts`, `client/src/surveyGuard.ts`, `client/src/App.tsx`, `client/src/App.test.ts` | In `GET /api/surveys/:id` (`RESPONDENT` branch), queried `surveyParticipation` and own `response` to return `answered: boolean` and `responseId: string | null` (keeping `responseId: null` for `ANONYMOUS` surveys per `AC-36`). Added `getTakeSurveyLockState` in `client/src/surveyGuard.ts` and updated `TakeSurveyPage` in `client/src/App.tsx` to render a locked status notice (`data-testid="survey-locked-notice"`) instead of an interactive submission form when `answered === true` or `status === 'CLOSED'`. |
| **`DEF-P-03` (`#52`)** | `server/src/app.ts` | Unified line `82` of `POST /api/auth/login` (`!user || !user.isActive`) to return `'อีเมลหรือรหัสผ่านไม่ถูกต้อง'`, matching line `92` (`!passwordMatch`) so `401 INVALID_CREDENTIALS` responses are identical (`AC-02`). |

---

## 4. GREEN Phase & Full Regression Verification (`d67e019`)

### 4.1 Server Full Integration & Regression Suite (`EV-D02`)
- **Tested Commit:** `d67e019`
- **Command Executed (`2026-11-29 16:27 GMT+7`):**
  ```bash
  DATABASE_URL="postgresql://pollipop:<password>@localhost:5432/pollipop_test?schema=public" npm --prefix server test
  ```
- **PostgreSQL 16 CI Verification:** [`CI (Tests & Docker) / test-and-docker` Run `#46247854092`](https://github.com/phatthidawadi/pollipop/actions/runs/46247854092) — **`SUCCESS`** (41/41 PostgreSQL server integration tests, 8/8 client unit tests, production builds, and Docker image build passed on PR `#55`).
- **Actual GREEN Output:**
  ```text
  ✓ tests/lab6-uat-regressions.test.ts (3 tests) 406ms
  ✓ tests/probes.test.ts (3 tests) 642ms
  ✓ tests/summary.test.ts (9 tests) 505ms
  ✓ tests/responses.test.ts (11 tests) 496ms
  ✓ tests/surveys.test.ts (9 tests) 432ms
  ✓ tests/auth.test.ts (6 tests) 412ms

  Test Files  6 passed (6)
       Tests  41 passed | 0 failed | 0 skipped (41)
  ```

### 4.2 Client Unit Tests & Production Builds (`EV-D03`)
- **Tested Commit:** `d67e019`
- **Commands Executed (`2026-11-29 16:27 GMT+7`):**
  ```powershell
  npm --prefix client test
  npm --prefix client run build
  npm --prefix server run build
  ```
- **Actual GREEN Output:**
  ```text
  ✓ src/App.test.ts (8 tests) 3ms    # Includes REG-51-UI (DEF-P-02 / Issue #51)
  Test Files  1 passed (1)
       Tests  8 passed | 0 failed | 0 skipped (8)

  vite v6.4.6 building for production...
  ✓ 34 modules transformed.
  dist/assets/index-Cw_4IyOa.js   219.32 kB │ gzip: 66.34 kB
  ✓ built in 535ms

  > pollipop-server@1.0.0 build
  > tsc                              # 0 errors
  ```

---

## 5. Next Step (Peer Review, CI & Production Release)
- Open Fix PR (`fix/lab6-uat-defects` → `lab-6-staging`, `Closes #45`, `Addresses #50, #51, #52` — to be closed upon production deployment and partner retest in Issue `#46`) for `@phatthidawadi` to review and verify PostgreSQL CI (`test-and-docker`) passes.
- After merge into `lab-6-staging`, `@phatthidawadi` will execute **Issue 23 (`#46`)** to release to `main`, deploy the new Cloud Run revision, run smoke checks, and hand off to Team `Pocket48` for Independent Retest & final Sprint 1 acceptance sign-off.
