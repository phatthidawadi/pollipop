# Lab 6: Master Summary, Version Traceability & Submission Index (`docs/labs/lab-06/lab6-summary.md`)

**Course:** CPE 334 Software Engineering (Semester 1/2026) — Lab 6: Independent UAT & Defect Management  
**Product Team (Our Team):** Team TH-024 (`No Mercy`) — **Pollipop** (Theme 10: Review, Feedback, and Survey System)  
- **Student 1:** ภัทร์ธิดาวดี อุ่นคำ (Phatthidawadi Aunkham) — `67070505225` (`@phatthidawadi`)  
- **Student 2:** ปทิตญา แก้ววิเชียร (Patitaya Kaewwichian) — `67070505220` (`@lmaybelgracel`)  
- **Repository:** `https://github.com/phatthidawadi/pollipop` (Public)  
- **Live URL:** `https://sda0ec11f-4d7hbszvwq-as.a.run.app`

**Independent UAT Partner Team:** ทีม `แพรและแพรว` (`Pocket48`) — Personal Money and Expense Logging System  
- **Partner Student 1:** นายธนาการ พหุลรัตน์ (Thanakorn Pahunrat) — `67070505217` (`@il0lk3`)  
- **Partner Student 2:** นางสาวอชิรญา อินตา (Achiraya Inta) — `67070505229` (`@Achikan`)  
- **Partner Repository:** `https://github.com/il0lk3/pocKet48` (Public)  
- **Partner Live URL:** `https://s90606c10-4d7hbszvwq-as.a.run.app`

---

## 1. Master Contents & Evidence Index (Parts A – D | Handout Section 4 & 4.2)

| Lab 6 Part | Points | Role | Repository Artifact | Evidence IDs | Outcome Summary |
| :--- | :---: | :--- | :--- | :--- | :--- |
| **Part A: UAT Preparation & Handoff** | 20 | Product Team (`Pollipop`) | [`uat-plan.md`](./uat-plan.md) (`Issue #42` / `PR #49`) | `UAT-01`–`UAT-06` | 6 executable Sprint 1 UAT cases (all 4 required categories + 2 supplemental), frozen baseline `049a220` / `sda0ec11f-00007-ngv`, safe private credential handoff (0 secrets in Git/PDF). |
| **Part B: Independent Execution** | 25 | UAT Team (`Pocket48`) | [`partner-uat-results.md`](./partner-uat-results.md) (`Issue #43` / `PR #53`) | `EV-01`–`EV-08` | Both teammates executed `UAT-01`–`UAT-05` + `EXP-P1`–`P3` & `EXP-01`–`14` on `Pocket48` `lab5-final` (`298cfa7` / `s90606c10-00008-c2z`) with 5 Chromium screenshots & live probes. |
| **Part C: Defect Reporting & Triage** | 20 | Both Roles | Outgoing: [`partner-uat-results.md`](./partner-uat-results.md)<br>Incoming: [`defect-triage.md`](./defect-triage.md) (`Issue #44` / `PR #54`) | Outgoing: `DEF-01`–`06` (`#89`–`#94`)<br>Incoming: `DEF-P-01`–`03` (`#50`–`#52`) | Reported 6 reproducible defects on `Pocket48` (2 Major, 4 Minor → Initial `Not Accepted`). Triaged 3 incoming `Pollipop` findings (`#50`, `#51`, `#52`) as `Accepted defect` (`Minor`), all scheduled for fix. |
| **Part D: Resolution & Independent Retest** | 35 | Both Roles | Our Fix: [`defect-resolution.md`](./defect-resolution.md) (`Issue #45` / `PR #55`)<br>Our Release & Sign-Off: [`uat-acceptance.md`](./uat-acceptance.md) (`Issue #46` / `PR #56`)<br>Partner Retest: [`partner-retest-signoff.md`](./partner-retest-signoff.md) (`Issue #47` / `PR #57`) | `EV-D01`–`EV-D03`, `EV-A01`–`EV-A02`, `EV-R01`–`EV-R05` | **Pollipop:** RED (`cbaad3e`) → GREEN (`d67e019`, 41/41 server + 8/8 client) → Deployed `fe794183` / `sda0ec11f-00008-2pw` → Partner Retest **3/3 PASS** → Final Decision **`Accepted`**.<br>**Pocket48:** Pair Retest on `482ab69` / `s90606c10-00010-6lm` **6/6 PASS** → Final Decision **`Accepted`**. |

---

## 2. Short Version & Commit Traceability Table (Handout Section 4.2)

### 2.1 Pollipop (`phatthidawadi/pollipop`)
| Stage | Branch / PR | Commit SHA | Deployed Cloud Run Revision | Purpose & Merge-Commit Note |
| :--- | :--- | :---: | :---: | :--- |
| **Sprint 1 Baseline (Assessed / Defective)** | `main` (`PR #41`) | `049a220` | `sda0ec11f-00007-ngv` | Frozen Lab 5 release handed off to `Pocket48`; `#50`, `#51`, `#52` reproduced here. |
| **RED Regression Tests** | `fix/lab6-uat-defects` (`PR #55`) | `cbaad3e` | *(staging/local)* | Added `REG-50`, `REG-51`, `REG-52` in `server/tests/lab6-uat-regressions.test.ts` — **3/3 FAILED** against untouched baseline. |
| **GREEN Fixes & Client Guard** | `fix/lab6-uat-defects` (`PR #55`) | `d67e019` | *(staging/local)* | Fixed `#50`, `#51`, `#52` + added `REG-51-UI` — **41/41 server + 8/8 client PASSED**; CI `test-and-docker` green (`#46247854092` on `d67e019`; `#46248268919` on final head `7315c5b` of `PR #55`). |
| **Corrected `main` Release (Accepted)** | `main` (`Release PR #56`) | `fe794183` | `sda0ec11f-00008-2pw` | Merge commit of `lab-6-staging` into `main` (includes `cbaad3e` + `d67e019` + Lab 6 docs); deployed via `Deploy demo` Run `#46249104374`; **Accepted** by `Pocket48`. |

### 2.2 Partner Application (`il0lk3/pocKet48`)
| Stage | Tag / Branch | Commit SHA | Cloud Run Revision | UAT Decision |
| :--- | :--- | :---: | :---: | :---: |
| **Initial Sprint 1 Baseline** | `lab5-final` | `298cfa7` | `s90606c10-00008-c2z` | **`Not Accepted`** (`DEF-01` & `DEF-02` Major + 4 Minor reported in `#89`–`#94`) |
| **Corrected Release** | `main` (`PR #95`, `PR #97`) | `482ab69` | `s90606c10-00010-6lm` | **`Accepted`** (`6/6` defects verified fixed + Sprint 1 regressions passed) |

---

## 3. Team Contribution Table (Strict 50% / 50% Pair Allocation)

| Team Member | Owned Lab 6 Issues (`lab6`) | Authored PRs | Reviewed & Approved PRs | UAT Execution & Retest Role | Share |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **ภัทร์ธิดาวดี อุ่นคำ**<br>`67070505225` (`@phatthidawadi`) | `#42` (Issue 19), `#44` (Issue 21), `#46` (Issue 23) — **3 Issues** | `PR #49`, `PR #54`, `PR #56`, `PR #58` | `PR #53`, `PR #55`, `PR #57` | Manual browser UAT (`UAT-05`, `UAT-01`, `UAT-02`, `EXP-P1`–`P3`) & Manual Retest (`DEF-02` Cancel + Valid Save `13->14 records`, `UAT-01`/`02`) | **50.0%** |
| **ปทิตญา แก้ววิเชียร**<br>`67070505220` (`@lmaybelgracel`) | `#43` (Issue 20), `#45` (Issue 22), `#47` (Issue 24) — **3 Issues** | `PR #53`, `PR #55`, `PR #57` | `PR #49`, `PR #54`, `PR #56`, `PR #58` | Live UAT (`UAT-03`, `UAT-04`, `EXP-01`–`14`), Defect Fixes RED→GREEN (`#50`–`#52`), & Retest (`DEF-01`–`06`, `UAT-03`–`05`) | **50.0%** |

---

## 4. Supervised AI-Use Declaration & Known Limitations

- **AI-Use Declaration:** AI coding assistants were used as supervised engineering aids for drafting UAT test plans, structuring triage/retest markdown logs, drafting Vitest regression tests, and assisting with code review checks. All live browser UAT executions, GitHub peer reviews, defect filings, Cloud Run deployments, and independent sign-offs were executed and verified directly by the two team members and our partner team (`Pocket48`). No real passwords, secrets, or tokens were exposed to Git, logs, or the submission PDF.
- **Known Limitations (Sprint 1 Scope):** **None (`0` open Sprint 1 defects, `0` known limitations)** on accepted release `fe794183` / `sda0ec11f-00008-2pw`. Features outside Sprint 1 scope (such as open-ended text questions, CSV export, and user self-registration) remain planned for Sprint 2 / 3 as specified in the project roadmap.
