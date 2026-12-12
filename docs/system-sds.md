# System-Level Software Design Specification (`docs/system-sds.md`)
**Product Name:** Pollipop — University Review, Feedback, and Survey System  
**Repository:** `https://github.com/phatthidawadi/pollipop`  
**Team Members:**  
- **Student 1 (Author / Collaborator):** ภัทร์ธิดาวดี อุ่นคำ / Phatthidawadi Aunkham (67070505225, GitHub: `@phatthidawadi`)  
- **Student 2 (Author / Collaborator):** ปทิตญา แก้ววิเชียร / Patitaya Kaewwichian (67070505220, GitHub: `@lmaybelgracel`)  
**Document Version:** 1.3 (Final Delivery — Complete Sprints 1–3 Architecture including `F-09a` WCAG/Cozy UI Polish, `F-09b` Client Resilience, and `F-09c` Full E2E Regression)  

---

## 1. Architecture and Data Design

### 1.1 Selected Technology Stack & Three-Tier Component Responsibilities
The **Pollipop** platform implements a clean **Three-Tier Architecture**, separating concerns between the client presentation layer (`client/`), server application/API layer (`server/`), and persistent database layer (`PostgreSQL 16`):

| Layer / Component | Technology Stack | Primary Responsibilities & Enforcement of Business Rules |
| :--- | :--- | :--- |
| **Presentation Tier**<br>(`client/`) | React 18, Vite, TypeScript, React Router v6 | - Role-aware rendering (`OWNER` vs `RESPONDENT`) managing Loading, Empty, and Error UI states.<br>- Automated credential inclusion with requests (`credentials: 'include'`).<br>- Intercepting browser `pageshow` history navigation events to verify active session against `/api/auth/me` on back-button clicks post-logout.<br>- *Note:* UI button disabling is solely a UX convenience; **all security and access constraints are strictly enforced server-side**. |
| **Application / API Tier**<br>(`server/`) | Node.js, Express, TypeScript, Zod, `bcryptjs`, `cookie-parser` | - **Authentication & Session Middleware:** Validates `pollipop_sid` cookies against the database `Session` table, checks expiry (`expiresAt`), and injects `Cache-Control: no-store` headers into all protected routes.<br>- **Role & Ownership Authorization:** Strictly enforces `BR-04` (Ownership Isolation), `BR-05` (Role Segregation), and `BR-06` (Cross-Response Privacy) on every endpoint.<br>- **Input & Domain Validation:** Uses Zod schemas for request validation with structured dot-path error notations (`NFR-04`), and coordinates atomic business transactions. |
| **Data Persistence Tier**<br>(`server/prisma/`) | PostgreSQL 16, Prisma ORM | - Stores durable entities: `User`, `Session`, `Survey`, `Question`, `ChoiceOption`, `SurveyParticipation`, `Response`, and `Answer`.<br>- Enforces database-level constraints including `@@unique([surveyId, userId])` on `SurveyParticipation` for race-condition prevention (`BR-01`, `NFR-03`).<br>- Executes multi-table response submissions inside atomic transactions (`prisma.$transaction`). |

### 1.2 System Architecture Diagram

```mermaid
flowchart TB
    subgraph Client_Tier["Presentation Tier (Browser)"]
        UI["React + Vite SPA (client/)\n- Role-aware Views\n- Form & Error State Display\n- pageshow bfcache Guard"]
    end

    subgraph Server_Tier["Application / API Tier (server/)"]
        Health["Health & Readiness Probes\nGET /api/health\nGET /api/ready"]
        AuthMW["Auth & Cache Middleware\n- Verify pollipop_sid in DB\n- Set Cache-Control: no-store\n- Role Guard (OWNER / RESPONDENT)"]
        ZodVal["Zod Validation Layer\n- Structured Error Responses\n- Dot-path Field Notation"]
        Controllers["Domain Controllers & Services\n- Auth Service (F-01)\n- Survey Lifecycle Service (F-02)\n- Response Transaction Service (F-03)\n- Aggregate Summary Calculator (F-04)"]
    end

    subgraph Data_Tier["Data Persistence Tier (PostgreSQL / Prisma)"]
        DB[("PostgreSQL Database\n- User & Session\n- Survey, Question, ChoiceOption\n- SurveyParticipation (Unique surveyId+userId)\n- Response & Answer")]
    end

    UI <-->|"HTTP JSON + Cookie (pollipop_sid)\ncredentials: include"| AuthMW
    UI -->|"Public Login"| Controllers
    AuthMW --> ZodVal
    ZodVal --> Controllers
    Controllers <-->|"Prisma Client\n(Atomic $transaction)"| DB
    Health <-->|"SELECT 1"| DB
```

---

### 1.3 Data Model & Entity-Relationship Diagram (ERD)

The database schema decouples **`SurveyParticipation`** (who completed which survey) from **`Response`** (the submitted answer payload). In `IDENTIFIED` mode, `Response.respondentId` is set to allow respondents to review their submissions (`GET /api/responses/:id`). In `ANONYMOUS` mode, `Response.respondentId` is set to `null`, ensuring duplicate submissions are blocked while identity remains permanently unlinked.

```mermaid
erDiagram
    User ||--o{ Session : "has active sessions"
    User ||--o{ Survey : "owns (ownerId)"
    User ||--o{ SurveyParticipation : "participates in (userId)"
    User ||--o{ Response : "submits in IDENTIFIED mode (respondentId nullable)"

    Survey ||--|{ Question : "contains (1..50)"
    Survey ||--o{ SurveyParticipation : "tracks completion"
    Survey ||--o{ Response : "receives"

    Question ||--o{ ChoiceOption : "has choices (2..10 for SINGLE_CHOICE)"
    Question ||--o{ Answer : "answered by"

    Response ||--|{ Answer : "contains"
    ChoiceOption ||--o{ Answer : "selected option"

    User {
        string id PK
        string email UK
        string passwordHash
        string name
        enum role "OWNER | RESPONDENT"
        string department "e.g. CPE, ENV"
        boolean isActive
        datetime createdAt
        datetime updatedAt
    }

    Session {
        string id PK "Session Token (UUID/Random)"
        string userId FK
        datetime expiresAt
        datetime createdAt
    }

    Survey {
        string id PK
        string title
        string description
        enum status "DRAFT | PUBLISHED | CLOSED"
        enum mode "IDENTIFIED | ANONYMOUS"
        string targetDepartment "Nullable (All Depts) or CPE/ECE/ISE/CRE (F-07)"
        datetime closesAt "Optional UTC deadline (Lab 7 CR-01; null = manual close)"
        string ownerId FK
        datetime createdAt
        datetime updatedAt
    }

    Question {
        string id PK
        string surveyId FK
        string text
        enum type "SINGLE_CHOICE | RATING | MULTIPLE_CHOICE | SHORT_TEXT"
        int orderIndex
        boolean required
        datetime createdAt
    }

    ChoiceOption {
        string id PK
        string questionId FK
        string text
        int orderIndex
    }

    SurveyParticipation {
        string id PK
        string surveyId FK
        string userId FK
        datetime participatedAt
    }

    Response {
        string id PK
        string surveyId FK
        string respondentId FK "Nullable for ANONYMOUS mode"
        datetime submittedAt
    }

    Answer {
        string id PK
        string responseId FK
        string questionId FK
        string optionId FK "Nullable for RATING / MULTIPLE_CHOICE / SHORT_TEXT"
        string[] selectedOptionIds "PostgreSQL TEXT[] for MULTIPLE_CHOICE (F-07 Option B)"
        int ratingValue "Nullable for choices / text (1..5)"
        string textValue "Nullable; SHORT_TEXT max 1000 chars (F-07)"
    }
```

---

### 1.4 Complete Prisma Schema (`server/prisma/schema.prisma`)

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

enum Role {
  OWNER
  RESPONDENT
}

enum SurveyStatus {
  DRAFT
  PUBLISHED
  CLOSED
}

enum SurveyMode {
  IDENTIFIED
  ANONYMOUS
}

enum QuestionType {
  SINGLE_CHOICE
  RATING
  MULTIPLE_CHOICE
  SHORT_TEXT
}

model User {
  id             String                @id @default(cuid())
  email          String                @unique
  passwordHash   String
  name           String
  role           Role
  department     String                @default("GENERAL")
  isActive       Boolean               @default(true)
  createdAt      DateTime              @default(now())
  updatedAt      DateTime              @updatedAt

  sessions       Session[]
  surveys        Survey[]              @relation("OwnerSurveys")
  participations SurveyParticipation[]
  responses      Response[]            @relation("RespondentResponses")

  @@index([email])
}

model Session {
  id        String   @id
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  expiresAt DateTime
  createdAt DateTime @default(now())

  @@index([userId])
  @@index([expiresAt])
}

model Survey {
  id               String                @id @default(cuid())
  title            String
  description      String?
  status           SurveyStatus          @default(DRAFT)
  mode             SurveyMode            @default(IDENTIFIED)
  targetDepartment String?
  closesAt         DateTime?
  ownerId          String
  owner            User                  @relation("OwnerSurveys", fields: [ownerId], references: [id], onDelete: Cascade)
  createdAt        DateTime              @default(now())
  updatedAt        DateTime              @updatedAt

  questions        Question[]
  participations   SurveyParticipation[]
  responses        Response[]

  @@index([ownerId])
  @@index([status])
}

model Question {
  id         String         @id @default(cuid())
  surveyId   String
  survey     Survey         @relation(fields: [surveyId], references: [id], onDelete: Cascade)
  text       String
  type       QuestionType
  orderIndex Int            @default(0)
  required   Boolean        @default(true)
  createdAt  DateTime       @default(now())

  options    ChoiceOption[]
  answers    Answer[]

  @@index([surveyId])
}

model ChoiceOption {
  id         String   @id @default(cuid())
  questionId String
  question   Question @relation(fields: [questionId], references: [id], onDelete: Cascade)
  text       String
  orderIndex Int      @default(0)

  answers    Answer[]

  @@index([questionId])
}

model SurveyParticipation {
  id             String   @id @default(cuid())
  surveyId       String
  userId         String
  participatedAt DateTime @default(now())

  survey         Survey   @relation(fields: [surveyId], references: [id], onDelete: Cascade)
  user           User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([surveyId, userId])
  @@index([surveyId])
  @@index([userId])
}

model Response {
  id           String    @id @default(cuid())
  surveyId     String
  respondentId String?
  submittedAt  DateTime  @default(now())

  survey       Survey    @relation(fields: [surveyId], references: [id], onDelete: Cascade)
  respondent   User?     @relation("RespondentResponses", fields: [respondentId], references: [id], onDelete: SetNull)
  answers      Answer[]

  @@index([surveyId])
  @@index([respondentId])
}

model Answer {
  id                String        @id @default(cuid())
  responseId        String
  questionId        String
  optionId          String?
  selectedOptionIds String[]      @default([])
  ratingValue       Int?
  textValue         String?

  response          Response      @relation(fields: [responseId], references: [id], onDelete: Cascade)
  question          Question      @relation(fields: [questionId], references: [id], onDelete: Cascade)
  option            ChoiceOption? @relation(fields: [optionId], references: [id], onDelete: SetNull)

  @@unique([responseId, questionId])
  @@index([responseId])
  @@index([questionId])
}
```

---

## 2. UI, API and Access Conventions

### 2.1 Main Screens, Navigation & Shared UI Behavior
The frontend application (`client/`) enforces consistent navigation and state handling across all views:

| Screen / Route | Target Role | Primary UI Purpose & Navigation | Loading, Empty, Validation & Error State Behavior |
| :--- | :---: | :--- | :--- |
| **Login View**<br>`/login` | Public / Unauthenticated | Email and password login form. Redirects authenticated `OWNER` to `/owner/surveys` and `RESPONDENT` to `/surveys`. | - **Validation:** Client checks non-empty email/password before dispatch.<br>- **Loading:** Disables submit button while awaiting `POST /api/auth/login`.<br>- **Error:** Renders a banner (`role="alert"`) on `400`/`401` responses. |
| **Owner Dashboard**<br>`/owner/surveys` | `OWNER` | Lists surveys created by the logged-in owner with status badges (`DRAFT`, `PUBLISHED`, `CLOSED`), `targetDepartment`, `questionCount`, optional `closesAt` / `isExpired` deadline badge, response counts, and actions to Create, Edit (`DRAFT` only), Publish, Close, or View Summary. | - **Loading:** Displays loading indicator while fetching `GET /api/surveys`.<br>- **Empty:** Displays an empty-state callout with a link to create the first survey when 0 surveys exist.<br>- **Error:** Displays actionable error banner on `403`/`409` state transition or `SURVEY_DEADLINE_PASSED` failures. |
| **Survey Builder**<br>`/owner/surveys/new` | `OWNER` | Dynamic form to author survey `title`, `description`, `mode`, `targetDepartment` (`All Departments` / `CPE` / `ECE` / `ISE` / `CRE`), optional `closesAt` deadline (`datetime-local` → ISO-8601 UTC), and `1..50` questions (`SINGLE_CHOICE`, `MULTIPLE_CHOICE`, `RATING`, `SHORT_TEXT`, plus `required` flag). | - **Validation:** Validates title length, question text, option counts (`2..10` for choice types), and future `closesAt`; maps server `details[].field` dot-paths (`questions.0.options`, `closesAt`) to inline alerts. |
| **Edit Draft Survey**<br>`/owner/surveys/:id/edit` | `OWNER` (Survey Owner) | Pre-populated form for editing a `DRAFT` survey (`PUT /api/surveys/:id`), supporting question reordering (`↑/↓`), `targetDepartment`, `closesAt`, and all 4 question types. Locks form via `getEditSurveyLockState` if `status !== 'DRAFT'`. | - **Non-Draft Lock:** Renders lock notice `"Only draft surveys can be edited."` and disables `<fieldset>` for `PUBLISHED`/`CLOSED` surveys.<br>- **Error:** Surfaces `409 SURVEY_NOT_DRAFT`, `403 FORBIDDEN`, or `400 VALIDATION_ERROR`. |
| **Owner Summary View**<br>`/owner/surveys/:id/summary` | `OWNER` (Survey Owner) | Displays `totalResponses`, option counts/percentages for `SINGLE_CHOICE` & `MULTIPLE_CHOICE` (`"Select all that apply"`, sum may exceed 100%), `averageRating` (2 decimals) + distribution for `RATING`, PII-free `shortTextAnswers` list for `SHORT_TEXT`, and **Export Summary CSV** / **Export Raw CSV** download buttons (`F-08`). | - **Empty (0 Responses):** Renders `totalResponses: 0`, `0%` option bars, and `"No ratings yet (0.00)"` without division-by-zero errors (`AC-31`).<br>- **Error:** Displays `403 Forbidden` message if accessed by non-owner, or inline `"Export failed — please try again."` on CSV export errors. |
| **Respondent Survey List**<br>`/surveys` | `RESPONDENT` | Cozy UI workspace (`CozyDeskScene` with filtered mini-monitor, `NoticeBoard` with status/deadline modal, `DeskCalendar` deadline pins) + 24-hour in-app reminder banner for unanswered `PUBLISHED` surveys expiring within 24h. Displays department-eligible `PUBLISHED`/`CLOSED` surveys with completion badges and `/responses/:responseId` links. | - **Loading:** Shows loading state while querying `GET /api/surveys`.<br>- **Empty:** Displays empty board state when no eligible surveys are available. |
| **Survey Response Form**<br>`/surveys/:id` | `RESPONDENT` | Renders radio options (`SINGLE_CHOICE`), checkboxes (`MULTIPLE_CHOICE`), 1–5 rating selectors (`RATING`), and 1,000-char `<textarea>` (`SHORT_TEXT`). Locks/hides form via `getTakeSurveyLockState` when `answered === true`, `status === 'CLOSED'`, or `isExpired === true`. | - **Validation:** Highlights unanswered required questions (`400 VALIDATION_ERROR`).<br>- **Error:** Displays conflict/permission alert on duplicate (`409 ALREADY_SUBMITTED`), closed (`409 SURVEY_NOT_OPEN`), expired (`409 SURVEY_EXPIRED`), or department mismatch (`403 DEPARTMENT_INELIGIBLE`). |
| **Own Response View**<br>`/responses/:id` | `RESPONDENT` (Submission Owner) | Read-only view displaying the respondent's submitted answers (all 4 question types including mapped `MULTIPLE_CHOICE` option labels and `SHORT_TEXT` text) and timestamp in `IDENTIFIED` mode. | - **Error:** Renders `403 Forbidden` alert without leaking data if another respondent or owner attempts access (`BR-06`, `AC-28`, `AC-29`). |

### 2.2 Role-Based Access Control (RBAC) Matrix

| Endpoint | Method | Unauthenticated | `RESPONDENT` | Survey `OWNER` | Other `OWNER` |
| :--- | :---: | :---: | :---: | :---: | :---: |
| `/api/health` | GET | Allowed | Allowed | Allowed | Allowed |
| `/api/ready` | GET | Allowed | Allowed | Allowed | Allowed |
| `/api/auth/login` | POST | Allowed | Allowed | Allowed | Allowed |
| `/api/auth/me` | GET | `401 Unauthorized` | Allowed | Allowed | Allowed |
| `/api/auth/logout` | POST | `401 Unauthorized` | Allowed | Allowed | Allowed |
| `/api/surveys` | GET | `401 Unauthorized` | Allowed (Dept-eligible `PUBLISHED`/`CLOSED`) | Allowed (Own only) | Allowed (Own only) |
| `/api/surveys` | POST | `401 Unauthorized` | `403 Forbidden` | Allowed (`DRAFT`) | Allowed (`DRAFT`) |
| `/api/surveys/:id` | GET | `401 Unauthorized` | Allowed (`PUBLISHED`/`CLOSED`; `403 DEPARTMENT_INELIGIBLE` if dept mismatch) | Allowed (Own only) | `403 Forbidden` |
| `/api/surveys/:id` | PUT | `401 Unauthorized` | `403 Forbidden` | Allowed (Own `DRAFT` only; `409 SURVEY_NOT_DRAFT` otherwise) | `403 Forbidden` |
| `/api/surveys/:id/publish` | POST | `401 Unauthorized` | `403 Forbidden` | Allowed (Own only) | `403 Forbidden` |
| `/api/surveys/:id/close` | POST | `401 Unauthorized` | `403 Forbidden` | Allowed (Own only) | `403 Forbidden` |
| `/api/surveys/:id/responses` | POST | `401 Unauthorized` | Allowed (Atomic Tx; `403 DEPARTMENT_INELIGIBLE` if dept mismatch) | `403 Forbidden` | `403 Forbidden` |
| `/api/responses/:id` | GET | `401 Unauthorized` | Allowed (Own only) | `403 Forbidden` | `403 Forbidden` |
| `/api/surveys/:id/summary` | GET | `401 Unauthorized` | `403 Forbidden` | Allowed (Own only) | `403 Forbidden` |
| `/api/surveys/:id/export` | GET | `401 Unauthorized` | `403 Forbidden` | Allowed (Own only; `?type=summary\|raw`) | `403 Forbidden` |

### 2.3 Standard Survey DTO, CSV Export Sanitization & Error Response Shape
All Survey API responses (`POST /api/surveys`, `PUT /api/surveys/:id`, `GET /api/surveys`, `GET /api/surveys/:id`, `POST /api/surveys/:id/publish`, `POST /api/surveys/:id/close`) include `targetDepartment: string | null`, `closesAt: string | null` (ISO-8601 UTC timestamp), and computed `isExpired: boolean` (`closesAt !== null && Date.now() >= new Date(closesAt).getTime()`) to ensure consistent eligibility and deadline state across client and server (`v1.2`).

CSV Export responses (`GET /api/surveys/:id/export?type=summary|raw`) return `Content-Type: text/csv; charset=utf-8` and `Content-Disposition: attachment; filename="pollipop-survey-<surveyId>-<type>-<YYYYMMDD>.csv"`. All cells pass through `sanitizeCsvCell` (prefixing leading `=`, `+`, `-`, `@` with `'` to prevent spreadsheet formula injection, followed by RFC-4180 double-quote wrapping/escaping). In `ANONYMOUS` mode, raw CSV omits `RespondentId`/`RespondentEmail`/`RespondentName`, substitutes `"Anonymous #N"`, and applies a Fisher-Yates shuffle to prevent re-identification by submission order.

All API errors return a standard JSON structure adhering to `NFR-04` and never leak internal stack traces:
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "ข้อมูลคำขอไม่ถูกต้อง",
    "details": [
      {
        "field": "questions.0.options",
        "message": "คำถามแบบตัวเลือกเดียวต้องมีตัวเลือกอย่างน้อย 2 ตัวเลือก"
      }
    ]
  }
}
```

### 2.4 Credential Handling, Password Hashing & Session Lifecycle
1. **Password Hashing:** User passwords are never stored or logged in plaintext. During seeding (`prisma/seed.ts`) and authentication (`POST /api/auth/login`), passwords are hashed and verified using `bcryptjs` with `10` salt rounds (`$2a$` / `$2b$` prefix).
2. **Session Creation & Expiry:** Upon valid login, the server generates a cryptographically random UUID session record in the database `Session` table with a 24-hour TTL (`expiresAt = now + 24h`) and issues an `HttpOnly; SameSite=Lax; Path=/` cookie named `pollipop_sid`.
3. **Current-User Retrieval & Cache Prevention:** Every protected endpoint invokes `requireAuth`, which looks up `pollipop_sid` in the `Session` table, verifies `expiresAt > now`, attaches `req.user` (excluding `passwordHash`), and sets `Cache-Control: no-store, no-cache, must-revalidate, proxy-revalidate` and `Pragma: no-cache`.
4. **Logout & Back-Button Protection:** `POST /api/auth/logout` deletes the session row from the database and clears the `pollipop_sid` cookie. On the client, a global `window.addEventListener('pageshow', ...)` listener re-verifies session state with `GET /api/auth/me` on browser history navigation (`event.persisted` or back/forward traversal) and immediately redirects to `/login` if unauthenticated (`AC-38`).

### 2.5 Sprint 3 Client Resilience, Accessibility & Cozy UI Final Polish (`F-09a` & `F-09b`)
1. **Unified Raw & JSON Transport Resilience (`client/src/api.ts`, `client/src/requestResilience.ts`):**
   - `apiFetchRaw(path, options)` wraps `fetch(...)` with `credentials: 'include'`, `cache: 'no-store'`, structured `NETWORK_ERROR` translation (`"Connection error — please try again"`), and a global `401` unauthorized callback (`registerUnauthorizedHandler`, skipping `/api/auth/login` and `/api/auth/logout`).
   - Both `apiRequest<T>()` (JSON endpoints) and `SurveySummaryPage.handleExportCsv()` (CSV binary downloads) route through `apiFetchRaw`, ensuring every authenticated API call consistently handles session expiry and offline errors without crashing UI state.
2. **Double-Submit Protection & Session Preservation (`AuthContext.tsx`, `App.tsx`):**
   - `createSubmitGuard()` provides a synchronous in-flight lock wired into `LoginPage`, `CreateSurveyPage`, `EditSurveyPage`, and `TakeSurveyPage` alongside `disabled={submitting}` so rapid double-clicks emit strictly one HTTP request (`AC-65` / `TEST-67`).
   - On `401` during an active session, `AuthContext` clears `user` (triggering `ProtectedRoute` redirect to `/login`) and surfaces `"Session expired."` (`data-testid="session-expired-toast"`, `AC-66` / `TEST-68`). On transient `NETWORK_ERROR` during background `refreshSession`, `AuthContext` preserves the active `user` state rather than logging the user out.
3. **WCAG AA Accessibility, Keyboard Navigation & Cozy UI Polish (`F-09a`):**
   - Removed unused `MyPlannerModal.tsx` and default mock planner tasks (`tasks: []`); `DeskCalendarModal` displays live survey deadline pins, an urgent `≤ 24h` reminder card (`calendar-urgent-24h`), and open surveys without deadlines (`calendar-no-deadline-surveys`) with direct navigation to `/surveys/:id`.
   - `/surveys?view=board` renders full-width `.cozy-room-layout.board-full-width` without sidebar clutter; `StudentProfileCard.tsx` supports direct pointer-capture photo drag (`computeDraggedPhotoOffset`, clamped `[-40, 40]`).
   - Verified WCAG AA contrast (`≥ 4.5:1`), high-contrast `:focus-visible` (`3px solid #9d174d`), and `Enter`/`Space`/`Escape` keyboard navigation across modals and cards (`TEST-65`, `TEST-66`).

---

## 3. Configuration and Delivery Design (Production GCP Deployment)

### 3.1 Environment Variables & Secret Hygiene
All runtime configuration is injected via environment variables. Real credentials and `.env` files are excluded via `.gitignore`; only synthetic examples are committed in `.env.example`:

| Variable Name | Layer | Default / Example Value | Purpose & Secret Handling |
| :--- | :---: | :--- | :--- |
| `DATABASE_URL` | `server/` | `postgresql://postgres:postgres@localhost:5432/pollipop?schema=public` | Prisma PostgreSQL 16 connection string. Injected via Cloud Run environment / Secret Manager in production. |
| `PORT` | `server/` | `3000` (`8080` on Cloud Run) | HTTP listening port for the Express server. |
| `CORS_ORIGIN` | `server/` | `http://localhost:5173` | Allowed frontend origin(s) for credentialed CORS requests. |
| `SESSION_SECRET` | `server/` | `replace-with-strong-random-session-secret` | Cryptographic session secret (`NFR-05`). Injected via Cloud Run Secret Manager in production. |
| `DEMO_USER_PASSWORD` | `server/prisma/` | `ChangeMeInDev123!` (local synthetic fallback) | Password hashed by `prisma/seed.ts` when provisioning the 6 seeded synthetic accounts (`A-08`). Required explicitly in production. |

### 3.2 Production Docker & Google Cloud Platform (GCP) Deployment Components
1. **Container Packaging:** Multi-stage `Dockerfile` building the React Vite client (`client/dist`) and TypeScript Express server (`server/dist`), served as a unified container or tiered service.
2. **Compute Engine:** Hosted on **Google Cloud Run** (`asia-southeast1`) with stateless container instances backed by database sessions (`Session` table) so logins survive container restarts.
3. **Database:** Managed **Google Cloud SQL for PostgreSQL 16**, connected via Cloud SQL Auth Proxy / Unix socket.
4. **Automated Migrations & Idempotent Seed:** Executed during deployment via `npx prisma migrate deploy && npx tsx prisma/seed.ts` (`prisma.user.upsert`).
5. **Observability:** `/api/health` (liveness) and `/api/ready` (`SELECT 1` database readiness) serve as Cloud Run health probes and Lab 5 smoke test endpoints.
