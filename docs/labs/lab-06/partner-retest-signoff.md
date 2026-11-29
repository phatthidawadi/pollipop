# Lab 6: Independent Retest & Final Sprint 1 Acceptance Sign-Off (`Pocket48`)

**Course:** CPE 334 Software Engineering (Semester 1/2026) — Lab 6 Part D (Independent Retest & Sign-Off)  
**Independent UAT Team (Our Team):** Team TH-024 (`No Mercy`)  
- **Lead Retest Tester / Author:** ปทิตญา แก้ววิเชียร (Patitaya Kaewwichian) — `67070505220` (`@lmaybelgracel`)  
- **Co-Tester / Reviewer:** ภัทร์ธิดาวดี อุ่นคำ (Phatthidawadi Aunkham) — `67070505225` (`@phatthidawadi`)  

**Partner Product Team:** ทีม `แพรและแพรว` (`Pocket48`)  
- **Product Team Members:** นายธนาการ พหุลรัตน์ (`@il0lk3`), นางสาวอชิรญา อินตา (`@Achikan`)  
- **Partner Repository:** `https://github.com/il0lk3/pocKet48`  
- **Linked Issue (Our Repo):** Issue 24 (`#47`, label `lab6`)

---

## 1. Retested Partner Release & Pre-Flight Verification

| Field | Value |
| :--- | :--- |
| **Partner Application** | `Pocket48` — Personal Money and Expense Logging System (Sprint 1 Scope: `F-01`–`F-05`) |
| **Deployed Public URL** | `https://s90606c10-4d7hbszvwq-as.a.run.app` |
| **Initial Assessed Baseline (`Not Accepted`)** | Tag `lab5-final` \| Commit `298cfa78e0e5aebf730f63c71131702608871695` \| Revision `s90606c10-00008-c2z` |
| **Corrected Retested Release** | `main` @ `482ab6942c17cc20b7c77e3f43bca6fb029f1e4b` \| Cloud Run Revision `s90606c10-00010-6lm` (`100%` traffic) |
| **Partner Deploy Run** | [`il0lk3/pocKet48` Actions Run `#46247936437`](https://github.com/il0lk3/pocKet48/actions/runs/46247936437) |
| **Partner Fix PRs Verified** | `PR #95` (`@il0lk3`, reviewed by `@Achikan`, RED `500c884` → GREEN `5b3f07e`) & `PR #97` (`@Achikan`, reviewed by `@il0lk3`, RED `4647278` → GREEN `391adba`) |
| **Retest Date / Time (`GMT+7`)** | `2026-11-29 16:47 – 16:58 GMT+7` (`@lmaybelgracel`: `16:47 – 16:50 GMT+7`; `@phatthidawadi` manual browser retest: `16:52 – 16:58 GMT+7`) |
| **Account Labels Used** | `Tester User 1` (`user1@pocket48.local`, `USER`), `Tester User 2` (`user2@pocket48.local`, `USER`), `Tester Admin` (`admin@pocket48.local`, `ADMINISTRATOR`) *(no secrets recorded)* |

### Pre-Flight Verification (`EV-R01`)
- **`GET /api/health`:** HTTP `200 OK`  
  `{"status":"ok","version":"1.0.0","commit":"482ab6942c17cc20b7c77e3f43bca6fb029f1e4b","timestamp":"2026-11-29T09:48:00.274Z"}` — exact match with corrected commit `482ab69`.
- **`GET /api/ready`:** HTTP `200 OK`  
  `{"status":"ok","database":"connected","db":"connected"}` — Cloud SQL connected.

---

## 2. Independent Defect Retest Results (`DEF-01` – `DEF-06` / `#89` – `#94`)

| Defect ID | Partner Issue & Fix PR | Severity | Tester | Time (`GMT+7`) | Retest Action & Observed Actual Result on `482ab69` / `s90606c10-00010-6lm` | Status | Evidence ID |
| :--- | :--- | :---: | :--- | :--- | :--- | :---: | :---: |
| **`DEF-01`** | [`#89`](https://github.com/il0lk3/pocKet48/issues/89) (`PR #95`) | **Major** | `@lmaybelgracel` | `2026-11-29 16:48` | Extracted raw session UUID (`f219c0e8-...`) from signed cookie and sent unsigned `Cookie: pocket48_session=<uuid>` to `GET /api/auth/me` → rejected with **`401 UNAUTHORIZED`** (`"Authentication required"`). Valid signed cookie returned `200 OK` (`user1@pocket48.local`). | **PASS** | `EV-R02` |
| **`DEF-02`** | [`#90`](https://github.com/il0lk3/pocKet48/issues/90) (`PR #97`) | **Major** | `@lmaybelgracel`, `@phatthidawadi` | `2026-11-29 16:48 & 16:52–16:58` | Verified both paths live on `v1.0.0 (482ab69)` (starting KPI `฿28010.01 / ฿1202.00 / +฿26808.01`, `13 records`):<br>1) **Cancel path (`UAT-02`):** Selected `Income`, entered `-50` + note → triggered `"Amount must be greater than 0"` → clicked **Cancel** → reopened `/transactions/new` → form reset cleanly (`Expense`, empty Amount/Note, `errCount: 0`).<br>2) **Valid Save path (`UAT-01` by `@phatthidawadi`, `16:52–16:58`):** Recorded `EXPENSE Food & Beverage 10.00` (Note `"Retest DEF-02 valid save"`) → KPI updated `13 -> 14 records` (`฿28010.01 / ฿1212.00 / +฿26798.01`) → reopened `/transactions/new` → form reset cleanly with no stale `10.00` or note. | **PASS** | `EV-R03` ([06-retest-def02-clean-form.png](./evidence/06-retest-def02-clean-form.png)) |
| **`DEF-03`** | [`#91`](https://github.com/il0lk3/pocKet48/issues/91) (`PR #97`) | Minor | `@lmaybelgracel` | `2026-11-29 16:48` | Inspected live production SPA bundle `/assets/index-Cj7G7sWz.js`: computes `netBalance: (Math.abs(N-p)/100).toFixed(2)` and renders `[Ne.isPositive?"+":"-", "฿", Ne.netBalance]`, producing **`-฿100.00`** for negative balances. | **PASS** | `EV-R05` |
| **`DEF-04`** | [`#92`](https://github.com/il0lk3/pocKet48/issues/92) (`PR #97`) | Minor | `@lmaybelgracel` | `2026-11-29 16:48` | Live Chromium test on `/admin/categories` as `admin@pocket48.local`: `.type-toggle-bar` (`Expense`/`Income`) visible (`true`), while `<select id="category-type">` now carries `form-select-hidden` (`display: none`, `0x0px`), leaving a single clean Category Type control. | **PASS** | `EV-R04` ([07-retest-def04-admin-single-type.png](./evidence/07-retest-def04-admin-single-type.png)) |
| **`DEF-05`** | [`#93`](https://github.com/il0lk3/pocKet48/issues/93) (`PR #95`) | Minor | `@lmaybelgracel` | `2026-11-29 16:48` | Live HTTP probes:<br>- Malformed JSON to `POST /api/auth/login` → `400 application/json` (`{"error":{"code":"VALIDATION_ERROR","message":"Malformed JSON request body"}}`)<br>- `GET /api/nonexistent-endpoint` → `404 application/json` (`{"error":{"code":"NOT_FOUND","message":"API endpoint not found"}}`)<br>- `DELETE /api/transactions/d9f46192-...` → `404 application/json` (`{"error":{"code":"NOT_FOUND","message":"API endpoint not found"}}`) | **PASS** | `EV-R02` |
| **`DEF-06`** | [`#94`](https://github.com/il0lk3/pocKet48/issues/94) (`PR #95`) | Minor | `@lmaybelgracel` | `2026-11-29 16:48` | Live header & cookie inspection:<br>- `GET /api/transactions` & `GET /api/auth/me`: `Cache-Control: no-store, no-cache, must-revalidate, private`, `X-Powered-By: null`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`.<br>- `POST /api/auth/logout`: `Set-Cookie` includes `Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; Secure; SameSite=Lax`. | **PASS** | `EV-R02` |

---

## 3. Affected Sprint 1 Regression Verification (`UAT-01` – `UAT-05`)

Re-executed core affected Sprint 1 scenarios on `482ab69` / `s90606c10-00010-6lm` (`2026-11-29 16:48 GMT+7`) to confirm zero regressions:
- **`UAT-05` (Negative Auth):** Wrong password and unknown email both returned `401` with identical `"Invalid email or password"` → **PASS**.
- **`UAT-03` (RBAC & Isolation):** `user2` `GET /api/transactions/d9f46192-...` → `404 NOT_FOUND`; `admin` `GET /api/transactions` → `403 FORBIDDEN` → **PASS**.
- **`UAT-04` (Logout Invalidation):** `POST /api/auth/logout` (`200`) invalidated session immediately; replay of old signed cookie on `/api/auth/me` returned `401 UNAUTHORIZED` → **PASS**.
- **`UAT-01` / `UAT-02` (UI Form & Arithmetic by `@phatthidawadi` `16:52–16:58` & `@lmaybelgracel` `16:48`):** Verified footer `v1.0.0 (482ab69)` on live URL, starting KPI `฿28010.01 / ฿1202.00 / +฿26808.01` (`13 records`), clean form reset after both Cancel (`-50` → `"Amount must be greater than 0"`) and valid Save (`EXPENSE Food & Beverage 10.00`, Note `"Retest DEF-02 valid save"`, KPI updated accurately `13 -> 14 records`: Income `฿28010.01`, Expense `฿1212.00`, Net `+฿26798.01`), and single Category Type selector on `/admin/categories` (`EV-R03`, `EV-R04`) → **PASS**.

---

## 4. Official Final Sprint 1 UAT Acceptance Decision (for Partner Team `Pocket48`)

- **Final Sprint 1 UAT Decision:** **`Accepted`**
- **Assessed Release:** `Pocket48` Sprint 1 (`F-01`–`F-05`) — `main` @ `482ab6942c17cc20b7c77e3f43bca6fb029f1e4b`, Cloud Run Revision `s90606c10-00010-6lm`, URL `https://s90606c10-4d7hbszvwq-as.a.run.app`
- **Decision Date:** `2026-11-29`
- **Independent UAT Testers (Team TH-024 — `No Mercy`):**
  - ปทิตญา แก้ววิเชียร (`67070505220`, `@lmaybelgracel`)
  - ภัทร์ธิดาวดี อุ่นคำ (`67070505225`, `@phatthidawadi`)
- **Conditions / Known Limitations:** **None (`0` open defects)** — Both release-blocking Major defects (`DEF-01` / `#89`, `DEF-02` / `#90`) and all 4 Minor defects (`DEF-03`–`DEF-06` / `#91`–`#94`) were independently re-tested on the deployed Cloud Run revision `s90606c10-00010-6lm` and verified **PASS** with zero regressions across Sprint 1 scope.

---

## 5. Retest Evidence Index (`EV-R01` – `EV-R05`)

| Evidence ID | Linked Defect / Case | Action Tested | Expected vs. Actual Result | Time (`GMT+7`) | Tested Commit / Revision | File / Log Summary |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`EV-R01`** | Pre-flight | `GET /api/health` & `GET /api/ready` | **Expected:** `200 OK` matching `482ab69` & `db: "connected"`.<br>**Actual:** Matched exact SHA `482ab6942c17cc20b7c77e3f43bca6fb029f1e4b` & `database: "connected"`. | `2026-11-29 16:48` | `482ab69` / `s90606c10-00010-6lm` | Inline JSON log in Section 1 |
| **`EV-R02`** | `DEF-01` (`#89`), `DEF-05` (`#93`), `DEF-06` (`#94`), `UAT-03`–`05` | Live HTTP API & security retest probes | **Expected:** `401` on unsigned cookie; JSON errors on malformed JSON / 404 / DELETE; `Cache-Control: no-store`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `X-Powered-By` absent, matching logout `clearCookie`.<br>**Actual:** All assertions passed (`100%`). | `2026-11-29 16:48` | `482ab69` / `s90606c10-00010-6lm` | Live HTTP probe log (`retest_pocket48_api.js`) |
| **`EV-R03`** | `DEF-02` (`#90`), `UAT-02` | Chromium `/transactions/new` error → Cancel → reopen | **Expected:** Clean reset form with `Expense`, empty fields, `0` errors.<br>**Actual:** Verified visually & via DOM (`amount: ""`, `note: ""`, `errCount: 0`). | `2026-11-29 16:48` | `482ab69` / `s90606c10-00010-6lm` | [`evidence/06-retest-def02-clean-form.png`](./evidence/06-retest-def02-clean-form.png) |
| **`EV-R04`** | `DEF-04` (`#92`), `UAT-04` | Chromium `/admin/categories` Category Type UI check | **Expected:** Single visible Category Type control.<br>**Actual:** `.type-toggle-bar` visible; `<select id="category-type">` hidden via `form-select-hidden` (`display: none`). | `2026-11-29 16:48` | `482ab69` / `s90606c10-00010-6lm` | [`evidence/07-retest-def04-admin-single-type.png`](./evidence/07-retest-def04-admin-single-type.png) |
| **`EV-R05`** | `DEF-03` (`#91`) | Live SPA bundle `/assets/index-Cj7G7sWz.js` Net Balance formatting check | **Expected:** Negative balance renders `-฿100.00`.<br>**Actual:** Uses `Math.abs(N-p)` and renders `[isPositive?"+":"-", "฿", netBalance]`. | `2026-11-29 16:48` | `482ab69` / `s90606c10-00010-6lm` | Live SPA bundle `/assets/index-Cj7G7sWz.js` |
