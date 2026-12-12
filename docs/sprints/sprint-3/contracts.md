# Sprint 3 Engineering Contracts (`docs/sprints/sprint-3/contracts.md`)
**Product Name:** Pollipop — University Review, Feedback, and Survey System  
**Repository:** `https://github.com/phatthidawadi/pollipop`  
**Team Members:**  
- **Student 1 (Author / Collaborator):** ภัทร์ธิดาวดี อุ่นคำ / Phatthidawadi Aunkham (67070505225, GitHub: `@phatthidawadi`)  
- **Student 2 (Author / Collaborator):** ปทิตญา แก้ววิเชียร / Patitaya Kaewwichian (67070505220, GitHub: `@lmaybelgracel`)  
**Document Version:** 1.2 (Final Sprint 3 contracts revision — authored **before** `F-09` implementation begins)

---

## 1. Document Revision History

| Version | Date | Author | Summary of Changes & Justification |
| :---: | :---: | :--- | :--- |
| **v1.0** | 2026-11-29 | Team (Student 1 & 2) | Initial Sprint 3 scope: `F-08` CSV Export (implement one meaningful workflow slice in Deliverable 2), `F-09` Edge-Case Hardening, Accessibility & Full Regression (contracted now; remaining work targeted 13 December). AC numbering continues from Sprint 2 `AC-56` / `TEST-58`. |
| **v1.1** | 2026-11-29 | `@lmaybelgracel` (reviewed by `@phatthidawadi`) | Addressed PR #74 peer review: (1) Added RFC-4180 CSV quoting & double-quote escaping rules to `F-08`; (2) Clarified scope separation between `F-06` (Sprint 2 Cozy UI integration + real-data wiring + 24h reminder) and `F-09a` (Sprint 3 WCAG contrast audit & keyboard navigation polish, target 7 Dec 2026). |
| **v1.2** | 2026-12-12 | `@lmaybelgracel` (reviewed by `@phatthidawadi`) | Pre-implementation Sprint 3 refinement for Final Delivery (`v3.0-final`): (1) Expanded `F-09a` UX/accessibility contract to remove mock `MyPlannerModal` from desk/calendar, make `DeskCalendar` display real survey deadline reminders (`closesAt` pins, open no-deadline section, and ≤ 24h urgent highlight), make `/surveys?view=board` full-width without `CozyWindow`/`StudentProfileCardView`, and add direct drag-to-reposition photo framing in `StudentProfileCard.tsx`; (2) Updated `F-08` baseline status to Delivered (`main @ dfc8f96` / `v2.0-deliverable2`). |

---

## 2. Feature Engineering Contracts

### 2.1 Feature `F-08`: Survey Results CSV Export (`FR-16`, `BR-04`, `BR-05`, `BR-10`, `BR-13`)
* **Linked Requirements:** `FR-16`, `BR-04`, `BR-05`, `BR-10`, `BR-13`
* **Dependencies:** `F-04` (Summary), `F-06` (Anonymous mode), `F-07` (Extended question types)
* **Status in Deliverable 2:** **Implement and test** — this is the Sprint 3 "meaningful slice" required by Part C of the rubric.
* **No schema migration required.** Computed from existing `Response`, `Answer`, `Question`, `ChoiceOption`, and `User` tables.

#### UI Specification
* Route `/owner/surveys/:id/summary` (existing — extend):
  * Add two buttons below the summary heading:
    * **"Export Summary CSV"** → triggers `GET /api/surveys/:id/export?type=summary` and auto-downloads file.
    * **"Export Raw CSV"** → triggers `GET /api/surveys/:id/export?type=raw` and auto-downloads file.
  * Buttons are visible only to the survey owner (`OWNER` role, same access guard as the summary page).
  * On error (non-2xx): display inline toast "Export failed — please try again."

#### API Specification
* **`GET /api/surveys/:id/export?type=summary|raw`** (Role: `OWNER` and owner of this specific survey)

  **Request:**
  * Query param `type`: `"summary"` or `"raw"` (required; `400 VALIDATION_ERROR` if absent or invalid value).

  **Response Headers (success):**
  ```
  Content-Type: text/csv; charset=utf-8
  Content-Disposition: attachment; filename="pollipop-survey-<surveyId>-<type>-<YYYYMMDD>.csv"
  ```

  **`type=summary` CSV format:**
  ```
  Question,Type,Option/Metric,Count,Percentage
  "How effective were the lectures?",SINGLE_CHOICE,"Excellent",3,60.00%
  "How effective were the lectures?",SINGLE_CHOICE,"Good",2,40.00%
  "Overall rating (1-5)",RATING,"Mean",4.20,
  "Overall rating (1-5)",RATING,"1 star",0,0.00%
  ...
  "Comments",SHORT_TEXT,"Total responses",5,
  "Which features do you use?",MULTIPLE_CHOICE,"Feature A",4,80.00%
  ```

  **`type=raw` CSV format (IDENTIFIED survey):**
  ```
  ResponseId,RespondentId,RespondentEmail,RespondentName,SubmittedAt,Question1Text,...
  "resp-abc","user-xyz","student1@pollipop.local","Student One","2026-11-29T10:00:00Z","Excellent",...
  ```

  **`type=raw` CSV format (ANONYMOUS survey — Privacy Rule):**
  ```
  ResponseId,Respondent,SubmittedAt,Question1Text,...
  "resp-abc","Anonymous #1","2026-11-29T10:00:00Z","Good",...
  ```
  > `RespondentId`, `RespondentEmail`, `RespondentName` columns are **replaced** with a single `"Anonymous #N"` label. `ResponseId` is retained (it is not PII). Row ordering is randomized to prevent re-identification by submission order.

  **CSV Injection Guard & RFC-4180 Quoting:**
  * **Formula Injection Guard:** Any cell value beginning with `=`, `+`, `-`, or `@` is prefixed with a single quote `'` before writing (e.g., `=CMD` → `'=CMD`).
  * **RFC-4180 Quoting:** Any cell value containing `,`, `"`, `\r`, or `\n` (common in `SHORT_TEXT` answers) MUST be enclosed in double quotes `"..."`, with any internal `"` escaped as `""` (applied after formula-injection prefixing).

  **Failure Responses:**
  * `401 Unauthorized` — no active session.
  * `403 FORBIDDEN` — authenticated user is not the survey owner.
  * `404 NOT_FOUND` — survey does not exist.
  * `400 VALIDATION_ERROR` — `type` param is missing or not `"summary"` or `"raw"`.

#### Acceptance Criteria & System Test Specification

| ID | Acceptance Criterion | System Test (STS) | Priority |
| :--- | :--- | :--- | :---: |
| **AC-57** | Owner requests `GET /api/surveys/:id/export?type=summary` → receives `200 OK` with `Content-Type: text/csv` and CSV body whose rows match the survey's question/answer aggregate (counts and percentages align with `GET /api/surveys/:id/summary`). | **TEST-59:** Seed survey with 2 SINGLE_CHOICE questions and 2 responses → `GET /export?type=summary` → assert `200 OK`, CSV header present, row counts match known fixture values. | P0 |
| **AC-58** | Owner requests `GET /api/surveys/:id/export?type=raw` on an `IDENTIFIED` survey → CSV contains `RespondentEmail` and `RespondentName` columns with correct values. | **TEST-60:** Seed IDENTIFIED survey with 1 response → `GET /export?type=raw` → assert `200 OK`, CSV row contains `student1@pollipop.local` and `Student One`. | P0 |
| **AC-59** | Owner requests `GET /api/surveys/:id/export?type=raw` on an `ANONYMOUS` survey → CSV contains `"Anonymous #N"` label; `RespondentId`, `RespondentEmail`, `RespondentName` columns are absent. | **TEST-61:** Seed ANONYMOUS survey with 2 responses → `GET /export?type=raw` → assert `200 OK`; parse CSV header → no `RespondentEmail` or `RespondentName` column; body rows contain `"Anonymous #1"` and `"Anonymous #2"` (order-independent). | P0 |
| **AC-60** | A cell value beginning with `=` is sanitized to `'=` in the exported CSV. | **TEST-62:** Seed SHORT_TEXT response with value `=SUM(A1:A10)` → `GET /export?type=raw` → assert cell value in CSV is `'=SUM(A1:A10)`. | P1 |
| **AC-61** | A non-owner `OWNER` account or any `RESPONDENT` requesting `/export` receives `403 FORBIDDEN`. | **TEST-63:** Log in as `owner2` → `GET /export` on `owner1`'s survey → `403 FORBIDDEN`; log in as `student1` → same → `403 FORBIDDEN`. | P0 |
| **AC-62** | Missing or invalid `type` query parameter returns `400 VALIDATION_ERROR`. | **TEST-64:** `GET /export` (no `type`) → `400 VALIDATION_ERROR`; `GET /export?type=full` → `400 VALIDATION_ERROR`. | P1 |

---

### 2.2 Feature `F-09`: Edge-Case Hardening, Accessibility & Full Regression (`NFR-01`–`NFR-05`)
* **Linked Requirements:** `NFR-01`, `NFR-02`, `NFR-03`, `NFR-04`, `NFR-05`
* **Dependencies:** All Sprint 1 & Sprint 2 features
* **Staging Verification Status (`sprint-3-staging @ bf1027b`):** **Implemented & Verified** across PR #88 (`F-09a`), PR #89 (`F-09b`), and PR #90 (`F-09c`). All `AC-63`–`AC-67` / `TEST-65`–`TEST-69` pass on `sprint-3-staging` (`98/98` automated tests on PostgreSQL 16 CI). Production release (`v3.0-final`) pending final Release PR `sprint-3-staging` → `main`.

#### Sub-features & ACs (Implemented & Verified)

**F-09a: WCAG AA Accessibility, Keyboard Navigation & Cozy UI Final Polish**
* **Backend / Schema Impact:** No backend API or database schema changes required.
* **Dependency note:** Cozy UI integration (`codex/cozy-ui-preview` → `sprint-2-staging`, live `NoticeBoard` & `DeskCalendar`, and 24h in-app reminder) was delivered in **`F-06` (Sprint 2, `v2.0-deliverable2`)**. `F-09a` completes final UX/accessibility refinement:
  1. **Remove Mock Planner & Upgrade `DeskCalendar` Survey Reminders:** Remove `MyPlannerModal` entry points and hardcoded mock planner tasks from the desk and calendar. `DeskCalendar` shows live survey deadlines (`closesAt` pins), a section for open surveys without deadlines, and an urgent `≤ 24h` reminder indicator for unanswered eligible surveys with direct navigation to `/surveys/:id`.
  2. **Full-Width NoticeBoard (`/surveys?view=board`):** Remove `CozyWindow` and `StudentProfileCardView` sidebar from `/surveys?view=board` so `NoticeBoard` uses the full viewport width cleanly on both desktop and mobile while preserving search, category filters, board/list toggle, back-to-desk button, and Sprint 1 `"View My Submission"` continuity.
  3. **Direct Drag-to-Reposition Photo Framing (`StudentProfileCard.tsx`):** Allow respondents to drag their uploaded photo directly inside the card photo frame (`pointer`/mouse/touch drag updating `photoX`/`photoY`) in addition to the zoom slider and reset control.
  4. **WCAG AA Contrast & Keyboard Navigation:** Ensure interactive elements (buttons, links, form controls) have accessible labels (`aria-label` or visible text), visible focus indicators, and contrast ≥ 4.5:1 WCAG AA; core journeys (login → submit survey → view submission) are completable via keyboard navigation.
* **AC-63 / TEST-65:** Interactive controls in Cozy UI / NoticeBoard / DeskCalendar have accessible labels, meet WCAG AA contrast requirements, and render without mock planner clutter (full-width board + live calendar deadline reminders + drag-repositionable profile photo).
* **AC-64 / TEST-66:** Critical journeys (login, board/calendar survey access, survey submission, summary view) support keyboard navigation (`Enter`/`Space`/`Escape` and focusable controls) without requiring a mouse.

**F-09b: Race Condition & Network Failure Handling**
* Double-submit protection on client: disable submit button on first click until response resolves.
* Session timeout: if `GET /api/auth/me` returns `401` during active use, redirect to `/login` with toast "Session expired."
* Network retry: on network error (fetch exception), display inline error "Connection error — please try again" without crashing UI state.
* **AC-65 / TEST-67:** Rapid double-click on submit sends only one request (button disabled after first click).
* **AC-66 / TEST-68:** `401` response on any authenticated API call redirects to `/login` with `"Session expired."` toast, and network failure (`fetch` exception) renders inline `"Connection error — please try again"` without crashing UI state.

**F-09c: Full End-to-End Regression Suite**
* Automated E2E test covering: login as OWNER → create survey with MULTIPLE_CHOICE + SHORT_TEXT + closesAt → publish → login as RESPONDENT (correct dept) → submit answers → login as OWNER → view summary → export CSV.
* **AC-67 / TEST-69:** Full 3-sprint E2E regression suite passes on PostgreSQL 16 CI (`PR #90` / `bf1027b`) and will be re-verified on `main` (`v3.0-final`) prior to Final Delivery submission.

---

## 3. Remaining Work Table (to 13 December 2026)

| Feature / Defect | Current Status | Remaining Action | Owner | Target Date |
| :--- | :---: | :--- | :--- | :---: |
| `F-08` CSV Export | ✅ Delivered (`main @ dfc8f96` / `v2.0-deliverable2`) | Included & verified in `F-09c` full 3-sprint E2E regression suite (`PR #90` / `bf1027b`) | `@phatthidawadi` | 12 Dec 2026 |
| `F-09a` WCAG AA, Keyboard & Cozy UI Final Polish | ✅ Delivered (PR #88 / `70e906d`) | Verified `TEST-65`, `TEST-66` on CI; ready for Release PR → `main` (`v3.0-final`) | `@phatthidawadi` | 12 Dec 2026 |
| `F-09b` Race Condition / Session Timeout / Network Retry | ✅ Delivered (PR #89 / `f9b1cc8`) | Verified `TEST-67`, `TEST-68` on CI; ready for Release PR → `main` (`v3.0-final`) | `@lmaybelgracel` | 12 Dec 2026 |
| `F-09c` Full E2E Regression Suite | ✅ Delivered (PR #90 / `bf1027b`) | Verified `TEST-69a/b/c` on CI Postgres 16 (`98/98` passed, 0 skipped) | `@phatthidawadi` | 12 Dec 2026 |
| Final Docs (`v1.3`), `README.md`, QA/DoD & Release `v3.0-final` | 🔄 In Progress (Issue #87) | Merge docs PR → Release PR `sprint-3-staging` → `main` → tag `v3.0-final` → Cloud Run verify → Final PDF & Demo Video | Both | 13 Dec 2026 |

---

## 4. Definition of Done (Sprint 3 — target 13 December 2026)

- [x] All `F-08` ACs (AC-57–AC-62) pass automated tests on `main` (`dfc8f96` / `v2.0-deliverable2`).
- [x] `F-09a`: Mock planner removed, live `DeskCalendar` survey deadline reminders, full-width `NoticeBoard`, direct drag-to-reposition photo framing, WCAG AA contrast ratio ≥ 4.5:1 on interactive elements, and keyboard nav verified (`TEST-65`, `TEST-66` — PR #88).
- [x] `F-09b`: Double-submit guard, `401` session-expiry redirect, and network retry error handling implemented and tested (`TEST-67`, `TEST-68` — PR #89).
- [x] `F-09c`: Full 3-sprint E2E regression suite passes on PostgreSQL 16 CI (`TEST-69a/b/c` — PR #90 / `bf1027b`, 98/98 passed). Live Cloud Run verification on `v3.0-final` pending final Release PR → `main`.
- [x] `docs/traceability.md` complete (`v1.3`) — every requirement `FR-01`–`FR-16`, `BR-01`–`BR-13`, `NFR-01`–`NFR-05` backed by passing test evidence.
- [ ] Final release tagged on `main` and auto-deployed to `sda0ec11f` Cloud Run.
- [ ] Combined PDF report (Deliverable 3) submitted on LEB2 before 13 December 23:59.
