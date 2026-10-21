# Release Blockers, Backend Dependencies & Engineering Handoff Package

**Document Version:** 2.0  
**Repository Branch:** `devs`  
**Evaluation Base:** Commit `2a2604d`  
**Date:** October 21, 2026  
**Audience:** Project Owner (Acceptance Testing), Antigravity, Backend Engineering Team  
**Cross-Reference:** `audit-reports/BACKEND_DEPENDENCY_REGISTER.md` (`DEP-01` through `DEP-10`)  

---

## 1. Executive Summary & Quality Policy

This document provides the canonical assessment of technical release blockers, backend dependencies, and production risks for RENTA Mobile. 

In strict adherence to the **Permanent QA Responsibility Policy**:
- **Owner-Led Authority:** The project owner personally executes all manual tests on physical Android hardware and Mac emulator.
- **Classification Transparency:** Developer static checks and mock suites are strictly distinguished from live API validation and owner physical verification.
- **Fail-Closed Baseline:** Workflows blocked by backend contracts must not be bypassed with fake client mocks or marked "passed" prematurely.

---

## 2. Reassessment of the 12 Key Technical & Release Risks

Every risk has been evaluated against three progressive release milestones:
1. **Blocks Internal Owner-Led QA Testing:** Can the project owner test the feature in staging right now?
2. **Blocks Client UAT:** Can the client/stakeholders evaluate the end-to-end journey in user acceptance testing?
3. **Blocks Public Production Release:** Can the app be safely published to the Google Play Store for real consumers?

---

### Risk 1: Landlord Assignment Creating Active Tenancy Without Tenant Consent
- **Canonical ID:** `DEP-08` / `DEP-09` (Historical P5 `GAP-07` & `GAP-08`)
- **Severity:** **P0** (Public Production Release Blocker)
- **User Impact:** A landlord can unilaterally bind a tenant to an active tenancy by email/phone without the tenant accepting the terms, lease agreement, or financial obligations. If an unregistered email is entered, the current backend returns 404 rather than an invitation link.
- **Release Impact Assessment:**
  - *Blocks Internal QA?* **NO.** Owner can test the happy-path direct tenancy assignment using registered test accounts.
  - *Blocks Client UAT?* **YES.** Stakeholders cannot evaluate the legal consent journey or invitation link sharing.
  - *Blocks Public Release?* **YES (P0).** Legal liability, tenant confusion, and non-compliant tenancy records.
- **Proposed Safe Deferral / Restriction Tradeoff:**
  - *Proposal:* Restrict tenancy assignment in UI with a prominent staging label: *"Direct assignment requires tenant mutual confirmation in v1.1"*.
  - *Tradeoff:* Landlords can still test property management, but cannot bind unconsenting tenants.

---

### Risk 2: Tenant Rental Application Cancellation
- **Canonical ID:** `DEP-06` (Historical `GAP-06`)
- **Severity:** **P0** (Public Production Release Blocker) / **P1** (Client UAT)
- **User Impact:** Once a tenant taps "Apply for Rent", the application enters `pending`. If applied in error or the tenant finds another home, they cannot cancel or withdraw. The "Applied" button remains locked indefinitely.
- **Release Impact Assessment:**
  - *Blocks Internal QA?* **NO.** Owner can test submitting applications, landlord review, and the new Phase 5 "Application Declined" fallback state.
  - *Blocks Client UAT?* **YES.** Tenant testers cannot undo test applications.
  - *Blocks Public Release?* **YES (P0).** High support overhead from users requesting manual database application cancellation.
- **Proposed Safe Deferral / Restriction Tradeoff:**
  - *Proposal:* Provide an in-app prompt advising tenants: *"Applications are final once submitted. Contact landlord to decline"*.
  - *Tradeoff:* Avoids app crash or fake local state, but limits user autonomy.

---

### Risk 3: Public Service-Provider (Artisan) Directory Availability
- **Canonical ID:** `DEP-01` (Historical `GAP-01`)
- **Severity:** **P0** (Public Production Release Blocker) / **P1** (Internal QA)
- **User Impact:** Public consumers and landlords cannot browse or search available electricians, plumbers, or carpenters in the Services tab because `GET /service-providers` is not deployed on backend.
- **Release Impact Assessment:**
  - *Blocks Internal QA?* **PARTIAL.** Owner cannot test directory search; however, owner CAN test artisan job posting, proposal submission (`TC-ART-02`), and proposal acceptance (`TC-ART-03`).
  - *Blocks Client UAT?* **YES.** Directory tab appears empty.
  - *Blocks Public Release?* **YES (P0).** The Artisan marketplace is a core value proposition of RENTA Mobile.
- **Proposed Safe Deferral / Restriction Tradeoff:**
  - *Proposal:* Keep directory fallback with clear empty state: *"Artisan search is currently updating for your area. Post a job to receive direct proposals"*.
  - *Tradeoff:* Steers users toward the fully functional Job Board while backend deploys `DEP-01`.

---

### Risk 4: Paystack Transaction Verification & Entitlement Activation
- **Canonical ID:** Runtime Staging Verification (All Billing Endpoints)
- **Severity:** **P0** (Public Production Release Blocker)
- **User Impact:** If Paystack webhooks or verification endpoints fail in production, users will be charged real money without their subscription, listing boost, or inspection booking being activated.
- **Release Impact Assessment:**
  - *Blocks Internal QA?* **NO.** Owner can test complete checkout flows using Paystack Test Mode cards (`4084 0840...`) on staging.
  - *Blocks Client UAT?* **NO.** Can be tested in sandbox mode.
  - *Blocks Public Release?* **YES (P0).** Requires 100% confirmation of staging backend webhook handling and test-to-live gateway key provisioning.
- **Proposed Safe Deferral / Restriction Tradeoff:**
  - *Proposal:* None. Payment verification cannot be deferred. Live gateway must be validated before public launch.

---

### Risk 5: OTP and Authentication Reliability
- **Canonical ID:** Core Auth Service
- **Severity:** **P0** (Public Production Release Blocker)
- **User Impact:** Registration, login, password recovery, and phone number changes depend on SMS/email OTP delivery. Delayed or dropped OTPs cause immediate user abandonment at onboarding.
- **Release Impact Assessment:**
  - *Blocks Internal QA?* **NO.** Staging environment supports fixed mock OTP (e.g., `123456`) or developer-accessible logs.
  - *Blocks Client UAT?* **NO.** Test accounts can be pre-verified.
  - *Blocks Public Release?* **YES (P0).** Live SMS gateway provider (Termii/Twilio) must have high delivery rates in Nigeria.
- **Proposed Safe Deferral / Restriction Tradeoff:**
  - *Proposal:* Enable WhatsApp or email fallback OTP on backend if SMS delivery fails.

---

### Risk 6: Inspection Booking, Payment, and Completion
- **Canonical ID:** Inspection Lifecycle & Phase 5 Remediation
- **Severity:** **P1** (Major Quality Risk)
- **User Impact:** Inspection slots must prevent past booking, support attendance confirmation, and log inventory accuracy without false-positive badges on HTTP 404/500 errors.
- **Release Impact Assessment:**
  - *Blocks Internal QA?* **NO.** Fully testable on staging. Phase 5 safeguards implemented strict HTTP error discrimination.
  - *Blocks Client UAT?* **NO.** End-to-end flow is ready for testing.
  - *Blocks Public Release?* **NO (P1).** Can launch once owner verifies attendance flow.

---

### Risk 7: Messaging Reliability and Delivery
- **Canonical ID:** `DEP-07` & Core Socket/REST Fallback
- **Severity:** **P1** (High-Priority Quality Risk)
- **User Impact:** Chat messages must deliver in real time without silent message loss during network switches (WiFi to cellular).
- **Release Impact Assessment:**
  - *Blocks Internal QA?* **NO.** Owner can test dual-device messaging (Phone + Mac Emulator) right now.
  - *Blocks Client UAT?* **NO.** Functional via WebSocket with REST fallback.
  - *Blocks Public Release?* **NO (P1).** Usable; backend should add message ACKs (`DEP-07`) for guaranteed delivery.

---

### Risk 8: Push Notification Behavior
- **Canonical ID:** Expo Push Service & Staging APNs/FCM
- **Severity:** **P1** (Hardware Dependent)
- **User Impact:** Background message alerts, inspection confirmations, and proposal notifications require active device push tokens.
- **Release Impact Assessment:**
  - *Blocks Internal QA?* **NO on Physical Device; YES on Emulator.** Emulator lacks hardware APNs/FCM reliability; owner physical Android device is required for testing.
  - *Blocks Client UAT?* **NO.** Can be tested on real devices.
  - *Blocks Public Release?* **YES (P1).** Background delivery must be confirmed on real hardware.

---

### Risk 9: Agent Inquiry and Recipient Identity
- **Canonical ID:** Phase 6 Agent Safeguards (Commit `2a2604d`)
- **Severity:** **P0** (Mitigated in Frontend) / **P1** (Verification Required)
- **User Impact:** If inquiry uses an agent profile ID instead of backend `user_id`, conversations fail to deliver or link to wrong recipient.
- **Release Impact Assessment:**
  - *Blocks Internal QA?* **NO.** Phase 6 resolved this by binding `recipient_id` strictly to `agent.user_id` with `context_type: "hire_agent"`.
  - *Blocks Client UAT?* **NO.**
  - *Blocks Public Release?* **NO.** Ready for owner physical verification in `TC-AGT-02`.

---

### Risk 10: Job Proposal Authorization and Directory Auto-Add
- **Canonical ID:** Phase 6 Final Safeguards (Commit `2a2604d`)
- **Severity:** **P0** (Mitigated in Frontend) / **P1** (Verification Required)
- **User Impact:** Non-job owners must not be able to accept/reject proposals. Awarded artisans must auto-add to bookmarks without crashes.
- **Release Impact Assessment:**
  - *Blocks Internal QA?* **NO.** Fail-closed authorization checks (`job.owner_id === currentUserId`) are committed and tested.
  - *Blocks Client UAT?* **NO.**
  - *Blocks Public Release?* **NO.** Ready for owner verification in `TC-ART-03`.

---

### Risk 11: Local Schedule Persistence and Account Isolation
- **Canonical ID:** Phase 6 Final Safeguards (Commit `2a2604d`)
- **Severity:** **P1** (Privacy & Data Isolation)
- **User Impact:** Logging out of Artisan account and into Tenant account must not leak private calendar appointments or cause hydration freezes.
- **Release Impact Assessment:**
  - *Blocks Internal QA?* **NO.** Tested and committed with user-scoped AsyncStorage keys.
  - *Blocks Client UAT?* **NO.**
  - *Blocks Public Release?* **NO.** Ready for owner verification in `TC-ART-04`.

---

### Risk 12: Wallet and Referral-Points Checkout
- **Canonical ID:** `DEP-03` (Historical `GAP-03`)
- **Severity:** **P1** (Sprint Backlog) / **P2** (Feature Enhancement)
- **User Impact:** Users cannot pay for subscriptions using accumulated referral points; checkout only accepts Paystack card.
- **Release Impact Assessment:**
  - *Blocks Internal QA?* **NO.** Paystack checkout is fully testable.
  - *Blocks Client UAT?* **NO.**
  - *Blocks Public Release?* **NO (P1/P2).** App can launch with Paystack payment only; points redemption can be introduced in v1.1.
- **Proposed Safe Deferral / Restriction Tradeoff:**
  - *Proposal:* In the subscription modal, display: *"Points redemption coming soon. Pay via card today"*.
  - *Tradeoff:* Transparent to users; zero backend breakage.

---

## 3. Summary Release-Blocker Classification Table

| Risk / Workflow | Severity | Blocks Internal QA? | Blocks Client UAT? | Blocks Public Release? | Recommended Action |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **1. Tenancy Assignment Consent (`DEP-08`/`DEP-09`)** | **P0** | No | **YES** | **YES** | Require backend token invitation endpoints before public store launch. |
| **2. Application Cancellation (`DEP-06`)** | **P0** | No | **YES** | **YES** | Backend deploy `POST /tenant/applications/:id/cancel`. |
| **3. Artisan Directory Search (`DEP-01`)** | **P0** | Partial | **YES** | **YES** | Backend deploy `GET /service-providers`. |
| **4. Paystack Staging & Entitlements** | **P0** | No | No | **YES** | Owner verify test transactions on physical device; confirm webhooks. |
| **5. OTP & Auth Reliability** | **P0** | No | No | **YES** | Verify live SMS gateway throughput before public launch. |
| **6. Inspection Booking & Inventory Log** | **P1** | No | No | No | Ready for Owner QA verification in Session 2 & 3. |
| **7. Messaging Delivery & ACKs (`DEP-07`)** | **P1** | No | No | No | Ready for Owner QA verification in Session 6. |
| **8. Push Notification Delivery** | **P1** | No (Device) | No | **YES** | Must verify background alerts on physical Android phone. |
| **9. Agent Inquiry Recipient Binding** | **P1** | No | No | No | Ready for Owner QA verification in Session 4 (`TC-AGT-02`). |
| **10. Job Proposal Owner Authorization** | **P1** | No | No | No | Ready for Owner QA verification in Session 5 (`TC-ART-03`). |
| **11. Schedule Isolation & Hydration** | **P1** | No | No | No | Ready for Owner QA verification in Session 5 (`TC-ART-04`). |
| **12. Points & Wallet Checkout (`DEP-03`)** | **P1/P2**| No | No | No | Defer points checkout to v1.1; launch with Paystack. |

---

## 4. Backend Engineering Action Checklist (Handoff to Backend Team)

The backend team must prioritize the following endpoints to unblock the remaining P0 items:

- [ ] **DEP-01 (`GET /service-providers`):** Deploy public artisan search with trade, query, and state filters.
- [ ] **DEP-06 (`POST /tenant/applications/:id/cancel`):** Deploy application withdrawal endpoint.
- [ ] **DEP-08 & DEP-09 (`POST .../invite` & `POST .../accept`):** Deploy tenancy invitation tokens and acceptance review.
- [ ] **DEP-10 (`PUT .../pin`, `PUT .../mute`, `DELETE ...`):** Deploy chat conversation management.
- [ ] **DEP-07 (WebSocket ACKs):** Add frame acknowledgements and message idempotency.
- [ ] **Staging Paystack Webhooks:** Confirm server processes test webhook events and activates user entitlements.
