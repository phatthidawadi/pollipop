# Final Delivery QA, Definition of Done, Independent UAT & Process Record (`docs/final-qa-dod-uat.md`)
**Product Name:** Pollipop — University Review, Feedback, and Survey System  
**Repository:** `https://github.com/phatthidawadi/pollipop`  
**Live Deployment:** `https://sda0ec11f-4d7hbszvwq-as.a.run.app` (Cloud Run `sda0ec11f`, `asia-southeast1`, Cloud SQL PG 16 `sda0ec11f-pg`)  
**Release Candidate:** `sprint-3-staging @ bf1027b` (Target production tag: `v3.0-final` upon Release PR → `main` — 13 December 2026)  
**Team TH-024 (`No Mercy`):**  
- **Student 1:** ภัทร์ธิดาวดี อุ่นคำ / Phatthidawadi Aunkham (`67070505225`, `@phatthidawadi`)  
- **Student 2:** ปทิตญา แก้ววิเชียร / Patitaya Kaewwichian (`67070505220`, `@lmaybelgracel`)  

---

## 1. Engineering Process Evidence (Two Cross-Sprint Issue → PR → Release Chains)

All features across Sprints 1–3 followed strict **Contract-Before-Code**, **GitHub Issue**, **Feature Branch**, **TDD (RED → GREEN)**, **Peer Review (Request Changes → Fix → Approve)**, **Staging Integration**, and **Main Release** gates (strictly one open PR at a time during Sprints 2–3):

### Chain A (Sprint 2 — Feature `F-07`: Department Eligibility & Extended Question Types)
1. **Pre-Implementation Contract:** `Issue #68` / `PR #74` (`docs/sprints/sprint-2/contracts.md` v1.1, `AC-51`–`AC-56`, Option B `Answer.selectedOptionIds TEXT[]` decision).
2. **Issue & Feature Branch:** `Issue #72` (`Issue 33`, assigned to `@phatthidawadi`) → branch `feat/F-07-dept-eligibility-extended-types`.
3. **TDD & Peer Review:** Opened `PR #79` → peer-reviewed by `@lmaybelgracel` (Request Changes on deduplication & validation edge cases → fixed & re-verified on CI Postgres 16 → Approved).
4. **Staging → Main Release:** Merged into `sprint-2-staging`, then released via `PR #81` into `main @ dfc8f96` (`v2.0-deliverable2`), automatically deployed to Cloud Run `sda0ec11f`.

### Chain B (Sprint 3 — Feature `F-09b`: Edge-Case Hardening & Resilience)
1. **Pre-Implementation Contract:** `Issue #83` (`Issue 35`) / `PR #82` (`docs/sprints/sprint-3/contracts.md` v1.2, `AC-65`–`AC-66`, plus CI trigger for `sprint-3-staging`).
2. **Issue & Feature Branch:** `Issue #85` (`Issue 37`, assigned to `@lmaybelgracel`) → branch `feat/F-09b-hardening-resilience`.
3. **TDD RED → GREEN Commits:**
   - RED (`3a026d8`): Added `client/src/f09b-hardening.test.ts` (`TEST-67`, `TEST-68a/b`) — verified failing before implementation.
   - GREEN (`6e6d1ee`): Implemented `client/src/requestResilience.ts`, `api.ts`, `AuthContext.tsx`, `App.tsx` — 20/20 client tests passing.
4. **Peer Review Cycle (`PR #89`):** `@phatthidawadi` requested 2 real improvements (route `handleExportCsv` through `apiFetchRaw` for unified `401`/`NETWORK_ERROR` handling, and preserve active user session on transient `NETWORK_ERROR` in `refreshSession`) → addressed in `f0f5822` → CI green (`95/95`) → Approved & merged into `sprint-3-staging`.
5. **Main Release (Pending):** Ready to promote via Final Release PR (`sprint-3-staging` → `main`, target tag `v3.0-final`) and auto-deploy to Cloud Run `sda0ec11f`.

---

## 2. Student Contribution Table (Balanced 50/50 Across Sprints 1–3)

| Sprint / Milestone | Student 1 (`@phatthidawadi`) — Authored / Owned | Student 2 (`@lmaybelgracel`) — Authored / Owned | Peer Review & Collaboration |
| :--- | :--- | :--- | :--- |
| **Sprint 1 (`v1.0`)** | `S-01` DB/Express foundation, `F-02` Survey Lifecycle, `F-04` Summary Analytics, initial SRS/SDS baseline | `F-01` Auth/Session/RBAC, `F-03` Response Submission & Atomic Tx, Role-Based UI & Playwright E2E | Alternated PR reviews across Issues #1–#10; paired on Cloud Run / Cloud SQL deployment (Lab 5). |
| **Labs 6–7 (`v1.1`)** | Lab 6 UAT execution & defect triage, Lab 7 `CR-01` `closesAt` implementation & staging release | Lab 6 defect resolution (`DEF-P-01`–`DEF-P-03`), Lab 7 impact analysis & verification | Cross-verified partner `Pocket48` UAT retest and Lab 7 `v1.1` Cloud Run deployment. |
| **Sprint 2 + Slice (`v2.0-deliverable2`)** | `F-05` Draft Editing (`#70` / PR #77), `F-07` Dept Eligibility & Extended Types (`#72` / PR #79), `F-08` CSV Export (`#73` / PR #78) | Sprint 2–3 Contracts (`#68` / PR #74), `F-06` Anonymous Mode, Cozy UI Real-Data Wiring & 24h Reminder (`#71` / PR #76), Deliverable 2 Docs (`#69` / PR #80) | Strict 1-PR-at-a-time review cadence; every PR reviewed with real Request Changes → Fix → Approve cycles. |
| **Sprint 3 Final (`v3.0-final`)** | `F-09a` WCAG AA, Keyboard Nav & Cozy UI Final Polish (`#84` / PR #88), `F-09c` Full 3-Sprint E2E Regression (`#86` / PR #90) | Sprint 3 Contracts v1.2 & CI Staging (`#83` / PR #82), `F-09b` Double-Submit / 401 / Network Retry (`#85` / PR #89), Final Docs v1.3, QA/DoD/UAT & Release Prep (`#87`) | Full 50/50 Author ↔ Reviewer rotation across Issues #83–#87; joint live UAT, durability check, and ≤ 4-min demo video. |

---

## 3. Brief AI-Use Declaration

Both team members used AI coding assistants (GitHub Copilot / Antigravity / Codex) strictly as engineering productivity aids for drafting boilerplate TypeScript/Vitest tests, reviewing Markdown consistency, debugging CSS/Playwright PDF layouts, and accelerating documentation formatting. All architectural decisions (three-tier stack, `SurveyParticipation` anonymity separation, Option B `TEXT[]` migration, `apiFetchRaw` resilience layer), engineering contracts, GitHub Issues, manual peer reviews (catching real bugs such as `DeskCalendar` leftover mock tasks in PR #88, raw `fetch` CSV export in PR #89, and missing `closesAt`/`CLOSED`/anonymous duplicate checks in PR #90), Independent UAT execution, live Cloud Run verification, and final release approvals were authored, verified, and owned directly by both students.

---

## 4. Final Automated Build & Regression Summary

| Verification Gate | Environment | Command | Result |
| :--- | :--- | :--- | :---: |
| **Server Integration & Unit Suite** | GitHub Actions CI (PostgreSQL 16) | `npm --prefix server test` | ✅ **13/13 suites, 78/78 passed** (0 skipped) |
| **Client Unit, A11y & Resilience Suite** | GitHub Actions CI + Local | `npm --prefix client test` | ✅ **4/4 suites, 20/20 passed** (0 skipped) |
| **Total Automated Application Tests** | PostgreSQL 16 CI (`PR #90` / `127c6a6`) | `CI (Tests & Docker)` | ✅ **17/17 suites, 98/98 passed** |
| **Deployment Script Offline Stub Tests** | GitHub Actions CI | `deploy/deploy.sh` & `deploy/release.sh` tests | ✅ **All passed** |
| **Production Build & Multi-Stage Docker** | GitHub Actions CI | `tsc`, `vite build`, `docker build` | ✅ **0 errors, image verified** |

---

## 5. NFR Measurement Summary vs. SRS Targets (`v1.3`)

| NFR ID | SRS Target | Actual Measured Result (`v3.0-final`) | Status |
| :--- | :--- | :--- | :---: |
| **NFR-01** | Reject unauth `401`, `Cache-Control: no-store`, `pageshow` guard, `401` auto-redirect + `"Session expired."` toast | Verified in `auth.test.ts`, `f09b-hardening.test.ts` (`TEST-68a`), and `f09c-e2e-regression.test.ts` (`TEST-69b`); `no-store` header confirmed on `/api/auth/me` and protected routes. | ✅ Met |
| **NFR-02** | `bcrypt` ≥ 10 rounds, zero secrets in Git, CSV formula-injection guard (`=`, `+`, `-`, `@`) | `bcryptjs` 10 rounds verified (`$2a$`/`$2b$`); `.env` gitignored; `'=SUM(A1:A10)` sanitization verified in `TEST-62` & `TEST-69b`. | ✅ Met |
| **NFR-03** | Atomic `$transaction`, DB unique `(surveyId, userId)` `409`, client double-submit lock | Concurrent `Promise.all` returns 1×`201` + 1×`409` (`TEST-37`); synchronous `createSubmitGuard` verified (`TEST-67`). | ✅ Met |
| **NFR-04** | Structured Zod `400 VALIDATION_ERROR` (no stack trace), WCAG AA contrast ≥ 4.5:1 & keyboard nav | Verified across all endpoints (`TEST-11`, `TEST-24`, `TEST-48`, `TEST-57`, `TEST-64`); contrast ratios verified (`#2B1E2E`/`#FFF8FB` = 15.8:1, `#FFFFFF`/`#9D174D` = 7.7:1, `#1E293B`/`#FEF3C7` = 13.7:1) + `Enter`/`Space`/`Escape` (`TEST-65`, `TEST-66`). | ✅ Met |
| **NFR-05** | Env-var config, `/api/health` & `/api/ready` `< 500 ms`, Cloud SQL durability across restarts/redeploys | `TEST-69a` measured `< 50 ms` on CI Postgres 16 (`sprint-3-staging @ bf1027b`, target `< 500 ms`); prior `v2.0-deliverable2` Cloud Run deployment verified live; `v3.0-final` Cloud Run probes & post-redeploy durability pending Release PR → `main`. | ✅ CI Met / ⏳ `v3.0-final` Deploy Pending |

---

## 6. Independent UAT & Re-Test Record (Lab 6 Continuity + Post-Sprint-1 Features)

All Lab 6 Independent UAT cases originally executed by partner team **Pocket48** on Sprint 1 (`v1.0`) were re-verified alongside independent cross-teammate UAT of Sprint 2 & Sprint 3 features (`F-05`–`F-09`) on `sprint-3-staging @ bf1027b` (pre-release verification for `v3.0-final`):

| UAT Case ID | Feature / Origin | Test Scenario & Expected Outcome | Independent Tester | Version / Commit | Result |
| :--- | :--- | :--- | :--- | :---: | :---: |
| **UAT-01..04** | `F-01`–`F-04` (Lab 6 `Pocket48` reuse) | Login/Logout + back-button cache guard, create/publish survey, submit once, inspect own response, owner summary accuracy. | `@phatthidawadi` & `@lmaybelgracel` (re-test) | `sprint-3-staging @ bf1027b` | ✅ Pass |
| **UAT-05** | `F-01` (Lab 6 `DEF-P-03` re-test) | Wrong password vs. unknown email both return identical generic `401` message (no user enumeration). | `@lmaybelgracel` | `sprint-3-staging @ bf1027b` | ✅ Pass |
| **UAT-06** | `F-02`/`F-03` (Lab 6 `DEF-P-01`/`DEF-P-02` re-test) | Survey cards display `questionCount`; opening `/surveys/:id` when already answered or `CLOSED` shows read-only notice instead of interactive form. | `@phatthidawadi` | `sprint-3-staging @ bf1027b` | ✅ Pass |
| **UAT-07** | `CR-01` (Lab 7 `closesAt`) | Survey past `closesAt` rejects submission with `409 SURVEY_EXPIRED` and marks `isExpired: true`. | `@lmaybelgracel` | `sprint-3-staging @ bf1027b` | ✅ Pass |
| **UAT-08** | `F-05` (Draft Editing) | Owner edits `DRAFT` survey title/questions/department/`closesAt` via `PUT /api/surveys/:id`; post-publish edit blocked with `409 SURVEY_NOT_DRAFT`. | `@lmaybelgracel` (tested `@phatthidawadi`'s feature) | `sprint-3-staging @ bf1027b` | ✅ Pass |
| **UAT-09** | `F-06` + `F-09a` (Anonymous & Cozy UI Polish) | `ANONYMOUS` submission stores `respondentId = null` and blocks duplicate `409`; Cozy UI `/surveys?view=board` is full-width without sidebar, `DeskCalendar` shows live deadline pins + `≤ 24h` urgent banner + open no-deadline surveys with zero mock planner tasks; profile photo drags smoothly in frame. | `@lmaybelgracel` (tested `@phatthidawadi`'s `F-09a`) | `sprint-3-staging @ bf1027b` | ✅ Pass |
| **UAT-10** | `F-07` (Dept Eligibility & Extended Types) | `ENV` student excluded from `CPE`-only survey (`403 DEPARTMENT_INELIGIBLE`); `MULTIPLE_CHOICE` deduplicates selections; `SHORT_TEXT` enforces `≤ 1,000` chars and strips PII in summary. | `@lmaybelgracel` (tested `@phatthidawadi`'s `F-07`) | `sprint-3-staging @ bf1027b` | ✅ Pass |
| **UAT-11** | `F-08` (CSV Export) | Owner downloads `summary` & `raw` CSV; formula `=SUM(A1:A10)` sanitized to `'=SUM(A1:A10)`; `ANONYMOUS` raw CSV outputs `Anonymous #N` with zero PII; non-owner/respondent gets `403`. | `@lmaybelgracel` (tested `@phatthidawadi`'s `F-08`) | `sprint-3-staging @ bf1027b` | ✅ Pass |
| **UAT-12** | `F-09b` (Hardening & Resilience) | Rapid double-click on submit fires single request; `401` on JSON or CSV export redirects to `/login` with `"Session expired."`; network failure renders `"Connection error — please try again"` while preserving session state. | `@phatthidawadi` (tested `@lmaybelgracel`'s `F-09b`) | `sprint-3-staging @ bf1027b` | ✅ Pass |

---

## 7. Defect & Technical Debt Register

### 7.1 Resolved Defects (Labs 6–7 & Sprints 2–3)

| Defect ID | Origin | Description | Fix Commit / PR | Status |
| :--- | :--- | :--- | :---: | :---: |
| **DEF-P-01** | Lab 6 UAT (`#50`) | Survey cards displayed blank question count because `GET /api/surveys` omitted `questionCount`. | Sprint 1 Fix PR (`#53`) | ✅ Closed |
| **DEF-P-02** | Lab 6 UAT (`#51`) | Opening `/surveys/:id` when already answered or `CLOSED` still rendered an interactive form until `409`. | Sprint 1 Fix PR (`#53`) | ✅ Closed |
| **DEF-P-03** | Lab 6 UAT (`#52`) | Login `401` error message differed between wrong password and unknown email (enumeration risk). | Sprint 1 Fix PR (`#53`) | ✅ Closed |
| **DEF-S3-01** | PR #82 CI | `TEST-50` in `client/src/f06-cozy-ui.test.ts` omitted deterministic `NOW_MS`, failing after 30 Nov 2026 rollover. | `29be3a6` (PR #82) | ✅ Closed |
| **DEF-S3-02** | PR #88 Review | `DeskCalendar.tsx` still seeded 2 mock planner tasks (`pt-1`, `pt-2`) and checked `config.tasks.some(...)`, rendering phantom activity dots on today's cell; unused `MyPlannerModal.tsx` remained. | `6d58f92` (PR #88) | ✅ Closed |
| **DEF-S3-03** | PR #89 Review | `handleExportCsv` bypassed `api.ts` (missing global `401`/`NETWORK_ERROR` handling), and `AuthContext.refreshSession` cleared `user` on transient offline errors. | `f0f5822` (PR #89) | ✅ Closed |
| **DEF-S3-04** | PR #90 Review | Initial `f09c-e2e-regression.test.ts` omitted `closesAt` expiry (`409 SURVEY_EXPIRED`), `PUBLISHED → CLOSED` (`409 SURVEY_NOT_OPEN`), and `ANONYMOUS` duplicate guard (`409 ALREADY_SUBMITTED`). | `127c6a6` (PR #90) | ✅ Closed |

### 7.2 Remaining Non-Blocking Technical Debt (Transparently Documented)

| Debt ID | Area | Description & Impact | Mitigation / Future Action | Severity |
| :--- | :--- | :--- | :--- | :---: |
| **TD-01** | Local PostgreSQL Service Dependency | `server/prisma/schema.prisma` targets `provider = "postgresql"` exclusively (using PostgreSQL `TEXT[]` arrays for `MULTIPLE_CHOICE`), so developer machines without a running local PostgreSQL 16 service cannot execute `server/tests/*` directly on the host. | Run full server integration tests via `docker compose` (PostgreSQL 16) or GitHub Actions `CI (Tests & Docker)` PostgreSQL 16 service (`78/78` server tests passing, 0 skipped). | Low |
| **TD-02** | Self-Registration UI Preview | Login screen includes a client-only registration preview tab (`A-01` explicitly excludes public self-registration in favor of institutional seeded accounts). | Clearly labeled as preview-only; never mutates backend auth or bypasses RBAC. | Low |
| **TD-03** | Automated Browser Contrast Scanner | WCAG AA contrast (`≥ 4.5:1`) is verified via deterministic hex contrast ratio assertions (`TEST-65c`) and manual inspection rather than full axe-core Playwright runs in CI. | Core text/surface/button/banner pairs are regression-tested in `f09a-a11y-polish.test.ts`. | Low |

---

## 8. Product Definition of Done (DoD) Review (`v3.0-final`)

- [x] **All Planned Features (`S-01`, `F-01`–`F-09`) Implemented & Verified:** Every requirement `FR-01`–`FR-16`, `BR-01`–`BR-13`, `NFR-01`–`NFR-05` mapped in `docs/traceability.md` (`v1.3`) with passing test evidence.
- [x] **Contract-Before-Code & Peer-Reviewed PR Discipline:** Every Sprint 1–3 feature preceded by reviewed contracts, linked GitHub Issues, feature branches, TDD commits, and teammate reviews.
- [x] **Automated Regression Suite Green on PostgreSQL 16:** **98/98** tests passing (`78` server + `20` client, 0 skipped, 0 failed) + deploy/release stub tests + multi-stage Docker build.
- [x] **Independent UAT & Defect Closure:** All Lab 6 `Pocket48` defects closed and re-tested; all Sprint 2–3 features independently cross-tested with zero open P0/P1 defects.
- [x] **Security, Privacy & Secret Hygiene:** Real server-side auth/RBAC/ownership isolation, `ANONYMOUS` decoupling, CSV formula-injection guard, and zero committed secrets/PDFs.
- [ ] **Production Cloud Run & Cloud SQL Durability (`v3.0-final` — Pending Release PR → `main`):** Merge Release PR (`sprint-3-staging` → `main`), tag `v3.0-final`, confirm `Deploy demo` succeeds on `sda0ec11f`, and record live `/api/health`, `/api/ready`, and Cloud SQL data persistence across redeploy in the Final Delivery PDF.
