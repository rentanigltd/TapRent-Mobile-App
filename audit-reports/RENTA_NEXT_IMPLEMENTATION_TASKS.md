# RENTA MOBILE — NEXT IMPLEMENTATION ROADMAP (STARTING AT T16)

**Audit Date:** 2026-11-06  
**Baseline Completed:** T01–T15 (Verified via `95/95`, `12/12`, `11/11` automated tests and `tsc --noEmit`)  
**New Backlog Range:** **T16–T28** (Grouped into Categories A, B, C, and D, ordered by dependency and risk)  

---

## Roadmap Summary Table

| Task ID | Priority | Category | Title | Target Endpoints | Primary Affected Files |
| :---: | :---: | :---: | :--- | :--- | :--- |
| **T16** | **P0** | **A. Breaking Compatibility** | Fix `POST /properties` 403 Free Listing Limit Error Handling & Local `inspection_fee` State | `POST /properties` | `src/hooks/useCreateListing.ts` |
| **T17** | **P0** | **B. New Backend Feature** | Create RTK Query `documentsApi` Service & TypeScript Models for Document Vault | `GET /documents`, `GET /documents/:id`, `GET /documents/:id/html`, `GET /documents/:id/pdf`, `GET /documents/property-inventory/blank-pdf`, `POST /documents/rent-receipt`, `POST /documents/property-inventory` | `src/types/documents.ts`, `src/services/documentsApi.ts`, `src/store/index.ts` |
| **T18** | **P0** | **B. New Backend Feature** | Wire Landlord/Agent Rent Receipt Generator (`portal.tsx`) to `POST /documents/rent-receipt` | `POST /documents/rent-receipt`, `GET /documents` | `src/app/(app)/profile/portal.tsx` |
| **T19** | **P0** | **B. New Backend Feature** | Wire Property Condition & Inventory Checklist Generator (`portal.tsx`) to `POST /documents/property-inventory` & Blank PDF | `POST /documents/property-inventory`, `GET /documents/property-inventory/blank-pdf` | `src/app/(app)/profile/portal.tsx` |
| **T20** | **P1** | **B. New Backend Feature** | Replace Synthetic Porter Document Vault (`usePorterHub` & `DocumentVaultList`) with Real `GET /documents`, HTML Viewer & PDF Download | `GET /documents`, `GET /documents/:id`, `GET /documents/:id/html`, `GET /documents/:id/pdf` | `src/hooks/usePorterHub.ts`, `src/components/porter/DocumentVaultList.tsx`, `src/types/porter.ts` |
| **T21** | **P1** | **A. Breaking Compatibility** | Extend Mobile Role Union Types, Auth Normalization & Registration for `legal_practitioner` | `POST /auth/register` | `src/types/authApi.ts`, `src/types/user.ts`, `src/features/auth/authSlice.ts`, `src/components/mock/onboarding/account-type.ts`, `src/app/(app)/(tabs)/more.tsx` |
| **T22** | **P1** | **B. New Backend Feature** | Create `legalApi` Service & Legal Practitioner Profile Onboarding Screen (`GET /legal/profile`, `PUT /legal/profile`) | `GET /legal/profile`, `PUT /legal/profile` | `src/types/legal.ts`, `src/services/legalApi.ts`, `src/app/(app)/profile/legal-profile.tsx` |
| **T23** | **P1** | **B. New Backend Feature** | Build Legal Practitioner Review Queue & One-Click NBA Stamp/Disapprove Workspace | `GET /legal/review-queue`, `GET /legal/documents/:id/review`, `POST /legal/documents/:id/approve`, `POST /legal/documents/:id/disapprove` | `src/app/(app)/profile/legal-queue.tsx`, `src/components/legal/LegalReviewDetailModal.tsx` |
| **T24** | **P1** | **C. Existing Unused/Incomplete** | Connect `BatchInspectionSlotModal` in Create Listing Flow (`create-listing.tsx`) | `POST /properties/:id/inspection-slots/batch` | `src/app/(app)/property/create-listing.tsx`, `src/hooks/useCreateListing.ts` |
| **T25** | **P2** | **C. Existing Unused/Incomplete** | Wire `useGetTenantApplicationByIdQuery` in `ManageApplicationModal` & Notification Deep Links | `GET /tenant/applications/:id` | `src/components/property/details/ManageApplicationModal.tsx`, `src/app/(app)/notification/[id].tsx` |
| **T26** | **P1** | **D. Clarification Required** | Wire Quick Notice to Vacate (`POST /documents/final-notice-to-vacate`) Once Schema Is Confirmed | `POST /documents/final-notice-to-vacate` | `src/services/documentsApi.ts`, `src/app/(app)/profile/portal.tsx` |
| **T27** | **P2** | **D. Clarification Required** | Enable `legal_practitioner` in Role Switcher (`POST /user/switch-role`) Once Persona Switching Is Confirmed | `POST /user/switch-role`, `GET /user/profile` | `src/app/(app)/profile/switch-type.tsx`, `src/services/userApi.ts` |
| **T28** | **P2** | **D. Clarification Required** | Align Legal Review Detail & Approval `200 OK` Response Models After Backend Adds Saved Examples | `GET /legal/documents/:id/review`, `POST /legal/documents/:id/approve` | `src/types/legal.ts`, `src/services/legalApi.ts` |

---

## Dependency Graph

```mermaid
flowchart TD
    T16["T16 (P0): Fix POST /properties 403 Error & inspection_fee State"]
    T17["T17 (P0): Create documentsApi Service & Types"]
    T18["T18 (P0): Wire Rent Receipt Generator (portal.tsx)"]
    T19["T19 (P0): Wire Inventory Checklist Generator (portal.tsx)"]
    T20["T20 (P1): Wire DocumentVaultList & HTML/PDF Viewer"]
    T21["T21 (P1): Add legal_practitioner Role to Auth & Types"]
    T22["T22 (P1): Legal Practitioner Profile Onboarding"]
    T23["T23 (P1): Legal Review Queue & Stamp/Disapprove UI"]
    T24["T24 (P1): Connect BatchInspectionSlotModal in create-listing.tsx"]
    T25["T25 (P2): Wire GET /tenant/applications/:id"]
    T26["T26 (P1 - Blocked): Wire POST /documents/final-notice-to-vacate"]
    T27["T27 (P2 - Blocked): Add legal_practitioner to Switch Account"]
    T28["T28 (P2 - Blocked): Finalize Legal Review 200 OK Schemas"]

    T17 --> T18
    T17 --> T19
    T17 --> T20
    T17 --> T26
    T21 --> T22
    T22 --> T23
    T21 --> T27
    T23 --> T28
```

---

## Category A — Breaking API Compatibility Fixes

### T16 — Fix `POST /properties` 403 Free Listing Limit Error Extraction & Local `inspection_fee` State

- **Task ID**: `T16`
- **Task Title**: Fix `POST /properties` 403 Free Listing Limit Error Handling & Local `inspection_fee` Redux State
- **Priority**: **P0**
- **Feature Area**: Property Listing Creation & Subscription Entitlements
- **New or Modified Postman Endpoint**: `POST /properties` (`Modified`: added `"inspection_fee": 5000` and `403 - reached free tier limit posting` error response)
- **Current Mobile Implementation Status**: Partially Integrated (Broken 403 error message extraction and missing `inspection_fee` on local Redux dispatch)
- **Exact Affected Files**:
  - [`src/hooks/useCreateListing.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useCreateListing.ts#L823-L920)
- **Problem or Opportunity**:
  1. When `POST /properties` returns `403 Forbidden` with `{"error": "free property listing limit reached; upgrade to a listing subscription to publish more properties", "success": false}`, [`useCreateListing.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useCreateListing.ts#L909-L915) inspects only `err?.data?.message || err?.message` and ignores `err?.data?.error`. The user sees `"An error occurred while creating listing."` instead of the backend's subscription limit explanation and has no direct upgrade CTA.
  2. When constructing `newProperty` at [`useCreateListing.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useCreateListing.ts#L823-L900) for `dispatch(addProperty(newProperty))`, `inspection_fee: numericInspectionFee` is omitted, causing newly created listings to temporarily show a `0` inspection fee in local state.
- **Implementation Steps**:
  1. In [`src/hooks/useCreateListing.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useCreateListing.ts#L909-L916), extract `err?.data?.error || err?.data?.message || err?.message`.
  2. Detect `err?.status === 403` (or message matching `/free property listing limit reached|upgrade to a listing subscription/i`) and show a modal with a primary `"Upgrade Subscription"` CTA that routes to `/(app)/profile/premium`.
  3. Add `inspection_fee: numericInspectionFee` to `newProperty` in [`useCreateListing.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useCreateListing.ts#L823-L900).
- **Required Request/Response Mapping**:
  - Request field: `inspection_fee: number` (already in `basePayload` at line 461; add to local `newProperty` at line 880).
  - Error response: `{ success: false, error: "free property listing limit reached; upgrade to a listing subscription to publish more properties" }` (HTTP `403`).
- **Expected Error Handling**:
  - On `403`, display a clear upgrade modal with `"Upgrade Plan"` (`router.push('/(app)/profile/premium')`) and `"Cancel"`.
  - On other 4xx/5xx errors, surface `err?.data?.error || err?.data?.message` accurately.
- **Acceptance Criteria**:
  - `POST /properties` 403 error displays the exact backend message and offers navigation to `/profile/premium`.
  - Newly created listings immediately reflect their configured `inspection_fee` in Redux state.
- **Recommended Regression Tests**:
  - Extend `scripts/test_remediation_defects.mjs` (Suite 21) to assert `err.data.error` extraction on `createProperty` 403 failure and `newProperty.inspection_fee` preservation.
- **Backend Dependency or Clarification**: None.

---

### T21 — Extend Mobile Role Union Types, Auth Normalization & Registration for `legal_practitioner`

- **Task ID**: `T21`
- **Task Title**: Extend Mobile Role Union Types, Auth Normalization & Registration for `legal_practitioner`
- **Priority**: **P1**
- **Feature Area**: Authentication, Role Management & Navigation
- **New or Modified Postman Endpoint**: `POST /auth/register` (`Modified`: `role` enum now includes `legal_practitioner`)
- **Current Mobile Implementation Status**: Incompatible (`RegisterPayload['role']` and `AccountRole` only allow 4 roles; `legal_practitioner` falls through to `"Service Provider"` UI in `more.tsx`)
- **Exact Affected Files**:
  - [`src/types/authApi.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/types/authApi.ts#L65)
  - [`src/types/user.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/types/user.ts#L1-L26)
  - [`src/features/auth/authSlice.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/features/auth/authSlice.ts)
  - [`src/components/mock/onboarding/account-type.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/mock/onboarding/account-type.ts#L1-L40)
  - [`src/app/(app)/(tabs)/more.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/(tabs)/more.tsx#L92-L265)
- **Problem or Opportunity**:
  - `POST /auth/register` now supports `role: "legal_practitioner"`. Currently, TypeScript unions in `src/types/authApi.ts` and `src/types/user.ts` exclude `'legal_practitioner'` / `'Legal Practitioner'`, and `more.tsx` treats any non-Landlord/Agent/Tenant user as `'Service Provider'`.
- **Implementation Steps**:
  1. Add `'legal_practitioner'` to `RegisterPayload['role']` in [`src/types/authApi.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/types/authApi.ts#L65).
  2. Add `'Legal Practitioner'` to `AccountRole` in [`src/types/user.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/types/user.ts#L1) and map backend `"legal_practitioner"` ↔ `"Legal Practitioner"` in `authSlice.ts` role normalization helpers.
  3. Add `"Legal Practitioner"` option to onboarding account-type selection ([`src/components/mock/onboarding/account-type.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/mock/onboarding/account-type.ts)).
  4. Add an explicit `accountType === "Legal Practitioner"` branch in [`src/app/(app)/(tabs)/more.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/(tabs)/more.tsx#L92-L265) with section title `"Legal Practitioner Workspace"` and menu links to Legal Profile Onboarding and Legal Review Queue.
- **Required Request/Response Mapping**:
  - `POST /auth/register` body: `role: 'tenant' | 'landlord' | 'service_provider' | 'agent' | 'legal_practitioner'`.
- **Expected Error Handling**:
  - Preserve existing registration validation and field error mapping.
- **Acceptance Criteria**:
  - Users can register as a Legal Practitioner (`role: "legal_practitioner"`).
  - Logging in with a `legal_practitioner` account maps `accountType` to `'Legal Practitioner'` and renders the dedicated Legal Practitioner section in the More tab.
- **Recommended Regression Tests**:
  - Unit test role normalization (`"legal_practitioner"` → `"Legal Practitioner"`) and `more.tsx` role menu branching.
- **Backend Dependency or Clarification**: None for registration/login; see **T27** regarding `POST /user/switch-role`.

---

## Category B — Newly Available Backend Features

### T17 — Create RTK Query `documentsApi` Service & TypeScript Models for Document Vault

- **Task ID**: `T17`
- **Task Title**: Create RTK Query `documentsApi` Service & TypeScript Models for Document Vault
- **Priority**: **P0**
- **Feature Area**: Document Vault Generator
- **New or Modified Postman Endpoint**:
  - `GET /documents` (`NEW`)
  - `GET /documents/:id` (`NEW`)
  - `GET /documents/:id/html` (`NEW`)
  - `GET /documents/:id/pdf` (`NEW`)
  - `GET /documents/property-inventory/blank-pdf` (`NEW`)
  - `POST /documents/rent-receipt` (`NEW`)
  - `POST /documents/property-inventory` (`NEW`)
- **Current Mobile Implementation Status**: Not Integrated (No service or types exist in `src/services/` or `src/types/`)
- **Exact Affected Files**:
  - `src/types/documents.ts` *(new file)*
  - `src/services/documentsApi.ts` *(new file)*
  - [`src/services/api.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/api.ts) *(add `'Documents'` tag type)*
- **Problem or Opportunity**:
  - 7 complete Document Vault contracts are now available in `TapRent.postman_collection.json` to power server-generated rent receipts, property inventory checklists, HTML previews, and PDF downloads.
- **Implementation Steps**:
  1. Add `'Documents'` to `tagTypes` in [`src/services/api.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/api.ts).
  2. Create `src/types/documents.ts` defining:
     - `VaultDocumentType = 'rent_receipt' | 'property_inventory' | 'final_notice_to_vacate' | string`
     - `VaultDocument` (`id`, `document_type`, `document_number`, `title`, `property_id`, `tenancy_id`, `issuer_id`, `recipient_id`, `content`, `status`, `verification_hash`, `download_url`, `view_html_url`, `created_at`, `updated_at`)
     - `ListDocumentsParams` (`document_type?`, `page?`, `limit?`) and `ListDocumentsResponse` (`documents: VaultDocument[]`, `pagination`)
     - `IssueRentReceiptPayload` (supporting both Mode 1 tenancy-based and Mode 2 offline fields, with `payment_method: 'bank_transfer' | 'card' | 'cash' | 'check' | 'other'` and `amount_applied_to?: 'annual_rent' | 'other'`)
     - `GeneratePropertyInventoryPayload` (`is_blank: boolean`, `tenancy_id?`, `property_id?`, `tenant_id?`, `property_address?`, `unit_number?`, `tenant_name?`, `landlord_name?`, `inspection_date?`, `inspection_type?: 'move_in' | 'move_out'`)
  3. Create `src/services/documentsApi.ts` using `api.injectEndpoints`:
     - `listDocuments`: `GET /documents` with query params (**never** send a body on GET).
     - `getDocumentById`: `GET /documents/${id}`.
     - `getDocumentHtml`: `GET /documents/${id}/html` using `responseHandler: 'text'`.
     - `issueRentReceipt`: `POST /documents/rent-receipt` invalidating `['Documents']`.
     - `generatePropertyInventory`: `POST /documents/property-inventory` invalidating `['Documents']`.
     - Helper builders for authenticated PDF download URLs (`/documents/${id}/pdf` and `/documents/property-inventory/blank-pdf`).
- **Required Request/Response Mapping**:
  - Unwrap `response.data` envelope (`{ success: true, data: ... }`) consistently with other RTK Query services.
- **Expected Error Handling**:
  - Propagate `400` (`invalid request payload`), `401` (`Unauthorized`), `403` (`Only landlords and agents can issue rent receipts` / `You do not have permission to view this document`), and `404` (`tenancy record not found` / `Document not found`) via `err?.data?.error || err?.data?.message`.
- **Acceptance Criteria**:
  - `documentsApi` compiles cleanly under `npx tsc --noEmit` and exports typed hooks (`useListDocumentsQuery`, `useGetDocumentByIdQuery`, `useLazyGetDocumentHtmlQuery`, `useIssueRentReceiptMutation`, `useGeneratePropertyInventoryMutation`).
- **Recommended Regression Tests**:
  - Add contract unit tests verifying query construction for all 7 endpoints and ensuring `GET /documents` sends no request body.
- **Backend Dependency or Clarification**: None for these 7 endpoints (`POST /documents/final-notice-to-vacate` is separated into **T26**).

---

### T18 — Wire Landlord/Agent Rent Receipt Generator (`portal.tsx`) to `POST /documents/rent-receipt`

- **Task ID**: `T18`
- **Task Title**: Wire Landlord/Agent Rent Receipt Generator (`portal.tsx`) to `POST /documents/rent-receipt`
- **Priority**: **P0** (Depends on **T17**)
- **Feature Area**: Document Vault — Rent Receipt Issuance
- **New or Modified Postman Endpoint**: `POST /documents/rent-receipt` (`NEW`), `GET /documents` (`NEW`)
- **Current Mobile Implementation Status**: Mocked UI only ([`src/app/(app)/profile/portal.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/portal.tsx#L219-L260) uses `setTimeout(..., 900)` and local `GeneratedDoc[]` state)
- **Exact Affected Files**:
  - [`src/app/(app)/profile/portal.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/portal.tsx#L140-L420)
- **Problem or Opportunity**:
  - [`portal.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/portal.tsx) already has a Rent Receipt form (`tenantName`, `propertyTitle`, `amountPaid`, `paymentPeriod`, `paymentMethod`), but clicking Generate runs a 900ms timer and creates a fake in-memory entry (`id: doc-${Date.now()}`).
  - Furthermore, `portal.tsx` currently uses UI labels `"Bank Transfer" | "Card" | "Wallet"`, whereas `POST /documents/rent-receipt` expects `payment_method` enum values `"bank_transfer" | "card" | "cash" | "check" | "other"`, plus either `tenancy_id` (Mode 1) or offline fields (`property_id`, `recipient_tenant_id`, `tenant_name`, `rental_property_address`, `landlord_name`, `period_start`, `period_end`, `payment_date`, `amount_paid`).
- **Implementation Steps**:
  1. In [`src/app/(app)/profile/portal.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/portal.tsx), fetch the landlord's active tenancies (`useGetLandlordTenantsQuery`) so the landlord/agent can select an active tenancy (Mode 1: auto-fills tenant/property/period via `tenancy_id`) or enter details manually (Mode 2).
  2. Map payment method selector options to backend enum values: `'bank_transfer' | 'card' | 'cash' | 'check' | 'other'`.
  3. Add optional fields supported by the contract: `unit_number`, `payment_reference`, `amount_applied_to` (`'annual_rent' | 'other'`), `outstanding_balance`, and `send_email` toggle.
  4. Replace the `setTimeout` mock in `handleGenerateReceipt` with `issueRentReceipt(payload).unwrap()`.
  5. Display the server-returned `document_number` (e.g., `DOC-2026-RR-0001`), `amount_in_words`, and `verification_hash`, and refresh the Recent Generated Documents list from `useListDocumentsQuery()`.
- **Required Request/Response Mapping**:
  - Mode 1 Request: `{ tenancy_id, payment_method, unit_number?, payment_date?, payment_reference?, amount_paid?, amount_applied_to?, outstanding_balance?, send_email? }`.
  - Mode 2 Request: `{ property_id, recipient_tenant_id, tenant_name, rental_property_address, landlord_name, period_start, period_end, payment_date, payment_method, amount_paid, send_email? }`.
  - Response (`201 Created`): `data.id`, `data.document_number`, `data.download_url`, `data.verification_hash`.
- **Expected Error Handling**:
  - Handle `400` validation errors, `403` (`Only landlords and agents can issue rent receipts` or unassigned agent), and network errors via `toast.error(err?.data?.error || err?.data?.message || ...)`.
- **Acceptance Criteria**:
  - Issuing a rent receipt calls `POST /documents/rent-receipt`, persists on the backend, and displays the real `DOC-2026-RR-XXXX` receipt in the vault list.
  - Zero `setTimeout` simulated receipt generation remains in `portal.tsx`.
- **Recommended Regression Tests**:
  - Add payload-mapping tests for Mode 1 (`tenancy_id`) and Mode 2 (manual) rent receipt submission.
- **Backend Dependency or Clarification**: None.

---

### T19 — Wire Property Condition & Inventory Checklist Generator (`portal.tsx`) to `POST /documents/property-inventory` & Blank PDF

- **Task ID**: `T19`
- **Task Title**: Wire Property Condition & Inventory Checklist Generator (`portal.tsx`) to `POST /documents/property-inventory` & Blank PDF Download
- **Priority**: **P0** (Depends on **T17**)
- **Feature Area**: Document Vault — Inventory Checklist Generation
- **New or Modified Postman Endpoint**:
  - `POST /documents/property-inventory` (`NEW`)
  - `GET /documents/property-inventory/blank-pdf` (`NEW`)
- **Current Mobile Implementation Status**: Mocked UI only ([`src/app/(app)/profile/portal.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/portal.tsx#L262-L296) uses `setTimeout(..., 900)`)
- **Exact Affected Files**:
  - [`src/app/(app)/profile/portal.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/portal.tsx#L170-L300)
- **Problem or Opportunity**:
  - `portal.tsx` Tab 2 (`"checklist"`) currently uses a local mock timer to generate an inspection checklist. The backend now provides `POST /documents/property-inventory` (which generates an 8-section, 40-item vaulted checklist with `download_url` and `view_html_url`) and `GET /documents/property-inventory/blank-pdf` for downloading a blank printable checklist.
- **Implementation Steps**:
  1. Update the Checklist form in [`src/app/(app)/profile/portal.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/portal.tsx) to support:
     - `is_blank` toggle (Pre-filled for Tenancy vs. Blank Printable Checklist).
     - Tenancy selector (`tenancy_id`) or manual fields (`property_id`, `tenant_id`, `property_address`, `unit_number`, `tenant_name`, `landlord_name`, `inspection_date` in `YYYY-MM-DD`, `inspection_type`: `'move_in' | 'move_out'`).
  2. Replace the `setTimeout` mock in `handleGenerateChecklist` with `generatePropertyInventory(payload).unwrap()`.
  3. Add a `"Download Blank Printable PDF"` button wired to `GET /documents/property-inventory/blank-pdf`.
- **Required Request/Response Mapping**:
  - Request: `{ is_blank: boolean, tenancy_id?, property_id?, tenant_id?, property_address?, unit_number?, tenant_name?, landlord_name?, inspection_date?, inspection_type? }`.
  - Response (`201 Created`): `data.id`, `data.document_number` (`DOC-2026-INV-XXXX`), `data.download_url`, `data.view_html_url`, `data.content.sections`.
- **Expected Error Handling**:
  - Surface `403` (`"you are not authorized to generate an inventory checklist for this tenancy"`) and `404` (`"tenancy record not found"`) via `err?.data?.error`.
- **Acceptance Criteria**:
  - Generating a checklist calls `POST /documents/property-inventory` and returns a real vaulted document (`DOC-2026-INV-XXXX`) with HTML preview and PDF download actions.
- **Recommended Regression Tests**:
  - Test payload construction for `is_blank: false` (with `tenancy_id` and `inspection_type: 'move_in'`) and `is_blank: true`.
- **Backend Dependency or Clarification**: None.

---

### T20 — Replace Synthetic Porter Document Vault (`usePorterHub` & `DocumentVaultList`) with Real `GET /documents`, HTML Preview & PDF Download

- **Task ID**: `T20`
- **Task Title**: Replace Synthetic Porter Document Vault (`usePorterHub` & `DocumentVaultList`) with Real `GET /documents`, HTML Preview & PDF Download
- **Priority**: **P1** (Depends on **T17**)
- **Feature Area**: Porter Hub — Document Vault Tab
- **New or Modified Postman Endpoint**:
  - `GET /documents` (`NEW`)
  - `GET /documents/:id` (`NEW`)
  - `GET /documents/:id/html` (`NEW`)
  - `GET /documents/:id/pdf` (`NEW`)
- **Current Mobile Implementation Status**: Synthetic client-side mock list ([`src/hooks/usePorterHub.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/usePorterHub.ts#L106-L131) fabricates `doc-lease-*` and `doc-receipt-*` items from lease records; [`src/components/porter/DocumentVaultList.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/porter/DocumentVaultList.tsx#L19-L26) shows a static toast on download)
- **Exact Affected Files**:
  - [`src/hooks/usePorterHub.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/usePorterHub.ts#L106-L131)
  - [`src/components/porter/DocumentVaultList.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/porter/DocumentVaultList.tsx)
  - [`src/types/porter.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/types/porter.ts#L1-L11)
  - [`src/app/(app)/(tabs)/more.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/(tabs)/more.tsx#L259-L263)
- **Problem or Opportunity**:
  - Currently, `usePorterHub.ts` synthesizes fake vault items from `tenantLeases` and `landlordTenants`, and tapping download in `DocumentVaultList.tsx` only fires `toast.info('Downloading "..." to your device...')` without making any network request.
  - Now that `GET /documents`, `GET /documents/:id/html`, and `GET /documents/:id/pdf` are documented, both Tenants and Landlords/Agents can view and download their real vaulted documents (`DOC-2026-RR-*`, `DOC-2026-INV-*`).
- **Implementation Steps**:
  1. Extend `PorterDocument` in [`src/types/porter.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/types/porter.ts#L1-L11) with `documentNumber?: string`, `documentType?: string`, `verificationHash?: string`, `downloadUrl?: string`, and `viewHtmlUrl?: string`.
  2. In [`src/hooks/usePorterHub.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/usePorterHub.ts), query `useListDocumentsQuery({ page: 1, limit: 20 })` and map `data.documents` into `PorterDocument[]` (adding filter pills for `All`, `Rent Receipts`, and `Inventory Checklists`).
  3. In [`src/components/porter/DocumentVaultList.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/porter/DocumentVaultList.tsx), add:
     - **"Preview Document"** action that opens an in-app modal rendering `GET /documents/:id/html` in a `WebView`.
     - **"Download PDF"** action that downloads `/documents/:id/pdf` with the user's `Bearer` token (via `expo-file-system` + `expo-sharing` or authenticated browser session).
  4. In [`src/app/(app)/(tabs)/more.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/(tabs)/more.tsx#L259-L263), remove or relabel the `"Document Vault"` shortcut under `Service Provider` since `GET /documents` is scoped to Tenants, Landlords, and Agents.
- **Required Request/Response Mapping**:
  - `GET /documents?document_type=...&page=1&limit=20` → `data.documents[]` (`id`, `title`, `document_number`, `document_type`, `status`, `verification_hash`, `download_url`, `created_at`).
- **Expected Error Handling**:
  - Handle `403 Forbidden` (`"You do not have permission to download this document"`) and `404 Not Found` with user-friendly error toasts.
- **Acceptance Criteria**:
  - Porter Hub's Document Vault tab displays real backend documents from `GET /documents`, supports HTML preview via `GET /documents/:id/html`, and downloads PDFs via `GET /documents/:id/pdf`.
- **Recommended Regression Tests**:
  - Test mapping of `GET /documents` response items to `PorterDocument` cards and empty-state rendering when `documents: []`.
- **Backend Dependency or Clarification**: None.

---

### T22 — Create `legalApi` Service & Legal Practitioner Profile Onboarding Screen (`GET /legal/profile`, `PUT /legal/profile`)

- **Task ID**: `T22`
- **Task Title**: Create `legalApi` Service & Legal Practitioner Profile Onboarding Screen (`GET /legal/profile`, `PUT /legal/profile`)
- **Priority**: **P1** (Depends on **T21**)
- **Feature Area**: Legal Practitioner Persona & NBA Credential Onboarding
- **New or Modified Postman Endpoint**:
  - `GET /legal/profile` (`NEW`)
  - `PUT /legal/profile` (`NEW`)
- **Current Mobile Implementation Status**: Not Integrated (No service, types, or screen exist)
- **Exact Affected Files**:
  - `src/types/legal.ts` *(new file)*
  - `src/services/legalApi.ts` *(new file)*
  - [`src/services/api.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/api.ts) *(add `'LegalProfile'` and `'LegalQueue'` tags)*
  - `src/app/(app)/profile/legal-profile.tsx` *(new screen)*
- **Problem or Opportunity**:
  - Legal practitioners need to view and onboard their NBA credentials (`bar_number`, `law_firm`, `jurisdiction_state`, `office_address`, `phone_number`, `signature_url`, `stamp_seal_url`) before they can vet and stamp legal documents.
- **Implementation Steps**:
  1. Create `src/types/legal.ts` with `LegalPractitionerProfile` and `UpdateLegalProfilePayload`.
  2. Create `src/services/legalApi.ts` with `getLegalProfile` (`GET /legal/profile`), `updateLegalProfile` (`PUT /legal/profile`), `getLegalReviewQueue` (`GET /legal/review-queue`), `getLegalDocumentReview` (`GET /legal/documents/:id/review`), `approveLegalDocument` (`POST /legal/documents/:id/approve`), and `disapproveLegalDocument` (`POST /legal/documents/:id/disapprove`).
  3. Build `src/app/(app)/profile/legal-profile.tsx` allowing the lawyer to view `is_verified` status, upload digital signature and NBA stamp/seal images (via existing `POST /uploads`), and save via `PUT /legal/profile`.
- **Required Request/Response Mapping**:
  - `PUT /legal/profile` body: `{ full_name, law_firm, bar_number, jurisdiction_state, office_address, phone_number, signature_url, stamp_seal_url }`.
  - `200 OK` response: `data` containing `id`, `user_id`, `bar_number`, `is_verified`, `signature_url`, `stamp_seal_url`, `created_at`, `updated_at`.
- **Expected Error Handling**:
  - On `404 Not Found` from `GET /legal/profile` (`"Legal practitioner profile not found"`), render the empty onboarding form so the lawyer can submit `PUT /legal/profile` to create their profile.
  - On `403 Forbidden` from `PUT /legal/profile` (`"Account verification required: please verify your email address or phone number to access this feature"`), prompt the user to complete email/phone OTP verification in `/profile`.
- **Acceptance Criteria**:
  - Legal Practitioner can view, create, and update their NBA profile, signature, and stamp/seal, with proper handling of `404` (first-time onboarding) and `403` (unverified account).
- **Recommended Regression Tests**:
  - Unit test `PUT /legal/profile` payload serialization and `403`/`404` state transitions.
- **Backend Dependency or Clarification**: None for `GET /legal/profile` and `PUT /legal/profile`.

---

### T23 — Build Legal Practitioner Review Queue & One-Click NBA Stamp/Disapprove Workspace

- **Task ID**: `T23`
- **Task Title**: Build Legal Practitioner Review Queue & One-Click NBA Stamp/Disapprove Workspace
- **Priority**: **P1** (Depends on **T22**)
- **Feature Area**: Legal Practitioner Document Vetting & NBA Stamping
- **New or Modified Postman Endpoint**:
  - `GET /legal/review-queue` (`NEW`)
  - `GET /legal/documents/:id/review` (`NEW`)
  - `POST /legal/documents/:id/approve` (`NEW`)
  - `POST /legal/documents/:id/disapprove` (`NEW`)
- **Current Mobile Implementation Status**: Not Integrated
- **Exact Affected Files**:
  - `src/app/(app)/profile/legal-queue.tsx` *(new screen)*
  - `src/components/legal/LegalReviewDetailModal.tsx` *(new component)*
  - [`src/app/(app)/(tabs)/more.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/(tabs)/more.tsx)
- **Problem or Opportunity**:
  - Legal practitioners need a mobile workspace to browse documents awaiting vetting (`GET /legal/review-queue?page=1&limit=20&status=pending_legal_review&jurisdiction=...`), inspect the document and its audit history (`GET /legal/documents/:id/review`), and either approve & apply their NBA stamp (`POST /legal/documents/:id/approve`) or request changes (`POST /legal/documents/:id/disapprove`).
- **Implementation Steps**:
  1. Build `src/app/(app)/profile/legal-queue.tsx` with jurisdiction and status filters (`pending_legal_review`), pagination, and empty-queue state.
  2. Build `src/components/legal/LegalReviewDetailModal.tsx` to load `GET /legal/documents/:id/review` (plus HTML preview via `GET /documents/:id/html` if available), display prior audit history, and capture mandatory/optional lawyer `notes`.
  3. Wire **"Approve & Stamp (One-Click)"** to `POST /legal/documents/:id/approve` with `{ action: "approved", notes }` and **"Disapprove (Request Changes)"** to `POST /legal/documents/:id/disapprove` with `{ action: "disapproved", notes }`.
- **Required Request/Response Mapping**:
  - Queue query: `?page=1&limit=20&status=pending_legal_review&jurisdiction=Lagos` → `data: { pagination, queue: [...] }`.
  - Approve body: `{ action: 'approved', notes: string }`.
  - Disapprove body: `{ action: 'disapproved', notes: string }` (mandatory legal feedback).
- **Expected Error Handling**:
  - Handle `409 Conflict` (`"This document has already been reviewed"`), `404 Not Found` (`"Document not found"`), and `403 Forbidden` via `err?.data?.error`.
- **Acceptance Criteria**:
  - Lawyer can filter the review queue, inspect a submitted notice, approve/stamp it or reject it with mandatory feedback, and see the queue automatically invalidate and refresh.
- **Recommended Regression Tests**:
  - Test approve/disapprove payload validation (requiring non-empty `notes` on disapprove) and `409 Already Reviewed` error handling.
- **Backend Dependency or Clarification**: Defensive field access should be used for `queue[]` items and `GET /legal/documents/:id/review` response data until backend provides `200 OK` sample payloads (tracked in **T28**).

---

## Category C — Existing Endpoints Not Yet Used Correctly

### T24 — Connect `BatchInspectionSlotModal` in Create Listing Flow (`create-listing.tsx`) or Move to Post-Publish Step

- **Task ID**: `T24`
- **Task Title**: Connect `BatchInspectionSlotModal` in Create Listing Flow (`create-listing.tsx`)
- **Priority**: **P1**
- **Feature Area**: Property Listing Creation & Inspection Slot Scheduling
- **New or Modified Postman Endpoint**: `POST /properties/:id/inspection-slots/batch` (`Modified`: multi-day batch slot schema)
- **Current Mobile Implementation Status**: Partially Integrated (Wired in `my-listings.tsx`, but disconnected dead state in `create-listing.tsx`)
- **Exact Affected Files**:
  - [`src/app/(app)/property/create-listing.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/create-listing.tsx#L23-L25)
  - [`src/hooks/useCreateListing.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useCreateListing.ts#L815-L906)
  - [`src/components/landlord/BatchInspectionSlotModal.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/landlord/BatchInspectionSlotModal.tsx)
- **Problem or Opportunity**:
  - In [`src/app/(app)/property/create-listing.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/create-listing.tsx#L23-L24), `slotModalVisible` is set to `true` when the user taps `"Configure Inspection Slots"` in Step 2 ([line 424](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/create-listing.tsx#L424)), but `<BatchInspectionSlotModal />` is never mounted in `create-listing.tsx`. Furthermore, during Step 2 of creating a brand-new listing, the property has not been `POST`ed yet (unless in edit mode where `editPropertyId` exists), so `propertyId` is only assigned after `POST /properties` succeeds in Step 3.
- **Implementation Steps**:
  1. Mount `<BatchInspectionSlotModal />` in [`src/app/(app)/property/create-listing.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/create-listing.tsx).
  2. When `isEditMode && editPropertyId` is present, allow `<BatchInspectionSlotModal propertyId={editPropertyId} />` to submit immediately in Step 2.
  3. When creating a new listing (no `propertyId` yet), allow the modal in Step 2 to capture the draft batch slot configuration (`BatchInspectionSlotPayload`), set `slotConfigured = true`, and automatically execute `createBatchSlots({ propertyId: createdId, payload: draftBatchSlots })` inside [`useCreateListing.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useCreateListing.ts#L818) immediately after `POST /properties` returns `createdId`.
- **Required Request/Response Mapping**:
  - `POST /properties/:id/inspection-slots/batch` body: `{ start_date, end_date, exclude_weekends, days_of_week?, start_time, end_time, slot_duration_minutes, break_duration_minutes }`.
- **Expected Error Handling**:
  - If `POST /properties` succeeds but the follow-up `POST /properties/:id/inspection-slots/batch` fails, still navigate to the created listing and alert the landlord that inspection slots can be retried from My Listings.
- **Acceptance Criteria**:
  - Tapping `"Configure Inspection Slots"` in Step 2 of `create-listing.tsx` opens the batch configuration modal and applies the slots upon publishing (or immediately in edit mode).
- **Recommended Regression Tests**:
  - Test draft slot queueing during new listing creation and immediate execution in edit mode.
- **Backend Dependency or Clarification**: None.

---

### T25 — Wire `useGetTenantApplicationByIdQuery` in `ManageApplicationModal` & Notification Deep Links

- **Task ID**: `T25`
- **Task Title**: Wire `useGetTenantApplicationByIdQuery` in `ManageApplicationModal` & Notification Deep Links
- **Priority**: **P2**
- **Feature Area**: Tenant Tenancy Applications
- **New or Modified Postman Endpoint**: `GET /tenant/applications/:id` (`NEW` in Oct 27 snapshot)
- **Current Mobile Implementation Status**: Service-Only (Declared in [`src/services/tenantApi.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/tenantApi.ts#L36-L39), unused by any hook or screen)
- **Exact Affected Files**:
  - [`src/components/property/details/ManageApplicationModal.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/property/details/ManageApplicationModal.tsx)
  - [`src/app/(app)/notification/[id].tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/notification/[id].tsx)
- **Problem or Opportunity**:
  - `useGetTenantApplicationByIdQuery` is exported in `src/services/tenantApi.ts` but never called. Wiring it in `ManageApplicationModal` (when `applicationId` is present) and in `notification/[id].tsx` (for tenancy application status notifications) ensures fresh `status`, `rejection_reason`, and `reviewed_at` fields without requiring a full list scan.
- **Implementation Steps**:
  1. Call `useGetTenantApplicationByIdQuery(applicationId, { skip: !visible || !applicationId })` in `ManageApplicationModal.tsx` to display up-to-date `status`, `notes`, `rejection_reason`, and `reviewed_at`.
  2. In `src/app/(app)/notification/[id].tsx`, if a notification's `data.application_id` or `data.tenancy_application_id` is present, fetch `useGetTenantApplicationByIdQuery` to display the application summary and link to the property.
- **Required Request/Response Mapping**:
  - `GET /tenant/applications/:id` → `data` (`id`, `property_id`, `property_title`, `property_address`, `status`, `proposed_move_in_date`, `lease_duration_months`, `offered_rent`, `notes`, `rejection_reason`, `reviewed_at`).
- **Expected Error Handling**:
  - Gracefully fall back to cached list data if `GET /tenant/applications/:id` returns `404`.
- **Acceptance Criteria**:
  - `GET /tenant/applications/:id` is actively used to hydrate single-application details and status updates.
- **Recommended Regression Tests**:
  - Test response normalization for `GET /tenant/applications/:id`.
- **Backend Dependency or Clarification**: None.

---

## Category D — Backend Clarification Required

### T26 — Wire Quick Notice to Vacate (`POST /documents/final-notice-to-vacate`) Once Request Schema Is Confirmed

- **Task ID**: `T26`
- **Task Title**: Wire Quick Notice to Vacate (`POST /documents/final-notice-to-vacate`) Once Request Schema Is Confirmed
- **Priority**: **P1** *(Blocked on Backend Clarification)*
- **Feature Area**: Document Vault — Quick Notice to Vacate
- **New or Modified Postman Endpoint**: `POST /documents/final-notice-to-vacate` (`NEW` in Nov 06 `TapRent.postman_collection.json`)
- **Current Mobile Implementation Status**: Mocked UI only ([`src/app/(app)/profile/portal.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/portal.tsx#L298-L335) uses `setTimeout(..., 900)`)
- **Exact Affected Files**:
  - `src/types/documents.ts`
  - `src/services/documentsApi.ts`
  - [`src/app/(app)/profile/portal.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/portal.tsx#L195-L335)
- **Problem or Opportunity**:
  - `POST /documents/final-notice-to-vacate` was added under `Document Vault Generator / Quick Notice`, and `LEGAL PRACTITIONER` endpoints #5 and #6 describe vetting and stamping statutory Notices to Vacate (including checking arrears descriptions and transitioning status from `pending_legal_review` to `issued` or `changes_requested`).
  - However, the Postman node `Notice For Tenant To Vacate` was exported with **no request body**, **no markdown documentation**, and only a `401 - Unauthorized` saved response.
- **Implementation Steps**:
  1. Obtain the exact JSON request schema and `201 Created` response payload for `POST /documents/final-notice-to-vacate` from the backend developer.
  2. Add `issueFinalNoticeToVacate` mutation to `src/services/documentsApi.ts`.
  3. Update Tab 3 (`"notice"`) in [`src/app/(app)/profile/portal.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/portal.tsx) to submit the real payload and show its legal review status (`pending_legal_review` → `issued` / `changes_requested`).
- **Required Request/Response Mapping**:
  - Pending backend confirmation (likely `tenancy_id`, `property_id`, `tenant_id`, `vacate_date`, `reason` / `arrears_description`, `jurisdiction_state`).
- **Expected Error Handling**:
  - Handle `400`, `401`, `403`, and `404` responses.
- **Acceptance Criteria**:
  - Submitting a Notice to Vacate in `portal.tsx` creates a real document record that enters `GET /legal/review-queue` for lawyer vetting.
- **Recommended Regression Tests**:
  - Add contract validation test once schema is provided.
- **Backend Dependency or Clarification**:
  - **Clarification Needed**: Request body fields (required vs. optional) and `201 Created` response example for `POST /documents/final-notice-to-vacate`.

---

### T27 — Enable `legal_practitioner` in Role Switcher (`POST /user/switch-role`) Once Persona Switching Is Confirmed

- **Task ID**: `T27`
- **Task Title**: Enable `legal_practitioner` in Role Switcher (`POST /user/switch-role`) Once Persona Switching Is Confirmed
- **Priority**: **P2** *(Blocked on Backend Clarification)*
- **Feature Area**: Multi-Persona Role Switching
- **New or Modified Postman Endpoint**: `POST /user/switch-role`, `GET /user/profile`
- **Current Mobile Implementation Status**: `switch-type.tsx` only lists 4 roles (`Tenant`, `Landlord`, `Agent`, `Service Provider`)
- **Exact Affected Files**:
  - [`src/app/(app)/profile/switch-type.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/switch-type.tsx#L87-L116)
  - [`src/types/authApi.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/types/authApi.ts#L19-L36)
- **Problem or Opportunity**:
  - While `POST /auth/register` now documents `legal_practitioner`, `POST /user/switch-role` and `GET /user/profile` (`personas` object: `has_agent_profile`, `has_landlord_profile`, `has_service_provider_profile`, `has_tenant_profile`) were not updated in Postman to show whether `role: "legal_practitioner"` and `has_legal_practitioner_profile` are supported for persona switching.
- **Implementation Steps**:
  1. Confirm with backend whether `POST /user/switch-role` accepts `{"role": "legal_practitioner"}` and whether `GET /user/profile` includes `has_legal_practitioner_profile` in `personas`.
  2. If supported, add `Legal Practitioner` to `ROLES` in [`src/app/(app)/profile/switch-type.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/switch-type.tsx#L87-L116) and route first-time switches to `/profile/legal-profile` onboarding.
- **Required Request/Response Mapping**:
  - `POST /user/switch-role` body: `{ role: "legal_practitioner" }`.
- **Expected Error Handling**:
  - Handle `400`/`403` if the backend restricts switching into `legal_practitioner` without NBA verification.
- **Acceptance Criteria**:
  - Role switching behavior for `legal_practitioner` matches backend rules without causing `400 Bad Request` errors.
- **Recommended Regression Tests**:
  - Test `switchRole` payload mapping and persona flag detection.
- **Backend Dependency or Clarification**:
  - **Clarification Needed**: Can an existing user switch into `legal_practitioner` via `POST /user/switch-role`, or must `legal_practitioner` accounts be registered dedicatedly via `POST /auth/register`?

---

### T28 — Align Legal Review Detail & Approval `200 OK` Response Models After Backend Adds Saved Examples

- **Task ID**: `T28`
- **Task Title**: Align Legal Review Detail & Approval `200 OK` Response Models After Backend Adds Saved Examples
- **Priority**: **P2** *(Blocked on Backend Clarification)*
- **Feature Area**: Legal Practitioner Document Vetting
- **New or Modified Postman Endpoint**:
  - `GET /legal/review-queue` (`NEW` — saved example has empty `queue: []`)
  - `GET /legal/documents/:id/review` (`NEW` — only `404` saved example)
  - `POST /legal/documents/:id/approve` (`NEW` — only `400` saved example)
  - `POST /legal/documents/:id/disapprove` (`NEW` — only `409` saved example)
- **Current Mobile Implementation Status**: Not Integrated
- **Exact Affected Files**:
  - `src/types/legal.ts`
  - `src/services/legalApi.ts`
  - `src/components/legal/LegalReviewDetailModal.tsx`
- **Problem or Opportunity**:
  - In `TapRent.postman_collection.json`, `GET /legal/review-queue` only shows an empty `queue: []`, and `GET /legal/documents/:id/review`, `POST /legal/documents/:id/approve`, and `POST /legal/documents/:id/disapprove` only include error responses (`404`, `400`, `409`).
- **Implementation Steps**:
  1. Request non-empty `200 OK` saved response examples from the backend team for `GET /legal/review-queue`, `GET /legal/documents/:id/review`, `POST /legal/documents/:id/approve`, and `POST /legal/documents/:id/disapprove`.
  2. Tighten TypeScript interfaces in `src/types/legal.ts` for queue items and review audit history entries.
- **Required Request/Response Mapping**:
  - Exact field names of `data.queue[]` items and `data.audit_history[]` on `GET /legal/documents/:id/review`.
- **Expected Error Handling**:
  - Maintain defensive optional chaining until schemas are locked.
- **Acceptance Criteria**:
  - Strict TypeScript interfaces match live `200 OK` payloads for all 4 legal review endpoints.
- **Recommended Regression Tests**:
  - Add response normalization unit tests using the official `200 OK` examples once provided.
- **Backend Dependency or Clarification**:
  - **Clarification Needed**: Provide `200 OK` response examples for `GET /legal/review-queue` (non-empty), `GET /legal/documents/:id/review`, `POST /legal/documents/:id/approve`, and `POST /legal/documents/:id/disapprove`.

