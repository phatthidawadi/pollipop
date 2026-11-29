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
| **Execution Windows (GMT+7)** | Session 1 (`@lmaybelgracel` baseline & deep audit): `2026-11-29 04:15 – 04:27`  <br>Session 2 (`@phatthidawadi` manual browser UAT): `2026-11-29 13:00 – 13:20`  <br>Session 3 (`@lmaybelgracel` `UAT-03`/`UAT-04` continuation & deep probes): `2026-11-29 15:20` |
| **Account Labels Used** | `Tester User 1` (`user1@pocket48.local`, `USER`), `Tester User 2` (`user2@pocket48.local`, `USER`), `Tester Admin` (`admin@pocket48.local`, `ADMINISTRATOR`) *(no secrets recorded)* |

### Pre-Flight Probes (`EV-01`)
- **`GET /api/health`:** HTTP `200 OK`  
  `{"status":"ok","version":"1.0.0","commit":"298cfa78e0e5aebf730f63c71131702608871695","timestamp":"2026-11-29T08:20:35.565Z"}`  
  Verified exact match with frozen commit `298cfa78e0e5aebf730f63c71131702608871695`.
- **`GET /api/ready`:** HTTP `200 OK`  
  `{"status":"ok","database":"connected","db":"connected"}`  
  Verified live Cloud SQL connectivity.

---

## 2. Supplied Sprint 1 UAT Execution Log (`UAT-01` – `UAT-05`)

> **Pair Participation:** Both members of Team `No Mercy` actively executed live UAT cases and exploratory checks against `lab5-final`:
> - **`@phatthidawadi`** executed manual browser UAT for **`UAT-05`**, **`UAT-01`**, **`UAT-02`**, and browser exploratory checks (`EXP-P1`–`EXP-P3`) on `2026-11-29 13:00–13:20 GMT+7` (capturing DevTools & UI screenshots).
> - **`@lmaybelgracel`** executed **`UAT-03`** and **`UAT-04`** continuing directly from `@phatthidawadi`'s 12-record baseline (`15:20 GMT+7`), captured Chromium UI defect screenshots (`EV-02`–`EV-06`), and performed deep API/security/source audits (`EXP-01`–`EXP-14`).

| Case ID | Category | Tester (Team `No Mercy`) | Date / Time (GMT+7) | Tested Version | Synthetic Inputs | Actual Result (Observed) | Status | Evidence ID |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :---: | :---: |
| **`UAT-05`** | Negative Auth (`F-01`) | `@phatthidawadi` | `2026-11-29 13:00` | `lab5-final` / `298cfa7` / `s90606c10-00008-c2z` | 1) `user1@pocket48.local` + `"wrong-uat-password-123"`<br>2) `unknown.uat@pocket48.local` + `"any-password-123"` | Both `POST /api/auth/login` calls returned HTTP `401` in DevTools Network (`index-DBXr0BJJ.js`) and remained on `/login`, displaying the exact same red inline error banner `"Invalid email or password"` without revealing email existence. | **PASS** | `EV-02` ([05-uat05-invalid-login.png](./evidence/05-uat05-invalid-login.png)) |
| **`UAT-01`** | Normal Domain Journey (`F-01`, `F-02`, `F-03`) | `@phatthidawadi` | `2026-11-29 13:05` | `lab5-final` / `298cfa7` / `s90606c10-00008-c2z` | Starting KPI (`user1`, 8 records): Income `฿23000.01`, Expense `฿686.25`, Net `+฿22313.76`.<br>Added on `2026-11-29`:<br>1) `INCOME` `Salary` `5000.00` (`"UAT-01 Monthly Salary"`, ref `d9f46192-...`)<br>2) `EXPENSE` `Food & Beverage` `120.50` (`"UAT-01 Team Lunch"`)<br>3) `EXPENSE` `Transportation` `45.25` (`"UAT-01 BTS Fare"`) | All 3 transactions saved cleanly with exact integer-satang arithmetic. Ledger count increased `8 -> 11 records` ordered newest-first. Updated KPI cards displayed: Total Income **`฿28000.01`** (`+5000.00`), Total Expense **`฿852.00`** (`+165.75`), Net Balance **`+฿27148.01`** (`+4834.25`). *(Note: Separate UI form-reset defect observed on repeated `/transactions/new` entry — tracked as `DEF-02`.)* | **PASS** | `EV-03` ([01-uat01-user1-transactions.png](./evidence/01-uat01-user1-transactions.png)) |
| **`UAT-02`** | Business-Rule & Boundary Validation (`F-02`) | `@phatthidawadi` | `2026-11-29 13:10` | `lab5-final` / `298cfa7` / `s90606c10-00008-c2z` | As `user1`: amounts `0`, `-50.00`, `12.345`, `10000000.00`; future date (`30 Nov 2026`); toggle `EXPENSE` ↔ `INCOME` category dropdown; plus API cross-type check (`EXPENSE` + `Salary`) | Exact UI messages observed:<br>- `0` and `-50.00` → **`"Amount must be greater than 0"`**<br>- `12.345` → **`"Amount must have at most 2 decimal places"`**<br>- `10000000.00` → **`"Amount must not exceed 9,999,999.99 THB"`**<br>- Future date (`30 Nov 2026`) → **Calendar disabled day 30 in grey (unclickable)** with caption `"Asia/Bangkok timezone standard • Max today (cannot record future date)"`.<br>- `EXPENSE` dropdown excluded `Salary`; `INCOME` dropdown excluded `Food & Beverage`; API rejected cross-type (`400 VALIDATION_ERROR`).<br>- Returned to `/transactions`: KPI remained unchanged (`฿28000.01 / ฿852.00 / +฿27148.01`, 11 records). *(Note: Clicking **Cancel** after validation error left stale form values/error banner when reopening `/transactions/new` — tracked as `DEF-02`.)* | **PASS** *(UI reset defect logged in `DEF-02`)* | `EV-04` ([02-def02-stale-form-after-cancel.png](./evidence/02-def02-stale-form-after-cancel.png)) |
| **`UAT-03`** | Forbidden Role & Ownership Isolation (`F-04`, `F-05`) | `@lmaybelgracel` | `2026-11-29 15:20` | `lab5-final` / `298cfa7` / `s90606c10-00008-c2z` | Target `user1` tx ID: `d9f46192-2e3c-4ddf-b8c5-037ef574ac6e`.<br>1) `user1` -> `POST /api/categories`<br>2) `user2` -> `GET /api/transactions` & `GET /api/transactions/d9f46192-...`<br>3) `admin` -> `/transactions` UI & `GET/POST /api/transactions` & `GET /api/transactions/d9f46192-...`<br>4) Anonymous -> `GET /api/transactions`, `GET /api/categories`, `GET /api/auth/me` | 1) `user1` `POST /api/categories` -> `403 FORBIDDEN` (`"Access denied: insufficient permissions"`).<br>2) `user2` list returned `0` rows; direct `GET` on `user1`'s tx returned `404 NOT_FOUND` (`"Transaction not found"`).<br>3) `admin` navigating to `/transactions` rendered the `403 Access Denied` page and all 3 API probes returned `403 FORBIDDEN`.<br>4) All anonymous calls returned `401 UNAUTHORIZED` (`"Authentication required"`). *(Note: Security audit found session middleware accepted unsigned cookies without HMAC verification — tracked as `DEF-01`.)* | **PASS** *(Signed-cookie defect logged in `DEF-01`)* | `EV-05` ([04-uat03-admin-403-transactions.png](./evidence/04-uat03-admin-403-transactions.png)) |
| **`UAT-04`** | State, Persistence, Ordering & Category Lifecycle (`F-01`, `F-03`, `F-04`) | `@lmaybelgracel` | `2026-11-29 15:20` | `lab5-final` / `298cfa7` / `s90606c10-00008-c2z` | Starting KPI (`user1`, 12 records after `@phatthidawadi`'s exploratory check): Income `฿28010.01`, Expense `฿852.00`, Net `+฿27158.01`.<br>1) `user1` adds backdated `EXPENSE` `Utilities` `350.00` on `2026-11-28` (`"UAT-04 Water Bill (R2)"`)<br>2) Logout `user1`, replay old cookie on `/api/auth/me`, re-login<br>3) `admin` creates `"UAT-04 Dental"` (`EXPENSE`), attempts duplicate `"food & beverage"` (`EXPENSE`) | 1) Created (`201 Created`, ID `078ef834-7689-4b3f-b2b9-1577eef864f8`, `35000` satang); ordered strictly below `2026-11-29` rows and above `2026-11-22` rows; totals updated to **`13 records`**: Income **`฿28010.01`**, Expense **`฿1202.00`** (`+350.00`), Net **`+฿26808.01`** (`-350.00`).<br>2) Logout invalidated session (`200`, replay returned `401 UNAUTHORIZED`); re-login preserved all 13 rows and exact totals.<br>3) `admin` created `"UAT-04 Dental"` (`201`, ID `e1cc2742-...`), duplicate `"food & beverage"` rejected (`400 VALIDATION_ERROR`), and `user1` immediately saw `"UAT-04 Dental"` in `GET /api/categories`. *(Note: `/admin/categories` UI renders duplicate Category Type controls — tracked as `DEF-04`.)* | **PASS** *(Minor UI defect logged in `DEF-04`)* | `EV-06` ([03-def04-admin-duplicate-type-control.png](./evidence/03-def04-admin-duplicate-type-control.png)) |

---

## 3. Exploratory, Security & UI Audit Beyond Supplied Cases (`EXP-P1`–`EXP-P3`, `EXP-01`–`EXP-14`)

| Check ID | Tester | Action / Input | Observed Result | Verdict |
| :--- | :--- | :--- | :--- | :---: |
| **`EXP-P1`** | `@phatthidawadi` | Browser boundary inputs `0.001` and `0.00` on `/transactions/new` (`13:15`) | `0.001` blocked with `"Amount must have at most 2 decimal places"`; `0.00` blocked with `"Amount must be greater than 0"`. | **PASS** |
| **`EXP-P2`** | `@phatthidawadi` | Whitespace-only Note (`"   "`) with valid `INCOME Freelance 10.00` (`13:17`) | Saved and trimmed note to empty (`—` rendered in table); KPI updated cleanly to `฿28010.01 / ฿852.00 / +฿27158.01` (`12 records`). | **PASS** |
| **`EXP-P3`** | `@phatthidawadi` | Direct browser navigation to `/admin/categories` as `user1` (`USER`) (`13:19`) | Rendered `403 Access Denied` (`"Your role (USER) does not have permission to access this screen."`) with `Return to Dashboard` button. | **PASS** |
| **`EXP-01`** | `@lmaybelgracel` | Minimum valid amount boundary (`0.01`, `INCOME`, `"UAT-EXP min valid 0.01"`) | `201 Created` (`amountSatang: 1`); exact satang precision maintained. | **PASS** |
| **`EXP-02`** | `@lmaybelgracel` | Non-existent category UUID (`00000000-0000-0000-0000-000000000000`) | `400 VALIDATION_ERROR` (`Category not found.`) | **PASS** |
| **`EXP-03`** | `@lmaybelgracel` | Invalid calendar date (`2026-02-30`) & ISO timestamp (`2026-11-29T00:00:00Z`) | Rejected with `400 VALIDATION_ERROR`. | **PASS** |
| **`EXP-04`** | `@lmaybelgracel` | Admin creates whitespace-only (`"   "`), non-string (`12345`), or 41-char category name | All rejected with `400 VALIDATION_ERROR`. | **PASS** |
| **`EXP-05`** | `@lmaybelgracel` | Admin creates duplicate with spaces & uppercase (`"  FOOD & BEVERAGE  "`) | `400 VALIDATION_ERROR` (`Category "FOOD & BEVERAGE" already exists under EXPENSE.`) | **PASS** |
| **`EXP-06`** | `@lmaybelgracel` | Malformed payloads: 600-char note, object note, boolean/array/`"NaN"` amount, `"TRANSFER"` type, non-string/null login body, uppercase/spaced login email | Invalid payloads cleanly rejected (`400`/`401`/`404` JSON); uppercase/spaced valid email normalized (`200 OK`). | **PASS** |
| **`EXP-07`** | `@lmaybelgracel` | Navigate `/transactions/new` -> trigger error (`-50`) -> **Cancel** -> reopen `/transactions/new` in Chromium | Form retained stale `INCOME`, `-50`, note, and red error banner (`Amount must be greater than 0`). | **FAIL (`DEF-02`)** |
| **`EXP-08`** | `@lmaybelgracel` | Send unsigned `Cookie: pocket48_session=<raw-session-uuid>` (no `s:` HMAC signature) to `GET /api/auth/me` | Returned **`200 OK`** (`user1@pocket48.local`), bypassing signed-cookie verification. | **FAIL (`DEF-01`)** |
| **`EXP-09`** | `@lmaybelgracel` | Inspect `Net Balance` negative formatting logic in live production bundle (`index-DBXr0BJJ.js`) | Renders `[isPositive ? "+" : "", "฿", netBalance]`, producing **`฿-100.00`** instead of **`-฿100.00`**. | **FAIL (`DEF-03`)** |
| **`EXP-10`** | `@lmaybelgracel` | Inspect `/admin/categories` Category Type controls in Chromium & live CSS (`index-C-efIIml.css`) | Both `.type-toggle-bar` (`Expense`/`Income`) and native `<select id="category-type">` (`338x51px`) are visible simultaneously. | **FAIL (`DEF-04`)** |
| **`EXP-11`** | `@lmaybelgracel` | Send malformed JSON `{invalid-json` to `POST /api/auth/login` | Returned `400` `text/html` (`<!DOCTYPE html>...<pre>Bad Request</pre>`) instead of JSON error contract. | **FAIL (`DEF-05`)** |
| **`EXP-12`** | `@lmaybelgracel` | Request unknown API endpoint `GET /api/nonexistent-endpoint` or unsupported method `DELETE /api/transactions/:id` | Returned `404` `text/html` (`<pre>Cannot GET/DELETE ...</pre>`) instead of JSON `404`. | **FAIL (`DEF-05`)** |
| **`EXP-13`** | `@lmaybelgracel` | Inspect `Set-Cookie` on `POST /api/auth/logout` | Sent `pocket48_session=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT` without matching `HttpOnly`, `Secure`, `SameSite=Lax`. | **FAIL (`DEF-06`)** |
| **`EXP-14`** | `@lmaybelgracel` | Inspect `Cache-Control` & security headers on `/api/transactions`, `/api/auth/me`, `/api/health` | `Cache-Control: null`, `X-Powered-By: Express` exposed, `X-Content-Type-Options` and `X-Frame-Options` absent. | **FAIL (`DEF-06`)** |

---

## 4. Outgoing Reproducible Defect Reports (Part C Outgoing)

All defects below are **defects against specified Sprint 1 behavior/contracts** (not Sprint 2/3 feature requests) observed directly on frozen release `lab5-final` (`298cfa78e0e5aebf730f63c71131702608871695`, Cloud Run revision `s90606c10-00008-c2z`).

### `DEF-01` — Unsigned Session Cookie Bypasses HMAC Signature Verification
- **Partner GitHub Issue:** [`il0lk3/pocKet48#89`](https://github.com/il0lk3/pocKet48/issues/89)
- **Product Owner / Team:** `Pocket48` (`@il0lk3`, `@Achikan`)
- **Reporter:** Team `No Mercy` (`@lmaybelgracel`, `@phatthidawadi`)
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
- **Partner GitHub Issue:** [`il0lk3/pocKet48#90`](https://github.com/il0lk3/pocKet48/issues/90)
- **Product Owner / Team:** `Pocket48` (`@il0lk3`, `@Achikan`)
- **Reporter:** Team `No Mercy` (`@lmaybelgracel`, `@phatthidawadi`)
- **Tested Version:** `lab5-final` (`298cfa78e0e5aebf730f63c71131702608871695`) / `s90606c10-00008-c2z`
- **Linked Requirement / Case:** `F-02` (`AC-02-01`, `AC-02-02`) / `UAT-01`, `UAT-02`, `EXP-07`
- **Classification:** Defect (Functional / UX)
- **Severity & User Impact:** **Major (Release-Blocking)** — Directly affects consecutive transaction entries (`UAT-01`) and error recovery (`UAT-02`). Because `/transactions` and `/transactions/new` mount the same `<TransactionsPage>` component without resetting state, reopening **Record Transaction** pre-fills the previous transaction's values (or previous error banner/invalid input), creating high risk of accidental duplicate transactions in Sprint 1 where Delete (`F-07`) is not available.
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
- **Partner GitHub Issue:** [`il0lk3/pocKet48#91`](https://github.com/il0lk3/pocKet48/issues/91)
- **Product Owner / Team:** `Pocket48` (`@il0lk3`, `@Achikan`)
- **Reporter:** Team `No Mercy` (`@lmaybelgracel`, `@phatthidawadi`)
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
- **Partner GitHub Issue:** [`il0lk3/pocKet48#92`](https://github.com/il0lk3/pocKet48/issues/92)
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

### `DEF-05` — Malformed JSON, Unknown `/api/*` Endpoints, and Unsupported HTTP Methods Return Express HTML Instead of JSON Error Contract
- **Partner GitHub Issue:** [`il0lk3/pocKet48#93`](https://github.com/il0lk3/pocKet48/issues/93)
- **Product Owner / Team:** `Pocket48` (`@il0lk3`, `@Achikan`)
- **Reporter:** Team `No Mercy` (`@lmaybelgracel`, `@phatthidawadi`)
- **Tested Version:** `lab5-final` (`298cfa78e0e5aebf730f63c71131702608871695`) / `s90606c10-00008-c2z`
- **Linked Requirement / Case:** `F-01`–`F-05` (API Error Schema `{ error: { code, message } }`) / `EXP-11`, `EXP-12`
- **Classification:** Defect (API Contract)
- **Severity & User Impact:** **Minor** — Breaks uniform JSON error handling for API clients receiving malformed JSON or hitting non-existent API paths/methods.
- **Preconditions / Data:** Live deployment at `https://s90606c10-4d7hbszvwq-as.a.run.app`.
- **Reproduction Steps:**
  1. Send `POST /api/auth/login` with `Content-Type: application/json` and body `{invalid-json`.
  2. Send `GET /api/nonexistent-endpoint` or `DELETE /api/transactions/d9f46192-2e3c-4ddf-b8c5-037ef574ac6e`.
- **Expected Result:** JSON responses matching `{ "error": { "code": "...", "message": "..." } }` with `Content-Type: application/json`.
- **Actual Result:** All returned `Content-Type: text/html; charset=utf-8` (`<!DOCTYPE html>...<pre>Bad Request</pre>` and `<pre>Cannot GET/DELETE ...</pre>`).
- **Evidence:** `EV-07` (live HTTP probes `2026-11-29 04:23` & `15:20 GMT+7`).

---

### `DEF-06` — Logout `clearCookie` Attribute Mismatch & Missing Security / No-Cache Headers
- **Partner GitHub Issue:** [`il0lk3/pocKet48#94`](https://github.com/il0lk3/pocKet48/issues/94)
- **Product Owner / Team:** `Pocket48` (`@il0lk3`, `@Achikan`)
- **Reporter:** Team `No Mercy` (`@lmaybelgracel`, `@phatthidawadi`)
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
- **Partner Handoff & Notification Record:** All 6 defect issues (`il0lk3/pocKet48#89`–`#94`) were opened on `2026-11-29 15:42 GMT+7`, and the full UAT summary, tester attribution, issue links, and evidence screenshots were delivered to Team `Pocket48` via the agreed team chat channel on `2026-11-29 15:51 GMT+7`.
- **Independent UAT Testers (Team `No Mercy`):**
  - ปทิตญา แก้ววิเชียร (`67070505220`, `@lmaybelgracel`)
  - ภัทร์ธิดาวดี อุ่นคำ (`67070505225`, `@phatthidawadi`)
- **Rationale & Conditions for Final Acceptance:**
  - All 5 supplied Sprint 1 UAT flows (`UAT-01`–`UAT-05`) covering satang-precision arithmetic (`8 -> 11 -> 12 -> 13` records), boundary validation messages, cross-user isolation, Administrator denial of financial data, and DB persistence passed their core scenarios.
  - However, **2 Major (release-blocking) defects** were confirmed live on `lab5-final`: **`DEF-01`** (unsigned cookie bypasses HMAC signature verification) and **`DEF-02`** (`/transactions/new` form fails to reset values and validation errors across submissions/Cancel, risking duplicate entries when Delete is out of scope).
  - **Path to Acceptance:** Once Team `Pocket48` fixes `DEF-01` and `DEF-02` with automated RED/GREEN regression tests, redeploys, and notifies Team `No Mercy` of the new commit/revision, we will execute Independent Retest (`Issue #47`) and record final acceptance (`Accepted` if `DEF-03`–`DEF-06` are also resolved, or `Accepted with minor limitations` if any Minor defects are explicitly documented as known limitations).

---

## 6. Evidence Index (`EV-01` – `EV-08`)

All evidence items below were captured directly against the frozen partner deployment (`lab5-final` / `298cfa78e0e5aebf730f63c71131702608871695` / Cloud Run revision `s90606c10-00008-c2z`) with zero real credentials exposed:

| Evidence ID | Linked Case / Defect | Action Tested | Expected vs. Actual Result | Time (`GMT+7`) | Tested Commit / Revision | File / Log Summary |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`EV-01`** | Pre-flight (`S-01`) | `GET /api/health` & `GET /api/ready` | **Expected:** `200 OK` matching frozen commit `298cfa7` & `db: "connected"`.<br>**Actual:** Both `200 OK`, `commit: "298cfa78e0e5aebf730f63c71131702608871695"`, `database: "connected"`. | `2026-11-29 04:16` & `15:20` | `298cfa7` / `s90606c10-00008-c2z` | Inline JSON log in Section 1 |
| **`EV-02`** | `UAT-05` | Invalid login (`user1` wrong password & `unknown.uat` email) on `/login` | **Expected:** Both return `401` with identical generic message.<br>**Actual:** Both returned `401` and displayed `"Invalid email or password"`. | `2026-11-29 04:27` & `13:00` | `298cfa7` / `s90606c10-00008-c2z` | [`evidence/05-uat05-invalid-login.png`](./evidence/05-uat05-invalid-login.png) |
| **`EV-03`** | `UAT-01` | Signed-in `user1` `/transactions` KPI cards & newest-first ledger | **Expected:** Exact satang totals & newest-first ordering.<br>**Actual:** KPI cards & ledger rows matched exact satang math (`8 -> 11 -> 12 -> 13` records). | `2026-11-29 04:26` & `13:05` | `298cfa7` / `s90606c10-00008-c2z` | [`evidence/01-uat01-user1-transactions.png`](./evidence/01-uat01-user1-transactions.png) |
| **`EV-04`** | `UAT-02`, `EXP-07`, `DEF-02` (`#90`) | Trigger validation error (`-50`) on `/transactions/new` → click **Cancel** → reopen `/transactions/new` | **Expected:** Clean reset form (`EXPENSE`, empty fields, no errors).<br>**Actual:** Stale `Income`, `-50`, note, and red error banner remained visible. | `2026-11-29 04:26` | `298cfa7` / `s90606c10-00008-c2z` | [`evidence/02-def02-stale-form-after-cancel.png`](./evidence/02-def02-stale-form-after-cancel.png) |
| **`EV-05`** | `UAT-03` | `Tester Admin` (`admin@pocket48.local`) navigates to `/transactions` | **Expected:** Denied (`403`) with zero user financial data disclosed.<br>**Actual:** Rendered `403 Access Denied` page (`GET/POST /api/transactions` returned `403 FORBIDDEN`). | `2026-11-29 04:27` & `15:20` | `298cfa7` / `s90606c10-00008-c2z` | [`evidence/04-uat03-admin-403-transactions.png`](./evidence/04-uat03-admin-403-transactions.png) |
| **`EV-06`** | `UAT-04`, `EXP-10`, `DEF-04` (`#92`) | `Tester Admin` inspects Category Type field on `/admin/categories` | **Expected:** Single Category Type selector.<br>**Actual:** Both `.type-toggle-bar` (`Expense`/`Income`) and visible native `<select id="category-type">` (`338x51px`) rendered together. | `2026-11-29 04:27` | `298cfa7` / `s90606c10-00008-c2z` | [`evidence/03-def04-admin-duplicate-type-control.png`](./evidence/03-def04-admin-duplicate-type-control.png) |
| **`EV-07`** | `EXP-08`, `EXP-11`–`EXP-14`, `DEF-01` (`#89`), `DEF-05` (`#93`), `DEF-06` (`#94`) | Live HTTP security & API contract probes on Cloud Run | **Expected:** `401` on unsigned cookie; JSON error on malformed JSON / unknown API / unsupported method; matching `clearCookie` attributes & `Cache-Control: no-store`.<br>**Actual:** Unsigned `Cookie: pocket48_session=<uuid>` returned `200 OK` (`user1@pocket48.local`); malformed JSON / `GET /api/nonexistent` / `DELETE /api/transactions/:id` returned `text/html`; logout `Set-Cookie` omitted `HttpOnly; Secure; SameSite=Lax`; `Cache-Control` was `null` & `X-Powered-By: Express` exposed. | `2026-11-29 04:23` & `15:20` | `298cfa7` / `s90606c10-00008-c2z` | Live HTTP probe log (`run_pocket48_uat.js` & `run_uat03_04_and_deep_audit.js`) |
| **`EV-08`** | `EXP-09`, `DEF-03` (`#91`) | Inspect Net Balance formatting in live production SPA bundle `/assets/index-DBXr0BJJ.js` | **Expected:** Negative Net Balance formatted as `-฿100.00`.<br>**Actual:** Production bundle renders `[Me.isPositive?"+":"","฿",Me.netBalance]`, producing `฿-100.00`. | `2026-11-29 04:24` | `298cfa7` / `s90606c10-00008-c2z` | Live SPA bundle `/assets/index-DBXr0BJJ.js` & `TransactionsPage.tsx` |
