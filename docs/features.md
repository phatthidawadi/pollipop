# Feature Inventory (`docs/features.md`)
**Product Name:** Pollipop — University Review, Feedback, and Survey System  
**Repository:** `https://github.com/phatthidawadi/pollipop`  
**Team Members:**  
- **Student 1 (Author / Collaborator):** ภัทร์ธิดาวดี อุ่นคำ / Phatthidawadi Aunkham (67070505225, GitHub: `@phatthidawadi`)  
- **Student 2 (Author / Collaborator):** ปทิตญา แก้ววิเชียร / Patitaya Kaewwichian (67070505220, GitHub: `@lmaybelgracel`)  
**Document Version:** 1.3 (Final Delivery — All Sprints 1–3 Features `S-01`, `F-01`–`F-09` Delivered & Verified)  

---

## 1. Product Feature Inventory across 3 Sprints

The table below lists all product features for **Pollipop**, indexed by stable identifiers (`Feature ID`), summary descriptions, associated requirements (`FR`, `BR`, `NFR`), dependency prerequisites, targeted delivery sprints, and current implementation status:

| Feature ID | Feature Name & Scope Summary | Associated Requirements | Dependencies | Planned Sprint | Final Status (`v3.0-final`) |
| :--- | :--- | :--- | :---: | :---: | :---: |
| **S-01** | **System Foundation, Health & Readiness Probes:**<br>Three-tier project scaffolding (Express + React Vite + Prisma PostgreSQL), environment variable configuration, idempotent database seeding (`prisma.user.upsert`), and operational probes for service liveness (`GET /api/health`) and database connectivity (`GET /api/ready`). | FR-03, NFR-02, NFR-04, NFR-05, A-01, A-08 | None | **Sprint 1** | ✅ **Done** (Sprint 1 + Cloud Run) |
| **F-01** | **Authentication, Database Session & Role-Based Access Control:**<br>User login (`POST /api/auth/login`), logout (`POST /api/auth/logout`), current profile inspection (`GET /api/auth/me`) using database sessions (`pollipop_sid` HTTP-only cookie), `bcrypt` password hashing, RBAC enforcement (`OWNER` vs `RESPONDENT`), and back-button cache prevention (`Cache-Control: no-store` + `pageshow` guard). | FR-01, FR-02, BR-05, NFR-01, NFR-02, NFR-05 | S-01 | **Sprint 1** | ✅ **Done** (Sprint 1) |
| **F-02** | **Survey Creation, Listing & Lifecycle Management:**<br>`OWNER` creates surveys in `DRAFT` status; transitions survey state to `PUBLISHED` (`POST /api/surveys/:id/publish`) or `CLOSED` (`POST /api/surveys/:id/close`) with optional automatic `closesAt` deadline enforcement (`CR-01`, `v1.1`); enforces owner isolation (`BR-04`) and post-publish immutability (`BR-11`); displays role-specific listings (`GET /api/surveys`). | FR-04, FR-05, FR-06, FR-07, FR-12, BR-03, BR-04, BR-05, BR-07, BR-08, BR-11, NFR-04 | F-01 | **Sprint 1** (Maintained Lab 7) | ✅ **Done** (Sprint 1 + Lab 7 `CR-01`) |
| **F-03** | **Validated Response Submission & Own Response Inspection:**<br>`RESPONDENT` inspects open surveys (`GET /api/surveys/:id`), submits validated answers (`POST /api/surveys/:id/responses`) within an atomic database transaction, blocks duplicate submissions (`409 ALREADY_SUBMITTED`), rejects draft/closed/expired submissions (`404` / `409`), handles optional questions, and enables review of own answers (`GET /api/responses/:id`) with cross-response privacy guards (`403 Forbidden`). | FR-08, FR-09, BR-01, BR-02, BR-05, BR-06, BR-07, BR-09, BR-12, NFR-03, NFR-04 | F-01, F-02 | **Sprint 1** (Maintained Lab 6–7) | ✅ **Done** (Sprint 1 + Lab 6/7) |
| **F-04** | **Survey Aggregate Summary & Analytics Dashboard:**<br>`OWNER` inspects real-time server-side calculated summary statistics (`GET /api/surveys/:id/summary`): total responses, option counts/percentages, rating mean (2 decimals) with frequency distribution, guarded against unauthorized viewers (`403 Forbidden`). | FR-10, BR-04, BR-05, BR-10, BR-13 | F-02, F-03 | **Sprint 1** | ✅ **Done** (Sprint 1) |
| **F-05** | **Draft Survey Editing & Question Reordering (Modify Only):**<br>`OWNER` can update survey titles, descriptions, mode, `targetDepartment`, `closesAt`, and reordered questions (`PUT /api/surveys/:id`) strictly while in `DRAFT` status (`409 SURVEY_NOT_DRAFT` on `PUBLISHED`/`CLOSED`; no `DELETE` per `FR-11`). | FR-11, BR-03, BR-04, BR-11, NFR-04 | F-02 | **Sprint 2** | ✅ **Done** (PR #77) |
| **F-06** | **True Anonymous Survey Mode, Cozy UI Real-Data Wiring & 24h In-App Reminder:**<br>`ANONYMOUS` surveys with decoupled `SurveyParticipation` and `Response.respondentId = null`; integrated Cozy UI (`NoticeBoard`, `DeskCalendar` deadline pins, filtered `CozyDeskScene` mini-monitor preserving answered history) and 24-hour in-app deadline reminder banner. | FR-12, FR-13, BR-01, BR-02, BR-13, NFR-03 | F-02, F-03 | **Sprint 2** | ✅ **Done** (PR #76) |
| **F-07** | **Department Eligibility Control & Extended Question Types:**<br>Server-enforced `targetDepartment` filtering (`GET /api/surveys`) and `403 DEPARTMENT_INELIGIBLE` guard, alongside `MULTIPLE_CHOICE` (`Answer.selectedOptionIds TEXT[]` Option B, deduplication, `multiple_select: true`) and `SHORT_TEXT` (max 1,000 chars, PII-free summary). | FR-14, FR-15, BR-08, BR-09, BR-10, BR-12, NFR-04 | F-02, F-03, F-04 | **Sprint 2** | ✅ **Done** (PR #79) |
| **F-08** | **Survey Results CSV Export (Summary & Raw):**<br>`OWNER` exports aggregate summary (`type=summary`) and raw response (`type=raw`) CSV files via `GET /api/surveys/:id/export` with `ANONYMOUS` PII stripping (`Anonymous #N` + Fisher-Yates shuffle), RFC-4180 quoting, formula-injection sanitization, and Summary UI download buttons. | FR-16, BR-04, BR-05, BR-10, BR-13 | F-04, F-06, F-07 | **Sprint 3** (Deliverable 2 Slice) | ✅ **Done** (PR #78) |
| **F-09** | **Edge-Case Hardening, Accessibility, Cozy UI Final Polish & Full E2E Regression Suite:**<br>`F-09a` (PR #88) WCAG AA contrast (`≥ 4.5:1`), keyboard nav, mock planner removal, live `DeskCalendar` reminders, full-width `NoticeBoard`, and direct drag-to-reposition photo framing; `F-09b` (PR #89) double-submit guard, global `401` session-expiry redirect + `"Session expired."` toast, and `NETWORK_ERROR` resilience via `apiFetchRaw`; `F-09c` (PR #90) full 3-sprint PostgreSQL 16 E2E regression suite (`TEST-69`). | NFR-01, NFR-02, NFR-03, NFR-04, NFR-05 | All Features | **Sprint 3** | ✅ **Done** (PR #88, #89, #90) |

---

## 2. Feature Dependency Graph

```mermaid
flowchart LR
    subgraph Sprint_1["Sprint 1: Core Vertical Slice & Cloud-Ready Baseline"]
        S01["S-01: System Foundation\n(/api/health, /api/ready, Seed)"]
        F01["F-01: Auth, DB Session\n& Role Access Control"]
        F02["F-02: Survey Creation,\nListing & Publication"]
        F03["F-03: Response Submission\n& Own Response View"]
        F04["F-04: Survey Aggregate\nSummary View"]
    end

    subgraph Sprint_2["Sprint 2: Core Expansion (Done)"]
        F05["F-05: Draft Survey\nEditing (PUT Only)"]
        F06["F-06: Anonymous Mode,\nCozy UI & 24h Reminder"]
        F07["F-07: Department Eligibility\n& Extended Question Types"]
    end

    subgraph Sprint_3["Sprint 3: Export & Hardening (Done)"]
        F08["F-08: CSV Export\n(Summary & Raw)"]
        F09["F-09: Edge-Case Hardening,\nWCAG & Full Regression"]
    end

    S01 --> F01
    F01 --> F02
    F01 --> F03
    F02 --> F03
    F02 --> F04
    F03 --> F04

    F02 --> F05
    F02 --> F06
    F03 --> F06
    F02 --> F07
    F04 --> F07

    F04 --> F08
    F06 --> F08
    F07 --> F08
    F08 --> F09
```
