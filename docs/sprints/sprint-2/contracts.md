# Sprint 2 Engineering Contracts (`docs/sprints/sprint-2/contracts.md`)
**Product Name:** Pollipop — University Review, Feedback, and Survey System  
**Repository:** `https://github.com/phatthidawadi/pollipop`  
**Team Members:**  
- **Student 1 (Author / Collaborator):** ภัทร์ธิดาวดี อุ่นคำ / Phatthidawadi Aunkham (67070505225, GitHub: `@phatthidawadi`)  
- **Student 2 (Author / Collaborator):** ปทิตญา แก้ววิเชียร / Patitaya Kaewwichian (67070505220, GitHub: `@lmaybelgracel`)  
**Document Version:** 1.1 (Updated per `@phatthidawadi` PR #74 review — still before Sprint 2 implementation)

---

## 1. Document Revision History

| Version | Date | Author | Summary of Changes & Justification |
| :---: | :---: | :--- | :--- |
| **v1.0** | 2026-11-29 | Team (Student 1 & 2) | Initial Sprint 2 scope: `F-05` Edit Draft Survey (PUT only; DELETE excluded — `FR-11` specifies modify only), `F-06` True Anonymous Flow + Cozy UI real-data wiring + 24h In-App Reminder, `F-07` Department Eligibility & Extended Question Types (`MULTIPLE_CHOICE` via `Answer.selectedOptionIds String[]` + `SHORT_TEXT` via `Answer.textValue`). AC numbering continues from Sprint 1 `AC-42` / `TEST-44`. |
| **v1.1** | 2026-11-29 | `@lmaybelgracel` (reviewed by `@phatthidawadi`) | Addressed PR #74 peer review: (1) `F-05` edit form/API explicitly supports all 4 question types and normalizes `targetDepartment: ""` / `"ALL"` to `null`; (2) `F-06` `NoticeBoard` preserves Sprint 1 continuity (`FR-09`, `AC-18`, Lab 6 `#51`) by keeping `answered === true` surveys (including `CLOSED`/`isExpired`) visible for **"View My Submission"**; (3) `F-07` specifies `MULTIPLE_CHOICE` deduplication & invalid-option rejection, optional `SHORT_TEXT` whitespace handling, and uniform `{ text }[]` `shortTextAnswers` DTO in summary. |

> **Note — CR-01 already delivered:** `FR-12` (`closesAt` automated deadline enforcement) was promoted to Sprint 1 in Lab 7 Change Request `CR-01` (`Issue #59`). It is **not** re-implemented in Sprint 2; it is a dependency already in production on `main @ ab640f5`.

---

## 2. Feature Engineering Contracts

### 2.1 Feature `F-05`: Draft Survey Editing (`FR-11`, `BR-03`, `BR-04`, `BR-11`, `NFR-04`)
* **Linked Requirements:** `FR-11`, `BR-03`, `BR-04`, `BR-11`, `NFR-04`
* **Dependencies:** `F-02` (Survey Creation & Lifecycle, `main @ ab640f5`)
* **Scope Decision:** `PUT /api/surveys/:id` (edit/replace) only. `DELETE` is **out of scope** for Sprint 2 — `FR-11` specifies "modify" only. If deletion is required it will be contracted in a future sprint with SRS amendment.
* **No schema migration required** for this feature (all fields already exist on `main`).

#### UI Specification
* Route `/owner/surveys/:id/edit` (`OWNER` only):
  * Pre-fills form with current survey `title`, `description`, `mode` (`IDENTIFIED`/`ANONYMOUS`), `targetDepartment` (optional — added under `F-07` wiring), optional `closesAt` datetime picker, and ordered list of questions.
  * Supports reordering questions via drag-handle (or up/down arrows), editing question `text`, toggling `required`, switching among all 4 supported question types (`SINGLE_CHOICE`, `MULTIPLE_CHOICE`, `RATING`, `SHORT_TEXT`), and editing/adding/removing `ChoiceOption` items for `SINGLE_CHOICE` and `MULTIPLE_CHOICE` questions.
  * On save success: navigates back to `/owner/surveys` with toast "Survey updated successfully".
  * Disabled (grayed-out) if survey `status !== "DRAFT"` with notice "Only draft surveys can be edited."
* Route `/owner/surveys`: **Edit** button appears on each `DRAFT` row; hidden for `PUBLISHED`/`CLOSED`.

#### API Specification
* `PUT /api/surveys/:id` (Role: `OWNER` of the survey)
  * **Request Body:**
    ```json
    {
      "title": "Updated Title",
      "description": "Updated description",
      "mode": "IDENTIFIED",
      "targetDepartment": "CPE",
      "closesAt": "2026-12-15T16:59:59.000Z",
      "questions": [
        {
          "text": "How effective were the lectures?",
          "type": "SINGLE_CHOICE",
          "required": true,
          "orderIndex": 0,
          "options": ["Excellent", "Good", "Satisfactory", "Poor"]
        },
        {
          "text": "Overall rating (1-5)",
          "type": "RATING",
          "required": true,
          "orderIndex": 1
        }
      ]
    }
    ```
  * **Behavior:** Within a single `prisma.$transaction()`: normalize `targetDepartment` (`""` or `"ALL"`, case-insensitive, $\rightarrow$ `null`), update `Survey` fields, delete all existing `Question` and `ChoiceOption` records for this survey, and re-insert questions (`SINGLE_CHOICE`, `MULTIPLE_CHOICE`, `RATING`, `SHORT_TEXT`) and options (`ChoiceOption` for `SINGLE_CHOICE` and `MULTIPLE_CHOICE`) from the request body with fresh `cuid()` IDs. This guarantees `orderIndex` consistency.
  * **`closesAt` Validation:** Same rule as `POST /api/surveys` (`AC-39`, Sprint 1 `v1.1`): when non-null, must be a valid ISO-8601 timestamp strictly in the future; otherwise `400 VALIDATION_ERROR`.
  * **Failure Responses:**
    * `401 Unauthorized` — no active session.
    * `403 FORBIDDEN` — authenticated user is not the survey owner.
    * `404 NOT_FOUND` — survey does not exist.
    * `409 SURVEY_NOT_DRAFT` — survey `status` is `PUBLISHED` or `CLOSED`.
    * `400 VALIDATION_ERROR` — missing required fields, invalid `closesAt`, empty `questions` array, or malformed question/option data.
  * **Success Response (`200 OK`):** Updated survey DTO including `id`, `title`, `description`, `mode`, `targetDepartment`, `status`, `closesAt`, `isExpired`, and `questions` array with new IDs.
* **Database Layer:** `Survey`, `Question`, `ChoiceOption` (delete-and-replace within transaction). No new tables or columns.

#### Acceptance Criteria & System Test Specification

| ID | Acceptance Criterion | System Test (STS) | Priority |
| :--- | :--- | :--- | :---: |
| **AC-43** | An `OWNER` can `PUT /api/surveys/:id` on a `DRAFT` survey with updated title, description, and reordered questions and receives `200 OK` with the updated DTO; a subsequent `GET /api/surveys/:id` reflects all changes. | **TEST-45:** Seed a `DRAFT` survey → `PUT` with new title + reversed question order → assert `200 OK`, response title matches, questions array matches new order → `GET` survey → assert persisted changes match. | P0 |
| **AC-44** | Attempting `PUT` on a `PUBLISHED` or `CLOSED` survey returns `409 SURVEY_NOT_DRAFT` with no database mutation. | **TEST-46:** Publish a survey → `PUT` → assert `409 SURVEY_NOT_DRAFT`; close a survey → `PUT` → assert `409 SURVEY_NOT_DRAFT`. | P0 |
| **AC-45** | A different `OWNER` or a `RESPONDENT` attempting `PUT /api/surveys/:id` receives `403 FORBIDDEN`. | **TEST-47:** Log in as `owner2` → `PUT` on `owner1`'s `DRAFT` → assert `403 FORBIDDEN`; log in as `student1` → `PUT` → assert `403 FORBIDDEN`. | P0 |
| **AC-46** | Submitting an invalid `closesAt` (past timestamp or malformed string) in a `PUT` request returns `400 VALIDATION_ERROR` with `field: "closesAt"`. | **TEST-48:** `PUT` with `closesAt = "2020-01-01T00:00:00.000Z"` → assert `400 VALIDATION_ERROR`; `PUT` with `closesAt = "not-a-date"` → assert `400 VALIDATION_ERROR`. | P1 |

---

### 2.2 Feature `F-06`: True Anonymous Flow, Cozy UI Real-Data Wiring & 24h In-App Reminder (`FR-13`, `BR-01`, `BR-02`, `BR-13`, `NFR-03`)
* **Linked Requirements:** `FR-13`, `BR-01`, `BR-02`, `BR-13`, `NFR-03`
* **Dependencies:** `F-02`, `F-03` (from `main`); `CR-01` (`closesAt`, Lab 7); `codex/cozy-ui-preview` (`0858ae5`)
* **No new API endpoints.** All backend behavior (`ANONYMOUS` mode, `SurveyParticipation` deduplication, `Response.respondentId = null`) is already implemented in `main`. This feature covers:
  1. **UI real-data wiring**: Replace mock/hardcoded data in `NoticeBoard.tsx` and `DeskCalendar.tsx` with live data from `GET /api/surveys`.
  2. **24h In-App Reminder**: Client-side computed banner/toast.
* **No schema migration required** (uses existing `Survey.closesAt`, `Survey.mode`, `SurveyParticipation`).

#### UI Specification

**A. `NoticeBoard.tsx` — Live Survey Listings (RESPONDENT view)**
* Fetches `GET /api/surveys` on mount (RESPONDENT session). Renders surveys that pass department eligibility (`targetDepartment === null` OR `targetDepartment === currentUser.department`) and match **either**:
  * `status === "PUBLISHED"` (active or expired), **OR**
  * `answered === true` (including `CLOSED` or `isExpired` surveys, preserving Sprint 1 continuity per `FR-09`, `AC-18`, and Lab 6 `#51` so respondents can still click **"View My Submission"** $\rightarrow$ `/responses/:responseId` on `IDENTIFIED` surveys).
* Shows `answered` badge ("Completed" vs "Pending"), `closesAt` countdown / "Closed" badge, and `mode === "ANONYMOUS"` indicator.
* `DRAFT` surveys and department-ineligible surveys: **never rendered** on the board.

**B. `DeskCalendar.tsx` — Live Survey Deadline Pins**
* For each survey in `GET /api/surveys` where `closesAt !== null` and eligibility passes, renders a pin/dot on the calendar cell matching `closesAt` date (local timezone conversion from ISO-8601 UTC).
* Pin color: `PUBLISHED` + not expired + not answered → accent color; `answered === true` or `isExpired === true` → gray/muted.
* Clicking a pin navigates to `/surveys/:id`.

**C. 24h In-App Reminder Banner**
* Displayed globally (e.g., top of Desk Scene or sticky in NoticeBoard) when **at least one** survey satisfies all conditions:
  * `status === "PUBLISHED"` AND `!isExpired` AND `!answered`
  * `targetDepartment` eligibility passes
  * `closesAt !== null` AND `0 < (new Date(closesAt).getTime() - Date.now()) <= 86_400_000` (within 24 hours)
* Content: "⚠️ แบบสอบถาม [title] จะปิดรับคำตอบใน [X ชั่วโมง Y นาที] — ตอบได้เลย"
* **Auto-dismiss conditions** (re-computed on each API poll or on React state update):
  * `answered === true` after successful submission (`201 Created`)
  * `isExpired === true` (server-computed on next `GET /api/surveys`)
  * `status === "CLOSED"`
* **Implementation note:** No backend endpoint change. Use `useEffect` + `setInterval` polling `GET /api/surveys` every 60 seconds while reminder is visible. Priority: implement **after F-07 passes all tests**.

#### Acceptance Criteria & System Test Specification

| ID | Acceptance Criterion | System Test (STS) | Priority |
| :--- | :--- | :--- | :---: |
| **AC-47** | `NoticeBoard` renders only department-eligible surveys from the live API that are `PUBLISHED` **or** `answered === true` (including `CLOSED` / `isExpired` so `RESPONDENT` can access **"View My Submission"** per Sprint 1 `FR-09`/`AC-18`); `DRAFT` and department-ineligible surveys never appear on the board. | **TEST-49:** Log in as `student1` → `GET /api/surveys` mock returns 1 `DRAFT`, 1 `PUBLISHED`, and 1 `CLOSED` with `answered = true` → assert board renders the `PUBLISHED` survey and the `answered = true` `CLOSED` survey (with **"View My Submission"**), while `DRAFT` never renders. | P0 |
| **AC-48** | `DeskCalendar` displays a deadline pin on the correct date cell for each `PUBLISHED` survey with a non-null `closesAt` that the user is eligible for. | **TEST-50:** Inject a survey with `closesAt = tomorrow 23:59 UTC` → render `DeskCalendar` → assert a pin exists on the tomorrow cell; inject `targetDepartment = "ECE"` for `CPE` user → assert no pin renders. | P0 |
| **AC-49** | A 24h In-App Reminder banner appears when a survey closes within 24h, is not yet answered, and disappears after the user submits successfully. | **TEST-51:** Inject survey with `closesAt = now + 2h` + `answered = false` → assert banner visible with countdown; update mock to `answered = true` → re-render → assert banner absent. | P1 |
| **AC-50** | Submitting to an `ANONYMOUS` survey stores `Response.respondentId = null` and uses `SurveyParticipation` for deduplication; a second submission attempt returns `409 ALREADY_SUBMITTED`. | **TEST-52:** `POST /api/surveys/:id/responses` on `ANONYMOUS` survey → assert `201 Created`, DB `respondentId = null`; submit again → assert `409 ALREADY_SUBMITTED`. | P0 |

---

### 2.3 Feature `F-07`: Department Eligibility & Extended Question Types (`FR-14`, `FR-15`, `BR-08`–`BR-10`, `BR-12`, `NFR-04`)
* **Linked Requirements:** `FR-14`, `FR-15`, `BR-08`, `BR-09`, `BR-10`, `BR-12`, `NFR-04`
* **Dependencies:** `F-02`, `F-03`, `F-04` (from `main`)

#### Schema Migration (required — 1 migration file)

**Changes to `server/prisma/schema.prisma`:**
1. `Question.type` comment updated: `// "SINGLE_CHOICE" | "RATING" | "MULTIPLE_CHOICE" | "SHORT_TEXT"`
2. `Answer` model: add field `selectedOptionIds String[] @default([])` — stores selected `ChoiceOption.id` values for `MULTIPLE_CHOICE` answers (PostgreSQL `TEXT[]` array column).

**Migration rationale:** Keeps `@@unique([responseId, questionId])` intact (one `Answer` row per question per response). `SINGLE_CHOICE` continues using `Answer.optionId`; `RATING` uses `Answer.ratingValue`; `SHORT_TEXT` uses existing `Answer.textValue`; `MULTIPLE_CHOICE` uses new `Answer.selectedOptionIds`. No existing rows are mutated.

**Migration name:** `add_multiple_choice_and_department_eligibility`

#### UI Specification
* **Survey Creation/Edit form** (`/owner/surveys/new`, `/owner/surveys/:id/edit`):
  * `targetDepartment` dropdown: options `"All Departments"` (submits `null`) + department list (at minimum: `"CPE"`, `"ECE"`, `"ISE"`, `"CRE"`).
  * Question type selector now includes `MULTIPLE_CHOICE` (renders checkboxes, 2–10 options) and `SHORT_TEXT` (renders `<textarea>`, max 1,000 characters, no options array).
* **Survey response form** (`/surveys/:id`, RESPONDENT):
  * `MULTIPLE_CHOICE` questions: render one checkbox per option; allow selecting ≥ 1; validate at least 1 selected if `required: true`.
  * `SHORT_TEXT` questions: render `<textarea>` with character counter; validate non-empty after trim if `required: true`; max 1,000 chars.
* **Summary view** (`/owner/surveys/:id/summary`):
  * `MULTIPLE_CHOICE`: count and percentage per option (denominator = `totalResponses`; note one respondent may select multiple options so sum of % can exceed 100% — label accordingly as "Select all that apply").
  * `SHORT_TEXT`: list of text answers; if `mode === "ANONYMOUS"` display as plain text list without author name.

#### API Specification
* **`GET /api/surveys` (RESPONDENT filtering):** Server filters out surveys where `targetDepartment !== null AND targetDepartment !== currentUser.department`. Surveys with `targetDepartment === null` are always included.
* **`GET /api/surveys/:id` (eligibility guard):** If survey `targetDepartment !== null AND targetDepartment !== currentUser.department` → `403 DEPARTMENT_INELIGIBLE`.
* **`POST /api/surveys/:id/responses` (extended answer validation):**
  * Validation order additions (after existing checks in `AC-26`, Sprint 1):
    * `MULTIPLE_CHOICE`: `selectedOptionIds` must contain only valid `ChoiceOption.id` values belonging to that exact question (any unknown or cross-question `optionId` $\rightarrow$ `400 VALIDATION_ERROR`). Duplicate identical `optionId` entries in the array (e.g. `["opt-1", "opt-1"]`) are deduplicated before storage so one respondent cannot double-count an option. If `required: true` and deduplicated array is empty $\rightarrow$ `400 VALIDATION_ERROR`; if `required: false` and empty $\rightarrow$ skip storing `Answer` row (per `AC-26`).
    * `SHORT_TEXT`: trimmed `textValue` max 1,000 chars (`400 VALIDATION_ERROR` if longer). If `required: true` and `textValue` is null or empty/whitespace-only after trim $\rightarrow$ `400 VALIDATION_ERROR`. If `required: false` and null or empty/whitespace-only (`""` / `"   "`) $\rightarrow$ treat as unanswered (skip storing `Answer` row, per `AC-26`). `selectedOptionIds` must be absent or empty.
  * **Storage:** Insert one `Answer` row per answered question; `MULTIPLE_CHOICE` answers store deduplicated `selectedOptionIds` array; `optionId` and `ratingValue` remain `null`.
* **`GET /api/surveys/:id/summary` (extended aggregation):**
  * `MULTIPLE_CHOICE`: for each option, count rows in `Answer` where `selectedOptionIds @> ARRAY[optionId]`; compute `percentage = count / totalResponses * 100`.
  * `SHORT_TEXT`: return `shortTextAnswers` as `{ text: string }[]` uniformly across both `IDENTIFIED` and `ANONYMOUS` modes (summary omits respondent PII in all modes; full respondent attribution for `IDENTIFIED` surveys is provided by `GET /api/surveys/:id/export?type=raw` in `F-08`).
* **Failure Responses (new):**
  * `403 DEPARTMENT_INELIGIBLE` — authenticated user's department does not match `survey.targetDepartment`.

#### Acceptance Criteria & System Test Specification

| ID | Acceptance Criterion | System Test (STS) | Priority |
| :--- | :--- | :--- | :---: |
| **AC-51** | `GET /api/surveys` for a `RESPONDENT` with `department = "CPE"` excludes surveys with `targetDepartment = "ECE"` and includes surveys with `targetDepartment = null` or `targetDepartment = "CPE"`. | **TEST-53:** Seed 3 surveys (`targetDepartment = null`, `= "CPE"`, `= "ECE"`) all `PUBLISHED` → `GET /api/surveys` as `student1` (`department = "CPE"`) → assert 2 surveys returned (null and CPE); ECE survey absent. | P0 |
| **AC-52** | `GET /api/surveys/:id` and `POST /api/surveys/:id/responses` for a survey with `targetDepartment = "ECE"` by a `department = "CPE"` user return `403 DEPARTMENT_INELIGIBLE`. | **TEST-54:** Publish ECE-targeted survey → `GET /api/surveys/:id` as CPE student → `403 DEPARTMENT_INELIGIBLE`; `POST` responses → `403 DEPARTMENT_INELIGIBLE`. | P0 |
| **AC-53** | Submitting valid `MULTIPLE_CHOICE` answers (selecting ≥ 1 option) stores `Answer.selectedOptionIds` correctly; submitting empty `selectedOptionIds` for a `required: true` question returns `400 VALIDATION_ERROR`. | **TEST-55:** Submit 2 options for MULTIPLE_CHOICE required question → `201 Created`; retrieve summary → both options have count ≥ 1; submit empty array for required → `400 VALIDATION_ERROR`. | P0 |
| **AC-54** | `GET /api/surveys/:id/summary` returns correct per-option counts and percentages for `MULTIPLE_CHOICE` questions where total percentages may exceed 100%. | **TEST-56:** 2 respondents each select 2 of 3 options (overlapping) → summary counts match per-option frequency; response includes label `"multiple_select": true`. | P1 |
| **AC-55** | Submitting a `SHORT_TEXT` answer stores `Answer.textValue`; `required: true` empty/whitespace-only text returns `400 VALIDATION_ERROR`; text exceeding 1,000 chars returns `400 VALIDATION_ERROR`. | **TEST-57:** Submit `textValue = "   "` for required SHORT_TEXT → `400 VALIDATION_ERROR`; submit 1001-char string → `400 VALIDATION_ERROR`; submit valid text → `201 Created`, summary includes text entry. | P0 |
| **AC-56** | `GET /api/surveys/:id/summary` for an `ANONYMOUS` survey with `SHORT_TEXT` questions returns text answers without respondent identity fields (`respondentId`, `email`, `name`). | **TEST-58:** Create ANONYMOUS survey with SHORT_TEXT question → 2 responses → `GET /api/surveys/:id/summary` → assert `shortTextAnswers` array contains only `{ text: "..." }` objects, no identity fields. | P0 |

---

## 3. Completion Table

| Feature | Planned AC Count | Implementation Owner | Test Owner | Target Merge |
| :--- | :---: | :--- | :--- | :---: |
| `F-05` Edit Draft Survey | AC-43–AC-46 (4) | `@lmaybelgracel` (Backend) | `@lmaybelgracel` | Sprint 2 |
| `F-06` Anonymous Flow + Cozy UI | AC-47–AC-50 (4) | `@phatthidawadi` (Frontend) | `@phatthidawadi` | Sprint 2 |
| `F-07` Dept Eligibility + Extended Types | AC-51–AC-56 (6) | `@lmaybelgracel` (Backend + Schema) | Both | Sprint 2 |

**Definition of Done (Sprint 2):**
- [ ] All `P0` ACs have passing automated tests (server unit/integration OR client unit tests).
- [ ] Prisma migration `add_multiple_choice_and_department_eligibility` applied cleanly on a fresh `prisma migrate dev` and `prisma migrate deploy` (no data loss to existing Sprint 1 rows).
- [ ] `npm run test` passes all 54 existing Sprint 1 tests plus all new Sprint 2 tests.
- [ ] At least one reviewed and merged PR per feature (`F-05`, `F-06`/`F-07` may be combined if closely coupled).
- [ ] Sprint 2 release tagged on `main` and auto-deployed to `sda0ec11f` Cloud Run via Lab 5 pipeline.
- [ ] `docs/srs.md`, `docs/features.md`, `docs/system-sds.md`, and `docs/traceability.md` updated to reflect Sprint 2 completion.
