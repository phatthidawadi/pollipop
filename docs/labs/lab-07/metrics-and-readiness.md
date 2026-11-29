# Lab 7 Parts C & D: Objective Engineering Metrics, Release Readiness & Retrospective (`docs/labs/lab-07/metrics-and-readiness.md`)

**Product:** Pollipop — University Review, Feedback, and Survey System (Theme 10)  
**Course:** CPE 334 Software Engineering (Semester 1/2026) — Lab 7 Parts C (15 Points) & D (10 Points)  
**Team:** Team TH-024 (`No Mercy`)  
- **Author / Parts C & D Owner:** ปทิตญา แก้ววิเชียร (Patitaya Kaewwichian) — `67070505220` (`@lmaybelgracel`)  
- **Peer Reviewer:** ภัทร์ธิดาวดี อุ่นคำ (Phatthidawadi Aunkham) — `67070505225` (`@phatthidawadi`)  
**Linked Issue:** Issue 28 (`#62`, label `lab7`)  
**Repository:** `https://github.com/phatthidawadi/pollipop` (Public)  
**Assessed Production Release:** `main @ ab640f51cea82f6d45b45025a0d7ec318cda1399` / Cloud Run Revision **`sda0ec11f-00009-j6d`** (`https://sda0ec11f-4d7hbszvwq-as.a.run.app`)  
**Snapshot Timestamp:** `2026-11-29 19:52 GMT+7`

---

## 1. Part C — Five Objective Dated Engineering Metrics (`15 Points`)

### 1.1 Master Metrics Summary Table (`M-01` – `M-05`)

All five metrics strictly scope to `phatthidawadi/pollipop` (zero unrelated repositories mixed in) and state exact observation windows, numerators/denominators for derived percentages, and reconcilable source tables below.

| Metric ID | Metric Name | Definition & Scope (`phatthidawadi/pollipop`) | Observation Window / Snapshot (`GMT+7`) | Observed Value | Source / Evidence ID |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **M-01** | **Completed Lab 7 Issues** | GitHub Issues labeled `lab7` closed during Lab 7 execution (excluding duplicates/cancelled). | `2026-11-29 18:22–19:52` | **`3 / 4` (`75.0%`)** completed; `0` duplicates; `0` cancelled; `1` open (`#62` Part C/D) | §1.2 Table `SRC-01` |
| **M-02** | **Merged Lab 7 PRs** | Pull Requests labeled `lab7` merged into `lab-7-staging` or `main` after peer review. | `2026-11-29 18:30–19:52` | **`4 / 4` (`100.0%`)** merged (`3` → `lab-7-staging`, `1` → `main`) | §1.2 Table `SRC-02` |
| **M-03** | **Automated Test Results** | Passed / failed / skipped counts across Server PostgreSQL 16 integration (`7` suites) + Client unit (`1` suite) on the assessed release commit. | Snapshot `2026-11-29 19:26` (`main @ ab640f51`, Run `#46262283991`) | **`54 / 54` (`100.0%`)** passed, `0` failed, `0` skipped (`45` server + `9` client) | §1.2 Table `SRC-03` (`EV-B03`, `EV-B04`) |
| **M-04** | **UAT & Maintenance Defect Status** | Incoming Sprint 1 UAT + Lab 7 maintenance defects opened vs. resolved (*resolved* = reviewed fix PR merged + regression test passing in CI + verified on live Cloud Run). | `2026-11-29 14:39–19:52` (Lab 6–7 maintenance lifecycle) | **`3` opened, `3` resolved (`100.0%`, `3/3`), `0` open** (`0` new Lab 7 defects) | §1.2 Table `SRC-04` |
| **M-05** | **CI & Deploy Run Outcomes** | Completed `CI (Tests & Docker)` and `Deploy demo` GitHub Actions runs across Lab 7 branches (`docs/lab7-*`, `feat/lab7-*`, `lab-7-staging`, `main @ ab640f51`). | `2026-11-29 18:30–19:52` | **`13 / 13` (`100.0%`)** succeeded (`12` CI + `1` Deploy demo), `0` failed, `0` cancelled | §1.2 Table `SRC-05` |

---

### 1.2 Embedded Reconcilable Source Tables (`SRC-01` – `SRC-05`)

#### `SRC-01` — Lab 7 Issues (`M-01`: `3/4` closed, `0` duplicates, `0` cancelled)

| Issue ID | Title (Abbreviated) | Assignee | Status at `19:52` | Closed Timestamp (`GMT+7`) | Category |
| :---: | :--- | :--- | :---: | :--- | :--- |
| `#59` | Issue 25: Part A Change Request (`CR-01`), Impact Analysis & Contract `v1.1` | `@phatthidawadi` | `closed` | `2026-11-29 18:47:28` | Completed |
| `#60` | Issue 26: Part B Automated RED Tests, `closesAt` GREEN & Regression | `@lmaybelgracel` | `closed` | `2026-11-29 19:09:22` | Completed |
| `#61` | Issue 27: Part B Production Release (`main`), Cloud Run Deploy & Live Checks | `@phatthidawadi` | `closed` | `2026-11-29 19:51:41` | Completed |
| `#62` | Issue 28: Part C & D Objective Metrics, Readiness Checklist & Retrospective | `@lmaybelgracel` | `open` | *(in progress)* | Active |

#### `SRC-02` — Merged Lab 7 Pull Requests (`M-02`: `4/4` merged)

| PR ID | Head → Base | Linked Issue | Peer Review History | Merged Timestamp (`GMT+7`) |
| :---: | :--- | :---: | :--- | :--- |
| `#63` | `docs/lab7-change-impact-contract` → `lab-7-staging` | `#59` | `@lmaybelgracel`: `CHANGES_REQUESTED` → `APPROVED` | `2026-11-29 18:45:07` |
| `#64` | `feat/lab7-closes-at` → `lab-7-staging` | `#60` | `@phatthidawadi`: `CHANGES_REQUESTED` → `APPROVED` | `2026-11-29 19:09:06` |
| `#65` | `lab-7-staging` → `main` | `#61` | `@lmaybelgracel`: `CHANGES_REQUESTED` → `APPROVED` | `2026-11-29 19:26:32` |
| `#66` | `docs/lab7-release-verification` → `lab-7-staging` | `#61` | `@lmaybelgracel`: `APPROVED` | `2026-11-29 19:51:20` |

#### `SRC-03` — Automated Test Suite Breakdown on `main @ ab640f51` (`M-03`: `54/54` passed, `0` failed, `0` skipped)

- **Commands Executed in CI Run `#46262283991` (PostgreSQL 16):** `npm --prefix server test` (`vitest run`) and `npm --prefix client test` (`vitest run`)
- **Server Suites (`45 / 45`):** `auth.test.ts` (`6`), `probes.test.ts` (`3`), `surveys.test.ts` (`9`), `responses.test.ts` (`11`), `summary.test.ts` (`9`), `lab6-uat-regressions.test.ts` (`3`), `lab7-closes-at.test.ts` (`4`) — **`0` failed, `0` skipped**.
- **Client Suite (`9 / 9`):** `client/src/App.test.ts` (`8` existing Sprint 1/Lab 6 + `1` new `TEST-44-UI` expired guard) — **`0` failed, `0` skipped**.

#### `SRC-04` — Defect Status (`M-04`: `3` opened, `3` resolved, `0` open)

| Defect ID | Severity | Summary | Resolution Evidence | Status at `19:52` |
| :---: | :---: | :--- | :--- | :---: |
| `#50` (`DEF-P-01`) | Minor | `GET /api/surveys` omitted `questionCount` | Fixed in PR `#55` (`REG-50`); preserved on `ab640f51` | `Resolved / Closed` |
| `#51` (`DEF-P-02`) | Minor | `/surveys/:id` remained interactive when answered/closed | Fixed in PR `#55` (`REG-51`); extended in PR `#64` (`EXPIRED`) | `Resolved / Closed` |
| `#52` (`DEF-P-03`) | Minor | Login `401` message differed for unknown email vs. wrong password | Fixed in PR `#55` (`REG-52`); preserved on `ab640f51` | `Resolved / Closed` |

#### `SRC-05` — Completed Lab 7 CI & Deployment Runs (`M-05`: `13/13` `SUCCESS`, `0` failed, `0` cancelled)

| Run ID | Workflow | Branch / Commit | Outcome | Timestamp (`GMT+7`) |
| :---: | :--- | :--- | :---: | :--- |
| `#46257557346` | `CI (Tests & Docker)` | `docs/lab7-change-impact-contract @ bbff4e42` | `success` | `2026-11-29 18:30:22` |
| `#46258461661` | `CI (Tests & Docker)` | `docs/lab7-change-impact-contract @ bd7e4915` | `success` | `2026-11-29 18:41:11` |
| `#46258777939` | `CI (Tests & Docker)` | `lab-7-staging @ c21b6a0c` | `success` | `2026-11-29 18:45:09` |
| `#46259476294` | `CI (Tests & Docker)` | `feat/lab7-closes-at @ ada2f46c` | `success` | `2026-11-29 18:53:43` |
| `#46260508503` | `CI (Tests & Docker)` | `feat/lab7-closes-at @ 328b99e0` | `success` | `2026-11-29 19:06:06` |
| `#46260762349` | `CI (Tests & Docker)` | `lab-7-staging @ 3da44152` (push) | `success` | `2026-11-29 19:09:09` |
| `#46260972123` | `CI (Tests & Docker)` | `lab-7-staging @ 3da44152` (PR `#65`) | `success` | `2026-11-29 19:11:34` |
| `#46261950338` | `CI (Tests & Docker)` | `lab-7-staging @ 8a64c474` (push) | `success` | `2026-11-29 19:22:44` |
| `#46261956442` | `CI (Tests & Docker)` | `lab-7-staging @ 8a64c474` (PR `#65`) | `success` | `2026-11-29 19:22:48` |
| `#46262283991` | `CI (Tests & Docker)` | `main @ ab640f51` | `success` | `2026-11-29 19:26:34` |
| `#46262284029` | `Deploy demo` | `main @ ab640f51` (`sda0ec11f-00009-j6d`) | `success` | `2026-11-29 19:26:34` |
| `#46263869519` | `CI (Tests & Docker)` | `docs/lab7-release-verification @ 06ff1666` | `success` | `2026-11-29 19:44:50` |
| `#46264428661` | `CI (Tests & Docker)` | `lab-7-staging @ ad0cbc06` | `success` | `2026-11-29 19:51:23` |

---

### 1.3 Evidence-Based Interpretation (`≤ 100 Words`)

Although all 54/54 automated tests and 13/13 completed Lab 7 CI/deployment runs passed with 0 open defects, two evidence-backed risks remain: peer reviews had to catch strict ISO-8601 calendar-rollover and cross-document version drift manually before merge, and `deploy/smoke_test.py` skipped optional authenticated login verification (`EV-P01`) because `SMOKE_EMAIL`/`SMOKE_PASSWORD` were unset locally. Before Final Release (Deliverable 3), `@phatthidawadi` will configure `SMOKE_EMAIL`/`SMOKE_PASSWORD` in the GitHub Actions `demo` environment to achieve 0 skipped smoke checks, and `@lmaybelgracel` will add a PR checklist enforcing SRS/SDS/Contract/Traceability version alignment.

*(Word count: `81` words — strictly within the `100`-word limit.)*

---

## 2. Part D — Release Readiness Checklist, Technical Debt & Retrospective (`10 Points`)

### 2.1 Release Readiness Checklist (Maintained Sprint 1 Scope Only)

> **Overall Verdict for Maintained Sprint 1 Scope (`F-01`–`F-04`, `S-01`, and `CR-01 closesAt`):** **`READY`**  
> *Scope Clarification:* This `READY` declaration covers **only** the maintained Sprint 1 baseline plus approved change `CR-01` deployed on `main @ ab640f51` / Cloud Run `sda0ec11f-00009-j6d`. It is **not** a claim that later-sprint features (`FR-11`, `FR-14`, `FR-15`, `FR-16`) are complete.

| Checklist Item | Status | Objective Evidence / Notes | Owner / Next Action (If Outstanding) |
| :--- | :---: | :--- | :--- |
| **Submitted / Deployed Version** | **PASS** | `main @ ab640f51cea82f6d45b45025a0d7ec318cda1399` deployed to Cloud Run **`sda0ec11f-00009-j6d`** (`100%` traffic, `Deploy demo` `#46262284029`). | None — frozen as assessed Lab 7 release. |
| **Defects by Severity & Status** | **PASS** | `0` Critical, `0` Major, `0` Minor open defects (`#50`, `#51`, `#52` resolved & regression-protected; `0` new defects found in live checks). | None. |
| **Automated Test Results** | **PASS** | `54 / 54` passed (`45` server PostgreSQL 16 + `9` client Vitest), `0` failed, `0` skipped (`CI` `#46262283991`). | None. |
| **Live Post-Deploy User/API Checks** | **PASS (with 1 disclosed skip)** | `10 / 10` live checks passed (`LIVE-01`–`LIVE-06` + `PRES-01`–`PRES-04`, screenshot `EV-P03`). In `EV-P01` (`smoke_test.py`), `/api/health`, `/api/ready`, and `/` passed while optional auth check reported `SKIP` because `SMOKE_EMAIL`/`SMOKE_PASSWORD` were unset locally. | `@phatthidawadi` to set `SMOKE_EMAIL`/`SMOKE_PASSWORD` in GitHub Actions `demo` environment before Final Release. |
| **Technical Debt Reviewed** | **PASS** | `3` bounded technical debt items logged in §2.2 (clearly separated from defects; none block maintained Sprint 1 correctness). | Tracked for Final Release (Deliverable 3). |
| **Configuration & Secrets Hygiene** | **PASS** | Zero passwords, tokens, service-account keys, or `.env` files in Git history, logs, or PDF; keyless WIF authentication used in `deploy.yml`. | Maintain `.gitignore` & secret review on future PRs. |
| **Documentation & Run Instructions** | **PASS** | `docs/srs.md`, `docs/system-sds.md`, `docs/sprints/sprint-1/contracts.md`, and `docs/traceability.md` all aligned to `v1.1`; Lab 7 evidence in `docs/labs/lab-07/`. | `@lmaybelgracel` to add cross-doc checklist before Deliverable 3. |
| **Deployment & Smoke Status** | **PASS** | Multi-stage Docker build, `sda0ec11f-migrate` job, Cloud Run rollout (`sda0ec11f-00009-j6d`), and `smoke_test.py` all succeeded (`#46262284029`). | None. |

---

### 2.2 Technical Debt Register (Distinct from Defects)

Technical debt items below represent deferred engineering improvements that do **not** violate current `v1.1` Sprint 1 specifications (all known functional defects are `0` open in `SRC-04`).

| Debt ID | Item | Engineering Impact | Priority | Disposition / Concrete Action |
| :---: | :--- | :--- | :---: | :--- |
| **TD-01** | Optional authenticated login check in `deploy/smoke_test.py` is skipped when `SMOKE_EMAIL`/`SMOKE_PASSWORD` are unset (`EV-P01`). | Post-deploy smoke test verifies health, DB readiness, and SPA HTML, but does not automatically verify `/api/auth/login` on every run unless env vars are configured. | **Medium** | `@phatthidawadi` will configure low-privilege synthetic `SMOKE_EMAIL`/`SMOKE_PASSWORD` in GitHub Actions `demo` environment before Deliverable 3. |
| **TD-02** | `TakeSurveyPage` evaluates `isExpired` at page load without a live client-side countdown timer while a respondent holds the form open past `closesAt`. | If a survey expires mid-fill, the form stays visible until submit, where the server safely rejects with `409 SURVEY_EXPIRED` and displays the Thai error banner (correctness intact, minor UX lag). | **Low** | `@lmaybelgracel` will add a lightweight client-side expiry timer/refresh in Sprint 3 UI polish (Deliverable 3). |
| **TD-03** | Local Windows developer workstations can drift to a SQLite-generated Prisma client while CI & Cloud Run use PostgreSQL 16 (`schema.prisma`). | Local test runs require explicit `DATABASE_URL` alignment and rely on GitHub Actions PostgreSQL 16 CI as the authoritative verification gate. | **Low** | Document standard Docker Compose local PostgreSQL 16 command in `README.md` before Deliverable 3 (`@lmaybelgracel`). |

---

### 2.3 Three Brief Retrospective Answers

1. **What helped:** Enforcing a strict Spec-First → Peer Review → RED → GREEN sequence with substantive `Request Changes` reviews on PRs `#63`, `#64`, and `#65` caught real edge cases (non-ISO/rollover dates like `2027-02-30` and cross-document SRS/Traceability drift) before anything reached `main`.
2. **What hurt:** Maintaining five overlapping specification documents (`SRS`, `System-SDS`, `Contracts`, `Traceability`, `change-impact`) manually caused minor version/link drift across two review cycles, and running `smoke_test.py` without `SMOKE_EMAIL`/`SMOKE_PASSWORD` left one optional check skipped.
3. **What will change for the final release:** Before Deliverable 3, `@phatthidawadi` will enable authenticated `SMOKE_EMAIL`/`SMOKE_PASSWORD` in the GitHub Actions `demo` environment, and `@lmaybelgracel` will add a pre-PR documentation consistency checklist so cross-file version alignment is verified in a single pass.

---

## 3. Submission Governance Tables (Lab 7 Section 4.2)

### 3.1 Version & Traceability Table

| Milestone / Stage | Git Commit SHA | Branch / PR | Cloud Run Revision | Explanation & Scope Separation |
| :--- | :--- | :--- | :--- | :--- |
| **Accepted Sprint 1 Baseline (Lab 6)** | `fe794183` | `main` (PR `#56`) | `sda0ec11f-00008-2pw` | Accepted by Partner Team `Pocket48` (`0` open defects); also the exact **pre-change implementation** (`0` intervening Sprint 2/3 code commits). |
| **Part A: Contract `v1.1` & Impact Review** | `c21b6a0` | `lab-7-staging` (PR `#63`) | `sda0ec11f-00008-2pw` | Spec-only + CI branch trigger (`bbff4e4` → `bd7e491` → merge `c21b6a0`); reviewed & approved before any test or code commit. |
| **Part B: RED Automated Tests** | `0188881` | `feat/lab7-closes-at` | `sda0ec11f-00008-2pw` | Added `server/tests/lab7-closes-at.test.ts` (`4/4` failed cleanly on pre-change code). |
| **Part B: GREEN Fix & Review Follow-Up** | `4127ca3` → `328b99e` → `3da4415` | `lab-7-staging` (PR `#64`) | `sda0ec11f-00008-2pw` | Bounded `CR-01` implementation + strict ISO-8601 fix (`54/54` tests passing); zero DB migrations and zero unrelated Sprint 2/3 changes. |
| **Part B: Accepted Lab 7 Production Release** | **`ab640f51`** | **`main`** (PR `#65` merging `8a64c47`) | **`sda0ec11f-00009-j6d`** | Legitimate merge commit of `lab-7-staging @ 8a64c47` into `main`; deployed via `Deploy demo` `#46262284029` (`SUCCESS`). |
| **Post-Deploy Verification & Part C/D Docs** | `ad0cbc0` *(+ `#62` PR)* | `lab-7-staging` (PR `#66`, `#67`) | `sda0ec11f-00009-j6d` | Documentation-only PRs target `lab-7-staging` so assessed production `main @ ab640f51` / `sda0ec11f-00009-j6d` remains unchanged. |

### 3.2 Team Contribution Table (`50 / 50` Split)

| Team Member | Student ID & GitHub | Owned Lab 7 Deliverables | Peer Reviews Performed |
| :--- | :--- | :--- | :--- |
| **ภัทร์ธิดาวดี อุ่นคำ** (Phatthidawadi Aunkham) | `67070505225` (`@phatthidawadi`) | **Part A (`#59` / PR `#63`):** `CR-01`, Impact Analysis, `SRS`/`System-SDS`/`Contracts`/`Traceability` `v1.1`, CI trigger; **Part B Release (`#61` / PR `#65`, `#66`):** `main` release, Cloud Run `sda0ec11f-00009-j6d` deploy, `smoke_test.py` & live post-deploy checks (`LIVE-01`–`06`, `PRES-01`–`04`, `EV-P03`). | Substantive review (`CHANGES_REQUESTED` → `APPROVED`) on **PR `#64`** (`#60`) and **PR `#67`** (`#62`). |
| **ปทิตญา แก้ววิเชียร** (Patitaya Kaewwichian) | `67070505220` (`@lmaybelgracel`) | **Part B Code (`#60` / PR `#64`):** RED tests (`0188881`), GREEN backend/frontend implementation (`4127ca3`, `328b99e`), full regression (`54/54`), `red-green-evidence.md`; **Parts C & D (`#62` / PR `#67`):** 5 objective metrics, ≤100-word interpretation, readiness checklist, technical debt, retrospective, and final self-contained Lab 7 PDF. | Substantive reviews (`CHANGES_REQUESTED` → `APPROVED`) on **PR `#63`** (`#59`), **PR `#65`** (`#61`), and `APPROVED` on **PR `#66`** (`#61`). |

### 3.3 AI-Use Declaration & Known Limitations

- **AI-Use Declaration:** Both teammates used AI coding assistants (Antigravity / Gemini) to help draft test cases, refactor Zod ISO-8601 validation, audit cross-document consistency across Markdown specifications, and format the self-contained PDF report. All architectural decisions (`CR-01` scope, exact boundary `now >= closesAt`), GitHub PR reviews, CI/CD executions, Cloud Run deployment, and live post-deploy verification outputs were reviewed, executed, and verified directly by the two students.
- **Known Limitations:** (1) `deploy/smoke_test.py` optional authenticated login step was skipped in `EV-P01` when `SMOKE_EMAIL`/`SMOKE_PASSWORD` were unset locally (`TD-01`), though authenticated login/submission flows were verified live in `EV-P02`–`EV-P04`; (2) `TakeSurveyPage` does not live-poll expiry while open without reload (`TD-02`), relying on server-side `409 SURVEY_EXPIRED` enforcement; (3) Sprint 2/3 backlog features (`FR-11`, `FR-14`, `FR-15`, `FR-16`) remain out of scope for Lab 7 Sprint 1 maintenance.
