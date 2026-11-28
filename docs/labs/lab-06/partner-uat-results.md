# Lab 6: Independent UAT Execution Results & Outgoing Defect Reports (`Pocket48`)

**Course:** CPE 334 Software Engineering (Semester 1/2026) — Lab 6 Part B & Part C Outgoing  
**Independent UAT Team (Our Team):** Team TH-024 (`No Mercy`)  
- **Lead UAT Tester / Author:** ปทิตญา แก้ววิเชียร (Patitaya Kaewwichian) — `67070505220` (`@lmaybelgracel`)  
- **Co-Tester / Reviewer:** ภัทร์ธิดาวดี อุ่นคำ (Phatthidawadi Aunkham) — `67070505225` (`@phatthidawadi`)  

**Partner Product Team:** ทีม `แพรและแพรว` (`Pocket48`)  
- **Product Team Members:** นายธนาการ พหุลรัตน์ (`@il0lk3`), นางสาวอชิรญา อินตา (`@Achikan`)  
- **Partner Repository:** `https://github.com/il0lk3/pocKet48`  
- **Linked Issue (Our Repo):** Issue 20 (`#43`, label `lab6`)

---

## 1. Tested Partner Release & Pre-Flight Verification

| Field | Value |
| :--- | :--- |
| **Partner Application** | `Pocket48` — Personal Money and Expense Logging System |
| **Deployed Public URL** | `https://s90606c10-4d7hbszvwq-as.a.run.app` |
| **Frozen Sprint 1 Tag** | `lab5-final` |
| **Frozen Commit SHA** | `298cfa78e0e5aebf730f63c71131702608871695` |
| **Cloud Run Revision** | `s90606c10-00008-c2z` (`asia-southeast1`) |
| **Partner UAT Plan Ref** | `docs/labs/lab-06/uat-plan.md` & `docs/labs/lab-06/handoff.md` (`UAT-01`–`UAT-05`) |
| **Execution Date / Time** | `2026-11-29 04:15:52 – 04:27:36 GMT+7` (`2026-11-28T21:15:52Z – 21:27:36Z`) |
| **Account Labels Used** | `Tester User 1` (`user1@pocket48.local`, `USER`), `Tester User 2` (`user2@pocket48.local`, `USER`), `Tester Admin` (`admin@pocket48.local`, `ADMINISTRATOR`) *(no secrets recorded)* |

### Pre-Flight Probes (`EV-01`)
- **`GET /api/health`:** HTTP `200 OK`  
  `{"status":"ok","version":"1.0.0","commit":"298cfa78e0e5aebf730f63c71131702608871695","timestamp":"2026-11-28T21:16:00.463Z"}`  
  Verified exact match with frozen commit `298cfa78e0e5aebf730f63c71131702608871695`.
- **`GET /api/ready`:** HTTP `200 OK`  
  `{"status":"ok","database":"connected","db":"connected"}`  
  Verified live Cloud SQL connectivity.

---

## 2. Supplied Sprint 1 UAT Execution Log (`UAT-01` – `UAT-05`)

> **Pair Participation:** Both members of Team `No Mercy` actively participated in UAT execution, browser verification, and deep audit (`@lmaybelgracel` executed `UAT-05`, `UAT-01`, `UAT-02`, UI evidence capture, and `EXP-01`–`EXP-07`; `@phatthidawadi` co-executed/verified `UAT-03`, `UAT-04`, security/header checks, and `EXP-08`–`EXP-14`).

| Case ID | Category | Tester (Team `No Mercy`) | Date / Time (GMT+7) | Tested Version | Synthetic Inputs | Actual Result (Observed) | Status | Evidence ID |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :---: | :---: |
| **`UAT-05`** | Negative Auth (`F-01`) | `@lmaybelgracel` | `2026-11-29 04:16` | `lab5-final` / `298cfa7` / `s90606c10-00008-c2z` | 1) `user1@pocket48.local` + `"wrong-uat-password-123"`<br>2) `unknown.uat@pocket48.local` + `"any-password-123"` | Both `POST /api/auth/login` calls returned HTTP `401 Unauthorized` with the exact same generic message `"Invalid email or password"`. UI stayed on `/login` and displayed the red inline error banner without revealing email existence. | **PASS** | `EV-02` ([05-uat05-invalid-login.png](./evidence/05-uat05-invalid-login.png)) |
| **`UAT-01`** | Normal Domain Journey (`F-01`, `F-02`, `F-03`) | `@lmaybelgracel` | `2026-11-29 04:16` | `lab5-final` / `298cfa7` / `s90606c10-00008-c2z` | Baseline `user1`: 3 prior rows ($I_0 = 18000.00$, $E_0 = 170.50$, $B_0 = 17829.50$).<br>Added on `2026-11-29`:<br>1) `INCOME` `Salary` `5000.00` (`"UAT-01 Monthly Salary"`)<br>2) `EXPENSE` `Food & Beverage` `120.50` (`"UAT-01 Team Lunch"`)<br>3) `EXPENSE` `Transportation` `45.25` (`"UAT-01 BTS Fare"`) | Login succeeded (`200 OK`, `Demo User 1`, `USER`). All 3 creates returned HTTP `201 Created` with exact integer satang (`500000`, `12050`, `4525`). List count increased `3 -> 6` newest-first. Cumulative totals: Income `23000.00` (`+5000.00`), Expense `336.25` (`+165.75`), Net Balance `22663.75` (`+4834.25`). *(Note: UI form-reset defect discovered during repeated `/transactions/new` entry — logged as `DEF-02`.)* | **PASS (with `DEF-02` on UI form reset)** | `EV-03` ([01-uat01-user1-transactions.png](./evidence/01-uat01-user1-transactions.png)) |
| **`UAT-02`** | Business-Rule & Boundary Validation (`F-02`) | `@lmaybelgracel` | `2026-11-29 04:16` | `lab5-final` / `298cfa7` / `s90606c10-00008-c2z` | As `user1`: amounts `0`, `-50.00`, `12.345`, `10000000.00`; future date `2026-11-30`; mismatched `EXPENSE` + `Salary` (`INCOME` category) | All 6 invalid submissions returned HTTP `400 Bad Request` (`VALIDATION_ERROR`) with specific messages; balances remained unchanged. However, in the UI, after triggering validation error (`-50`) and clicking **Cancel**, reopening **Record Transaction** retained the stale invalid input and error banner (`DEF-02`). | **FAIL (UI state persistence: `DEF-02`)** | `EV-04` ([02-def02-stale-form-after-cancel.png](./evidence/02-def02-stale-form-after-cancel.png)) |
| **`UAT-03`** | Forbidden Role & Ownership Isolation (`F-04`, `F-05`) | `@phatthidawadi` | `2026-11-29 04:16` | `lab5-final` / `298cfa7` / `s90606c10-00008-c2z` | 1) `user1` -> `POST /api/categories`<br>2) `user2` -> `GET /api/transactions` & `GET /api/transactions/d9f46192-...`<br>3) `admin` -> `/transactions` UI & `GET/POST /api/transactions`<br>4) Anonymous -> `GET /api/transactions`, `GET /api/categories` | 1) `user1` `POST /api/categories` -> `403 FORBIDDEN`.<br>2) `user2` list returned `0` rows; `GET /api/transactions/d9f46192-...` -> `404 NOT_FOUND`.<br>3) `admin` navigating to `/transactions` rendered the `403 Forbidden` page and API returned `403 FORBIDDEN`.<br>4) Anonymous calls returned `401 UNAUTHORIZED`. *(Note: Session middleware accepted unsigned session cookies without HMAC verification — logged as `DEF-01`.)* | **PASS (RBAC); FAIL (Signed-cookie check: `DEF-01`)** | `EV-05` ([04-uat03-admin-403-transactions.png](./evidence/04-uat03-admin-403-transactions.png)) |
| **`UAT-04`** | State, Persistence, Ordering & Category Lifecycle (`F-01`, `F-03`, `F-04`) | `@phatthidawadi` | `2026-11-29 04:16` | `lab5-final` / `298cfa7` / `s90606c10-00008-c2z` | 1) `user1` adds backdated `EXPENSE` `Utilities` `350.00` on `2026-11-28` (`"UAT-04 Water Bill"`)<br>2) Logout `user1`, replay old cookie on `/api/auth/me`, re-login<br>3) `admin` creates `"UAT-04 Medical"` (`EXPENSE`), attempts duplicate `"food & beverage"` (`EXPENSE`) | 1) Returned `201 Created` (`35000` satang); ordered below `2026-11-29` rows and above `2026-11-22` rows; totals updated to Income `23000.00`, Expense `686.25`, Net `22313.75`.<br>2) Logout invalidated session (`401` on replay); re-login persisted all rows.<br>3) `admin` created `"UAT-04 Medical"` (`201`, ID `f6c14dae-...`), rejected duplicate `"food & beverage"` (`400`), and `user1` immediately saw `"UAT-04 Medical"` in `/api/categories`. *(Note: `/admin/categories` UI renders duplicate Category Type controls — logged as `DEF-04`.)* | **PASS (with Minor UI defect `DEF-04`)** | `EV-06` ([03-def04-admin-duplicate-type-control.png](./evidence/03-def04-admin-duplicate-type-control.png)) |

---

## 3. Exploratory, Security & UI Audit Beyond Supplied Cases (`EXP-01` – `EXP-14`)

| Check ID | Tester | Action / Input | Observed Result | Verdict |
| :--- | :--- | :--- | :--- | :---: |
| **`EXP-01`** | `@lmaybelgracel` | Minimum valid amount boundary (`0.01`, `INCOME`, `"UAT-EXP min valid 0.01"`) | `201 Created` (`amountSatang: 1`); final `user1` totals = `23000.01 / 686.25 / 22313.76` THB. | **PASS** |
| **`EXP-02`** | `@lmaybelgracel` | Non-existent category UUID (`00000000-0000-0000-0000-000000000000`) | `400 VALIDATION_ERROR` (`Category not found.`) | **PASS** |
| **`EXP-03`** | `@lmaybelgracel` | Invalid calendar date (`2026-02-30`) | `400 VALIDATION_ERROR` (`Transaction date is not a valid calendar date.`) | **PASS** |
| **`EXP-04`** | `@lmaybelgracel` | Admin creates whitespace-only category (`"   "`) | `400 VALIDATION_ERROR` (`Category name must be between 1 and 40 characters.`) | **PASS** |
| **`EXP-05`** | `@lmaybelgracel` | Admin creates duplicate with spaces & uppercase (`"  FOOD & BEVERAGE  "`) | `400 VALIDATION_ERROR` (`Category "FOOD & BEVERAGE" already exists under EXPENSE.`) | **PASS** |
| **`EXP-06`** | `@lmaybelgracel` | Overly long transaction note (`600` chars), `"NaN"` amount, `"TRANSFER"` type, malformed TX ID | Rejected cleanly (`400 VALIDATION_ERROR` / `404 NOT_FOUND`). | **PASS** |
| **`EXP-07`** | `@lmaybelgracel` | Navigate `/transactions/new` -> trigger error (`-50`) -> **Cancel** -> reopen `/transactions/new` in Chromium | Form retained stale `INCOME`, `-50`, note, and red error banner (`Amount must be greater than 0`). | **FAIL (`DEF-02`)** |
| **`EXP-08`** | `@phatthidawadi` | Send unsigned `Cookie: pocket48_session=<raw-session-uuid>` (no `s:` HMAC signature) to `GET /api/auth/me` | Returned **`200 OK`** (`user1@pocket48.local`), bypassing signed-cookie verification. | **FAIL (`DEF-01`)** |
| **`EXP-09`** | `@phatthidawadi` | Inspect `Net Balance` negative formatting logic in live production bundle (`index-DBXr0BJJ.js`) | Renders `[isPositive ? "+" : "", "฿", netBalance]`, producing **`฿-100.00`** instead of **`-฿100.00`**. | **FAIL (`DEF-03`)** |
| **`EXP-10`** | `@phatthidawadi` | Inspect `/admin/categories` Category Type controls in Chromium & live CSS (`index-C-efIIml.css`) | Both `.type-toggle-bar` (`Expense`/`Income`) and native `<select id="category-type">` (`338x51px`) are visible simultaneously. | **FAIL (`DEF-04`)** |
| **`EXP-11`** | `@phatthidawadi` | Send malformed JSON `{invalid-json` to `POST /api/auth/login` | Returned `400` `text/html` (`<!DOCTYPE html>...<pre>Bad Request</pre>`) instead of JSON error contract. | **FAIL (`DEF-05`)** |
| **`EXP-12`** | `@phatthidawadi` | Request unknown API endpoint `GET /api/nonexistent-endpoint` | Returned `404` `text/html` (`<pre>Cannot GET /api/nonexistent-endpoint</pre>`) instead of JSON `404`. | **FAIL (`DEF-05`)** |
| **`EXP-13`** | `@phatthidawadi` | Inspect `Set-Cookie` on `POST /api/auth/logout` | Sent `pocket48_session=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT` without matching `HttpOnly`, `Secure`, `SameSite=Lax`. | **FAIL (`DEF-06`)** |
| **`EXP-14`** | `@phatthidawadi` | Inspect `Cache-Control` & security headers on `/api/transactions`, `/api/auth/me`, `/api/health` | `Cache-Control: null`, `X-Powered-By: Express` exposed, `X-Content-Type-Options` and `X-Frame-Options` absent. | **FAIL (`DEF-06`)** |

---

## 4. Outgoing Reproducible Defect Reports (Part C Outgoing)

All defects below are **defects against specified Sprint 1 behavior/contracts** (not Sprint 2/3 feature requests) observed directly on frozen release `lab5-final` (`298cfa78e0e5aebf730f63c71131702608871695`, Cloud Run revision `s90606c10-00008-c2z`).

### `DEF-01` — Unsigned Session Cookie Bypasses HMAC Signature Verification
- **Product Owner / Team:** `Pocket48` (`@il0lk3`, `@Achikan`)
- **Reporter:** Team `No Mercy` (`@phatthidawadi`, `@lmaybelgracel`)
- **Tested Version:** `lab5-final` (`298cfa78e0e5aebf730f63c71131702608871695`) / `s90606c10-00008-c2z`
- **Linked Requirement / Case:** `F-01`, `F-05` (`AC-01-01`, SDS Section 4.1 Signed Cookies) / `UAT-03`, `EXP-08`
- **Classification:** Defect (Security)
- **Severity & User Impact:** **Major (Release-Blocking)** — Defeats the HMAC cookie-signing mechanism designed to verify cookie integrity before database session lookup.
- **Preconditions / Data:** Valid `Tester User 1` (`user1@pocket48.local`) session created via `POST /api/auth/login`.
- **Reproduction Steps:**
  1. Sign in via `POST /api/auth/login` and extract the raw session UUID from the signed cookie `s:<sessionId>.<signature>`.
  2. Call `GET https://s90606c10-4d7hbszvwq-as.a.run.app/api/auth/me` with header `Cookie: pocket48_session=<sessionId>` (no `s:` prefix, no HMAC signature).
- **Expected Result:** HTTP `401 Unauthorized` because the cookie is not validly signed with `SESSION_SECRET`.
- **Actual Result:** Returned HTTP `200 OK` with `{"data":{"email":"user1@pocket48.local",...}}`. Root cause in `server/src/middleware/auth.ts:25`: fallback `req.signedCookies?.pocket48_session || req.cookies?.pocket48_session` accepts unsigned cookies.
- **Evidence:** `EV-07` (live probe `2026-11-29 04:23 GMT+7`: `unsignedCookieStatus: 200`, `unsignedCookieUser: "user1@pocket48.local"`).

---

### `DEF-02` — `/transactions/new` Form Does Not Reset State or Validation Errors Across Submit / Cancel
- **Product Owner / Team:** `Pocket48` (`@il0lk3`, `@Achikan`)
- **Reporter:** Team `No Mercy` (`@lmaybelgracel`, `@phatthidawadi`)
- **Tested Version:** `lab5-final` (`298cfa78e0e5aebf730f63c71131702608871695`) / `s90606c10-00008-c2z`
- **Linked Requirement / Case:** `F-02` (`AC-02-01`, `AC-02-02`) / `UAT-01`, `UAT-02`, `EXP-07`
- **Classification:** Defect (Functional / UX)
- **Severity & User Impact:** **Major (Release-Blocking)** — Directly affects every consecutive transaction entry (`UAT-01` Steps 3–5) and error recovery (`UAT-02`). Because `/transactions` and `/transactions/new` mount the same `<TransactionsPage>` component without resetting state, reopening **Record Transaction** pre-fills the previous transaction's values (or previous error banner/invalid input), creating high risk of accidental duplicate transactions in Sprint 1 where Delete (`F-07`) is not available.
- **Preconditions / Data:** Signed in as `Tester User 1` (`user1@pocket48.local`) on `/transactions`.
- **Reproduction Steps:**
  1. Click **Record Transaction** (`/transactions/new`).
  2. Select `Income`, enter Amount `-50`, enter Note `"UAT stale form test"`, and click **Save Transaction** (blocked by validation error `"Amount must be greater than 0"`).
  3. Click **Cancel** to return to `/transactions`.
  4. Immediately click **Record Transaction** (`/transactions/new`) again.
  *(Same stale persistence occurs after a valid submission in `UAT-01`: `handleSubmit` navigates to `/transactions` without resetting `amount`, `note`, `type`, or `transactionDate`.)*
- **Expected Result:** Opening `/transactions/new` presents a clean form (`EXPENSE` default, empty amount/note, today's date, no prior error banners).
- **Actual Result:** The reopened form still shows `Income`, `-50`, `"UAT stale form test"`, and both the red alert banner and inline field error `"Amount must be greater than 0"`.
- **Evidence:** `EV-04` ([02-def02-stale-form-after-cancel.png](./evidence/02-def02-stale-form-after-cancel.png)).

---

### `DEF-03` — Negative Net Balance Displays Misplaced Currency Symbol (`฿-100.00`)
- **Product Owner / Team:** `Pocket48` (`@il0lk3`, `@Achikan`)
- **Reporter:** Team `No Mercy` (`@phatthidawadi`, `@lmaybelgracel`)
- **Tested Version:** `lab5-final` (`298cfa78e0e5aebf730f63c71131702608871695`) / `s90606c10-00008-c2z`
- **Linked Requirement / Case:** `F-03` (`FR-05`, KPI Net Balance formatting) / `UAT-01`, `EXP-09`
- **Classification:** Defect (Financial Display)
- **Severity & User Impact:** **Minor** — Confusing currency formatting whenever a user's Total Expense exceeds Total Income, though underlying satang arithmetic remains exact.
- **Preconditions / Data:** Any `USER` account where `totalExpense > totalIncome` (e.g., `0.00` income and `100.00` expense).
- **Reproduction Steps:**
  1. Sign in as a `USER` whose expenses exceed income and open `/transactions`.
  2. Inspect the **Net Balance** KPI card (also verified in live bundle `index-DBXr0BJJ.js`: `[Me.isPositive?"+":"","฿",Me.netBalance]`).
- **Expected Result:** Displays `-฿100.00` (minus sign before currency symbol).
- **Actual Result:** Displays `฿-100.00` because `netBalance` already contains `-` while `฿` is prepended unconditionally.
- **Evidence:** `EV-08` (live production bundle `/assets/index-DBXr0BJJ.js` snippet verified `2026-11-29 04:24 GMT+7`).

---

### `DEF-04` — Duplicate Category Type Controls Rendered Simultaneously on `/admin/categories`
- **Product Owner / Team:** `Pocket48` (`@il0lk3`, `@Achikan`)
- **Reporter:** Team `No Mercy` (`@lmaybelgracel`, `@phatthidawadi`)
- **Tested Version:** `lab5-final` (`298cfa78e0e5aebf730f63c71131702608871695`) / `s90606c10-00008-c2z`
- **Linked Requirement / Case:** `F-04` (`AC-04-01`) / `UAT-04`, `EXP-10`
- **Classification:** Defect (UI)
- **Severity & User Impact:** **Minor** — Visual clutter and confusing duplicate input controls on the Admin category creation form (functional creation still works).
- **Preconditions / Data:** Signed in as `Tester Admin` (`admin@pocket48.local`).
- **Reproduction Steps:**
  1. Navigate to `/admin/categories`.
  2. Inspect the **Category Type** field under **Create Category**.
- **Expected Result:** Only one visible Category Type selector (matching `/transactions/new`, where the native `<select>` is hidden with `.form-select-hidden`).
- **Actual Result:** Both the `Expense / Income` toggle buttons AND a visible native `<select>` dropdown (`Expense (EXPENSE)`, `338x51px`) render stacked on top of each other because `AdminCategoriesPage.tsx:178` omits `form-select-hidden`.
- **Evidence:** `EV-06` ([03-def04-admin-duplicate-type-control.png](./evidence/03-def04-admin-duplicate-type-control.png)).

---

### `DEF-05` — Malformed JSON and Unknown `/api/*` Endpoints Return Express HTML Instead of JSON Error Contract
- **Product Owner / Team:** `Pocket48` (`@il0lk3`, `@Achikan`)
- **Reporter:** Team `No Mercy` (`@phatthidawadi`, `@lmaybelgracel`)
- **Tested Version:** `lab5-final` (`298cfa78e0e5aebf730f63c71131702608871695`) / `s90606c10-00008-c2z`
- **Linked Requirement / Case:** `F-01`–`F-05` (API Error Schema `{ error: { code, message } }`) / `EXP-11`, `EXP-12`
- **Classification:** Defect (API Contract)
- **Severity & User Impact:** **Minor** — Breaks uniform JSON error handling for API clients receiving malformed JSON or hitting non-existent API paths.
- **Preconditions / Data:** Live deployment at `https://s90606c10-4d7hbszvwq-as.a.run.app`.
- **Reproduction Steps:**
  1. Send `POST /api/auth/login` with `Content-Type: application/json` and body `{invalid-json`.
  2. Send `GET /api/nonexistent-endpoint`.
- **Expected Result:** JSON responses matching `{ "error": { "code": "...", "message": "..." } }` with `Content-Type: application/json`.
- **Actual Result:** Both returned `Content-Type: text/html; charset=utf-8` (`<!DOCTYPE html>...<pre>Bad Request</pre>` and `<pre>Cannot GET /api/nonexistent-endpoint</pre>`).
- **Evidence:** `EV-07` (live HTTP probe `2026-11-29 04:23 GMT+7`).

---

### `DEF-06` — Logout `clearCookie` Attribute Mismatch & Missing Security / No-Cache Headers
- **Product Owner / Team:** `Pocket48` (`@il0lk3`, `@Achikan`)
- **Reporter:** Team `No Mercy` (`@phatthidawadi`, `@lmaybelgracel`)
- **Tested Version:** `lab5-final` (`298cfa78e0e5aebf730f63c71131702608871695`) / `s90606c10-00008-c2z`
- **Linked Requirement / Case:** `F-01`, `F-03`, `F-05` / `UAT-04`, `EXP-13`, `EXP-14`
- **Classification:** Defect (Security Hardening)
- **Severity & User Impact:** **Minor** — `POST /api/auth/logout` already deletes the DB session (`401` on replay), but omits `HttpOnly`, `Secure`, `SameSite=Lax` when clearing the cookie; financial endpoints also omit `Cache-Control: no-store` and expose `X-Powered-By: Express`.
- **Preconditions / Data:** Signed-in session on `https://s90606c10-4d7hbszvwq-as.a.run.app`.
- **Reproduction Steps:**
  1. Inspect `Set-Cookie` on `POST /api/auth/logout` (`pocket48_session=; Path=/; Expires=...` lacks `HttpOnly; Secure; SameSite=Lax`).
  2. Inspect response headers on `GET /api/transactions`, `GET /api/auth/me`, and `GET /api/health`.
- **Expected Result:** `clearCookie` mirrors login cookie options; sensitive JSON endpoints set `Cache-Control: no-store`; `X-Powered-By` disabled and basic security headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options`) present.
- **Actual Result:** `clearCookie` lacked `HttpOnly`/`Secure`/`SameSite`; `Cache-Control` was `null`; `X-Powered-By: Express` exposed.
- **Evidence:** `EV-07` (live HTTP probe `2026-11-29 04:23 GMT+7`).

---

## 5. Independent Sprint 1 UAT Decision — Initial Cycle (for Partner Team `Pocket48`)

- **Initial UAT Decision:** **`Not Accepted`** *(pending resolution and independent retest of Major defects `DEF-01` and `DEF-02`)*
- **Assessed Release:** `Pocket48` Sprint 1 (`F-01`–`F-05`) — Tag `lab5-final`, Commit `298cfa78e0e5aebf730f63c71131702608871695`, Cloud Run Revision `s90606c10-00008-c2z`, URL `https://s90606c10-4d7hbszvwq-as.a.run.app`
- **Decision Date:** `2026-11-29`
- **Independent UAT Testers (Team `No Mercy`):**
  - ปทิตญา แก้ววิเชียร (`67070505220`, `@lmaybelgracel`)
  - ภัทร์ธิดาวดี อุ่นคำ (`67070505225`, `@phatthidawadi`)
- **Rationale & Conditions for Final Acceptance:**
  - Core Sprint 1 domain arithmetic, boundary validation on the API, cross-user isolation, Administrator denial of financial data, and DB persistence passed.
  - However, **2 Major (release-blocking) defects** were confirmed live on `lab5-final`: **`DEF-01`** (unsigned cookie bypasses HMAC signature check) and **`DEF-02`** (`/transactions/new` form fails to reset values and validation errors across submissions/Cancel, risking duplicate entries when Delete is out of scope).
  - **Path to Acceptance:** Once Team `Pocket48` fixes `DEF-01` and `DEF-02` with automated RED/GREEN regression tests, redeploys, and notifies Team `No Mercy` of the new commit/revision, we will execute Independent Retest (`Issue #47`) and record final acceptance (`Accepted` if `DEF-03`–`DEF-06` are also resolved, or `Accepted with minor limitations` if any Minor defects are explicitly documented as known limitations).
