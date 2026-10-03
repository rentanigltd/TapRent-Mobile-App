# CLIENT FEEDBACK FRONTEND DEFECT CLEANUP REPORT

**Execution Date:** October 3, 2026  
**Scope:** Frontend Defect Cleanup only (Mobile React Native/Expo codebase)  
**Rule:** No backend code modifications; no invented endpoints, schemas, or fake data.

---

## 1. Executive Summary & Audit Count Reconciliation

Prior to execution, the audit counts in `scratch/CLIENT_FEEDBACK_POST_IMPLEMENTATION_AUDIT.md` were reconciled across all sections:

- **Total Matrix Items:** 32 items
- **PASS:** 15 items
- **FAIL (Defects addressed in this phase):** 7 items
- **PENDING:** 1 item (Real Landlord Smoke/E2E test run in CI)
- **BACKEND BLOCKED (Direct Matrix Status):** 5 items (Overall Backend Blockers section covers 8 total requirements)
- **CLARIFICATION REQUIRED:** 3 items
- **N/A:** 1 item

All 7 FAIL items and fake production data identified in the audit have been corrected using existing frontend code and existing backend contracts.

---

## 2. Detailed Verification Matrix

| Item | Change | Backend Required? | Status | Evidence |
|---|---|---|---|---|
| **1. Calendar Demo Data Removal** | Purged `INITIAL_DEMO_INSPECTIONS` from `useCalendar.ts`. When API returns empty, UI renders clean native empty state. | NO | **PASS** | `src/hooks/useCalendar.ts`: `INITIAL_DEMO_INSPECTIONS` deleted; `test_phase4_inspection_legal.js` PASS |
| **2. Inspection Reschedule** | Removed fake local state mutation `rescheduledMap` and fake toast success. Shows honest informational dialog that reschedule endpoint is pending backend contract. | YES (Endpoint missing) | **BACKEND BLOCKED** | `src/hooks/useCalendar.ts`: `handleRescheduleInspection` displays contract pending modal; no fake mutation |
| **3. Inspection Inventory Checklist** | Removed fake local completion persistence (`completedMap`). Calls real `updateInspectionStatus` to mark status on backend and displays honest note that server checklist sync is pending. | YES (Checklist schema missing) | **BACKEND BLOCKED** | `src/hooks/useCalendar.ts`: `handleCompleteInventoryLog` updates backend status; does not pretend checklist was saved |
| **4. Landlord Tenant Roster Cleanup** | Removed hardcoded fake records (Michael Obi, Amina Yusuf, `ros-1`, `ros-2`, Penthouse Suite Bourdillon, `vac-1`, `vac-2`). Wired real `landlordTenants` (`GET /landlord/tenants`) and `myProperties` (`GET /properties/me`) with clean empty states. | NO | **PASS** | `src/app/(app)/profile/porter.tsx`: Renders real backend tenants and properties; clean empty state when empty |
| **5. Add Tenant Simulation Removal** | Purged synthetic `ros-${Date.now()}` local state injection. Displays honest notice that tenant phone invitation is pending backend contract support. | YES (Invitation endpoint missing) | **BACKEND BLOCKED** | `src/app/(app)/profile/porter.tsx`: `handleAddTenantSubmit` displays informational pending notice |
| **6. Tenant Invitation Card Cleanup** | Removed hardcoded `inv-101` and fake local Accept/Decline state mutations from `TenantLeaseCard.tsx`. Unlinked card renders clean empty state. | YES (Invitation endpoints missing) | **BACKEND BLOCKED** | `src/components/porter/TenantLeaseCard.tsx`: No synthetic invitations; `test_phase6_phase7_portal_gating.js` PASS |
| **7. Legal Document Generation Simulation** | Removed `setTimeout(..., 900)` and fake PDF generation modal from `portal.tsx`. Displays honest modal that server PDF compilation and vault sync are pending backend contract. | YES (Document engine missing) | **BACKEND BLOCKED** | `src/app/(app)/profile/portal.tsx`: Tailored forms preserved; simulated success removed; pending modal wired |
| **8. Directory Service Request & Entitlement** | Replaced `useState(false)` with server-authoritative `useGetEntitlementsQuery()` checking `job_plug`. Replaced `setTimeout(..., 600)` with real `createConversation` mutation (`POST /conversations` with `context_type: 'service_request'`). | NO (Existing contract used) | **PASS** | `src/app/(app)/directory/index.tsx`: Server entitlement check; real conversation creation mutation wired |
| **9. Listing Financial Breakdown** | Mapped `agency_fee_percent` and `legal_fee_percent` into `apartment_specifications` matching backend Postman schema. Purged hardcoded fallbacks (`₦50,000`, `₦30,000`, `₦15,000`, `₦20,000`) in `details.tsx`, replacing with `formatFeeValue` (showing real fee or 'Not specified'). Reported utility cost as backend schema missing. | YES (Utility cost schema missing) | **PASS** (Fees wired) / **BACKEND BLOCKED** (Utility cost) | `src/hooks/useCreateListing.ts`, `src/app/(app)/property/details.tsx`: `test_phase5_listing_breakdown_filters.js` PASS |
| **10. Filter Modal State & LGA Controls** | Implemented State and LGA controls in `FilterModal.tsx` using `LocationPicker` and `useLocationPicker`. Added State clear, LGA clear, reset all, and filter apply. Added explicitly requested amenities: `Furnished`, `Fenced Compound`, `Parking`. Updated `useHome.ts` to match LGA and new amenities. | NO | **PASS** | `src/components/home/FilterModal.tsx`, `src/hooks/useHome.ts`: `test_phase5_listing_breakdown_filters.js` PASS |
| **11. Service Request Route Protection** | Enforced route-level and action-level protection on `/(app)/profile/service-request`: Tenants have full access; Landlords and Agents are presented with a restricted access screen and blocked from submitting. | NO | **PASS** | `src/app/(app)/profile/service-request.tsx`, `src/hooks/useServiceRequest.ts`: Role check active on route and submit |
| **12. Document Vault Cleanup** | Purged hardcoded fake documents (`doc-tenancy`, `doc-receipt`, `doc-inspection`, `doc-notice`) and simulated crypto signatures/PDF downloads from `DocumentVaultList.tsx`. Displays clean empty state with pending backend sync notice. | YES (Vault API missing) | **BACKEND BLOCKED** | `src/components/porter/DocumentVaultList.tsx`: Empty state rendered; no synthetic document files |
| **13. Service Provider Job Alerts** | Replaced fake success modal in `handleSaveJobAlert` with an informational notice that automated push alerts are pending server-side notification engine deployment. | YES (Job alert engine missing) | **BACKEND BLOCKED** | `src/components/home/ServiceProviderJobFeed.tsx`: `handleSaveJobAlert` shows informational pending modal |
| **14. 90-Day Name Change** | Preserved client-side check without falsely claiming server enforcement. Explicitly documented backend requirement in code. | YES (Server validation missing) | **BACKEND BLOCKED** | `src/hooks/useProfile.ts`: Annotated with `BACKEND BLOCKED — server-side enforcement required` |

---

## 3. Removed Fake / Demo Behavior

Every synthetic record and simulated success identified in the audit has been eradicated:

1. **`INITIAL_DEMO_INSPECTIONS` (`src/hooks/useCalendar.ts`):** Removed 4 fake demo inspections. The calendar now relies strictly on `GET /user/inspections`.
2. **Fake Reschedule Mutation (`src/hooks/useCalendar.ts`):** Removed `rescheduledMap` local mutation that claimed date/time changes without server persistence.
3. **Fake Inventory Checklist Persistence (`src/hooks/useCalendar.ts`):** Removed `completedMap` state pretending condition logs were saved locally.
4. **Hardcoded Tenant Roster (`src/app/(app)/profile/porter.tsx`):** Removed fake tenants Michael Obi (`ros-1`) and Amina Yusuf (`ros-2`).
5. **Hardcoded Vacant Properties (`src/app/(app)/profile/porter.tsx`):** Removed fake properties Penthouse Suite Bourdillon (`vac-1`) and Modern 2-Bedroom Studio (`vac-2`).
6. **Synthetic Add Tenant ID (`src/app/(app)/profile/porter.tsx`):** Removed `ros-${Date.now()}` local state injection.
7. **Synthetic Tenant Invitation (`src/components/porter/TenantLeaseCard.tsx`):** Removed hardcoded invitation `inv-101` and fake Accept/Decline state mutations.
8. **Simulated Legal Document Generation (`src/app/(app)/profile/portal.tsx`):** Removed `setTimeout(..., 900)` and fake PDF generation modal.
9. **Simulated Directory Service Request (`src/app/(app)/directory/index.tsx`):** Removed `setTimeout(..., 600)` and AsyncStorage fake persistence; wired real `POST /conversations` endpoint.
10. **Hardcoded Fee Fallbacks (`src/app/(app)/property/details.tsx`):** Removed fake fallbacks (`₦50,000`, `₦30,000`, `₦15,000`, `₦20,000`). Unset fees now display 'Not specified'.
11. **Hardcoded Document Vault Files (`src/components/porter/DocumentVaultList.tsx`):** Removed `VAULT_DOCS` (`doc-tenancy`, `doc-receipt`, `doc-inspection`, `doc-notice`), fake crypto signatures, and simulated download toasts.
12. **Fake Job Alert Saved State (`src/components/home/ServiceProviderJobFeed.tsx`):** Removed `modal.success` claiming instant push notification setup without a backend API.

---

## 4. Remaining Backend Blockers

The following items are confirmed mobile requirements that cannot proceed further until backend contracts are deployed:

1. **Inspection Reschedule Endpoint:** Backend needs an endpoint (e.g., `PATCH /inspections/:id/reschedule` or `POST /inspections/:id/reschedule`) to accept new date/time.
2. **Inspection Inventory Checklist Schema:** Backend needs database tables and endpoints (e.g., `POST /inspections/:id/inventory-log`) to persist checklist items, ratings (1–10), and photo evidence.
3. **Tenant Invitation & Assignment Flow:** Backend needs endpoints (e.g., `POST /landlord/tenants/invite`, `POST /tenant/invitations/:id/accept`, `POST /tenant/invitations/:id/decline`) to bind tenants to properties.
4. **Legal Document Generation Engine:** Backend needs a PDF generation service (e.g., `POST /documents/generate`) to accept tailored form parameters, compile legally binding PDFs, and store them in the vault.
5. **Document Vault Storage API:** Backend needs endpoints (e.g., `GET /user/documents`, `POST /user/documents/upload`, `GET /user/documents/:id/download`) for tenancy contracts, receipts, and condition reports.
6. **Listing Utility / Levy Cost Field:** Backend `apartment_specifications` schema accepts `agency_fee_percent` and `legal_fee_percent`, but does not support `utility_cost` or `levy_cost`.
7. **Service Provider Job Alert Engine:** Backend needs a subscription engine and alert filter endpoint (e.g., `POST /service-provider/job-alerts`) to deliver targeted push notifications based on trade, city, and minimum budget.
8. **Server-Enforced 90-Day Name Change:** Backend `PATCH /user/profile` needs server-side validation rejecting name modifications within 90 days of the last change.

---

## 5. Remaining Product Clarifications

The following items remain awaiting client/business rule decisions before engineering:

1. **Unified Prime / Premium Access vs. Separate Micro-Subscriptions:** Whether Prime/Premium grants all access across roles or whether users purchase micro-passes (`match_alerts`, `job_plug`, `listing_boost`) individually.
2. **Boost My Profile (Artisan / Service Provider):** Product confirmation on whether Artisans boost profiles via trial, monthly plan, or pay-per-lead model.
3. **Phone-Number-First Tenant Identity:** Resolution on how tenants without prior Renta accounts are registered and notified when invited by landlords.

---

## 6. Regression Verification

```text
TypeScript:             PASS (npx tsc --noEmit: 0 errors)
SecureStore:            PASS (test_secure_store_auth.js: 4/4 passed)
Entitlements:           PASS (test_entitlement_authority_e2e.js: 5/5 passed)
Paystack:               PASS (test_paystack_inapp_flow.js: 5/5 passed)
Service Provider:       PASS (test_service_provider_audit.js & test_phase1_sp_fixes.js: passed)
Role Isolation:         PASS (test_phase2_role_isolation.js: passed)
Forms & Ergonomics:     PASS (test_phase3_forms_verification.js: passed)
Inspection & Legal:     PASS (test_phase4_inspection_legal.js: passed)
Listings & Filters:     PASS (test_phase5_listing_breakdown_filters.js: passed)
Portal Tenancy & Gating: PASS (test_phase6_phase7_portal_gating.js: passed)
Release Smoke:          PENDING — test credential environment unavailable
Service Request E2E:    PENDING — test credential environment unavailable
```
