# RENTA MOBILE — CLIENT-R04 Document UX & Scope Separation Audit
## Legal Notice UX, Rent Receipt Preview & Property Inventory

**Repository:** `/Users/macbook/devs/RENTA-MOBILE-APP`  
**Branch:** `devs`  
**Phase:** Client-R04 (Audit & Scope Separation Only — **Zero Source Code Modified**)  
**Scope:** M-13, M-14 (`M-14A`, `M-14B`, `M-14C`)  
**Date:** 2026-11-23

---

## 0. Initial Read-Only Git Safety Inventory & Sources Audited

### Git Snapshot (Read-Only — Zero Mutations)
- **Branch:** `devs`
- **HEAD:** `17fbce20ad5154f348687e7803650fb3db7ea4bb`
- **Staged files:** None (`0`)
- **Unstaged modified files (`2` — pre-existing user workspace changes, preserved untouched):**
  - `CLIENT-R03-Implementation-Report.md`
  - `src/hooks/useBoostListing.ts`
- **Untracked files:** `CLIENT-R04-Document-UX-And-Scope-Audit.md` (this audit report only)

### Authoritative Sources Audited
- `client-report.md` (verbatim client feedback, lines 79–110)
- `TapRent.postman_collection.json` (main backend API collection)
- `TapRent - Legal Document API.postman_collection.json` (supplemental Legal Document API collection)
- `RENTA_ANTIGRAVITY_MASTER_TASKS.md` *(Note: `ANTIGRAVITY_MASTER_TASKS.md` does not exist at repo root — flagged as a naming gap)*
- Mobile document portal & vault code: `src/components/portal/legalDocuments.ts`, `src/app/(app)/profile/portal.tsx`, `src/components/portal/RentReceiptFormView.tsx`, `src/components/portal/rent-receipt/RentReceiptStateViews.tsx`, `src/hooks/useRentReceipt.ts`, `src/components/portal/PropertyInventoryFormView.tsx`, `src/components/portal/property-inventory/PropertyInventoryStateViews.tsx`, `src/components/portal/document-vault/DocumentHtmlPreviewModal.tsx`, `src/components/portal/document-vault/DocumentDetailOverviewCard.tsx`, `src/utils/documentVault.ts`, `src/components/portal/notices/NoticeToQuitFormView.tsx`, `src/components/portal/notices/NoticeOfOwnersIntentionFormView.tsx`, `src/components/portal/notices/FinalNoticeToVacateFormView.tsx`, `src/utils/noticeToQuitForm.ts`, `src/utils/noticeOfOwnersIntentionForm.ts`.

### Executive Track Separation Summary

| Finding | Scope | Track | Summary |
|---|---|---|---|
| **M-14A** | Rent Receipt Pre-Issue Preview & Vault Navigation | **Track A** *(billing part → Track B)* | Add client-side pre-issue review/preview modal before `POST /documents/rent-receipt` + direct **"View in Document Vault"** button on success. Pay-as-you-go charging stays in **Track B (T-LD02)**. |
| **M-14B** | Property Inventory Phone HTML Alignment & Vault Nav | **Track A** *(tenant editing & fee → Track B)* | Fix `sanitizeDocumentHtmlForPreview` (`overflow-x: hidden` clips A4 desktop tables on ~360px phones) + WebView scaling + direct **"View in Document Vault"** button. Post-issuance tenant editing has no backend API (**Track B**). |
| **M-14C** | Misleading Notice Card Titles (`7-Day` / `30-Day`) | **Track A** *(label correction only, pending owner copy approval)* | Remove hardcoded `"7-Day"` from Card `3` and `"30-Day"` from Card `4` in `legalDocuments.ts` so labels do not imply universal statutory durations. Keep Card `7` unavailable & preserve T33-R01 safeguards. |
| **M-13** | Notice Manual Entry (Mode B), Statutory Fields, Signature Upload & Pay-As-You-Go Legal Flow | **Track B** *(Deferred to T26 / T29 / T30 / T-LD02 / T32)* | Backend Postman documents Mode B manual entry & signature URLs for Notice to Quit and Owner's Intention, but adding manual-entry legal forms, signature image uploads, watermarked drafts, and Naira pay-as-you-go billing belongs to separate authorized milestones. |

---

## 1. M-14A — Rent Receipt Preview (Supported Document Card ID `2`)

### 1.1 Client Requirement
From `client-report.md` (lines 92–95):
> *"RENT RECEIPT: Perfect design! Ability to preview it before issuing it is needed. Enable payment option for all documents before generating including this. Admin may set price @ 0 or as needed."*

### 1.2 Current Implementation
- [src/components/portal/RentReceiptFormView.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/portal/RentReceiptFormView.tsx) & [src/hooks/useRentReceipt.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useRentReceipt.ts):
  - Supports Role guard (`Landlord` / `Agent` only), Mode A (Active Tenancy) and Mode B (Manual Entry), and validates all fields via `buildAndValidateRentReceiptPayload`.
  - Footer button (`line 123`) directly executes `handleSubmit` (`POST /documents/rent-receipt`) with **no pre-issue preview/review step**.
  - On success, [RentReceiptStateViews.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/portal/rent-receipt/RentReceiptStateViews.tsx) shows receipt metadata with only **Done** and **Issue another receipt** — there is **no direct button** to open the newly issued receipt's Vault detail / HTML preview / PDF download.

### 1.3 Supported Backend Contract
- `POST {{apiUrl}}/documents/rent-receipt` (documented in both Postman collections) — immediately creates and persists an issued receipt in the Document Vault (`status: "issued"`, `document_number: "DOC-2026-RCP-xxxx"`).
- `GET {{apiUrl}}/documents/:id`, `GET {{apiUrl}}/documents/:id/html`, `GET {{apiUrl}}/documents/:id/pdf` — retrieve persisted receipt details, HTML preview, and PDF.
- **Note:** There is **no** backend "dry-run HTML preview" endpoint (`POST /documents/rent-receipt/preview` does not exist).

### 1.4 Exact File & Reproduction
- **Files:** `src/components/portal/RentReceiptFormView.tsx`, `src/components/portal/rent-receipt/RentReceiptStateViews.tsx`, `src/hooks/useRentReceipt.ts`.
- **Reproduction:** Open Portal → **Rent Payment Receipt** → fill in payment details → tap **Issue rent receipt**. The receipt is issued immediately without giving the landlord/agent a formatted pre-issue preview to verify figures before submission, and after issuance the user must exit and manually navigate to Document Vault to view the HTML/PDF.

### 1.5 Track Classification
- **Track A (Supported Document UX):**
  1. Add a **Pre-Issue Receipt Preview Modal** triggered after form validation passes, rendering a clean, receipt-styled summary of the **exact user-entered inputs** (Tenant, Property/Unit, Period, Amount Paid, Payment Date, Payment Method, Reference, Applied To, Outstanding Balance, Email Copy toggle) with **Edit Details** and **Confirm & Issue Receipt** buttons. Explicitly note: *"Draft preview of your entries. Official receipt number and verification hash are assigned by the server upon issuance."* (Zero fabricated rent amounts, tenancy statuses, or payment confirmations.)
  2. Add a **"View in Document Vault"** primary action on `RentReceiptSuccessView` routing directly to `/(app)/profile/documents/[id]` for immediate server HTML/PDF preview and sharing.
- **Track B (Deferred):**
  - Charging / payment option before generating Rent Receipts (*"Enable payment option for all documents before generating including this"*) — deferred to **T-LD02** legal-document billing reconciliation.

### 1.6 Risk & Dependencies
- **Risk:** Low. Zero changes to `POST /documents/rent-receipt` payload, validation, role guards, or backend-generated HTML/PDF.
- **Owner Approval Required:** Approve adding the client-side Pre-Issue Preview Modal + post-issue **"View in Document Vault"** button for Track A.

---

## 2. M-14B — Property Inventory Layout & Mobile Preview (Supported Document Card ID `5`)

### 2.1 Client Requirement
From `client-report.md` (lines 106–109):
> *"PROPERTY CONDITION: When viewing it on the phone, some info are misaligned… though well aligned after downloading it. After being issued, is it possible for the tenant to open it from their vault and edit or they will always have to print it out to fill? Apply platform convenience fee option as well."*

### 2.2 Current Implementation & Exact Root Cause
- **Root Cause Confirmed in [src/utils/documentVault.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/utils/documentVault.ts) (lines 543–565) & [DocumentHtmlPreviewModal.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/portal/document-vault/DocumentHtmlPreviewModal.tsx) (lines 133–146):**
  - `GET /documents/:id/html` returns a server-rendered A4 print-ready HTML document (`TapRent • Property Condition & Inventory Checklist`) using desktop-width multi-column tables and metadata headers.
  - `sanitizeDocumentHtmlForPreview()` injects:
    ```css
    body { padding: 12px !important; margin: 0 !important; -webkit-text-size-adjust: 100%; overflow-x: hidden; }
    ```
  - Because `overflow-x: hidden` is forced on `body` at `width=device-width, initial-scale=1.0` (~360px phone screen) without responsive wrapping or horizontal table scrolling, **wide checklist columns and header cells clip/misalign on mobile screens**, whereas the downloaded A4 PDF renders at full page width and looks properly aligned!
- **Secondary UX Gap in [PropertyInventoryStateViews.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/portal/property-inventory/PropertyInventoryStateViews.tsx):**
  - Like Rent Receipt, `PropertyInventorySuccessView` only offers **Done** and **Generate another checklist** — no direct **"View in Document Vault"** button.

### 2.3 Supported Backend Contract
- `POST {{apiUrl}}/documents/property-inventory` — generates vaulted checklist (`tenancy_id`, `inspection_type`, `inspection_date`, `is_blank`, optional header overrides).
- `GET {{apiUrl}}/documents/property-inventory/blank-pdf` — downloads blank printable PDF.
- `GET {{apiUrl}}/documents/:id/html` & `GET {{apiUrl}}/documents/:id/pdf` — read-only Vault preview & PDF download.
- **No backend endpoint exists** for tenants to edit or submit filled values into a vaulted Property Inventory document after issuance (Document Vault records are cryptographically hashed, immutable documents).

### 2.4 Track Classification
- **Track A (Supported Document UX):**
  1. Fix mobile HTML preview rendering in `sanitizeDocumentHtmlForPreview()` (`src/utils/documentVault.ts`) and `DocumentHtmlPreviewModal.tsx` without altering backend document text:
     - Remove `overflow-x: hidden` clipping on `body` and allow clean horizontal scroll (`overflow-x: auto; -webkit-overflow-scrolling: touch;`) for wide A4 tables while enforcing `box-sizing: border-box`, `max-width: 100%` on containers, `word-break: break-word; overflow-wrap: break-word;` on text cells, and pinch-to-zoom (`maximum-scale=4.0`).
     - Add a subtle mobile preview hint (*"Pinch to zoom or scroll horizontally for full checklist columns, or tap PDF to download"*).
  2. Add a **"View in Document Vault"** button on `PropertyInventorySuccessView`.
  3. Audit/fix any text wrapping or small-screen overflow on `PropertyInventoryFormView` and `DocumentDetailOverviewCard`.
- **Track B (Deferred / Backend Contract Missing):**
  - **Tenant interactive editing of vaulted Property Inventory:** Requires a new backend interactive inventory schema & submission API (Vault documents are currently immutable).
  - **Platform convenience fee on Property Inventory:** Deferred to **T-LD02** billing reconciliation.

### 2.5 Risk & Dependencies
- **Risk:** Low. Strictly CSS/WebView presentation improvement inside `sanitizeDocumentHtmlForPreview` and `DocumentHtmlPreviewModal`; zero changes to `POST /documents/property-inventory` payload or backend HTML content.
- **Owner Approval Required:** Approve the Track A HTML preview responsiveness fix + **"View in Document Vault"** button.

---

## 3. M-14C — Notice Presentation & Document Availability Safeguards

### 3.1 Client Requirement
From `client-report.md` (lines 98–104):
> *"7 DAYS NOTICE TO QUIT: Should reflect as INITIAL NOTICE TO QUIT: This is what it required 6 months, 3 months or 1 month prior to tenancy expiration depending on the type of tenancy terms in play."*  
> *"30 DAYS NOTICE OF OWNER'S INTENTION TO RECOVER: Follow the legal doc sequence."*

### 3.2 Current Implementation (`src/components/portal/legalDocuments.ts`)
- Card `2` (`Rent Payment Receipt`), Card `5` (`Property Condition & Inventory Form`), Card `6` (`Tenant Guarantor Form`) — free supported documents.
- Card `1` (`Standard Tenancy Agreement`), Card `3` (`7-Day Notice to Quit`), Card `4` (`30-Day Notice of Owner's Intention to Recover Possession`), Card `8` (`Final Notice to Vacate Premises`) — currently marked `supported` in `legalDocuments.ts` with `PAID_LEGAL_DOCUMENT_IDS = ['1', '3', '4', '8']`.
- Card `7` (`Demand Notice for Outstanding Rent`) — `unavailable` (`LEGAL_DOC_UNAVAILABLE_BADGE_LABEL = 'Unavailable — backend integration pending'`).
- **Misleading Presentation Defect Confirmed:**
  - Card `3` title `"7-Day Notice to Quit"` implies a universal 7-day statutory period, contradicting Nigerian statutory law (where notice duration depends on tenancy type: 6 months yearly, 3 months half-yearly, 1 month monthly, 7 days weekly) and even contradicting the backend's own `document_type` label (`"Statutory Notice to Quit"`).
  - Card `4` title `"30-Day Notice of Owner's Intention to Recover Possession"` implies a universal 30-day statutory period, which is legally inaccurate (statutory notice of owner's intention is typically 7 days under Recovery of Premises laws, and backend computes `notice_days` server-side).

### 3.3 Track Classification
- **Track A (Notice Presentation Labels Only — Pending Owner Wording Approval):**
  - Update Card `3` title in `legalDocuments.ts` from `"7-Day Notice to Quit"` to **`"Initial Notice to Quit"`** *(or `"Statutory Notice to Quit"` — owner to choose)* and update `NoticeToQuitFormView.tsx` disclaimer text accordingly so it no longer references `"7-Day Notice to Quit"`.
  - Update Card `4` title in `legalDocuments.ts` from `"30-Day Notice of Owner's Intention to Recover Possession"` to **`"Notice of Owner's Intention to Recover Possession"`** (removing hardcoded `"30-Day"`).
  - **Preserve strictly:** Card `7` remains `unavailable`; unknown document IDs remain blocked by `getLegalDocumentAvailability`; T33-R01 safeguards remain untouched; no disabled card is activated.
- **Track B (Deferred):**
  - Any change to which cards are enabled/disabled in T33 frozen release scope, or adding pay-as-you-go pricing / legal-doc checkout.

---

## 4. M-13 — Legal Notice Naming, Manual Entry & Field-by-Field Mapping (Track B Backlog)

### 4.1 Client Requirement
From `client-report.md` (lines 90–105):
- **Final Notice to Vacate / Quit:** Unable to upload landlord signature image (only text/URL input available).
- **Initial Notice to Quit (`POST /documents/notice-to-quit`):** Missing manual entry of tenant/property/landlord information (and tenancy type / expiry date / reason).
- **Notice of Owner's Intention (`POST /documents/notice-of-owners-intention`):** Missing manual entry option for tenant/property/landlord info.
- **All Legal Docs:** Follow pay-as-you-go sequence (*Select doc → select state & fill info → watermarked preview → pay via wallet/Paystack → submit for legal review*).

### 4.2 Field-by-Field Mapping (Current Mobile Forms vs. Supplemental Legal Document API Postman Collection)

#### A. `POST /documents/notice-to-quit` (Card `3`)
| Field | Postman Mode A (Auto) | Postman Mode B (Manual/Offline) | Current Mobile (`noticeToQuitForm.ts`) | Gap / Track |
|---|---|---|---|---|
| `tenancy_id` | Required | Omitted | Supported (Required) | Mode A only |
| `recipient_tenant_id`, `tenant_name`, `tenant_phone`, `tenant_email` | Auto from tenancy | Supported | **Missing** | **Track B** |
| `property_address`, `unit_number` | Auto from tenancy | Supported | **Missing** | **Track B** |
| `landlord_name`, `company_name`, `landlord_phone`, `landlord_email`, `landlord_address` | Auto from profile | Supported | **Missing** | **Track B** |
| `tenancy_type` (`yearly` / `monthly` / `weekly`) | Supported | Supported | **Missing** | **Track B** |
| `expiry_date` | Supported | Supported | **Missing** | **Track B** |
| `reason_type`, `reason_description` | Supported | Supported | **Missing** | **Track B** |
| `rent_arrears`, `arrears_period`, `service_method` | Supported | Supported | Supported | OK |
| `landlord_signature_url` | Image URL | Image URL | Raw URL text input (no image upload picker) | **Track B** |

#### B. `POST /documents/notice-of-owners-intention` (Card `4`)
| Field | Postman Mode A (Auto) | Postman Mode B (Manual/Offline) | Current Mobile (`noticeOfOwnersIntentionForm.ts`) | Gap / Track |
|---|---|---|---|---|
| `tenancy_id` | Required | Omitted | Supported (Required) | Mode A only |
| `recipient_tenant_id`, `tenant_name`, `tenant_phone`, `tenant_email` | Auto | Supported | **Missing** | **Track B** |
| `property_address`, `unit_number`, `tenancy_commencement_date`, `current_rent` | Auto | Supported | **Missing** | **Track B** |
| `landlord_name`, `company_name`, `landlord_phone`, `landlord_email`, `landlord_address` | Auto | Supported | **Missing** | **Track B** |
| `tenancy_type`, `vacate_date`, `reasons[]`, `rent_outstanding`, `other_charges`, `other_charges_description` | Supported | Supported | Supported | OK |
| `landlord_signature_url` | Image URL | Image URL | Raw URL text input (no image upload picker) | **Track B** |

#### C. `POST /documents/final-notice-to-vacate` (Card `8`)
| Field | Postman | Current Mobile (`FinalNoticeToVacateFormView.tsx`) | Gap / Track |
|---|---|---|---|
| Mode A (`tenancy_id`) & Mode B (Manual party/property fields) | Supported | Supported | OK |
| `landlord_signature_url` | Image URL | Raw URL text input (no Cloudinary image upload picker) | **Track B** |

### 4.3 Track B Backlog & Legal-Document Billing Boundary
All items below remain **explicitly out of scope for Client-R04** and require separate milestone authorization:
1. **T-LD02 (Legal-Document Billing Reconciliation):** Reconciling backend `legal_docs` consumable credit units (`"billing error: insufficient consumable units balance"`) with the client's proposed Naira pay-as-you-go, state-specific legal + platform convenience fee model.
2. **T26 / T29 / T30 / T32 (Manual Entry & Signature Upload for Paid Legal Docs):** Mode B manual entry forms for Notice to Quit and Notice of Owner's Intention, signature image upload/capture (`landlord_signature_url`), watermarked pre-payment draft preview endpoint, and Tenancy Agreement flow changes.
3. **Interactive Vaulted Property Inventory Editing:** Requires a new backend interactive inventory submission contract.
4. **Legal Practitioner Workflows:** Strictly Admin Dashboard only — zero mobile registration, role switching, review queues, or stamping workflows.

---

## 5. Approval Checkpoint — Track A Implementation List

**No source code has been modified.** Please review and confirm which **Track A** items you approve for Client-R04 implementation:

1. **Track A-1 (M-14A — Rent Receipt Preview):**
   - Add a **Pre-Issue Receipt Preview Modal** in `RentReceiptFormView.tsx` showing the exact user-entered summary before submitting `POST /documents/rent-receipt` (with zero fabricated amounts/status).
   - Add a **"View in Document Vault"** button on `RentReceiptSuccessView` linking directly to the newly issued receipt detail/HTML/PDF screen.
2. **Track A-2 (M-14B — Property Inventory Mobile Layout & Preview):**
   - Fix mobile HTML preview alignment in `sanitizeDocumentHtmlForPreview()` (`src/utils/documentVault.ts`) and `DocumentHtmlPreviewModal.tsx` (remove `overflow-x: hidden` clipping, allow smooth horizontal scrolling + pinch-to-zoom for A4 tables, wrap long cell text cleanly).
   - Add a **"View in Document Vault"** button on `PropertyInventorySuccessView`.
3. **Track A-3 (M-14C — Notice Card Label Accuracy):**
   - Rename Card `3` from `"7-Day Notice to Quit"` to **`"Initial Notice to Quit"`** (or would you prefer **`"Statutory Notice to Quit"`**?).
   - Rename Card `4` from `"30-Day Notice of Owner's Intention to Recover Possession"` to **`"Notice of Owner's Intention to Recover Possession"`**.
   - Preserve Card `7` (`unavailable`), unknown-ID safeguards, and all T33-R01 tests untouched.

