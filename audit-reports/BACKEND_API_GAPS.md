# Backend API Gaps & Integration Discrepancies Report

> **Target Repository:** \`RENTA-MOBILE-APP\`  
> **Source Feedback Document:** \`RENTA APP TESTING DOCUMENT.docx\` (\`testing-document.md\`)  
> **Backend Reference:** \`Renta.postman_collection.json\` (22,835 lines, 186 endpoints)  
> **Date:** October 20, 2026  
> **Auditors:** Senior React Native Engineer, Backend Integration Specialist & QA Architect  

---

## 1. Overview & Architectural Context

This document catalogues every feature in the client's specification that is currently **blocked, degraded, or restricted** due to backend API limitations, missing endpoints, schema contract mismatches, or missing database attributes.

Each gap is substantiated with line references to \`Renta.postman_collection.json\` and mobile source files.

---

## 2. Summary of Backend Gaps

| Gap ID | Feature Name | Client Ref | Status in Postman | Impact Level | Primary Affected Role |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **GAP-01** | Public Directory Service Provider Search | \`LAND-04\`, \`SP-02\` | **MISSING** | **HIGH** | Tenants, Landlords |
| **GAP-02** | Boost Performance Analytics (Views & Clicks) | \`PROP-15\` | **MISSING** | **HIGH** | Landlords, Agents |
| **GAP-03** | Subscriptions via Reward Points or Wallet | \`PAY-02\` | **MISSING** | **HIGH** | All Users |
| **GAP-04** | Issue Reporting Schema Contract Mismatch | \`SP-08\` | **PRESENT (Mismatch)** | **HIGH** | All Users |
| **GAP-05** | Server-Side 90-Day Name Change Cooldown | \`AUTH-08\` | **MISSING** | **MEDIUM** | All Users (Fraud Prevention) |
| **GAP-06** | Tenant Rental Application Cancellation | \`TEN-04\` | **MISSING** | **MEDIUM** | Tenants |
| **GAP-07** | WebSocket Message ACKs & Idempotency Keys | \`Phase 3\`, \`MSG-01\` | **MISSING** | **MEDIUM** | All Users (Chat Messaging) |

---

## 3. Detailed Gap Specifications

### GAP-01: Public Directory Service Provider Search
- **Client Requirement Reference:** \`LAND-04\` & \`SP-02\` ("Under the Directory, are users able to add service provider account in this section... view their profile")
- **Expected Endpoint:** \`GET /service-providers?query=&state=&trade=&page=&limit=\`
- **Actual Mobile Endpoint in Code:** None ([useDirectories.ts:L22](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useDirectories.ts#L22) has \`DEFAULT_SERVICE_PROVIDERS = []\`).
- **Status in Postman Collection:** **MISSING**
  - \`GET /service-provider/profile\` exists for logged-in service providers ([Postman line 11995](file:///Users/macbook/devs/RENTA-MOBILE-APP/Renta.postman_collection.json#L11995)).
  - \`GET /admin/service-providers/pending\` exists for admin verification ([Postman line 15382](file:///Users/macbook/devs/RENTA-MOBILE-APP/Renta.postman_collection.json#L15382)).
  - There is **no public consumer search endpoint** returning approved artisans for client hiring.
- **Business Impact:**
  Tenants and Landlords cannot discover verified electricians, plumbers, or carpenters in their vicinity through the Directory.
- **Frontend Workaround in Place:**
  The Directory screen falls back to an empty state with a explanatory disclaimer.
- **Required Backend Changes:**
  Implement \`GET /service-providers\` returning paginated public profiles (\`id\`, \`full_name\`, \`trade\`, \`rating\`, \`completed_jobs_count\`, \`avatar_url\`, \`location\`, \`is_verified\`).

---

### GAP-02: Boost Performance Analytics (Views, Clicks, Impressions)
- **Client Requirement Reference:** \`PROP-15\` ("After boosting my property, I need a means of tracking the success maybe through numbers of view and click for each property or a metric that can be used to measure my visibility")
- **Expected Endpoint:** \`GET /properties/:property_id/boost/analytics\` or \`GET /properties/:property_id/metrics\`
- **Actual Mobile Endpoint in Code:** \`GET /properties/:property_id/boost\` ([billingApi.ts:L54](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/billingApi.ts#L54))
- **Status in Postman Collection:** **MISSING**
  - \`GET /properties/:property_id/boost\` only returns:
    \`\`\`json
    {
      "property_id": "prop_123",
      "is_boosted": true,
      "boost_expires_at": "2026-11-20T00:00:00Z",
      "plan_name": "7-Day Premium Spotlight",
      "days_remaining": 6
    }
    \`\`\`
  - There is no metric counter for views, impressions, clicks, or tenant reach.
- **Business Impact:**
  Landlords and Agents who purchase listing boosts cannot measure marketing ROI, leading to customer churn and refund disputes.
- **Frontend Workaround in Place:**
  The boost management screen only displays the active status badge, remaining duration, and expiration date.
- **Required Backend Changes:**
  Add a property analytics service that logs listing detail impressions and click-throughs, returning \`view_count\`, \`inquiry_count\`, and \`click_through_rate\` under \`GET /properties/:id/boost\`.

---

### GAP-03: Subscriptions Payment via Reward Points or Wallet Balance
- **Client Requirement Reference:** \`PAY-02\` ("Under the subscriptions, users should be able to use their accumulated points for subscriptions as well as the balance in their account. Therefore, that option needs to be available on the page where payment is initiated.")
- **Expected Endpoint:**
  - Option A: \`POST /billing/checkout\` accepting \`payment_method: "wallet" | "points" | "paystack"\`
  - Option B: \`POST /billing/subscriptions/pay-with-wallet\` & \`POST /billing/subscriptions/pay-with-points\`
- **Actual Mobile Endpoint in Code:** \`POST /billing/checkout\` ([billingApi.ts:L17](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/billingApi.ts#L17))
- **Status in Postman Collection:** **MISSING**
  - Lines 20265-20285 of [Renta.postman_collection.json](file:///Users/macbook/devs/RENTA-MOBILE-APP/Renta.postman_collection.json#L20265) only accept:
    \`\`\`json
    {
      "plan_id": "pln_ma_monthly_01",
      "state": "Lagos",
      "redirect_url": "https://app.renta.ng/billing/callback"
    }
    \`\`\`
  - The endpoint exclusively generates Paystack authorization URLs for external debit card or bank transfer checkout.
- **Business Impact:**
  Users with high reward points from referrals or landlords with rental cash in their wallets are forced to pay real money via Paystack instead of using their platform credits.
- **Frontend Workaround in Place:**
  The checkout modal only presents the Paystack webview gateway.
- **Required Backend Changes:**
  Update \`POST /billing/checkout\` to accept \`payment_method\`. If \`payment_method === 'wallet'\`, debit user's ledger; if \`'points'\`, debit user's referral reward points balance and activate entitlement instantly without Paystack redirection.

---

### GAP-04: Issue Reporting Schema Contract Mismatch
- **Client Requirement Reference:** \`SP-08\` ("Currently unable to submit the 'Report an Issue' Possibly for server connection issue or it is not activated yet.")
- **Expected Endpoint:** \`POST /reports\`
- **Status in Postman Collection:** **PRESENT (Contract Mismatch)**
  - Postman line 16671 ([Renta.postman_collection.json:L16671](file:///Users/macbook/devs/RENTA-MOBILE-APP/Renta.postman_collection.json#L16671)) documents the exact payload required by the backend:
    \`\`\`json
    {
      "target_type": "property",
      "target_id": "prop_123",
      "reason_category": "fraudulent_pricing",
      "title": "Discrepancy in advertised rent",
      "description": "Agent asked for ₦4.5M instead of the ₦2.5M advertised on Renta.",
      "attachments": []
    }
    \`\`\`
  - Mobile client currently dispatches:
    \`\`\`typescript
    {
      target_type: "property",
      target_id: "...",
      reason: "Fraudulent account",
      details: "..."
    }
    \`\`\`
- **Business Impact:**
  Any user submitting a trust & safety issue receives a 400 Bad Request error from backend validation.
- **Required Changes:**
  Frontend must be updated to conform to the Postman schema by sending \`reason_category\`, \`title\`, and \`description\`.

---

### GAP-05: Server-Side 90-Day Name Change Cooldown Validation
- **Client Requirement Reference:** \`AUTH-08\` ("Changing or editing account name should come with a 90-day restriction to prevent fraud.")
- **Expected Endpoint:** \`PUT /user/profile/general-kyc\`
- **Status in Postman Collection:** **MISSING**
  - \`PUT /user/profile/general-kyc\` accepts \`full_name\` at any time with no database-level cooldown check or rejection response.
  - The response does not return \`last_name_change_at\` timestamp.
- **Business Impact:**
  If a user logs into a new device, clears their application cache, or accesses the API directly, they can alter their legal name repeatedly, undermining KYC integrity.
- **Frontend Workaround in Place:**
  The mobile app stores \`lastNameChangeDate\` in local Redux Persist storage and blocks UI name edits if fewer than 90 days have elapsed.
- **Required Backend Changes:**
  Store \`last_name_change_at\` on the user model; reject \`PUT /user/profile/general-kyc\` with \`429 Too Many Requests\` or \`403 Forbidden\` if \`now() - last_name_change_at < 90 days\`; include \`last_name_change_at\` in \`GET /user/profile\`.

---

### GAP-06: Tenant Rental Application Cancellation Endpoint
- **Client Requirement Reference:** \`TEN-04\` ("Tenants should be able to track and cancel rental applications")
- **Expected Endpoint:** \`POST /tenant/applications/:id/cancel\` or \`DELETE /tenant/applications/:id\`
- **Status in Postman Collection:** **MISSING**
  - Postman only provides landlord mutation endpoints:
    - \`POST /landlord/applications/:id/accept\`
    - \`POST /landlord/applications/:id/reject\`
  - There is no tenant-initiated application withdrawal or cancellation endpoint.
- **Business Impact:**
  Tenants who submit applications in error or rent elsewhere cannot cancel their pending applications.
- **Frontend Workaround in Place:**
  Tenants can view submitted applications, but cannot withdraw them.
- **Required Backend Changes:**
  Implement \`POST /tenant/applications/:id/cancel\` transitioning the application state to \`cancelled\`.

---

### GAP-07: WebSocket Message ACKs & Client Idempotency Keys
- **Client Requirement Reference:** \`Phase 3\` & \`MSG-01\` (Reliable Chat Messaging & Duplicate Prevention)
- **Expected Architecture:**
  - WebSocket echoes individual frame ACKs (\`action: "message:ack", client_message_id: "..."\`).
  - REST endpoint (\`POST /conversations/:id/messages\`) accepts \`idempotency_key\` or \`client_message_id\`.
- **Status in Postman Collection / Gateway:** **MISSING**
  - WebSocket connection only broadcasts raw \`message:new\` events to subscribers.
  - REST \`POST /conversations/:id/messages\` accepts only \`message_type\`, \`content\`, and \`media_urls\`.
- **Business Impact:**
  When a WebSocket disconnect occurs in-flight, the client cannot know whether the server persisted the message. Silently retrying via REST could create duplicate messages.
- **Frontend Workaround in Place (Phase 3 Integration):**
  The client tags in-flight drops as **\`unknown\`** with a distinct amber badge, prompts the user to refresh history, and prevents automatic blind resends.
- **Required Backend Changes:**
  Add \`client_message_id\` support to \`POST /conversations/:id/messages\` and emit an acknowledgement frame on WebSocket message ingestion.
