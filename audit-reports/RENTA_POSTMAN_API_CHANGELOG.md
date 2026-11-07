# RENTA MOBILE — POSTMAN API CHANGELOG

**Audit Date:** 2026-11-06  
**Repository:** `/Users/macbook/devs/RENTA-MOBILE-APP`  
**Audit Scope:** Read-Only Postman JSON-to-JSON Contract Comparison & Codebase Alignment  

---

## 1. Collection Identifiers & Baseline Snapshots

Three verifiable Postman collection snapshots exist in the repository's Git history, enabling an exact JSON-to-JSON contract diff from both the original pre-T01–T15 audit baseline and the intermediate post-T01–T15 snapshot to the latest exported collection:

| Metric | Snapshot A: Initial Audit Baseline | Snapshot B: Intermediate Post-T01–T15 | Snapshot C: Latest Export (`HEAD`) |
| :--- | :--- | :--- | :--- |
| **Git Reference** | `d3483bb:Renta.postman_collection.json` (2026-10-26) | `89b14ee:Renta.postman_collection.json` (2026-10-27) | [TapRent.postman_collection.json](file:///Users/macbook/devs/RENTA-MOBILE-APP/TapRent.postman_collection.json) (`9d89e10`, 2026-11-06) |
| **Filename** | `Renta.postman_collection.json` | `Renta.postman_collection.json` | `TapRent.postman_collection.json` |
| **Collection Name (`info.name`)** | `Renta` | `Renta` | `TapRent` |
| **Postman ID (`_postman_id`)** | `c7dbbdd5-c0fb-4195-bcea-3eb3d73df5b5` | `c7dbbdd5-c0fb-4195-bcea-3eb3d73df5b5` | `c7dbbdd5-c0fb-4195-bcea-3eb3d73df5b5` |
| **Exporter ID (`_exporter_id`)** | `57962143` | `57962143` | `57962143` |
| **Schema Version** | `v2.1.0` | `v2.1.0` | `v2.1.0` |
| **File Size (Bytes)** | `1,386,206` bytes | `1,438,442` bytes | `1,545,217` bytes |
| **SHA-256 Hash** | `10b3dfa78e5dd04ac109d53383ab5fe6c7af69781ada04e5db191be72b2a1fcc` | `d56c05941f8735ab3f268b643455db56ffd2481f735474edd4f91894571fd2fe` | `7a5efa9c45a77edec6a128498623de55d467ffefc3aa38c4b18a48981fb45fdd` |
| **Total Request Nodes** | **187** | **190** | **205** |
| **Collection Variables** | 39 variables | 40 variables (`+tenancy_application_id`) | 43 variables (`+tenant_id`, `+document_id`, `+GENERATED_DOC_ID`) |

---

## 2. Comparison Methodology

1. **Recursive Request Extraction**: Every nested `item[]` leaf with a `request` object was traversed across all three collection JSON trees.
2. **Path Normalization**:
   - Stripped `{{apiUrl}}` / `{{baseUrl}}` prefixes and query strings.
   - Normalized Postman path variables (`{{propertyId}}`, `{{property_id}}`, `{{booking_id}}`, `{{inspection_id}}`, `{{tenancy_application_id}}`, `{{document_id}}`, `{{GENERATED_DOC_ID}}`, `{{documentId}}`, `:id`, `:propertyId`, etc.) and literal sample UUIDs/IDs into canonical `:id` or `:slug` parameters so duplicate example nodes map to a single `(METHOD, normalized_path)` contract key.
3. **Strict Scope Classification**:
   - **Admin-Only (Excluded)**: Any request inside the top-level `ADMIN` folder or whose normalized path begins with `/admin`.
   - **Ambiguous / Infrastructure (Excluded from Mobile Metrics)**: Server-to-server webhooks (`POST /webhooks/paystack`), health checks (`GET /health`), and unreferenced billing routes (`GET /billing/subscriptions`).
   - **Mobile-Facing (Included)**: All remaining tenant, landlord, agent, service provider, legal practitioner, shared auth, property, inspection, document vault, notification, messaging, wallet, boost, directory, and referral contracts.
4. **Substantive vs. Cosmetic Diffing**: Endpoints whose only changes were folder casing, request node titles, query parameter ordering, commented-out JSON lines, or sample Faker strings (`{{$randomAbstractImage}}`) are recorded separately as cosmetic/example-only changes and classified as **UNCHANGED** contracts.

---

## 3. Endpoint Count Reconciliation

| Category | Oct 26 Baseline (`d3483bb`) | Oct 27 Post-T01–T15 (`89b14ee`) | Nov 06 Latest (`TapRent`) | Delta (Oct 26 → Nov 06) | Delta (Oct 27 → Nov 06) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Total Postman Request Nodes** | **187** | **190** | **205** | **+18 nodes** (+19 added, -1 duplicate merged) | **+15 nodes** |
| └─ Admin-Only Request Nodes *(Excluded)* | 32 *(30 unique + 1 blank)* | 32 *(30 unique + 1 blank)* | 32 *(30 unique + 1 blank)* | 0 | 0 |
| └─ Ambiguous / Infra Nodes *(Excluded)* | 3 *(3 unique)* | 3 *(3 unique)* | 3 *(3 unique)* | 0 | 0 |
| └─ **Mobile-Relevant Request Nodes** | **152** | **155** | **170** | **+18 nodes** | **+15 nodes** |
| **Unique Mobile API Contracts `(METHOD, path)`** | **137** | **140** | **154** | **+17 unique contracts** | **+14 unique contracts** |

### Breakdown of Duplicate Mobile Request Nodes in `TapRent.postman_collection.json` (170 Nodes → 154 Unique Contracts)
The 16 extra mobile request nodes represent multiple saved category/role examples for the same underlying HTTP contract:
- `POST /properties` — 5 nodes (`CREATE Apartment`, `CREATE Land`, `CREATE Commercial Property`, `CREATE Office Space`, `CREATE Warehouse`) → **1 contract** (+4 duplicate nodes)
- `PATCH /properties/:id` — 5 nodes (`Update Apartment`, `Update Land`, `Update Commercial Property`, `Update Office`, `Update Warehouse`) → **1 contract** (+4 duplicate nodes)
- `POST /properties/:id/reviews` — 2 nodes (`Submit Review`, `Create Property Review`) → **1 contract** (+1 duplicate node)
- `GET /properties/:id/reviews` — 2 nodes (`Get Property Reviews`, `List Property Reviews`) → **1 contract** (+1 duplicate node)
- `GET /properties/:id/inspection-slots` — 2 nodes (Host folder & Tenant folder) → **1 contract** (+1 duplicate node)
- `GET /inspections` — 2 nodes (`Get Inspections` in Host folder & `Get All Booked Inspections` in Tenant folder) → **1 contract** (+1 duplicate node)
- `GET /inspections/:id` — 2 nodes (`Get Inspection Details` in Host folder & `Get Inspection by ID` in Tenant folder) → **1 contract** (+1 duplicate node)
- `PATCH /inspections/:id/reschedule` — 2 nodes (Host folder & Tenant folder) → **1 contract** (+1 duplicate node)
- `PATCH /inspections/:id/cancel` — 2 nodes (Host folder & Tenant folder) → **1 contract** (+1 duplicate node)
- `GET /documents/:id/pdf` — 2 nodes (`Get Generated document by ID (PDF)` & `Download Doc PDF`) → **1 contract** (+1 duplicate node)

### Contract Classification Summary (Oct 26 Baseline → Nov 06 `TapRent`)
- **NEW Mobile Contracts**: **17** (3 added in Oct 27 snapshot and integrated during T01–T15; **14 brand-new** in Nov 06 `TapRent.postman_collection.json`)
- **MODIFIED Mobile Contracts (Substantive)**: **5** (4 modified in Oct 27 snapshot; **1 modified** in Nov 06 `TapRent.postman_collection.json`)
- **UNCHANGED Mobile Contracts**: **132** (including 4 with cosmetic/example-only value edits)
- **REMOVED Mobile Contracts**: **0** (1 duplicate request node for `POST /properties/:id/inspection-slots/batch` was consolidated into the single remaining node)
- **RENAMED / MOVED Mobile Contracts**: **0** path/method renames (1 folder casing rename: `Notifications` → `NOTIFICATIONS`; collection renamed `Renta` → `TapRent`)
- **UNCERTAIN / Incomplete Contracts**: **1** (`POST /documents/final-notice-to-vacate` is present in `TapRent.postman_collection.json` as a new contract, and 3 `LEGAL PRACTITIONER` endpoints lack `200 OK` saved response bodies)

---

## 4. New Mobile Endpoint Inventory (17 Unique Contracts)

### 4.1 Added in Oct 27 Snapshot (`89b14ee`) — Tenancy Application & Inspection Payment Verification (3 Contracts)

| # | Method & Normalized Path | Postman Folder & Request Name | Auth | Params & Request Body | Saved Responses & Business Rules |
| :-: | :--- | :--- | :--- | :--- | :--- |
| **N01** | `GET /tenant/applications/:id` | `TENANT / TENANCY` → `Get Tenancy Application By ID` | Bearer (`{{accessToken}}`) | Path: `{{tenancy_application_id}}` | `200 - Success`: Returns `data` with `id`, `property_id`, `property_title`, `property_address`, `tenant_id`, `tenant_name`, `tenant_email`, `tenant_phone`, `landlord_id`, `status` (`"pending"` \| `"withdrawn"`), `proposed_move_in_date`, `lease_duration_months`, `offered_rent`, `notes`, `rejection_reason`, `reviewed_at`, `created_at`, `updated_at`. |
| **N02** | `POST /properties/:id/apply/cancel` | `TENANT / TENANCY` → `Cancel Tenancy Application By ID` | Bearer (`{{accessToken}}`) | Path: `{{tenancy_application_id}}` *(Note: path starts with `/properties/` but takes the application UUID)*<br>Body: `{ "reason": "found a different housing to meet my budget" }` (optional) | `200 - Success`: Transitions application `status` to `"withdrawn"` and stores `reason` in `rejection_reason`.<br>`400 - ALREADY CANCELLED`: `{"error": "tenancy application has already been cancelled", "success": false}`. |
| **N03** | `POST /inspections/:id/verify-payment` | `PROPERTY INSPECTIONS & BOOKINGS / Bookings / Inspection Booking (Tenants)` → `Verify Booking Payment` | Bearer (`{{accessToken}}`) | Path: `{{booking_id}}`<br>Body (optional): `{ "reference": "INS_..." }` or Query `?reference=INS_...` | Verifies Paystack payment for a `pending_payment` inspection booking and transitions `status` to `"confirmed"` and `payment_status` to `"paid"`.<br>Saved response: `400 - payment abandoned` (`{"error": "transaction verification failed: payment status is 'abandoned'", "success": false}`). Description also documents `200 OK` and `403 Forbidden`. |

---

### 4.2 Added in Nov 06 `TapRent.postman_collection.json` — Document Vault Generator (8 Unique Contracts / 9 Nodes)

| # | Method & Normalized Path | Postman Folder & Request Name | Auth | Params & Request Body | Saved Responses & Business Rules |
| :-: | :--- | :--- | :--- | :--- | :--- |
| **N04** | `GET /documents` | `Document Vault Generator` → `List Documents` | Bearer (`{{accessToken}}`) | Query (from description): `document_type` (e.g. `rent_receipt`, `property_inventory`), `page` (`1`), `limit` (`20`).<br>*(Warning: Postman node has a stray login body attached to GET; do not send body)* | Role-scoped list: Tenants see documents issued to them; Landlords/Agents see documents they issued.<br>`200 - SUCCESS`: `data: { documents: [...], pagination: { current_page, has_next, has_prev, per_page, total_pages, total_records } }`.<br>`200 - SUCCESS (EMPTY DATA)`: `documents: []`. |
| **N05** | `GET /documents/:id` | `Document Vault Generator` → `Get Document By ID` | Bearer (`{{accessToken}}`) | Path: `{{document_id}}` | `200 - SUccess`: Returns `data` with `id`, `document_type`, `document_number` (e.g. `DOC-2026-RR-0001`), `title`, `property_id`, `tenancy_id`, `issuer_id`, `recipient_id`, `content` (structured payload), `status` (`"issued"`), `verification_hash`, `download_url`, `created_at`, `updated_at`.<br>`403 - Forbidden`: `"You do not have permission to view this document"`.<br>`404 - Not Found`: `"Document not found"`. |
| **N06** | `GET /documents/:id/html` | `Document Vault Generator / Inventory checklist Generation` → `Get Generated document by ID (HTML)` | Bearer (`{{accessToken}}`) | Path: `{{GENERATED_DOC_ID}}` | `200 - SUccess` (`Content-Type: text/html; charset=utf-8`): Returns full standalone printable HTML document (`TapRent • Property Condition & Inventory Checklist`) with embedded verification hash and audit block. |
| **N07** | `GET /documents/:id/pdf` | 1. `Document Vault Generator / Inventory checklist Generation` → `Get Generated document by ID (PDF)` (`{{GENERATED_DOC_ID}}`)<br>2. `Document Vault Generator` → `Download Doc PDF` (`{{document_id}}`) | Bearer (`{{accessToken}}`) | Path: `{{GENERATED_DOC_ID}}` / `{{document_id}}` | Streams binary PDF file for the vaulted document.<br>`403 - FOrbidden`: `{"error": "You do not have permission to download this document", "success": false}`. |
| **N08** | `GET /documents/property-inventory/blank-pdf` | `Document Vault Generator / Inventory checklist Generation` → `Generate Blank Inspection Document` | Bearer (`{{accessToken}}`) | None | Direct binary PDF download of a blank printable Property Condition & Inventory Checklist template (`is_blank: true`). |
| **N09** | `POST /documents/property-inventory` | `Document Vault Generator / Inventory checklist Generation` → `Inventory checklist` | Bearer (`{{accessToken}}`) | Body:<br>`is_blank` (`boolean`, **required**),<br>`tenancy_id` (UUID, optional),<br>`property_id` (UUID, optional),<br>`tenant_id` (UUID, optional),<br>`property_address` (string, optional),<br>`unit_number` (string, optional),<br>`tenant_name` (string, optional),<br>`landlord_name` (string, optional),<br>`inspection_date` (`YYYY-MM-DD`, optional),<br>`inspection_type` (`"move_in"` \| `"move_out"`, optional) | Generates a vaulted Property Condition & Inventory Checklist (`DOC-2026-INV-XXXX`) with 8 standard sections and 40 checklist items.<br>`201 - Created`: Returns `data` with `id`, `document_type: "property_inventory"`, `document_number`, `title`, `content`, `status: "issued"`, `verification_hash`, `download_url`, `view_html_url`.<br>`401 - Unauthorized`: Missing token.<br>`403`: `"you are not authorized to generate an inventory checklist for this tenancy"`.<br>`404`: `"tenancy record not found"`. |
| **N10** | `POST /documents/rent-receipt` | `Document Vault Generator` → `Issue Reciept (LANDLORD \| AGENTS)` | Bearer (`{{accessToken}}`) | Supports **2 modes**:<br>**Mode 1 (Tenancy-linked)**: `{ tenancy_id, payment_method, unit_number?, company_name?, payment_date?, payment_reference?, amount_paid?, amount_applied_to?, outstanding_balance?, send_email? }`<br>**Mode 2 (Offline/Manual)**: Omit `tenancy_id`; pass `{ property_id, recipient_tenant_id, tenant_name, rental_property_address, landlord_name, period_start, period_end, payment_date, payment_method, amount_paid, ... }` | `payment_method` enum: `"bank_transfer"` \| `"card"` \| `"cash"` \| `"check"` \| `"other"`.<br>`amount_applied_to` enum: `"annual_rent"` \| `"other"`.<br>`201 - Created`: Returns `data` with `id`, `document_type: "rent_receipt"`, `document_number` (`DOC-2026-RR-XXXX`), `content` (`amount_paid`, `amount_in_words`, `issuer_role`, `verification_hash`, etc.), `download_url`.<br>`400`: `"invalid request payload"`.<br>`403`: `"Only landlords and agents can issue rent receipts"` or `"you can only issue rent receipts for properties you own or are assigned to as an agent"`. |
| **N11** | `POST /documents/final-notice-to-vacate` | `Document Vault Generator / Quick Notice` → `Notice For Tenant To Vacate` | Bearer (`{{accessToken}}`) | **Incomplete in Postman**: Exported with no request body and no description. | Only saved response is `401 - Unauthorized`. See Section 8 (Uncertainty & Limitations) and `LEGAL PRACTITIONER` workflow (`POST /legal/documents/:id/approve` & `/disapprove`), which vets notices to vacate. |

---

### 4.3 Added in Nov 06 `TapRent.postman_collection.json` — Legal Practitioner Role & Vetting Workflow (6 Unique Contracts)

| # | Method & Normalized Path | Postman Folder & Request Name | Auth | Params & Request Body | Saved Responses & Business Rules |
| :-: | :--- | :--- | :--- | :--- | :--- |
| **N12** | `GET /legal/profile` | `LEGAL PRACTITIONER` → `1. Get Legal Practitioner Profile` | Bearer (`{{lawyerToken}}`) | None | `200 - Success`: Returns `data` with `id`, `user_id`, `full_name`, `law_firm`, `bar_number` (e.g. `"SCN123456"`), `jurisdiction_state`, `office_address`, `phone_number`, `signature_url`, `stamp_seal_url`, `is_verified` (`boolean`), `created_at`, `updated_at`.<br>`404 - Not Found`: `"Legal practitioner profile not found"`. |
| **N13** | `PUT /legal/profile` | `LEGAL PRACTITIONER` → `2. Update / Onboard Legal Practitioner Profile` | Bearer (`{{lawyerToken}}`) | Body: `{ full_name, law_firm, bar_number, jurisdiction_state, office_address, phone_number, signature_url, stamp_seal_url }` | Creates or updates the lawyer's NBA credentials, digital signature URL, and official NBA stamp/seal URL.<br>`200 - Success`: `"Legal practitioner profile updated successfully"` + `data` profile object.<br>`403 - Account not fully verified`: `"Account verification required: please verify your email address or phone number to access this feature"`. |
| **N14** | `GET /legal/review-queue` | `LEGAL PRACTITIONER` → `3. View Open Legal Review Queue` | Bearer (`{{lawyerToken}}`) | Query: `page` (`1`), `limit` (`20`), `status` (`pending_legal_review`), `jurisdiction` (`Lagos`) | Lists all legal documents submitted across the platform awaiting lawyer vetting and stamping (`role: "legal_practitioner"` or `"admin"`).<br>`200 - Success`: `data: { pagination: { current_page, has_next, has_prev, per_page, total_pages, total_records }, queue: [...] }`. *(Saved example has `queue: []`)* |
| **N15** | `GET /legal/documents/:id/review` | `LEGAL PRACTITIONER` → `4. Get Document Review Details & Audit History` | Bearer (`{{lawyerToken}}`) | Path: `{{documentId}}` | Returns full document payload along with its complete audit history of lawyer reviews, approvals, and previous disapproval notes.<br>Saved response: `404 - Not Found` (`"Document not found"`). *(Missing `200 OK` saved example in Postman)* |
| **N16** | `POST /legal/documents/:id/approve` | `LEGAL PRACTITIONER` → `5. Approve Document & Stamp (One-Click)` | Bearer (`{{lawyerToken}}`) | Path: `{{documentId}}`<br>Body: `{ "action": "approved", "notes": "Vetted and certified in compliance with Section 16 of the Lagos State Tenancy Law 2011." }` | Applies the legal practitioner's verified NBA stamp & seal, inlines credentials, updates document status to `"issued"`, and dispatches the court-ready PDF to the tenant via email and portal.<br>Saved response: `400 - Not found` (`"document not found"`). *(Missing `200 OK` saved example in Postman)* |
| **N17** | `POST /legal/documents/:id/disapprove` | `LEGAL PRACTITIONER` → `6. Disapprove Document (Request Changes)` | Bearer (`{{lawyerToken}}`) | Path: `{{documentId}}`<br>Body: `{ "action": "disapproved", "notes": "The arrears description references disputed service charges. Please revise the claim to state only verified contractual rent arrears." }` | Rejects the notice with mandatory legal feedback. Document status transitions to `"changes_requested"` so the landlord can correct the defect.<br>Saved response: `409 - Already Reviewed` (`"This document has already been reviewed"`). |

---

## 5. Modified Mobile Endpoint Inventory (5 Substantive Changes + 4 Cosmetic Edits)

### 5.1 Substantively Modified Mobile Contracts (5 Contracts)

| # | Method & Normalized Path | Snapshot Changed | Exact Field-Level Contract Differences |
| :-: | :--- | :--- | :--- |
| **M01** | `POST /auth/register` | Nov 06 (`TapRent`) | **Request Body (`role` enum)**: Inline comment updated from `// tenant, landlord, service_provider, agent` to `// tenant, landlord, service_provider, agent, legal_practitioner` to support registering Legal Practitioner accounts. |
| **M02** | `POST /properties` | Oct 27 (`89b14ee`) & retained in Nov 06 | 1. **Request Body**: Added `"inspection_fee": 5000` (numeric Naira amount; `0` or omitted for free inspections) across all 5 category request nodes (`Apartment`, `Land`, `Commercial`, `Office`, `Warehouse`).<br>2. **Warehouse Status**: Changed sample `status` on `CREATE Warehouse` from `"lease"` to `"for_rent"`.<br>3. **New Saved Error Response (`403 Forbidden`)**: Added `403 - reached free tier limit posting` across all 5 nodes with payload `{"error": "free property listing limit reached; upgrade to a listing subscription to publish more properties", "success": false}`. |
| **M03** | `POST /properties/:id/inspection-slots/batch` | Oct 27 (`89b14ee`) & retained in Nov 06 | 1. **Duplicate Consolidation**: Removed duplicate node `Create Inspection Slots (Batch) (1)` and consolidated into `Create Inspection Slots (Batch)`.<br>2. **Request Body Schema**: Standardized on multi-day date-range batch generation (`start_date`, `end_date`, `exclude_weekends`, `days_of_week`, `start_time`, `end_time`, `slot_duration_minutes`, `break_duration_minutes`, max 60 days).<br>3. **Saved Response (`201 Created`)**: Returns `data: { count, start_date, end_date, total_days, slots: [...] }`. |
| **M04** | `POST /properties/:id/inspections` | Oct 27 (`89b14ee`) & retained in Nov 06 | **Saved Response (`200 - Success`)**: Updated when `property.inspection_fee > 0` to return `data: { authorization_url: "https://checkout.paystack.com/...", booking: { ..., status: "pending", inspection_fee: 5000, payment_status: "pending_payment", payment_reference: "INS_..." }, slot: {...} }`, plus `"message": "Inspection booked. Complete payment to confirm your slot."`. |
| **M05** | `GET /inspections` | Oct 27 (`89b14ee`) & retained in Nov 06 | **New Tenant Request Node & Response Fields**: Added `Get All Booked Inspections` under `Inspection Booking (Tenants)` returning `data.inspections[]` where each item's `booking` object includes `inspection_fee`, `payment_status` (`"free"` \| `"pending_payment"` \| `"paid"`), and `payment_reference`. |

### 5.2 Cosmetic / Example-Only Edits (Classified as UNCHANGED Contracts)

Per Phase 2 rules, the following 4 mobile endpoints (and 1 admin endpoint) are **not** counted as modified contracts because only dummy sample values or formatting changed:
1. `GET /properties` (`PROPERTIES (PUBLIC)` → `List Properties`): Query parameter keys are identical (`limit`, `listing_type`, `status`, `city`, `min_price`, `max_price`, `bedrooms`, `bathrooms`, `is_furnished`, `search`, `sort_by`, `page`, `state`), with only sample values tweaked (`limit`: `20` → `1`, `listing_type`: `warehouse` → `land`, `search`: `lekki+phase+1` → `office`).
2. `PATCH /user/profile` (`USER PROFILE` → `Update Profile`): Dummy `avatar_url` value changed from `{{$randomAbstractImage}}` to `{{avatar_url}}`.
3. `POST /auth/login` (`AUTH` → `Login`): Toggled which sample email line was commented out in the raw JSON example.
4. `POST /user/email/send-otp` (`USER PROFILE` → `Send Email Verification OTP`): Sample email changed from `opal94@yahoo.com` to `mertie2@yahoo.com`.
5. *(Admin — Excluded)* `GET /admin/users`: Sample `search` query param changed from `emeka` to `irechu`.

---

## 6. Removed, Consolidated & Renamed Inventory

- **Removed Mobile Contracts**: **0**. Every one of the 137 unique mobile contracts from the Oct 26 baseline (`d3483bb`) and 140 unique mobile contracts from the Oct 27 snapshot (`89b14ee`) remains present in `TapRent.postman_collection.json`.
- **Consolidated Request Nodes**: **1**. `PROPERTY INSPECTIONS & BOOKINGS /Inspection Slots/Create Inspection Slots (Batch) (1)` was removed in `89b14ee`, leaving the single canonical `Create Inspection Slots (Batch)` node (`POST /properties/:id/inspection-slots/batch`).
- **Renamed Collection / Folders**:
  - Collection name (`info.name`) and filename changed from `Renta` (`Renta.postman_collection.json`) to `TapRent` ([TapRent.postman_collection.json](file:///Users/macbook/devs/RENTA-MOBILE-APP/TapRent.postman_collection.json)). Generated HTML documents in the new Document Vault also carry `TapRent` branding (`<title>TapRent • Property Condition & Inventory Checklist...</title>`).
  - Top-level folder `Notifications` was uppercased to `NOTIFICATIONS` in `89b14ee` (all 5 child endpoints unchanged).

---

## 7. Admin & Infrastructure Exclusion Summary

### 7.1 Admin-Only Endpoints Excluded (32 Nodes / 30 Unique Contracts + 1 Blank Placeholder)
All 32 requests under the top-level `ADMIN` folder were audited and excluded from mobile metrics and roadmap tasks. Zero new admin contracts were added between Oct 26 and Nov 06:
- `GET /admin/analytics/dashboard`
- `GET /admin/users` (2 nodes)
- `GET /admin/users/:id`
- `PATCH /admin/users/:id/status`
- `DELETE /admin/users/:id`
- `POST /admin/users/:id/restore`
- `PATCH /admin/users/:id/role`
- `POST /admin/users/Create`
- `GET /admin/properties/stats`
- `GET /admin/properties`
- `GET /admin/properties/:id`
- `PATCH /admin/properties/:id/status`
- `PATCH /admin/properties/:id/verify`
- `PATCH /admin/properties/:id/feature`
- `DELETE /admin/properties/:id`
- `GET /admin/subscriptions`
- `POST /admin/subscriptions/grant`
- `POST /admin/subscriptions/:id/cancel`
- `GET /admin/transactions`
- `GET /admin/reviews`
- `GET /admin/reviews/:id`
- `DELETE /admin/reviews/:id`
- `GET /admin/tickets`
- `GET /admin/tickets/:id`
- `PATCH /admin/tickets/:id/status`
- `DELETE /admin/tickets/:id`
- `GET /admin/jobs`
- `DELETE /admin/jobs/:id`
- `POST /admin/notifications/broadcast`
- `GET /admin/logs`
- 1 blank unconfigured request node (`New Request`)

### 7.2 Ambiguous / Infrastructure Endpoints Excluded (3 Nodes / 3 Unique Contracts)
1. `POST /webhooks/paystack` (`BILLING & SUBSCRIPTIONS` → `Paystack Webhook`) — Server-to-server webhook receiver requiring `x-paystack-signature`.
2. `GET /health` (`Health Check`) — Infrastructure readiness probe.
3. `GET /billing/subscriptions` (`BILLING & SUBSCRIPTIONS` → `Get Subscriptions (Legacy)`) — Explicitly marked legacy/redundant with `GET /subscriptions/me`.

---

## 8. Breaking Changes, Compatibility Risks & Collection Limitations

### 8.1 Breaking Changes & High-Risk Compatibility Gaps in Mobile Code
1. **`POST /properties` 403 Free Listing Limit Error Swallowed in `useCreateListing.ts` (Breaking UX Defect)**:
   - The backend now enforces a free-tier listing cap on `POST /properties`, returning HTTP `403` with `{"error": "free property listing limit reached; upgrade to a listing subscription to publish more properties", "success": false}`.
   - In [`src/hooks/useCreateListing.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useCreateListing.ts#L907-L916), the `catch` block for `createProperty` reads `err?.data?.message || err?.message || "An error occurred while creating listing."` and **ignores `err?.data?.error`** (unlike the `updateProperty` catch block at line 790, which checks `err?.data?.error`). Consequently, when a landlord or agent hits the free listing limit, the mobile app discards the backend's upgrade message and displays the generic `"An error occurred while creating listing."` modal with no path to `/profile/premium`.
2. **`useCreateListing.ts` Local Redux Dispatch Drops `inspection_fee`**:
   - While [`useCreateListing.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useCreateListing.ts#L461) sends `inspection_fee: numericInspectionFee` in the `POST /properties` payload, the local `newProperty` object constructed at [`src/hooks/useCreateListing.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useCreateListing.ts#L823-L900) for `dispatch(addProperty(newProperty))` omits `inspection_fee`, causing newly created paid-inspection listings to show as free (`0`) in local Redux state until a background refetch completes.
3. **`BatchInspectionSlotModal` Disconnected on `create-listing.tsx` Step 2**:
   - [`src/app/(app)/property/create-listing.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/create-listing.tsx#L23-L24) defines `slotModalVisible` and passes `onConfigureSlots={() => setSlotModalVisible(true)}` to [`StepTwoFeaturesForm`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/create-listing.tsx#L423-L424), but never renders `<BatchInspectionSlotModal />` (and before Step 3 publishing, a newly drafted listing does not yet have a `propertyId` for `POST /properties/:id/inspection-slots/batch`). Tapping the button in Step 2 does nothing.
4. **New `legal_practitioner` Role Unrecognized by Mobile Type System & Role Switcher**:
   - `POST /auth/register` now accepts `role: "legal_practitioner"`, and 6 `/legal/*` endpoints exist.
   - If a user registers or logs in with `role: "legal_practitioner"`, [`src/types/authApi.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/types/authApi.ts#L65), [`src/types/user.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/types/user.ts#L1), [`src/features/auth/authSlice.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/features/auth/authSlice.ts), and [`src/app/(app)/(tabs)/more.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/(tabs)/more.tsx#L92-L100) do not recognize the role, falling through to the `"Service Provider Hub"` fallback in the More menu.
5. **Document Vault & Legal Document Generation UI Still Mocked / Local-Only**:
   - [`src/app/(app)/profile/portal.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/portal.tsx) generates Rent Receipts, Inspection Checklists, and Notices to Vacate using `setTimeout(..., 900)` and local `useState` without calling the newly documented `POST /documents/rent-receipt`, `POST /documents/property-inventory`, or `GET /documents` endpoints.
   - [`src/hooks/usePorterHub.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/usePorterHub.ts#L106-L131) and [`src/components/porter/DocumentVaultList.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/porter/DocumentVaultList.tsx#L19-L26) synthesize pseudo-documents (`doc-lease-${id}`, `doc-receipt-${id}`) from `/tenant/leases` and `/landlord/tenants` and show a static toast on download instead of querying `GET /documents` and downloading `GET /documents/:id/pdf`.

### 8.2 Postman Documentation Defects & Limitations
1. **`POST /documents/final-notice-to-vacate` Missing Request Schema & 201 Example**:
   - The request node `Document Vault Generator / Quick Notice / Notice For Tenant To Vacate` has an empty body (`None`), no description, and only a `401 - Unauthorized` saved response. Backend clarification is required before wiring the Quick Notice form.
2. **`GET /documents` Has a Stray Login Request Body in Postman**:
   - The Postman node `Document Vault Generator / List Documents` (`GET {{apiUrl}}/documents`) has `{"email": "newlandlord@example.com", "password": "StrongPassword123!"}` attached as a raw JSON body. React Native `fetch` / RTK Query throws an error if a body is passed with a `GET` request; mobile implementation must ignore the stray body and pass query parameters (`?document_type=...&page=...&limit=...`).
3. **Missing `200 OK` Response Examples on 3 `LEGAL PRACTITIONER` Endpoints**:
   - `GET /legal/documents/:id/review` only includes a `404 - Not Found` example.
   - `POST /legal/documents/:id/approve` only includes a `400 - Not found` example.
   - `POST /legal/documents/:id/disapprove` only includes a `409 - Already Reviewed` example.
   - `GET /legal/review-queue` only includes an empty queue example (`queue: []`).
4. **Undeclared Postman Variables in `LEGAL PRACTITIONER` Folder**:
   - Requests in `LEGAL PRACTITIONER` reference `{{lawyerToken}}` and `{{documentId}}`, which are not declared in the collection's top-level `variable` array (which declares `{{accessToken}}`, `{{document_id}}`, and `{{GENERATED_DOC_ID}}`).
5. **Path Parameter Naming Anomaly on `POST /properties/:id/apply/cancel`**:
   - Although the path begins with `/properties/`, the parameter is `{{tenancy_application_id}}` (not `property_id`). The mobile codebase already passes `application_id` correctly in [`src/services/tenantApi.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/tenantApi.ts#L45).

