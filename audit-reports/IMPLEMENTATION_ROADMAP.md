# Implementation Roadmap & Remediation Plan

> **Target Repository:** \`RENTA-MOBILE-APP\`  
> **Source Feedback Document:** \`RENTA APP TESTING DOCUMENT.docx\` (\`testing-document.md\`)  
> **Baseline:** Post-Phase 3 Integration (\`b80735b\`)  
> **Date:** October 20, 2026  
> **Auditors:** Senior React Native Engineer, Backend Integration Specialist & QA Architect  

---

## 1. Overview & Phasing Strategy

This roadmap details the sequential execution plan to transition the RENTA Mobile application from its current pre-release state to a fully hardened, client-compliant production release.

The roadmap is divided into **five distinct phases** sequenced by risk, dependency hierarchy, and user impact:
- **Phase 1: Immediate Critical Fixes (P0)** — 1–2 Days
- **Phase 2: High-Priority Client Workflows (P1)** — 3–4 Days
- **Phase 3: UI/UX Hardening & Linter Compliance (P2)** — 2–3 Days
- **Phase 4: Backend-Dependent Features (P3)** — Cross-Team Integration
- **Phase 5: Future Scope Enhancements (P4)** — Post-MVP Release

---

## 2. Phase 1: Immediate Critical Fixes (P0)

*Goal: Resolve all confirmed runtime errors, contract mismatches, and false action buttons impacting active screens.*

### Task 1.1: Fix Issue Reporting API Contract Mismatch
- **Issue Reference:** \`CRIT-01\`, \`SP-08\`
- **Description:** Align \`ReportPayload\` and \`ReportScreen\` with the backend Postman contract ([Postman line 16671](file:///Users/macbook/devs/RENTA-MOBILE-APP/Renta.postman_collection.json#L16671)) to resolve 400 Bad Request errors.
- **Files to Modify:**
  - [src/types/report.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/types/report.ts#L3-L9)
  - [src/app/(app)/profile/report.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/report.tsx#L146-L152)
- **Estimated Effort:** **S (2 hours)**
- **Prerequisites:** None
- **Verification Criteria:** Submitting a report from the profile screen returns a 201 Created response, navigates to the History tab, and creates an audit record.

### Task 1.2: Suppress "Apply for Rent" on Sale & Land Listings
- **Issue Reference:** \`CRIT-02\`, \`TEN-03\`
- **Description:** Conditionally render the bottom action bar in property details based on \`property.status\` and \`property.listing_type\`.
- **Files to Modify:**
  - [src/app/(app)/property/details.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/details.tsx#L450-L463)
- **Estimated Effort:** **XS (1 hour)**
- **Prerequisites:** None
- **Verification Criteria:** For sale properties, the button changes to "Inquire for Purchase" (opening chat) or is hidden; "Apply for Rent" only appears on rental properties.

### Task 1.3: Reorder Property Details Screen Sections
- **Issue Reference:** \`CRIT-03\`, \`TEN-02\`
- **Description:** Reorder JSX blocks so Key Features (Specifications) and Amenities appear before the Total Package Price Breakdown Card.
- **Files to Modify:**
  - [src/app/(app)/property/details.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/details.tsx#L192-L345)
- **Estimated Effort:** **S (2 hours)**
- **Prerequisites:** None
- **Verification Criteria:** Visual order conforms exactly to: Images -> Header Info & Price -> Specifications -> Amenities -> Price Breakdown -> About -> Reviews -> Publisher.

### Task 1.4: Wire Service Provider Rating Mutation in Chat
- **Issue Reference:** \`CRIT-05\`, \`SP-10\`
- **Description:** Replace the dummy \`setTimeout\` in \`handleSubmitRating\` with \`useCreateReviewMutation\` targeting \`target_type: "service_provider"\`.
- **Files to Modify:**
  - [src/app/(app)/message/details.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/message/details.tsx#L1019-L1031)
- **Estimated Effort:** **S (2 hours)**
- **Prerequisites:** None
- **Verification Criteria:** Rating an artisan from chat sends an authenticated HTTP POST to \`/reviews\` and updates the review count.

---

## 3. Phase 2: High-Priority Client Workflows (P1)

*Goal: Complete key user flows that have backend support but require frontend wiring.*

### Task 2.1: Pre-Application Inspection Guard & "Applied" State
- **Issue Reference:** \`CRIT-04\`, \`TEN-04\`
- **Description:** Intercept rent application attempts: prompt tenants who haven't booked an inspection; disable button and display "Applied" if an application exists.
- **Files to Modify:**
  - [src/hooks/usePropertyDetails.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/usePropertyDetails.ts#L201-L227)
  - [src/app/(app)/property/details.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/details.tsx#L450-L463)
- **Estimated Effort:** **M (4 hours)**
- **Prerequisites:** Task 1.2
- **Verification Criteria:**
  - If no inspection booked: modal advises physical inspection.
  - If application submitted: button renders as disabled with "Applied" status.

### Task 2.2: Connect Offline Tenant Assignment to Backend Mutation
- **Issue Reference:** \`CRIT-06\`, \`LAND-06\`
- **Description:** Connect \`add-tenant.tsx\` to \`useAssignOfflineTenantMutation\` ([landlordApi.ts:L84](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/landlordApi.ts#L84)), recording the lease on the backend before opening the share sheet.
- **Files to Modify:**
  - [src/app/(app)/profile/add-tenant.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/add-tenant.tsx#L139-L160)
- **Estimated Effort:** **M (4 hours)**
- **Prerequisites:** None
- **Verification Criteria:** Submitting the form calls \`POST /landlord/properties/:id/tenants/assign\`; the new tenant immediately appears on the Landlord Roster.

### Task 2.3: Automatically Add Engaged Artisans to Directory
- **Issue Reference:** \`AGT-02\`
- **Description:** Invoke \`autoAddToDirectoryOnEngagement\` whenever a client awards or starts a job with a service provider.
- **Files to Modify:**
  - [src/app/(app)/profile/jobs.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/jobs.tsx#L190-L212)
- **Estimated Effort:** **S (2 hours)**
- **Prerequisites:** None
- **Verification Criteria:** Starting a job adds the artisan's user ID to local directory storage.

### Task 2.4: Expand Chat Inbox 3-Dots Quick Actions
- **Issue Reference:** \`CRIT-07\`, \`MSG-01\`
- **Description:** Add "Mute Notifications", "Pin Conversation", and "Delete Chat" options to the inbox 3-dots popup.
- **Files to Modify:**
  - [src/app/(app)/(tabs)/message.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/(tabs)/message.tsx#L353-L370)
- **Estimated Effort:** **S (3 hours)**
- **Prerequisites:** None
- **Verification Criteria:** Popup displays all 6 requested actions; selections trigger appropriate state updates or modals.

---

## 4. Phase 3: UI/UX Hardening & Linter Compliance (P2)

*Goal: Resolve React Compiler lint errors, optimize memory usage, and ensure device stability.*

### Task 3.1: Resolve React Compiler Purity & Effect Lints
- **Description:** Resolve the 57 ESLint errors identified during audit (impure \`Date.now()\` calls during render in \`usePorterHub.ts\`, synchronous \`setState\` in effects in \`useCreateListing.ts\` and \`useBoostListing.ts\`).
- **Files to Modify:**
  - [src/hooks/usePorterHub.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/usePorterHub.ts#L173)
  - [src/hooks/useBoostListing.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useBoostListing.ts#L120)
  - [src/hooks/useCreateListing.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useCreateListing.ts#L138)
- **Estimated Effort:** **M (1 day)**
- **Prerequisites:** Phases 1 & 2
- **Verification Criteria:** \`npm run lint\` passes with 0 errors.

### Task 3.2: End-to-End Payment Gateway Verification
- **Description:** Perform runtime validation of the in-app Paystack checkout modal across Android and iOS test devices for listing boosts and subscription passes.
- **Files to Validate:**
  - [src/components/billing/PaystackCheckoutModal.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/billing/PaystackCheckoutModal.tsx)
- **Estimated Effort:** **M (1 day)**
- **Prerequisites:** Live test keys in staging
- **Verification Criteria:** Completing payment in the webview returns reference, dismisses modal, and triggers automatic entitlement verification.

---

## 5. Phase 4: Backend-Dependent Features (P3)

*Goal: Collaborate with the backend API team to deliver missing endpoints and capabilities.*

| Feature | Required Backend Endpoint / Change | Impact |
| :--- | :--- | :--- |
| **Public Artisan Search** | \`GET /service-providers?query=&state=&trade=\` | Enables Directory "Service Providers" tab. |
| **Boost Performance Metrics** | Add \`view_count\` and \`click_count\` to \`GET /properties/:id/boost\` | Landlords can track listing ROI. |
| **Wallet/Points Subscription Checkout** | Add \`payment_method: "wallet" \| "points"\` to \`POST /billing/checkout\` | Users can pay with reward points and cash balance. |
| **Tenant Application Cancellation** | \`POST /tenant/applications/:id/cancel\` | Tenants can withdraw accidental applications. |
| **Server-Side 90-Day Name Cooldown** | Enforce \`last_name_change_at\` on \`PUT /user/profile/general-kyc\` | Eliminates client-side cooldown bypass risk. |
| **WebSocket Message ACKs** | Emit \`message:ack\` with \`client_message_id\` | Replaces \`unknown\` delivery state with instant confirmation. |

---

## 6. Phase 5: Future Scope Enhancements (P4)

*Goal: Plan post-MVP capabilities deferred by client instruction.*

1. **FUT-01 & FUT-02 (Land & House Sales):** Complete property purchase escrow integration.
2. **FUT-03 (Interactive Map Search):** Mapbox/Google Maps integration with price pins.
3. **FUT-04 (Corporate Account Management):** Multi-seat team invitations and staff permission controls.
4. **DOC-02 (Legal Document Generation):** Digital signature pad, enforceable contract clauses, and PDF document generation.
