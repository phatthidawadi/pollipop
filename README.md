# Pollipop — University Review, Feedback, and Survey System

[![Final Delivery](https://img.shields.io/badge/Final%20Delivery-v3.0--final-success)](./docs/srs.md)
[![CI Tests & Docker](https://img.shields.io/badge/Automated%20Tests-98%2F98%20Passing-brightgreen)](./docs/traceability.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

**CPE 334 Software Engineering Project (Semester 1/2026) | Theme 10: Review, Feedback, and Survey System**  
**Repository:** `https://github.com/phatthidawadi/pollipop`  
**Live Production URL (Google Cloud Run):** `https://sda0ec11f-4d7hbszvwq-as.a.run.app`  
**Team TH-024 (`No Mercy`):**  
- **Student 1:** ภัทร์ธิดาวดี อุ่นคำ (Phatthidawadi Aunkham) — `67070505225` (GitHub: `@phatthidawadi`)  
- **Student 2:** ปทิตญา แก้ววิเชียร (Patitaya Kaewwichian) — `67070505220` (GitHub: `@lmaybelgracel`)  

---

## Product Summary across 3 Sprints (`S-01`, `F-01`–`F-09`)

* **Sprint 1 (`v1.0` + Lab 5–7):** System foundation & Cloud probes (`S-01`), DB-backed session auth & RBAC with back-button cache guard (`F-01`), survey lifecycle `DRAFT → PUBLISHED → CLOSED` with automatic `closesAt` deadline enforcement (`F-02`, `CR-01`), atomic validated response submission & own-response inspection (`F-03`), and server-side aggregate summary analytics (`F-04`).
* **Sprint 2 (`v2.0-deliverable2`):** Atomic draft editing `PUT /api/surveys/:id` (`F-05`), true `ANONYMOUS` separation (`SurveyParticipation` + `Response.respondentId = null`) with Cozy UI real-data wiring & 24-hour in-app deadline reminders (`F-06`), and department eligibility (`targetDepartment`, `403 DEPARTMENT_INELIGIBLE`) + `MULTIPLE_CHOICE` (`selectedOptionIds TEXT[]`) & `SHORT_TEXT` (`≤ 1,000` chars) question types (`F-07`).
* **Sprint 3 (`v3.0-final`):** Summary & Raw CSV export with `ANONYMOUS` PII stripping (`Anonymous #N` + Fisher-Yates shuffle), RFC-4180 quoting & formula-injection guard (`F-08`), WCAG AA contrast (`≥ 4.5:1`), keyboard navigation, mock-planner removal, live `DeskCalendar` reminders, full-width `NoticeBoard` & direct drag-to-reposition profile photo (`F-09a`), synchronous double-submit guard, global `401` session-expiry redirect + `"Session expired."` toast & `NETWORK_ERROR` resilience via `apiFetchRaw` (`F-09b`), and full 3-sprint PostgreSQL 16 E2E regression suite (`F-09c`).

---

## Project Documentation Index

1. **[Software Requirements Specification (`docs/srs.md`, v1.3)](./docs/srs.md)** — Stakeholder context, scope, `FR-01`..`FR-16`, `BR-01`..`BR-13`, `NFR-01`..`NFR-05`, and design decisions.
2. **[Feature Inventory (`docs/features.md`, v1.3)](./docs/features.md)** — Complete feature catalog (`S-01`, `F-01`–`F-09`) and dependency graph.
3. **[Requirements Traceability Matrix (`docs/traceability.md`, v1.3)](./docs/traceability.md)** — Full bidirectional mapping across `AC-01`..`AC-67` / `TEST-01`..`TEST-69` (98/98 automated tests passing).
4. **[System-Level SDS (`docs/system-sds.md`, v1.3)](./docs/system-sds.md)** — Three-tier architecture, ERD, Prisma schema, RBAC matrix, client resilience design, and Cloud Run / Cloud SQL deployment topology.
5. **[Three-Sprint Plan (`docs/sprints/plan.md`)](./docs/sprints/plan.md)** — Release milestones and balanced 50/50 pair workflow.
6. **[Sprint 1 Contracts & Verification (`docs/sprints/sprint-1/contracts.md`, `verification.md`)](./docs/sprints/sprint-1/contracts.md)** — Sprint 1 + Lab 7 `CR-01` contracts (`AC-01`..`AC-42`).
7. **[Sprint 2 Engineering Contracts (`docs/sprints/sprint-2/contracts.md`, v1.1)](./docs/sprints/sprint-2/contracts.md)** — `F-05`, `F-06`, `F-07` contracts (`AC-43`..`AC-56`).
8. **[Sprint 3 Engineering Contracts (`docs/sprints/sprint-3/contracts.md`, v1.2)](./docs/sprints/sprint-3/contracts.md)** — `F-08`, `F-09a`, `F-09b`, `F-09c` contracts (`AC-57`..`AC-67`).
9. **[Final QA, DoD, Independent UAT, Technical Debt & Contribution Record (`docs/final-qa-dod-uat.md`)](./docs/final-qa-dod-uat.md)** — Product DoD review, Defect & Technical Debt register, Independent UAT & re-test evidence, NFR measurements, 50/50 contribution table, and AI-use declaration.

---

## Technology Stack

* **Presentation Layer:** React 18, Vite, TypeScript, React Router v6
* **Application Layer:** Node.js 20, Express, TypeScript, Zod, `bcryptjs`, `cookie-parser`
* **Persistence Layer:** PostgreSQL 16, Prisma ORM
* **Testing Suite:** Vitest (server API/DB integration & client unit tests), Supertest, Playwright E2E
* **Deployment & Cloud:** Multi-stage Docker, Google Artifact Registry, Google Cloud Run (`asia-southeast1`), Google Cloud SQL (`PostgreSQL 16`), GitHub Actions CI/CD with Workload Identity Federation (WIF)

---

## Seeded Synthetic User Accounts

All demo accounts are provisioned idempotently via `server/prisma/seed.ts` (`prisma.user.upsert`), reading the password from `DEMO_USER_PASSWORD` (no real credentials committed to Git):

| User Account | Email | Role | Department | Primary Verification Purpose |
| :--- | :--- | :---: | :---: | :--- |
| **Owner A** | `owner1@pollipop.local` | `OWNER` | `CPE` | Create, edit draft, publish, close, view summary, and export CSV. |
| **Owner B** | `owner2@pollipop.local` | `OWNER` | `ENV` | Verifies owner isolation (`BR-04`, `403 FORBIDDEN` on Owner A's surveys/exports). |
| **Student 1 (Respondent A)** | `student1@pollipop.local` | `RESPONDENT` | `CPE` | Eligible for `CPE` & campus-wide surveys; tests submit, view own response, duplicate `409`. |
| **Student 2 (Respondent B)** | `student2@pollipop.local` | `RESPONDENT` | `ENV` | Verifies cross-response privacy (`BR-06`) & department eligibility block (`403 DEPARTMENT_INELIGIBLE`). |
| **Student 3 (Respondent C)** | `student3@pollipop.local` | `RESPONDENT` | `CPE` | Verifies `closesAt` expiry (`409 SURVEY_EXPIRED`) & manual close (`409 SURVEY_NOT_OPEN`). |
| **Student 4 (Respondent D)** | `student4@pollipop.local` | `RESPONDENT` | `ME` | Additional department coverage for multi-department surveys. |

---

## Environment Variables (`.env.example`)

| Variable | Required | Example Value | Purpose |
| :--- | :---: | :--- | :--- |
| `DATABASE_URL` | Yes | `postgresql://postgres:postgres@localhost:5432/pollipop?schema=public` | PostgreSQL 16 connection string (injected via Secret Manager on Cloud Run). |
| `PORT` | No | `3000` (`8080` on Cloud Run) | HTTP listen port for Express server. |
| `CORS_ORIGIN` | No | `http://localhost:5173` | Allowed frontend origin for credentialed requests. |
| `SESSION_SECRET` | Yes (prod) | `replace-with-strong-random-session-secret` | Cryptographic secret used for session signing/security configuration (injected via Secret Manager on Cloud Run). |
| `DEMO_USER_PASSWORD` | Yes (prod) | `ChangeMeInDev123!` | Synthetic password hashed with `bcryptjs` by `prisma/seed.ts`. |

---

## Quick Start (Local Development, Docker & Tests)

```bash
# 1. Clone and configure environment
git clone https://github.com/phatthidawadi/pollipop.git
cd pollipop
cp .env.example .env

# 2. Install dependencies (root, server, client)
npm install
npm --prefix server install
npm --prefix client install

# 3. Apply Prisma migrations and run idempotent seed (against PostgreSQL 16)
npm --prefix server run prisma:migrate
npm --prefix server run prisma:seed

# 4. Run full automated test suite & production builds
npm --prefix server test        # 13 suites, 78 integration/unit tests (PostgreSQL 16)
npm --prefix client test        # 4 suites, 20 frontend unit/resilience/a11y tests
npm --prefix server run build   # TypeScript compile (tsc)
npm --prefix client run build   # TypeScript + Vite production bundle

# 5. Start local development servers or run via Docker Compose
npm run dev:all
# OR containerized stack (PostgreSQL 16 + App):
docker compose up --build
```
