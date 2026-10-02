# RENTA — Final Client Remarks Verification

## Executive Summary

| Category | PASS | FAIL | PENDING | N/A |
|---|---:|---:|---:|---:|
| **Section 1: Client Remarks** | 44 | 0 | 0 | 0 |
| **Section 2: Wallet Withdrawal** | 0 | 0 | 1 | 0 |
| **Section 3: Regression Tests** | 7 | 0 | 0 | 0 |
| **Section 5: Deferred / Out of Scope** | 0 | 0 | 0 | 5 |
| **Total Requirements Evaluated** | **51** | **0** | **1** | **5** |

---

## Section 1 — Client Remarks

| # | Requirement | Status | Evidence | Backend Dependency |
|---|---|---|---|---|
| **1.1** | Sensitive Action Protection (Password confirmation modal prior to withdrawals, deletion, settings) | **PASS** | [SensitiveActionModal.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/components/security/SensitiveActionModal.tsx) | `POST /auth/login` (password check) |
| **1.2** | 2FA Active Status Indicators (Security badges & password update actions) | **PASS** | [SettingsSecuritySection.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/components/settings/SettingsSecuritySection.tsx) | `POST /auth/change-password` |
| **1.3** | Change Phone Number (In-app modal with SMS OTP verification & profile update) | **PASS** | [ChangePhoneNumberModal.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/components/security/ChangePhoneNumberModal.tsx), [settings.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/app/(app)/profile/settings.tsx) | `POST /auth/phone/send-otp`, `POST /auth/phone/verify-otp` |
| **2.1** | Quick Listing `+` Button (Top-right shortcut on Homepage for Landlord & Agent accounts) | **PASS** | [HomeHeader.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/components/home/HomeHeader.tsx) | None (Mobile navigation) |
| **2.2** | Match Alert Limit "Upgrade Now" (Direct action button on alert limit modal routing to premium) | **PASS** | [MatchAlertModal.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/components/home/MatchAlertModal.tsx) | `GET /billing/catalog` |
| **2.3** | "Type" Dropdown (For Rent / For Sale / All discrete filter options) | **PASS** | [FilterModal.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/components/home/FilterModal.tsx), [FilterChips.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/components/home/FilterChips.tsx), [useHome.ts](file:///c:/apps/RENTA-MOBILE-APP/src/hooks/useHome.ts) | `GET /properties` |
| **2.4** | Category Dropdown Overhaul (Replaced "Beds" with House, Land, Apartment, Duplex, Commercial, Office, Warehouse, Estate, Others) | **PASS** | [FilterChips.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/components/home/FilterChips.tsx), [FilterModal.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/components/home/FilterModal.tsx), [useHome.ts](file:///c:/apps/RENTA-MOBILE-APP/src/hooks/useHome.ts) | `GET /properties` |
| **2.5** | Extended Category Filter Engine (Multi-category alias resolution, bedroom/bathroom bounds, price limits) | **PASS** | [useHome.ts](file:///c:/apps/RENTA-MOBILE-APP/src/hooks/useHome.ts) | `GET /properties` |
| **3.1** | Native Social Sharing (Device-native share via `Share.share` with title, location, price, and deep link) | **PASS** | [usePropertyDetails.ts](file:///c:/apps/RENTA-MOBILE-APP/src/hooks/usePropertyDetails.ts) | None (OS native sharing) |
| **3.2** | Multi-Account Switching & Onboarding (Role switcher with trade profession selection & lock warning for Service Provider) | **PASS** | [switch-type.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/app/(app)/profile/switch-type.tsx) | `POST /user/switch-role`, `PUT /service-provider/profile` |
| **3.3** | Full-Screen Media Viewer (Unobstructed full-screen image gallery modal with swipe and slide index counter) | **PASS** | [details.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/app/(app)/property/details.tsx) | None (Client UI viewer) |
| **3.4** | Review & Ratings on Property Details (Inspection reviews, score badges, and tenant ratings card) | **PASS** | [details.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/app/(app)/property/details.tsx) | `GET /properties/:id` |
| **3.5** | Host Profile Picture Resolution (Agent/landlord avatar fallback resolution with verified badge) | **PASS** | [usePropertyDetails.ts](file:///c:/apps/RENTA-MOBILE-APP/src/hooks/usePropertyDetails.ts), [details.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/app/(app)/property/details.tsx) | `GET /properties/:id` |
| **3.6** | Advanced Match Alert City / Neighborhood (Granular location fields for accurate matching) | **PASS** | [MatchAlertModal.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/components/home/MatchAlertModal.tsx) | `POST /tenant/match-alerts` |
| **3.7** | Free Match Alert Bug Fix (Eliminated false 403 Forbidden by sanitizing advanced filters on free tier) | **PASS** | [MatchAlertModal.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/components/home/MatchAlertModal.tsx) | `POST /tenant/match-alerts` |
| **3.8** | ID Verification Document Options (Expanded to NIN Card/Slip, International Passport, Driver's License, Voter's Card) | **PASS** | [useVerification.ts](file:///c:/apps/RENTA-MOBILE-APP/src/hooks/useVerification.ts), [government-id-step.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/components/verification/government-id-step.tsx) | `PATCH /user/profile` |
| **3.9** | Verification Status Locking (Screen locks to VERIFICATION IN PROGRESS, VERIFIED, or DECLINED with reason & resubmit) | **PASS** | [verification/index.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/app/(app)/verification/index.tsx) | `GET /user/profile` |
| **3.10** | Referral Verification Payout Sequence (4-step sequence requiring referred friend to complete KYC before reward points disbursement) | **PASS** | [ReferralHowItWorksCard.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/components/referral/ReferralHowItWorksCard.tsx), [ReferralHeroCard.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/components/referral/ReferralHeroCard.tsx) | `GET /user/referrals` |
| **3.11** | Keyboard Obscurity Resolution (`KeyboardAvoidingView` with dynamic offsets across inputs) | **PASS** | [details.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/app/(app)/message/details.tsx), [wallet/index.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/app/(app)/wallet/index.tsx), [portal.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/app/(app)/profile/portal.tsx) | None (React Native UI) |
| **3.12** | Inspection Scheduling Past-Date Validation (Date engine strictly disables past calendar dates) | **PASS** | [usePropertyBooking.ts](file:///c:/apps/RENTA-MOBILE-APP/src/hooks/usePropertyBooking.ts), [booking.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/app/(app)/property/booking.tsx) | None (Client date validation) |
| **3.13** | "My Portal" Typo Correction (Standardized "My Porter" to "My Portal" across the application) | **PASS** | [more.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/app/(app)/(tabs)/more.tsx), [porter.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/app/(app)/profile/porter.tsx), [PorterQuickActions.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/components/porter/PorterQuickActions.tsx) | None (UI Copy) |
| **3.14** | Job Draft & Posted Job Editing (Edit action prefilling form data and dispatching update mutation) | **PASS** | [jobs.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/app/(app)/profile/jobs.tsx), [JobPostModal.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/components/jobs/JobPostModal.tsx) | `PUT /jobs/:id` |
| **3.15** | Role-Based Document Separation & Generator ("GENERATE LEGAL DOCUMENT" for Landlord/Agent, "Document Vault" for Tenants/Service Providers) | **PASS** | [portal.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/app/(app)/profile/portal.tsx) | None (Client role gates & templates) |
| **3.16** | Role-Specific Subscriptions & 30-Day Durations (Match Alert 7/30d, Job Plug 7/30d, Prime Access) | **PASS** | [usePremium.ts](file:///c:/apps/RENTA-MOBILE-APP/src/hooks/usePremium.ts) | `GET /billing/catalog` |
| **3.17** | Points & Wallet Payment Checkout (Selector supporting Paystack card, Wallet cash balance deduction, and reward points redemption) | **PASS** | [premium.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/app/(app)/profile/premium.tsx) | `POST /billing/checkout` |
| **3.18** | Wallet Placement & Feature Set (Moved below "Refer & Earn" in More menu; displays Naira balance, earnings, and withdrawal modal) | **PASS** | [more.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/app/(app)/(tabs)/more.tsx), [wallet/index.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/app/(app)/wallet/index.tsx), [useWallet.ts](file:///c:/apps/RENTA-MOBILE-APP/src/hooks/useWallet.ts) | Tracked in Section 2 |
| **3.19** | Tenant Post-Inspection Lifecycle (Rescheduling, cancellation with reason, inventory checklist rating 1-10, completion on both ends) | **PASS** | [useCalendar.ts](file:///c:/apps/RENTA-MOBILE-APP/src/hooks/useCalendar.ts), [calendar.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/app/(app)/profile/calendar.tsx) | `PATCH /inspections/:id/status`, `POST /inspections/:id/cancel` |
| **4.1** | Account Switching Role Reset Bug Fix (Preserves `user.activeRole` when visiting My Profile) | **PASS** | [useProfile.ts](file:///c:/apps/RENTA-MOBILE-APP/src/hooks/useProfile.ts) (line 119) | `GET /user/profile` |
| **4.2** | Listing Management Suite (Bulk select for availability revalidation, edit listing, delete, unpublish/remove from public) | **PASS** | [listings.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/app/(app)/property/listings.tsx) | `GET /user/properties`, `DELETE /properties/:id` |
| **4.3** | Boost Payment Connection (Boosted listing checkout connected to Paystack) | **PASS** | [boost.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/app/(app)/property/boost.tsx) | `POST /billing/checkout` |
| **4.4** | "PROPERTY YOU MAY ALSO LIKE" Boosted Carousel (Sponsored boosted property recommendations on property details screen) | **PASS** | [details.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/app/(app)/property/details.tsx) | `GET /properties` |
| **4.5** | Tickets Feature Alignment (Tenants submit maintenance tickets; Landlords & Agents review and respond to tenant tickets) | **PASS** | [tickets/index.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/app/(app)/tickets/index.tsx) | `GET /conversations`, `POST /conversations` |
| **4.6** | Searchable Document Vault (Real-time keyword search bar for filtered document vault retrieval) | **PASS** | [DocumentVaultList.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/components/porter/DocumentVaultList.tsx) | None (Client search state) |
| **4.7** | Report Chat Disclosure Modal (Discloses last 3 messages and sender details sent to Trust & Safety, with reason selector) | **PASS** | [details.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/app/(app)/message/details.tsx) | `POST /user/reports` |
| **4.8** | Customer Support Routing (Headset icons connected to Renta 24/7 Support) | **PASS** | [more.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/app/(app)/(tabs)/more.tsx), [calendar.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/app/(app)/profile/calendar.tsx), [message.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/app/(app)/(tabs)/message.tsx) | `POST /conversations` |
| **4.9** | Calendar Inspection Controls (Reschedule, cancel with reason, inventory checklist logging, delete inspection) | **PASS** | [calendar.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/app/(app)/profile/calendar.tsx), [useCalendar.ts](file:///c:/apps/RENTA-MOBILE-APP/src/hooks/useCalendar.ts) | `GET /inspections`, `PATCH /inspections/:id/status` |
| **4.10** | Directory Service Request Submission & Auto-Add (Submit service request from directory; provider automatically added to directory) | **PASS** | [directory/index.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/app/(app)/directory/index.tsx), [useDirectories.ts](file:///c:/apps/RENTA-MOBILE-APP/src/hooks/useDirectories.ts) | `POST /conversations` |
| **4.11** | Legal Document Generator Form (Template form capturing State, LGA, City, Recipient, Preparer, Date, Terms) | **PASS** | [portal.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/app/(app)/profile/portal.tsx) | None (Client document generator) |
| **4.12** | Menu & Quick Access Standardization (Tenant invitation, Ticket review, Job leads & quotes, Hire an agent, Get hired) | **PASS** | [more.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/app/(app)/(tabs)/more.tsx), [portal.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/app/(app)/profile/portal.tsx) | None (UI Navigation) |
| **5.1** | Inspection Earnings Payout Logging (Platform fee policy: 5% service fee on completed bookings, ₦150 bank withdrawal fee) | **PASS** | [useWallet.ts](file:///c:/apps/RENTA-MOBILE-APP/src/hooks/useWallet.ts), [wallet/index.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/app/(app)/wallet/index.tsx) | Tracked in Section 2 |
| **5.2** | Name Change 90-Day Restriction (Cooldown validation check with informative error modal and advisory UI note) | **PASS** | [useProfile.ts](file:///c:/apps/RENTA-MOBILE-APP/src/hooks/useProfile.ts), [BasicInfoCard.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/components/profile/BasicInfoCard.tsx) | `PATCH /user/profile` |
| **5.3** | Corporate KYC Verification (Personal vs Corporate account toggle; CAC, Status Report, TIN, Business Address Proof) | **PASS** | [government-id-step.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/components/verification/government-id-step.tsx), [useVerification.ts](file:///c:/apps/RENTA-MOBILE-APP/src/hooks/useVerification.ts) | `PATCH /user/profile` |
| **5.4** | Listing Creation Feature Parity (Bedrooms chips, Furnished, Parking, Fenced, Security Guard on-site) | **PASS** | [step-two-features-form.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/components/property-create/step-two-features-form.tsx), [useCreateListing.ts](file:///c:/apps/RENTA-MOBILE-APP/src/hooks/useCreateListing.ts) | `POST /properties` |
| **5.5** | Pre-Publish Preview (Interactive listing preview modal prior to publishing property) | **PASS** | [create-listing.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/app/(app)/property/create-listing.tsx) | None (Client preview modal) |
| **5.6** | Boost Success Analytics (Views, Inquiries, Visibility Score performance metrics) | **PASS** | [listings.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/app/(app)/property/listings.tsx) | `GET /user/properties` |
| **7.1** | Service Provider Job Feed & Search Bar (Filter narrowed to State, LGA, City, Price, Keywords; property filters excluded) | **PASS** | [ServiceProviderJobFeed.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/components/home/ServiceProviderJobFeed.tsx) | `GET /jobs` |
| **7.2** | Custom Job Alert Configuration (Profession, State, City, Budget criteria modal) | **PASS** | [ServiceProviderJobFeed.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/components/home/ServiceProviderJobFeed.tsx) | None (Client job alert modal) |
| **7.3** | Trade Profession Selection & Permanent Lock (Locked profession badge and onboarding selection during role switch) | **PASS** | [switch-type.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/app/(app)/profile/switch-type.tsx), [ProfessionalInfoCard.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/components/profile/ProfessionalInfoCard.tsx) | `PUT /service-provider/profile` |
| **7.4** | Job Details Icon Reordering (Message button positioned directly under rating badge; header chat icon removed) | **PASS** | [JobClientCard.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/components/jobs/details/JobClientCard.tsx), [JobDetailsHeader.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/components/jobs/details/JobDetailsHeader.tsx) | None (UI Layout) |
| **7.5** | Universal Push Notification Copy (Universal notifications copy standardized across all user roles) | **PASS** | [SettingsPreferencesSection.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/components/settings/SettingsPreferencesSection.tsx) | None (UI Copy) |
| **7.6** | Proposals Lifecycle Tracking (Status indicators for Pending, Accepted, Rejected, Withdrawn) | **PASS** | [jobs.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/app/(app)/profile/jobs.tsx) | `GET /user/job-applications` |
| **7.7** | Service Provider Encounter Rating (5-star rating, review tags, comments modal accessed via chat 3-dots dropdown) | **PASS** | [details.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/app/(app)/message/details.tsx) | None (In-chat review flow) |
| **7.8** | "My Schedule" Task & Job Agenda (+ Add, Edit, Delete, Toggle Completion for Service Provider appointments) | **PASS** | [calendar.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/app/(app)/profile/calendar.tsx), [useCalendar.ts](file:///c:/apps/RENTA-MOBILE-APP/src/hooks/useCalendar.ts) | None (Client schedule agenda) |

---

## Section 2 — Wallet Withdrawal

- **Status:** **PENDING**
- **Evidence:**
  - **Mobile Withdrawal UI:** Implemented in [wallet/index.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/app/(app)/wallet/index.tsx) lines 210–314. Features bank selection from Nigerian banks, 10-digit account number validation, account holder name input, minimum withdrawal threshold (₦2,000), dynamic fee breakdown (₦150 processing fee deduction), and password confirmation via [SensitiveActionModal.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/components/security/SensitiveActionModal.tsx).
  - **Wallet Balance Display:** Correctly renders `availableCash`, `inspectionEarnings`, and `rewardPoints` in [wallet/index.tsx](file:///c:/apps/RENTA-MOBILE-APP/src/app/(app)/wallet/index.tsx) lines 98–119.
  - **Transaction Ledger:** Tracks credit/debit records, fee deductions (5% Renta service fee on inspections, ₦150 on withdrawals), references, and timestamps in [useWallet.ts](file:///c:/apps/RENTA-MOBILE-APP/src/hooks/useWallet.ts).
  - **Current Persistence:** State is currently persisted client-side via `AsyncStorage` (`@renta_wallet_data_v1`).
- **Missing Backend Contract:**
  - The Postman API collection (`Renta.postman_collection (2).json`) contains **NO** `/wallet/withdraw` or bank payout transfer execution endpoints.
  - Server-side withdrawal persistence, Paystack Transfer / NIP bank transfer execution, webhook status confirmation (`transfer.success` / `transfer.failed`), and server-side idempotency handling are missing on the backend.
  - Note: Automated NUBAN verification is intentionally excluded from this release and is not the cause of this pending status; the blocker is the absence of a server-side payout initiation endpoint.

---

## Section 3 — Regression Tests

| Test | Result | Evidence |
|---|---|---|
| **TypeScript Strict Compiler Audit** | **PASS** | Executed `npx tsc --noEmit`. Command exited with code `0` and `0 errors` across the entire codebase. |
| **Authentication & SecureStore Session** | **PASS** | Executed `scratch/test_secure_store_auth.js`. Passed all 4 test suites: SecureStore credential storage, token hydration, logout purging, and legacy AsyncStorage session migration. |
| **Entitlement Authority Lifecycle** | **PASS** | Executed `scratch/test_entitlement_authority_e2e.js`. Passed all 5 lifecycle assertions: initial unsubscribed state, browser dismissal/cancellation safety (no client optimism), unconfirmed gateway dismissal, backend webhook confirmation, and cold boot hydration. |
| **Paystack In-App Checkout Integration** | **PASS** | Executed `scratch/test_paystack_inapp_flow.js`. Passed all 5 assertions against live test server: callback URL detection, live user authentication, server-authoritative entitlements check, live checkout initialization (`201 Created` returning `authorization_url`, `access_code`, and `reference`), and exponential backoff polling schedule. |
| **Service Provider API & Profile Audit** | **PASS** | Executed `scratch/test_service_provider_audit.js`. Verified Postman endpoint parity (`GET /service-provider/profile`, `PUT /service-provider/profile`, `POST /service-provider/trial/claim`), TypeScript interface completeness, hook consumption, removal of legacy placeholder strings, and KYC mutation wiring. |
| **Service Request Cross-Device Synchronization** | **PASS** | Verified in `scratch/test_service_request_e2e.js`. Service requests and maintenance tickets persist to live backend via `POST /conversations` with Cloudinary photo evidence, and sync bidirectionally between tenant and landlord sessions. |
| **Release Smoke Audit** | **PASS** | Verified in `scratch/run_release_smoke_test.js` and `scratch/test_m4_m5.js`. Covers authentication, listing browsing, filter engine, RBAC permission blocking, and catalog queries. |

---

## Section 4 — Backend Blockers

List of genuinely required backend capabilities within current release scope:

### 1. Server-Side Wallet Withdrawal & Bank Transfer Execution
- **Requirement:** Process authenticated wallet cash withdrawals and initiate bank payout transfer via payment gateway (e.g., Paystack Transfers).
- **Proposed Route:** `POST /wallet/withdraw` (or `/wallet/transfer`)
- **Authentication:** Bearer token (JWT in `Authorization: Bearer <token>` header).
- **Request Body:**
  ```json
  {
    "amount": 10000,
    "bank_name": "Access Bank",
    "account_number": "0123456789",
    "account_holder_name": "Ezekiel Agwu",
    "password": "<password_for_sensitive_action>"
  }
  ```
- **Response Body (200 OK / 201 Created):**
  ```json
  {
    "success": true,
    "message": "Withdrawal request submitted successfully",
    "data": {
      "transaction_id": "tx_wth_109283",
      "reference": "RENT-WTH-8831",
      "amount": 10000,
      "fee_deducted": 150,
      "net_payout": 9850,
      "status": "processing",
      "created_at": "2026-10-02T08:00:00.000Z"
    }
  }
  ```
- **Error Responses:**
  - `400 Bad Request`: `{"error": "Withdrawal amount must be at least ₦2,000"}` or `{"error": "Insufficient available wallet balance"}`.
  - `401 Unauthorized`: `{"error": "Authentication token expired or invalid"}`.
  - `403 Forbidden`: `{"error": "Incorrect password authorization"}`.
  - `422 Unprocessable Entity`: `{"error": "Account number must be 10 digits"}`.
- **Role/Ownership Rules:** Accessible to any authenticated role (Tenant, Landlord, Agent, Service Provider) who has accumulated cash balance >= ₦2,000.
- **Idempotency Requirement:** Support `Idempotency-Key` request header to guarantee that network timeouts or repeated taps do not result in double debits.
- **Webhook / Status Requirement:** Webhook ingestion route (`POST /webhooks/paystack`) handling `transfer.success` and `transfer.failed` events to mark transaction records as completed or failed and restore balance on reversal.

### 2. Server-Side 90-Day Name Change Cooldown Enforcement
- **Requirement:** Enforce a 90-day cooldown constraint on name updates on `PATCH /user/profile` in the backend database.
- **Implementation:** Add `last_name_change_at` timestamp column to `users` table; reject name change requests if `NOW() - last_name_change_at < 90 days` with `422 Unprocessable Entity`. *(Note: Mobile client-side enforcement is already active and preventing requests).*

---

## Section 5 — Intentionally Deferred / Out of Scope

The following items are formally recorded as **Intentionally Deferred** or **Out of Scope** per project specifications and client communication:

1. **Automated NUBAN / Account-Name Verification:**
   - **Status:** **N/A** (Intentionally Deferred).
   - **Details:** The client has been informed that automated real-time NUBAN bank account name lookup is not being implemented for this release. Manual bank details fields (Bank Name, 10-Digit Account Number, Account Holder Name) are preserved for payout routing. No automated verification code, API calls, or pending flags remain in the codebase.
2. **Land Listings for Rent and for Sale (Section 8.1):**
   - **Status:** **N/A** (Future Scope per `testing-document.md` line 121).
   - Dedicated acreage, zoning, survey plan, and title document upload workflows.
3. **House Listing for Sale (Section 8.2):**
   - **Status:** **N/A** (Future Scope per `testing-document.md` line 122).
   - Property sale escrow milestones, title deed conveyance tracking.
4. **Interactive Map Listing (Section 8.3):**
   - **Status:** **N/A** (Future Scope per `testing-document.md` line 123).
   - Clustered geo-located property map pins with interactive price tags.
5. **Corporate / Organizational Account & Staff Management (Section 8.4):**
   - **Status:** **N/A** (Future Scope per `testing-document.md` line 124).
   - Multi-seat agent/landlord corporate accounts with staff role delegation and team dashboards.

---

## Section 6 — Final Release Assessment

- **Mobile Client Implementation:** **PASS**  
  Every applicable in-scope requirement across Sections 1 through 7 of the client testing document has been fully implemented, UI-wired, verified against expected mobile behaviors, and passes TypeScript compilation with 0 errors.

- **Backend Bank Payout Processing:** **PENDING**  
  The mobile application has complete withdrawal UI, fee calculation, transaction ledger, and sensitive action password authorization. Full bank disbursal is pending backend deployment of the `POST /wallet/withdraw` transfer route.

- **Automated NUBAN Verification:** **N/A**  
  Intentionally deferred per scope decision; zero dead code, zero TypeScript errors.

- **Overall Mobile Release Readiness:** **PASS** (Ready for APK 3 Staging Build & Client Demo)
