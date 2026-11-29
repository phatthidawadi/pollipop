# Lab 7 Part B: Production Release & Live Post-Deploy Verification (`docs/labs/lab-07/release-verification.md`)

**Product:** Pollipop — University Review, Feedback, and Survey System (Theme 10)  
**Course:** CPE 334 Software Engineering (Semester 1/2026) — Lab 7 Part B (Release & Post-Deploy Verification)  
**Team:** Team TH-024 (`No Mercy`)  
- **Author / Release Owner:** ภัทร์ธิดาวดี อุ่นคำ (Phatthidawadi Aunkham) — `67070505225` (`@phatthidawadi`)  
- **Peer Reviewer:** ปทิตญา แก้ววิเชียร (Patitaya Kaewwichian) — `67070505220` (`@lmaybelgracel`)  
**Linked Issue:** Issue 27 (`#61`, label `lab7`)  
**Release PR (`lab-7-staging` → `main`):** PR `#65` (Reviewed & approved by `@lmaybelgracel`, merged `2026-11-29 19:26:32 GMT+7`)

---

## 1. Deployed Release & Cloud Run Revision Metadata

| Field | Value |
| :--- | :--- |
| **Public Production URL** | `https://sda0ec11f-4d7hbszvwq-as.a.run.app` |
| **Previous Accepted Baseline (Lab 6)** | `main @ fe794183cd54d527b3fe5780e161293cc969cb7e` / Cloud Run Revision `sda0ec11f-00008-2pw` |
| **Maintained Lab 7 `main` Commit SHA** | `ab640f51cea82f6d45b45025a0d7ec318cda1399` (Merge PR `#65` of `lab-7-staging @ 8a64c47` into `main`) |
| **Deployed Cloud Run Revision** | **`sda0ec11f-00009-j6d`** (`100%` traffic in `cpe-se-course-2026` / `asia-southeast1`, deployed `2026-11-29 19:30:18 GMT+7`) |
| **GitHub Actions `CI (Tests & Docker)` Run** | Run `#46262283991` on `main @ ab640f51` — **`SUCCESS`** (`45/45` server tests, `9/9` client tests, builds & Docker) |
| **GitHub Actions `Deploy demo` Run** | Run `#46262284029` on `main @ ab640f51` — **`SUCCESS`** (verified image, Prisma migrate/seed job `sda0ec11f-migrate`, Cloud Run deploy) |
| **DB Schema / Migration Risk** | Zero new migrations (`Survey.closesAt DateTime?` already existed in `schema.prisma`); all existing Lab 5 / Lab 6 surveys (`closesAt = NULL`) preserved intact |

---

## 2. Automated Smoke Test (`EV-P01`)

- **Evidence ID:** `EV-P01` | **Tested Revision:** `sda0ec11f-00009-j6d` (`main @ ab640f51`) | **Time:** `2026-11-29 19:33 GMT+7`
- **Command:** `python deploy/smoke_test.py https://sda0ec11f-4d7hbszvwq-as.a.run.app`
- **Actual Output:**
```text
Running Pollipop smoke tests against: https://sda0ec11f-4d7hbszvwq-as.a.run.app
PASS: GET /api/health (HTTP 200, status=ok)
PASS: GET /api/ready (HTTP 200, db=connected)
PASS: GET / (HTTP 200, Pollipop SPA HTML served)
SKIP: Optional auth smoke check (SMOKE_EMAIL/SMOKE_PASSWORD not set)
All Pollipop smoke checks passed!
```

---

## 3. Live Post-Deployment Verification — Changed & Preserved Behaviors (`EV-P02` – `EV-P04`)

All live probes below were executed directly against `https://sda0ec11f-4d7hbszvwq-as.a.run.app` (`sda0ec11f-00009-j6d`, `main @ ab640f51`) during `2026-11-29 19:41–19:43 GMT+7` using synthetic test accounts (`owner1`, `owner2`, `student1`, `student2` — zero credentials stored in Git/logs/PDF).

### 3.1 Changed Behavior Checks (`CR-01: closesAt` Automatic Deadline — `EV-P02`)

| Check ID | Linked AC | Action Executed on `sda0ec11f-00009-j6d` | Expected Result | Observed Actual Result | Status |
| :--- | :---: | :--- | :--- | :--- | :---: |
| **LIVE-01** | `AC-39` | `owner1` calls `POST /api/surveys` with invalid calendar rollover `"2027-02-30T10:00:00Z"` and past timestamp (`now - 60s`) | Both return `400 VALIDATION_ERROR` | Both returned **`400 VALIDATION_ERROR`** (`rolloverStatus: 400`, `pastStatus: 400`) | **PASS** |
| **LIVE-02** | `AC-39`, `AC-42` | `owner1` creates `[LAB7-LIVE] Auto-Deadline Verification Survey` with real future `closesAt: "2026-11-29T12:41:31.994Z"` (`+18s`) and calls `POST /publish` | `201 Created` & `200 OK` with `closesAt` persisted and `isExpired: false` | Created `surveyId: cmx1tvke30009s6012np4klnl` (`201`, `isExpired: false`), published (`200`, `isExpired: false`) | **PASS** |
| **LIVE-03** | `AC-41` | Before deadline (`now < closesAt`), `student1` submits rating `5` to `cmx1tvke30009s6012np4klnl` | `201 Created` | Returned **`201 Created`** (`responseId: cmx1tvkla000ds601v82i4h0p`) | **PASS** |
| **LIVE-04** | `AC-41`, `AC-42` | Waited **real-time `20.085s`** until `now > 2026-11-29T12:41:31.994Z`; `student2` queries `GET /api/surveys/cmx1tvke30009s6012np4klnl` and submits `POST /responses`; `owner1` checks `GET /summary` | `GET` returns `isExpired: true, answered: false`; `POST` returns `409 SURVEY_EXPIRED`; `totalResponses` stays `1` (`0` DB writes) | `GET` → `200` (`isExpired: true, answered: false`); `POST` → **`409 SURVEY_EXPIRED`** (`"แบบสอบถามนี้หมดเวลารับคำตอบแล้ว"`); summary `totalResponses: 1` | **PASS** |
| **LIVE-05** | `AC-40` | `owner1` creates `DRAFT` (`cmx1tw0qa000js601lfpza3jy`) with `closesAt = now + 5s`, waits `6.5s`, then calls `POST /publish` | `409 SURVEY_DEADLINE_PASSED` | Returned **`409 SURVEY_DEADLINE_PASSED`** (`"ไม่สามารถเผยแพร่แบบสอบถามที่เลยกำหนดเวลาปิดรับคำตอบแล้วได้"`) | **PASS** |
| **LIVE-06** (`EV-P03`) | `AC-42` | **Live Browser UI Verification (Chromium):** Signed in as `student2@pollipop.local` and opened `/surveys/cmx1tvke30009s6012np4klnl` after expiry | Submission form locked/hidden; renders `data-testid="survey-locked-notice"` and expired deadline badge | Rendered badge `"หมดเวลารับคำตอบแล้ว (29 พ.ย. 2569 19:41)"` and locked notice `"แบบสอบถามนี้หมดเวลารับคำตอบแล้ว ..."` with zero active form inputs (`evidence/live-expired-ui-lock.png`) | **PASS** |

### 3.2 Preserved Sprint 1 Domain & Access Behavior Checks (`EV-P04`)

| Check ID | Linked AC | Action Executed on `sda0ec11f-00009-j6d` | Expected Result | Observed Actual Result | Status |
| :--- | :---: | :--- | :--- | :--- | :---: |
| **PRES-01** | `AC-09`, `AC-41` | `owner1` creates `[LAB7-LIVE] Preserved Null-Deadline Anonymous Survey` (`mode: ANONYMOUS`, `closesAt` omitted) | `closesAt: null`, `isExpired: false` | `anonClosesAt: null`, `anonIsExpired: false` | **PASS** |
| **PRES-02** | `AC-16`, `AC-19` | While `DRAFT`: `student1` calls `GET /api/surveys/:id`; `owner2` calls `GET /api/surveys/:id/summary` | `student1` → `404 NOT_FOUND`; `owner2` → `403 FORBIDDEN` | `rbacDraftStatus: 404`, `rbacOwner2SummaryStatus: 403` | **PASS** |
| **PRES-03** | `AC-20`, `AC-36` | Publish survey; `student1` submits `ANONYMOUS` response; `student1` inspects `GET /api/surveys/:id` | `201 Created`; `answered: true`, `responseId: null` (`AC-36` privacy preserved) | `anonSubmitStatus: 201`, `anonDetailAnswered: true`, `anonDetailResponseId: null` | **PASS** |
| **PRES-04** | `AC-22`, `AC-35` | `owner1` manually calls `POST /close`; `student2` attempts `POST /responses` | `close` → `200 OK`; submit → `409 SURVEY_NOT_OPEN` (distinct from `SURVEY_EXPIRED`) | `closeStatus: 200`, `closedSubmitStatus: 409`, `closedSubmitCode: "SURVEY_NOT_OPEN"` | **PASS** |

---

## 4. Visual UI Evidence (`EV-P03`)

![Live Cloud Run Expired Survey UI Lock](evidence/live-expired-ui-lock.png)
- **Evidence ID:** `EV-P03` | **Action:** Signed in as `student2@pollipop.local` on `https://sda0ec11f-4d7hbszvwq-as.a.run.app/surveys/cmx1tvke30009s6012np4klnl` (`2026-11-29 19:43 GMT+7`, Cloud Run revision `sda0ec11f-00009-j6d` / `main @ ab640f51`).
- **Expected & Actual:** Expired deadline badge and locked notice (`data-testid="survey-locked-notice"`) displayed cleanly with submission form hidden.

---

## 5. Governance Note (Preserving Assessed Production Revision)

Per Lab 7 Section 3.2 & 4.2, `main` remains at **`ab640f51cea82f6d45b45025a0d7ec318cda1399`** (`sda0ec11f-00009-j6d`) as the assessed production release. This post-deploy verification record (and subsequent Part C/D `Issue #62` documentation) merges into `lab-7-staging` so `.github/workflows/deploy.yml` does not overwrite the verified Cloud Run revision.
