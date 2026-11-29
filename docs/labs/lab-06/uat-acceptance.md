# Lab 6: Pollipop Production Release, Partner Retest & Final Sprint 1 UAT Acceptance (`docs/labs/lab-06/uat-acceptance.md`)

**Product:** Pollipop — University Review, Feedback, and Survey System (Theme 10)  
**Course:** CPE 334 Software Engineering (Semester 1/2026) — Lab 6 Part D (Product Team Sign-Off)  
**Product Team:** Team TH-024 (`No Mercy`)  
- **Release Owner (Author):** ภัทร์ธิดาวดี อุ่นคำ (Phatthidawadi Aunkham) — `67070505225` (`@phatthidawadi`)  
- **Reviewer:** ปทิตญา แก้ววิเชียร (Patitaya Kaewwichian) — `67070505220` (`@lmaybelgracel`)  

**Independent UAT Partner Team:** ทีม `แพรและแพรว` (`Pocket48`, `https://github.com/il0lk3/pocKet48`)  
- **Sign-Off Testers:** นายธนาการ พหุลรัตน์ (`67070505217`, `@il0lk3`), นางสาวอชิรญา อินตา (`67070505229`, `@Achikan`)  

**Linked Issue:** Issue 23 (`#46`, label `lab6`)

---

## 1. Corrected Production Deployment & Post-Deploy Smoke Verification

Following peer-reviewed resolution of `#50`, `#51`, `#52` in Fix **PR #55** (`RED cbaad3e` → `GREEN d67e019`), **Release PR #56** (`lab-6-staging` → `main`) passed `CI (Tests & Docker) / test-and-docker`, was approved by `@lmaybelgracel`, and merged into `main`, triggering automated deployment via `.github/workflows/deploy.yml`:

| Field | Value |
| :--- | :--- |
| **Public Production URL** | `https://sda0ec11f-4d7hbszvwq-as.a.run.app` |
| **Release PR (`lab-6-staging` → `main`)** | [`PR #56`](https://github.com/phatthidawadi/pollipop/pull/56) (Reviewed & approved by `@lmaybelgracel`) |
| **Corrected `main` Commit SHA** | `fe794183cd54d527b3fe5780e161293cc969cb7e` |
| **Deployed Cloud Run Revision** | `sda0ec11f-00008-2pw` (serving `100%` traffic in `cpe-se-course-2026` / `asia-southeast1`) |
| **GitHub Actions `Deploy demo` Run** | [`#46249104374`](https://github.com/phatthidawadi/pollipop/actions/runs/46249104374) — **`SUCCESS`** (`2026-11-29 16:47–16:50 GMT+7`) |
| **Post-Deploy Smoke Test (`EV-A01`)** | `python3 deploy/smoke_test.py https://sda0ec11f-4d7hbszvwq-as.a.run.app` → **`All Pollipop smoke checks passed!`** (`/api/health` `200`, `/api/ready` `200 db=connected`, `/` SPA HTML `200`) |

---

## 2. Independent Retest Results by Partner Team `Pocket48` (`EV-A02`)

Team `Pocket48` (`@il0lk3` & `@Achikan`) independently re-tested all 3 resolved defects and affected Sprint 1 regression paths on **`main @ fe794183cd54d527b3fe5780e161293cc969cb7e`** / **`sda0ec11f-00008-2pw`** during **`2026-11-29 17:09 – 17:17 GMT+7`** and recorded public verification comments directly on each GitHub Issue:

| Defect ID | GitHub Issue | Retest Tester (`Pocket48`) | Time (`GMT+7`) | Observed Independent Retest Result on `fe794183` / `sda0ec11f-00008-2pw` | Verdict & Issue Status |
| :--- | :---: | :--- | :--- | :--- | :---: |
| **`DEF-P-01`** | [`#50`](https://github.com/phatthidawadi/pollipop/issues/50#issuecomment-7254352953) | `@il0lk3` | `17:11–17:13` | `GET /api/surveys` (`200 OK`) returns numeric `questionCount`; every card across `/owner/surveys` and `/surveys` renders exact counts (`• 3 คำถาม`, `• 1 คำถาม`, `• 6 คำถาม`) with zero blank placeholders. | **PASS** *(Closed)* |
| **`DEF-P-02`** | [`#51`](https://github.com/phatthidawadi/pollipop/issues/51#issuecomment-7254354404) | `@il0lk3` | `17:13–17:16` | Verified 4 scenarios: (1) Already-answered `ANONYMOUS` (`student2`) returned `answered: true, responseId: null` (`AC-36` preserved) & locked UI with `คุณได้ส่งคำตอบสำหรับแบบสอบถามนี้ไปแล้ว` and zero form controls/response link; (2) `CLOSED` survey (`student2`) locked UI immediately with `แบบสอบถามนี้ปิดรับคำตอบแล้ว`; (3) Already-answered `IDENTIFIED` (`student1`) returned `answered: true, responseId: cmx19u3gp000js601c8j3b89u`, locked form & showed `ตรวจสอบคำตอบของฉัน`; (4) RBAC regression: `DRAFT` → `404 NOT_FOUND`, owner summary → `403 FORBIDDEN`. | **PASS** *(Closed)* |
| **`DEF-P-03`** | [`#52`](https://github.com/phatthidawadi/pollipop/issues/52#issuecomment-7254355900) | `@il0lk3` *(verifying `@Achikan`'s `UAT-05`)* | `17:11` | Both wrong password (`owner1@pollipop.local`) and nonexistent email (`nonexistent-retest@pollipop.local`) on `POST /api/auth/login` returned byte-for-byte identical HTTP `401` JSON: `{"error":{"code":"INVALID_CREDENTIALS","message":"อีเมลหรือรหัสผ่านไม่ถูกต้อง"}}` (`content-length: 134`). | **PASS** *(Closed)* |

---

## 3. Official Final Sprint 1 UAT Acceptance Decision (for **Pollipop**)

- **Final Sprint 1 UAT Acceptance Decision:** **`Accepted`**
- **Assessed Product & Scope:** **Pollipop** — Sprint 1 Scope (`S-01`, `F-01`–`F-04`, `AC-01`–`AC-38`; no Sprint 2/3 features included)
- **Accepted Release Version:** `main` @ `fe794183cd54d527b3fe5780e161293cc969cb7e` | Cloud Run Revision **`sda0ec11f-00008-2pw`** | URL: `https://sda0ec11f-4d7hbszvwq-as.a.run.app`
- **Decision Date:** `2026-11-29`
- **Independent UAT Sign-Off Testers (Team `Pocket48` / `แพรและแพรว`):**
  - **Thanakorn Pahunrat** (`67070505217`, `@il0lk3`)
  - **Achiraya Inta** (`67070505229`, `@Achikan`)
- **Conditions / Known Limitations:** **None (`0` open defects, `0` known limitations)** — All 6 UAT flows (`UAT-01`–`UAT-06`), all 3 reported defects (`#50`, `#51`, `#52`), and targeted regression checks (`AC-36` anonymous privacy, `UAT-03` RBAC `403`/`404`, `/api/health`, `/api/ready`) passed on `sda0ec11f-00008-2pw`.
