# Canonical Backend Dependency & API Gap Register

> **Repository:** `RENTA-MOBILE-APP`  
> **Working Branch:** `devs`  
> **Evaluation Base:** Commit `2a2604d`  
> **Date:** October 21, 2026  
> **Status:** **CANONICAL REGISTER (STABLE IDENTIFIERS & HISTORICAL ALIAS MAPPING)**  
> **Target Audience:** Project Owner, Backend Engineering Team, Mobile Development Team  

---

## 1. Executive Summary & Collision Reconciliation

During Phases 1 through 6, several audit documents and requirement specifications identified backend API dependencies, schema contract gaps, and missing endpoints. 

A notable historical collision occurred with identifier **`GAP-08`**, which was assigned to two distinct features in different audit phases:
1. **Phase 5 Audit / Requirements (`PHASE_5_BACKEND_REQUIREMENTS.md`):** `GAP-08` was assigned to **"Tenant Lease Invitation Review & Consent Acceptance"** (`POST /invitations/:token/accept`).
2. **Phase 6 Audit / Requirements (`PHASE_6_BACKEND_DEPENDENCIES.md`):** `GAP-08` was assigned to **"Conversation Actions: Pin, Mute, and Delete"** (`PUT /conversations/:id/pin`, `PUT /conversations/:id/mute`, `DELETE /conversations/:id`).

To permanently eliminate ambiguity, this document establishes a **Canonical Dependency Register** using immutable identifiers (**`DEP-01` through `DEP-10`**). All historical aliases (`GAP-01` through `GAP-08`, `LL-05`, `TEN-04`, `TEN-05`, `MSG-01`) are formally preserved and mapped below.

---

## 2. Master Canonical Dependency Register

| Canonical ID | Historical Alias(es) | Feature Domain | Affected Roles | Endpoint Path & Method | Status in Postman / API | Release Blocker Level | Primary Responsible Team |
| :---: | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| **`DEP-01`** | `GAP-01`, `LAND-04`, `SP-02` | **Public Service Provider Directory Search** | Tenants, Landlords | `GET /service-providers` | **MISSING** | **P0 (Public Release)** | Backend API Team |
| **`DEP-02`** | `GAP-02`, `PROP-15` | **Boost Performance Metrics & Analytics** | Landlords, Agents | `GET /properties/:id/boost/analytics` | **MISSING** | **P1 (Sprint Backlog)** | Backend Analytics Team |
| **`DEP-03`** | `GAP-03`, `PAY-02` | **Wallet & Points Subscription Checkout** | All Roles | `POST /billing/checkout` | **MISSING (Paystack Only)** | **P1 (Sprint Backlog)** | Backend Billing Team |
| **`DEP-04`** | `GAP-04`, `SP-08` | **Issue Reporting Payload Schema Conformance** | All Roles | `POST /reports` | **CONFORMED (Frontend Phase 4)** | **RESOLVED (P1)** | Mobile Frontend Team |
| **`DEP-05`** | `GAP-05`, `AUTH-08` | **Server-Side 90-Day Name Change Cooldown** | All Roles | `PUT /user/profile/general-kyc` | **MISSING** | **P1 (Sprint Backlog)** | Backend Security / KYC |
| **`DEP-06`** | `GAP-06`, `TEN-04` | **Tenant Rental Application Cancellation** | Tenants | `POST /tenant/applications/:id/cancel` | **MISSING** | **P0 (Public Release)** | Backend API Team |
| **`DEP-07`** | `GAP-07` (Phase 3), `MSG-01` | **WebSocket Frame ACKs & REST Idempotency** | All Roles | `POST /conversations/:id/messages` | **MISSING** | **P1 (Sprint Backlog)** | Real-Time Messaging Team |
| **`DEP-08`** | `GAP-07` (Phase 5), `LL-05` | **Backend Lease Invitation Links & Tokens** | Landlords, Agents | `POST /landlord/properties/:id/tenants/invite` | **MISSING** | **P0 (Public Release)** | Backend API Team |
| **`DEP-09`** | `GAP-08` (Phase 5), `TEN-05` | **Tenant Lease Invitation Review & Consent** | Tenants | `POST /invitations/:token/accept`<br/>`POST /invitations/:token/decline` | **MISSING** | **P0 (Public Release)** | Backend API Team |
| **`DEP-10`** | `GAP-08` (Phase 6), `MSG-01` | **Conversation Management (Pin, Mute, Delete)** | All Roles | `PUT /conversations/:id/pin`<br/>`PUT /conversations/:id/mute`<br/>`DELETE /conversations/:id` | **MISSING** | **P1 (Sprint Backlog)** | Real-Time Messaging Team |
| **`DEP-11`** | `LAND-02` | **Property Listing Unpublish / Draft State** | Landlords, Agents | `PATCH /properties/:id/publish` or `PATCH /properties/:id` (`status: "draft"`) | **MISSING** | **P0 (Public Release)** | Backend API Team |

---

## 3. Detailed Canonical Dependency Specifications

### DEP-01: Public Service Provider Directory Search
- **Historical Alias:** `GAP-01`, `LAND-04`, `SP-02`
- **Affected User Roles:** Tenants, Landlords (Looking to hire artisans)
- **User Impact:** When a user opens Directory -> Service Providers, the list is empty. There is no backend capability to discover verified local plumbers, electricians, or painters.
- **Required Backend Behavior:**
  - `GET /service-providers?query=&trade=&state=&lga=&page=&limit=`
  - Must return paginated approved artisan profiles (`id`, `full_name`, `trade`, `rating`, `completed_jobs_count`, `avatar_url`, `location`, `is_verified`).
- **Current Mobile Status:** Frontend UI, state hooks, and filters are implemented. Falling back cleanly to empty state with notice.
- **Release Impact:** **P0 for Public Release.** Does NOT block internal owner-led QA testing of other features.
- **Validation Procedure:** Query endpoint with `trade=Electrician` and verify HTTP 200 response contains matching verified artisans.

---

### DEP-02: Boost Performance Metrics & Analytics
- **Historical Alias:** `GAP-02`, `PROP-15`
- **Affected User Roles:** Landlords, Agents
- **User Impact:** Users who purchase listing boosts cannot track views, impressions, or click-through rates.
- **Required Backend Behavior:**
  - `GET /properties/:id/boost/analytics` returning `{ view_count, impression_count, click_count, inquiry_count }`.
- **Current Mobile Status:** Boost active badge and expiration countdown display correctly. Analytics counters hidden.
- **Release Impact:** **P1 (Sprint Backlog).** Does not block internal QA or public release.

---

### DEP-03: Wallet & Reward Points Subscription Checkout
- **Historical Alias:** `GAP-03`, `PAY-02`
- **Affected User Roles:** All Roles (Subscribers to Match Alerts, Prime, Job Alerts)
- **User Impact:** Users with accumulated referral points or rental wallet cash cannot use them for subscription purchases; Paystack is the only payment option.
- **Required Backend Behavior:**
  - Update `POST /billing/checkout` to accept `payment_method: "wallet" | "points" | "paystack"`.
  - For `wallet` or `points`, debit ledger directly and activate entitlement immediately without Paystack redirection.
- **Current Mobile Status:** Mobile app routes to Paystack checkout modal.
- **Release Impact:** **P1 (Sprint Backlog).** Does not block internal QA.

---

### DEP-04: Issue Reporting Payload Schema Conformance
- **Historical Alias:** `GAP-04`, `SP-08`
- **Affected User Roles:** All Roles
- **User Impact:** Historically, submitting "Report an Issue" failed with 400 Bad Request due to payload field mismatches.
- **Current Status:** **RESOLVED IN FRONTEND PHASE 4.** Mobile client conforms to Postman line 16671 (`reason_category`, `title`, `description`). Verified via automated suite `scratch/test_phase4_reporting.mjs`.
- **Release Impact:** Verified ready for owner testing.

---

### DEP-05: Server-Side 90-Day Name Change Cooldown
- **Historical Alias:** `GAP-05`, `AUTH-08`
- **Affected User Roles:** All Roles (Anti-Fraud Protection)
- **User Impact:** Malicious actors could theoretically bypass client-side checks and alter legal account names repeatedly on the backend.
- **Required Backend Behavior:**
  - Store `last_name_change_at` on User model.
  - Reject `PUT /user/profile/general-kyc` with HTTP 429/403 if `now() - last_name_change_at < 90 days`.
- **Current Mobile Status:** Client enforces 90-day cooldown via local Redux Persist storage.
- **Release Impact:** **P1 (Sprint Backlog).** Safe for internal QA.

---

### DEP-06: Tenant Rental Application Cancellation
- **Historical Alias:** `GAP-06`, `TEN-04`
- **Affected User Roles:** Tenants
- **User Impact:** Tenants who apply by mistake or rent elsewhere cannot retract or cancel a pending rental application.
- **Required Backend Behavior:**
  - `POST /tenant/applications/:id/cancel`
  - Transitions application status to `cancelled` and timestamps cancellation.
- **Current Mobile Status:** Property details derives status; displays "Applied" or "Application Declined". Cancellation action button disabled pending endpoint.
- **Release Impact:** **P0 for Public Release.** Does not block internal QA.

---

### DEP-07: WebSocket Frame ACKs & REST Idempotency Keys
- **Historical Alias:** `GAP-07` (Phase 3), `MSG-01`
- **Affected User Roles:** All Roles (Chat Messaging)
- **User Impact:** When network drops in-flight, client cannot confirm whether server received the message frame.
- **Required Backend Behavior:**
  - WebSocket echoes frame acknowledgements (`action: "message:ack", client_message_id: "..."`).
  - REST `POST /conversations/:id/messages` accepts `client_message_id` or `idempotency_key`.
- **Current Mobile Status:** Mobile client handles in-flight disconnects gracefully by tagging messages as `unknown` (Delivery Uncertain) and prompting user review.
- **Release Impact:** **P1 (Sprint Backlog).** Safe for internal QA.

---

### DEP-08: Backend Lease Invitation Links & Tokens
- **Historical Alias:** `GAP-07` (Phase 5), `LL-05`
- **Affected User Roles:** Landlords, Agents
- **User Impact:** Landlords assigning offline unregistered tenants receive a 404 error without generating a shareable registration/invitation link.
- **Required Backend Behavior:**
  - `POST /landlord/properties/:id/tenants/invite`
  - Generates secure invitation token and URL (`https://app.renta.ng/invite/:token`).
- **Current Mobile Status:** Mobile client catches 404 and displays an informative alert stating the tenant is unregistered, preventing synthesized client URLs.
- **Release Impact:** **P0 for Public Release.** Direct assignment for registered tenants is testable in internal QA.

---

### DEP-09: Tenant Lease Invitation Review & Consent Acceptance
- **Historical Alias:** `GAP-08` (Phase 5), `TEN-05`
- **Affected User Roles:** Tenants
- **User Impact:** Current backend assignment (`POST /assign`) immediately sets tenancy status to `active` without tenant review or consent.
- **Required Backend Behavior:**
  - `GET /invitations/:token` (View prospective lease terms)
  - `POST /invitations/:token/accept` (Tenant consent; transitions tenancy to `active`)
  - `POST /invitations/:token/decline` (Tenant decline with reason)
- **Current Mobile Status:** Mobile client displays active lease once activated. Pending review screen deferred until endpoint deployment.
- **Release Impact:** **P0 for Public Release.** Legal compliance prerequisite.

---

### DEP-10: Conversation Management (Pin, Mute, Delete)
- **Historical Alias:** `GAP-08` (Phase 6), `MSG-01`
- **Affected User Roles:** All Roles (Chat Messaging)
- **User Impact:** Users cannot pin important conversations to the top of their inbox, mute notifications per room, or delete/hide past chat history.
- **Required Backend Behavior:**
  - `PUT /conversations/:id/pin` (`{ "pinned": true | false }`)
  - `PUT /conversations/:id/mute` (`{ "muted": true | false }`)
  - `DELETE /conversations/:id` (`{ "scope": "me" }`)
- **Current Mobile Status:** Strict compliance with client directive: zero fake client mocks deployed; placeholder buttons removed from dropdown menus; proposed contracts fully documented in `audit-reports/PHASE_6_BACKEND_DEPENDENCIES.md`.
- **Release Impact:** **P1 (Sprint Backlog).** Does not block internal QA.

---

### DEP-11: Property Listing Unpublish / Draft State Transition
- **Historical Alias:** `LAND-02`
- **Affected User Roles:** Landlords, Agents
- **User Impact:** When a landlord taps "Unpublish" on an active listing, the card moves to the Unpublished tab, but immediately reverts back to Published as soon as the user navigates away or reloads the page.
- **Root Cause Identified during Owner QA:**
  1. The mobile client called `PATCH /properties/:id/publish` (`{ "is_published": false }`), but this endpoint does not exist on the backend API.
  2. The mobile client maintained unpublished status in component React state (`useState`), which resets to empty upon unmounting.
  3. The server database retains the property in `status: "for_rent"` / `status: "for_sale"`, so fresh queries return it as published.
- **Required Backend Behavior:**
  - Either support `PATCH /api/v1/properties/:id/publish` with `{ "is_published": boolean }`
  - OR support `PATCH /api/v1/properties/:id` with `{ "status": "draft" }`
  - When unpublished / drafted, exclude the property from public search feeds (`GET /api/v1/properties`), but return it under `GET /api/v1/properties/me?status=draft` or with `status: "draft"` in the owner's portfolio.
- **Current Mobile Status:** Owner-reported defect during APK QA on October 22, 2026.
- **Release Impact:** **P0 for Public Release.** Core landlord listing management expectation.

