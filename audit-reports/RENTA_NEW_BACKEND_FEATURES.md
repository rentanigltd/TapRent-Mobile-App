# RENTA MOBILE — NEW BACKEND FEATURES & BLOCKED FEATURE RE-EVALUATION

**Audit Date:** 2026-11-06  
**Collection Analyzed:** [TapRent.postman_collection.json](file:///Users/macbook/devs/RENTA-MOBILE-APP/TapRent.postman_collection.json) (`SHA-256: 7a5efa9c...`)  

---

## 1. Newly Documented Backend Capabilities

Across the Oct 27 (`89b14ee`) and Nov 06 (`TapRent.postman_collection.json`) Postman updates, **6 major backend feature domains** (comprising **17 new mobile contracts** and **5 modified mobile contracts**) have been documented:

### Capability 1: Document Vault & Automated Legal/Tenancy Document Generator (NEW in Nov 06 — 8 Contracts)
The backend now provides a cryptographic Document Vault (`DOC-2026-*`) with server-side PDF/HTML generation, SHA-256 verification hashes (`verification_hash`), role-scoped listing, and email delivery:

- **Vault Listing & Retrieval**:
  - `GET /documents` — Paginated, filterable (`?document_type=rent_receipt|property_inventory&page=1&limit=20`) list of vaulted documents. Tenants receive documents issued to them; Landlords/Agents receive documents they issued.
  - `GET /documents/:id` — Full metadata, structured `content` JSON, `verification_hash`, and `download_url`.
  - `GET /documents/:id/html` — Standalone printable HTML document view (`Content-Type: text/html`) with TapRent branding and digital audit trail.
  - `GET /documents/:id/pdf` — Binary PDF download stream for any vaulted document the caller is authorized to access.
- **Rent Receipt Issuance (`POST /documents/rent-receipt`)**:
  - Available to Landlords and assigned Agents (`403` otherwise).
  - **Mode 1 (Tenancy-linked)**: Supply `tenancy_id` + `payment_method` (`bank_transfer` | `card` | `cash` | `check` | `other`). The backend automatically populates tenant, property, landlord, and rent period details, with optional overrides (`unit_number`, `company_name`, `payment_date`, `payment_reference`, `amount_paid`, `amount_applied_to`, `outstanding_balance`, `send_email`).
  - **Mode 2 (Offline/Manual)**: Omit `tenancy_id` and supply `property_id`, `recipient_tenant_id`, `tenant_name`, `rental_property_address`, `landlord_name`, `period_start`, `period_end`, `payment_date`, `payment_method`, and `amount_paid`.
  - Automatically computes `amount_in_words` (e.g., `"Two Million, Five Hundred Thousand Naira Only"`), assigns a sequential receipt number (`DOC-2026-RR-0001`), and optionally emails the PDF receipt to the tenant.
- **Property Condition & Inventory Checklist Generation (`POST /documents/property-inventory` & `GET /documents/property-inventory/blank-pdf`)**:
  - Generates a comprehensive 8-section, 40-item move-in/move-out condition checklist (`DOC-2026-INV-0001`: Living/Dining, Kitchen, Master Bedroom, Other Bedrooms, Bathrooms, Electrical/Plumbing, Exterior/Compound, Keys & Access Devices).
  - Supports pre-filled generation linked to a `tenancy_id` (`is_blank: false`) or blank template generation (`is_blank: true`), plus direct PDF download via `GET /documents/property-inventory/blank-pdf`.
- **Quick Notice to Vacate (`POST /documents/final-notice-to-vacate`)**:
  - Endpoint exists under `Document Vault Generator / Quick Notice`, designed to feed into the Legal Practitioner vetting queue (`pending_legal_review`), though its request body and `201` response example were omitted from the Postman export.

---

### Capability 2: Legal Practitioner Persona & NBA Document Vetting Workflow (NEW in Nov 06 — 6 Contracts + 1 Modified)
A new 5th user persona (`legal_practitioner`) has been introduced on the backend to vet, stamp, and certify statutory tenancy notices (such as Notices to Vacate under the Lagos State Tenancy Law 2011):

- **Registration**:
  - `POST /auth/register` now documents `legal_practitioner` as a valid `role` alongside `tenant`, `landlord`, `service_provider`, and `agent`.
- **Lawyer Onboarding & NBA Credentials (`GET /legal/profile`, `PUT /legal/profile`)**:
  - Stores `full_name`, `law_firm`, `bar_number` (Supreme Court Enrolment Number, e.g., `SCN123456`), `jurisdiction_state`, `office_address`, `phone_number`, `signature_url`, `stamp_seal_url`, and `is_verified`.
  - Requires email/phone verification (`403 Account verification required` if unverified).
- **Platform-Wide Legal Review Queue & One-Click NBA Stamping**:
  - `GET /legal/review-queue?page=1&limit=20&status=pending_legal_review&jurisdiction=Lagos` — Lists legal notices awaiting lawyer review.
  - `GET /legal/documents/:id/review` — Retrieves the full document payload and audit history of prior reviews/disapprovals.
  - `POST /legal/documents/:id/approve` — Submits `{ "action": "approved", "notes": "..." }`, applies the lawyer's verified NBA stamp & seal, transitions document status to `"issued"`, and dispatches the court-ready PDF to the tenant via email and portal.
  - `POST /legal/documents/:id/disapprove` — Submits `{ "action": "disapproved", "notes": "..." }`, transitioning the document to `"changes_requested"` so the issuing landlord can revise it.

---

### Capability 3: Paid Property Inspections & Paystack Payment Verification (Added Oct 27, Retained Nov 06 — 1 New + 3 Modified Contracts)
- **Listing Inspection Fee**: `POST /properties` (and `PATCH /properties/:id`) accepts `"inspection_fee": 5000`.
- **Paystack Checkout Initialization**: When a tenant books an inspection (`POST /properties/:id/inspections`) on a property with `inspection_fee > 0`, the backend creates the booking with `status: "pending"` and `payment_status: "pending_payment"`, returning a Paystack `authorization_url` and `payment_reference` (`INS_...`).
- **Payment Verification**: `POST /inspections/:id/verify-payment` verifies the Paystack transaction and transitions the booking to `status: "confirmed"` and `payment_status: "paid"`.
- **Tenant Booking Payment Status**: `GET /inspections` returns `inspection_fee`, `payment_status` (`"free"` | `"pending_payment"` | `"paid"`), and `payment_reference` on each booking.
- **Mobile Status**: Integrated during T15 across [`src/services/inspectionApi.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/inspectionApi.ts#L153-L164), [`src/hooks/usePropertyBooking.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/usePropertyBooking.ts#L295-L395), and [`src/hooks/useCalendar.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useCalendar.ts#L281-L300).

---

### Capability 4: Tenancy Application Detail Lookup & Withdrawal (Added Oct 27, Retained Nov 06 — 2 New Contracts)
- **Single Application Lookup**: `GET /tenant/applications/:id` fetches a specific tenancy application by UUID.
- **Tenant Withdrawal**: `POST /properties/:id/apply/cancel` (where `:id` is `{{tenancy_application_id}}`) allows a tenant to withdraw a pending application with an optional `{ "reason": "..." }`, transitioning `status` to `"withdrawn"`.
- **Mobile Status**: `POST /properties/:id/apply/cancel` is integrated in [`src/hooks/usePropertyDetails.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/usePropertyDetails.ts#L450-L525) and [`ManageApplicationModal.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/property/details/ManageApplicationModal.tsx). `GET /tenant/applications/:id` is declared in [`src/services/tenantApi.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/tenantApi.ts#L36-L39) but not yet called by any screen.

---

### Capability 5: Multi-Day Batch Inspection Slot Creation (Modified Oct 27, Retained Nov 06 — 1 Modified Contract)
- `POST /properties/:id/inspection-slots/batch` generates daily recurring slots across a date range (`start_date` to `end_date`, up to 60 days) with `exclude_weekends`, `days_of_week`, `start_time`, `end_time`, `slot_duration_minutes`, and `break_duration_minutes`.
- **Mobile Status**: Integrated on existing listings via [`BatchInspectionSlotModal.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/landlord/BatchInspectionSlotModal.tsx) (`my-listings.tsx`), but still disconnected on [`src/app/(app)/property/create-listing.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/create-listing.tsx#L23-L24).

---

### Capability 6: Free Property Listing Limit Enforcement (`POST /properties` 403 Error)
- `POST /properties` now documents `403 Forbidden`: `{"error": "free property listing limit reached; upgrade to a listing subscription to publish more properties", "success": false}`.
- **Mobile Status**: Not yet handled properly in [`src/hooks/useCreateListing.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useCreateListing.ts#L907-L916) (currently swallows `err.data.error` and displays a generic error message).

---

## 2. Phase 4 Re-Evaluation of Previously Blocked Features (Items 1–16 + New Discoveries)

> [!IMPORTANT]
> Per audit rules, a Postman contract represents **API documentation**, not runtime proof that the deployed staging/production backend works without defects. Classifications below reflect documented contract availability in [TapRent.postman_collection.json](file:///Users/macbook/devs/RENTA-MOBILE-APP/TapRent.postman_collection.json).

| # | Previously Blocked / Audited Feature | Classification | Postman Contract Evidence & Mobile Status |
| :-: | :--- | :--- | :--- |
| **1** | **Multi-unit property inventory and available-unit tracking** | **STILL NO DOCUMENTED CONTRACT** | `POST /properties` and `PATCH /properties/:id` still have no `total_units` or `available_units` fields. However, note that `POST /documents/rent-receipt` and `POST /documents/property-inventory` now accept an optional `"unit_number"` string (e.g., `"Apt 4B"`, `"Flat 2B"`) for document generation. Full multi-unit inventory tracking on properties remains undocumented. |
| **2** | **Property revalidation and listing expiry** | **STILL NO DOCUMENTED CONTRACT** | No `/properties/:id/revalidate` endpoint, no `expires_at` / `revalidated_at` fields on property objects, and no `PATCH /properties/:id/unpublish` contract exist in `TapRent.postman_collection.json`. |
| **3** | **Tenant pending-application cancellation** | **NOW SUPPORTED BY POSTMAN CONTRACT** | `POST /properties/:id/apply/cancel` (where `:id` is `{{tenancy_application_id}}`) and `GET /tenant/applications/:id` are documented under `TENANT / TENANCY`. **Integrated in mobile** during T12 (`src/services/tenantApi.ts:41-52`, `src/hooks/usePropertyDetails.ts:450-525`, `ManageApplicationModal.tsx`). |
| **4** | **Service-provider directory and provider search** | **STILL NO DOCUMENTED CONTRACT** | `DIRECTORY (PUBLIC)` still contains only `GET /directory/agents` and `GET /directory/landlords`. No `GET /directory/service-providers` endpoint exists in Postman. |
| **5** | **Agent/landlord coverage areas** | **NOW SUPPORTED BY POSTMAN CONTRACT** | `GET /directory/agents` (`coverage_areas: string[]`, `?state=...&area=...`) and `GET /directory/landlords` (`properties_locations: string[]`, `?state=...&lga=...`) are documented and integrated in `src/services/directoryApi.ts` and `src/hooks/useAgentDirectory.ts`. |
| **6** | **Tenant invitation generation and validation** | **NOW SUPPORTED BY POSTMAN CONTRACT** | Documented under `TENANT INVITATIONS`: `POST /landlord/invitations`, `GET /landlord/invitations`, `DELETE /landlord/invitations/:id`, `GET /invitations/validate?token=...`, and `POST /invitations/accept`. Integrated in `src/services/landlordApi.ts`, `src/app/(app)/profile/tenant-invitations.tsx`, and `src/app/(app)/invitation/accept.tsx`. |
| **7** | **Inspection payment, escrow, and transaction confirmation** | **PARTIALLY SUPPORTED** | **Supported**: Paid inspection fee (`inspection_fee`), Paystack checkout (`POST /properties/:id/inspections` → `authorization_url`), payment verification (`POST /inspections/:id/verify-payment`), dual attendance confirmation (`PATCH /inspections/:id/confirm-tenant`, `PATCH /inspections/:id/confirm-host`), and inventory log (`POST /inspections/:id/inventory-log`) are all documented and integrated.<br>**Not Supported**: Explicit wallet-based inspection escrow hold/release/refund endpoints are not documented; inspection payment uses direct Paystack checkout (`INS_...`). |
| **8** | **Referral points redemption and balance deduction** | **STILL NO DOCUMENTED CONTRACT** | `REFERRALS` still contains only `GET /referrals/me`, `GET /referrals/history`, and `POST /referrals/validate-code`. No `POST /referrals/redeem` endpoint exists in Postman. |
| **9** | **Push notification token registration and delivery** | **NOW SUPPORTED BY POSTMAN CONTRACT** | `POST /notifications/device` (`{ token, device_type }`) and `DELETE /notifications/device` (`{ token }`) are documented under `NOTIFICATIONS` and integrated in `src/services/notificationsApi.ts` and `src/utils/pushNotifications.ts` (subject to physical device + EAS project ID runtime availability). |
| **10** | **Longer Boost plans and boost-credit consumption** | **PARTIALLY SUPPORTED** | `GET /boosts/plans`, `POST /properties/:id/boost`, `GET /properties/:id/boosts`, and `POST /boosts/:id/cancel` are documented (`Starter Boost` 7d, `Pro Boost` 14d, `Premium Boost` 30d). Still no multi-month/annual boost plans and no endpoint to consume subscription `boost_credits_remaining` without Paystack checkout. |
| **11** | **Name-change restrictions and account reactivation/email reuse** | **PARTIALLY SUPPORTED** | `PATCH /user/profile` updates `full_name` without a documented 2-change cooldown counter in the response schema. Self-service account reactivation after `DELETE /user/account` is still not documented (`POST /admin/users/:id/restore` is admin-only). |
| **12** | **Inspection cancellation, calendar record hiding, and deletion** | **PARTIALLY SUPPORTED** | `PATCH /inspections/:id/cancel`, `PATCH /inspections/:id/status` (including `no_show`), `PATCH /inspections/:id/reschedule`, and `DELETE /properties/:id/inspection-slots/:slotId` (for unbooked slots) are documented and integrated. There is still no `DELETE /inspections/:id` endpoint to permanently hide/delete a historical booking record on the server. |
| **13** | **Job deletion/archive and service-ticket lifecycle** | **PARTIALLY SUPPORTED** | Full ticket & job lifecycle is documented (`POST /tenant/tickets`, `POST /landlord/tickets/:id/approve`, `POST /landlord/tickets/:id/reject`, `POST /jobs`, `PATCH /jobs/:id`, `POST /jobs/:id/quotes`, `POST /jobs/:id/quotes/:quoteId/accept`, `POST /jobs/:id/quotes/:quoteId/reject`, `POST /jobs/:id/complete`). However, `DELETE /admin/jobs/:id` is admin-only; landlords/tenants can only cancel jobs via `PATCH /jobs/:id` (`status: "cancelled"`), not delete/archive them. |
| **14** | **Property inspection fee fields** | **NOW SUPPORTED BY POSTMAN CONTRACT** | `inspection_fee` is documented on `POST /properties` (all 5 category examples), `POST /properties/:id/inspections`, and `GET /inspections`. Integrated in `src/types/property.ts`, `src/hooks/useCreateListing.ts`, `src/hooks/usePropertyBooking.ts`, and `src/hooks/useCalendar.ts` (with a minor local Redux dispatch omission on create). |
| **15** | **Match-alert premium filters and entitlements** | **NOW SUPPORTED BY POSTMAN CONTRACT** | `GET /tenant/match-alerts`, `POST /tenant/match-alerts` (Free vs. Subscriber tier filters + `403` limit error), `DELETE /tenant/match-alerts/:id`, and `GET /tenant/match-alerts/filter-options?listing_type=...` are documented and integrated in `src/services/matchAlertApi.ts` and `src/components/home/MatchAlertModal.tsx`. |
| **16a** | **NEW DISCOVERY: Document Vault & Rent Receipt / Inventory Checklist Generation** | **NOW SUPPORTED BY POSTMAN CONTRACT** *(7 of 8 contracts complete; 1 needs clarification)* | `GET /documents`, `GET /documents/:id`, `GET /documents/:id/html`, `GET /documents/:id/pdf`, `GET /documents/property-inventory/blank-pdf`, `POST /documents/property-inventory`, and `POST /documents/rent-receipt` are fully documented with request/response examples. `POST /documents/final-notice-to-vacate` requires backend clarification for its request body schema. **None of these 8 endpoints are wired in mobile code yet** (`portal.tsx` and `DocumentVaultList.tsx` currently use local/mock state). |
| **16b** | **NEW DISCOVERY: Legal Practitioner Persona & Document Vetting Workflow** | **REQUIRES BACKEND CLARIFICATION** *(Profile & Queue documented; Role Switch & 200 OK Review/Stamp schemas incomplete)* | `POST /auth/register` (`role: "legal_practitioner"`), `GET /legal/profile`, `PUT /legal/profile`, `GET /legal/review-queue`, `GET /legal/documents/:id/review`, `POST /legal/documents/:id/approve`, and `POST /legal/documents/:id/disapprove` are newly added. Profile onboarding and queue listing can be built now, but `POST /user/switch-role` support for `legal_practitioner` and `200 OK` response schemas for `/legal/documents/:id/review` and `/approve` need backend confirmation. |

