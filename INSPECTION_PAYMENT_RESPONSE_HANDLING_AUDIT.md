# RENTA MOBILE — INSPECTION PAYMENT RESPONSE-HANDLING AUDIT
## Backend-Authoritative Success, Failure & Pending States

**Project:** RENTA Mobile / TapRent  
**Repository:** `/Users/macbook/devs/RENTA-MOBILE-APP`  
**Mode:** READ-ONLY AUDIT (Implementation NOT Authorized)  
**Priority:** Inspection Payment Production-Readiness Verification  
**Audit Date:** 2026-11-23  

---

## 1. Executive Summary

A read-only, line-by-line audit of RENTA's inspection booking and payment verification flow (`booking.tsx`, `usePropertyBooking.ts`, `PaystackCheckoutModal.tsx`, `useCalendar.ts`, `inspectionApi.ts`, `types/inspection.ts`, and `TapRent.postman_collection.json`) identified **five confirmed frontend defects** and **four backend contract gaps** that must be addressed before inspection payments can be considered production-ready.

### Critical Findings
1. **Failed/Abandoned Payments Can Display `"Payment Received"` (`PaystackCheckoutModal.tsx:161-187, 421-440`):** `onVerifyEntitlement` returns a plain `Promise<boolean>`. When `POST /inspections/:id/verify-payment` returns an explicit failure (e.g., HTTP `400` `"transaction verification failed: payment status is 'abandoned'"`), `PaystackCheckoutModal` retries 5 times over 23 seconds and then transitions to `paymentState === 'pending_sync'`, displaying **`"Payment Received"`** to the user. The `'failed'` state in `PaymentState` (`L41`) is never transitioned to or rendered.
2. **Calendar Verification Trusts HTTP 200 Without Checking `payment_status` (`useCalendar.ts:667, 729`):** Both `handleVerifyCalendarPayment` and `handleCalendarPaystackVerify` treat `res?.success !== false` as verified payment success without checking `data.payment_status === 'paid'`, `data.booking.payment_status`, or matching booking ID.
3. **Booking ID & Reference Lost on Modal Close (`usePropertyBooking.ts:679-684`):** Dismissing the checkout modal after a network interruption or `pending_sync` immediately clears `pendingBookingId` and `paystackReference` to `null`, leaving no safe in-screen re-verification path on `booking.tsx` and risking duplicate booking creation (`POST /properties/:id/inspections`) if the user taps confirm again.
4. **Checkout Dismissal Claims `"No charges were made"` Without Verification (`PaystackCheckoutModal.tsx:443-459`):** And in `booking.tsx`, `onCancel={handlePaystackClose}` closes the modal immediately before the dismissal notice is seen.
5. **Misleading Subscription & Legacy `TapRent` Copy (`PaystackCheckoutModal.tsx:394, 412-415, 429`):** Paid inspections display `"Synchronizing your subscription with TapRent server..."` and `"Your subscription to Inspection Fee... is now active"`.

**Zero application source files, tests, master tasks, or Git state were modified during this audit.**

---

## 2. Initial Git Snapshot

Recorded via read-only Git commands prior to audit:
- **Current Branch:** `dev-v2`
- **Full HEAD SHA:** `4452520b3135e161273a02d4c0e26ddff3e37b72`
- **Staged Changes:** None
- **Unstaged Changes:** None
- **Untracked Files (Pre-existing):** `?? WAVE3-CHECKPOINT4-SCOPE-AUDIT.md`
- **Git Mutations Performed:** Zero.

---

## 3. Inspection Payment Route & Source-File Inventory

| Area | Source File | Relevant Line Ranges | Role in Flow |
| :--- | :--- | :---: | :--- |
| Booking Screen | `src/app/(app)/property/booking.tsx` | `L161-493`, `L577-660` | Slot selection, Escrow policy consent (`M-15.4`), Paystack modal host, `Inspection Scheduled` confirmation modal |
| Booking Hook | `src/hooks/usePropertyBooking.ts` | `L154-162`, `L467-685` | Booking creation (`bookInspection`), Paystack launch, affirmative payment check (`handleVerifyInspectionPayment`), success & close handlers |
| Paystack Modal | `src/components/billing/PaystackCheckoutModal.tsx` | `L34-43`, `L152-283`, `L387-459` | WebView callback interception, 5-attempt backoff polling (`[0, 2s, 4s, 7s, 10s]`), `verifying`/`success`/`pending_sync`/`cancelled` overlays (`failed` unrendered) |
| Calendar Retry / Pay | `src/hooks/useCalendar.ts` | `L286`, `L649-755` | Secondary touchpoint allowing tenants to resume payment or manually verify `pending_payment` bookings from Calendar |
| RTK Query Service | `src/services/inspectionApi.ts` | `L21-42`, `L94-101`, `L156-167` | `getInspections`, `getInspectionDetails`, `bookInspection`, `verifyInspectionPayment` (`invalidatesTags: ['Inspections']`) |
| TypeScript Types | `src/types/inspection.ts` | `L51-95`, `L145-153` | `InspectionBooking`, `VerifyInspectionPaymentPayload`, `VerifyInspectionPaymentData` |
| Postman Contract | `TapRent.postman_collection.json` | `Book Property Inspection`, `Verify Booking Payment`, `Paystack Webhook Receiver` | Documented API request/response specifications |

---

## 4. Actual Backend Verification Contract

Inspected verbatim from `TapRent.postman_collection.json` (`PROPERTY INSPECTIONS & BOOKINGS > Bookings / Inspection Booking (Tenants) :: Verify Booking Payment`):

- **Endpoint:** `POST /api/v1/inspections/{id}/verify-payment`
- **Authentication:** `Bearer` (Tenant only)
- **Path Parameter:** `id` (required, UUID — inspection booking ID)
- **Request Body (Optional):** `{}` (backend looks up stored `payment_reference` for that booking) OR `{ "reference": "INS_20261027_B25FE0A963" }`. Optional query param `?reference=...` also documented.
- **Documented `200 OK` Success Example (in Postman description; 0 saved 200 response examples):**
  ```json
  {
    "success": true,
    "message": "Inspection fee payment verified successfully",
    "data": {
      "booking": {
        "id": "2d21d571-f5c0-4f1c-88f5-738548221e68",
        "status": "confirmed",
        "inspection_fee": 5000.0,
        "payment_status": "paid",
        "payment_reference": "INS_20261027_B25FE0A963",
        "tenant_confirmed": false,
        "host_confirmed": false
      },
      "payment_status": "paid",
      "inspection_fee": 5000.0
    }
  }
  ```
- **Documented `400 Bad Request` Saved Response (Payment Abandoned / Unsuccessful):**
  ```json
  {
    "success": false,
    "error": "transaction verification failed: payment status is 'abandoned'"
  }
  ```
- **Documented `403 Forbidden` (in description):**
  ```json
  {
    "success": false,
    "error": "unauthorized: you can only verify your own inspection bookings"
  }
  ```
- **Documented Booking Creation (`POST /properties/:property_id/inspections`, Saved `201`):**
  Returns `data.booking.{ id, status: "pending", inspection_fee: 5000, payment_status: "pending_payment", payment_reference: "INS_..." }`, plus top-level `data.{ inspection_fee, payment_status, payment_reference, authorization_url }`.
- **Undocumented Response Shapes (`BACKEND RESPONSE CONTRACT NOT CONFIRMED`):**
  - Exact response shape and HTTP code for gateway `failed` vs. `pending` / `ongoing` / `reversed` payment states.
  - Exact response shape when `verify-payment` is called repeatedly on an already-`paid` booking (idempotency).
  - Exact cancellation response shape and escrow/refund status fields.
  - Whether `POST /webhooks/paystack` (`charge.success`) updates inspection bookings asynchronously without client `verify-payment`.

---

## 5. Response-to-UI Mapping Table (Desired vs. Actual)

| Outcome | Required UI Behavior | Current Behavior — Booking (`usePropertyBooking` + `PaystackCheckoutModal`) | Current Behavior — Calendar (`useCalendar`) | Status |
| :--- | :--- | :--- | :--- | :---: |
| **Backend confirms payment successful** (`200`, `payment_status: "paid"`) | Show Payment Successful and refresh booking | `handleVerifyInspectionPayment` checks affirmative `payment_status` + booking ID match → `PaystackCheckoutModal` shows `"Payment Confirmed!"` (with wrong subscription copy) → opens `Inspection Scheduled` modal; RTK Query invalidates `['Inspections']` | Shows `"Payment Verified 🎉"` and calls `refetch()` | **Partial** (copy bug in modal) |
| **Backend confirms payment failed / abandoned** (`400` or `payment_status: "failed"`) | Show Payment Failed | **DEFECT:** Returns `false` → retries 5× over 23s → enters `pending_sync` → displays **`"Payment Received"`**! | Direct verify shows `"Verification Failed"` modal; Paystack WebView verify suffers same `pending_sync` **`"Payment Received"`** bug | **FAIL (Defect F-01)** |
| **Backend returns HTTP 200 with `pending_payment` / `failed` / `verified: false`** | Show Payment Processing or Payment Failed accordingly | `usePropertyBooking` returns `false` → enters `pending_sync` (`"Payment Received"`) | **DEFECT:** `useCalendar.ts:667, 729` checks only `res?.success !== false` → **falsely shows `"Payment Verified 🎉"`**! | **FAIL (Defect F-02)** |
| **User closes / cancels Paystack checkout** | Show Checkout Dismissed / Payment Cancelled without claiming unverified charge immunity | Sets `cancelled`, immediately calls `onCancel` (`handlePaystackClose`) which closes modal and wipes `pendingBookingId`/`paystackReference`; cancelled overlay claims `"No charges were made"` | Same immediate close; booking stays visible in Calendar if `GET /inspections` returns it | **FAIL (Defects F-03, F-04)** |
| **Network timeout or unknown result** | Show Unable to Confirm Payment + safe re-verification | Returns `false` → 5 retries → displays **`"Payment Received"`** (`pending_sync`) → closing wipes `pendingBookingId` & `paystackReference` | Paystack flow displays **`"Payment Received"`**; direct verify shows generic `"Verification Failed"` | **FAIL (Defects F-01, F-03)** |

---

## 6. Success, Failure, Cancellation, Pending & Unknown-State Analysis

- **HTTP 200 ≠ Success Check:** `usePropertyBooking.ts:610-637` **correctly** refuses to treat HTTP 200 as success unless `verifyData?.verified === true` or `payment_status` is in `['paid', 'completed', 'verified', 'success']` AND booking ID matches. Conversely, `useCalendar.ts:667, 729` **incorrectly** treats any `res?.success !== false` HTTP 200 as payment success.
- **No Premature Success on Initiation:** `usePropertyBooking.ts:543-565` correctly launches Paystack without showing `Inspection Scheduled` when `requiresPayment` is true.
- **Boolean Collapse in `PaystackCheckoutModal`:** Because `onVerifyEntitlement` only returns `Promise<boolean>`, `PaystackCheckoutModal` cannot distinguish an authoritative gateway failure (`400` `'abandoned'` / `'failed'`), a gateway `pending` status, or a client network timeout. All three fall into `pending_sync` and display `"Payment Received"`.

---

## 7. Booking & Payment State Consistency

- **Booking Creation vs. Host Confirmation:**
  - `POST /properties/:id/inspections` for paid listings returns `booking.status: "pending"` and `payment_status: "pending_payment"`.
  - Postman's Behavior Matrix (`Verify Booking Payment`) states that after `verify-payment` succeeds on a paid inspection, backend updates `payment_status: "paid"` and `booking.status: "confirmed"`.
  - `booking.tsx:617-620` correctly reads `createdBookingDetails?.status === 'confirmed' ? 'Status: Confirmed' : 'Status: Pending Host Confirmation'` rather than hardcoding confirmed status.
  - However, `useCalendar.ts:672, 744` unconditionally states `"Your booking is confirmed!"` even if `booking.status` is still `'pending'`.
- **Escrow Status:** `booking.tsx:411-463` displays the accepted `M-15.4` Escrow & Protection Policy prior to checkout. Neither `bookInspection` nor `verify-payment` returns a separate `escrow_status` field; frontend does not fabricate one.

---

## 8. Network Interruption & Retry Safety Analysis

| Scenario | Current Behavior | Assessment |
| :--- | :--- | :--- |
| **A — User closes Paystack** | `handlePaystackClose` closes modal and clears `pendingBookingId`/`paystackReference`. Slot remains locked in backend as `pending_payment` until cancelled or expired. | **Risk:** No clear guidance that the pending booking can be resumed or verified in Calendar; cancelled overlay claims `"No charges were made"` unverified. |
| **B — Payment fails** | `handleVerifyInspectionPayment` catches `400` → returns `false` → modal retries 5× → falsely displays `"Payment Received"`. | **Defect (F-01):** Must immediately stop retrying on definitive backend failure and show `Payment Failed`. |
| **C — Payment succeeds, phone loses internet** | Backoff polling fails after 5 attempts → modal shows `"Payment Received"` → user taps `"Return to App"` → `handlePaystackClose` wipes `pendingBookingId` & `paystackReference`. | **Defect (F-03):** `booking.tsx` cannot re-verify without creating a new booking; user must know to navigate to `Calendar` (`useCalendar.ts:659-719`) where `GET /inspections` still holds the `pending_payment` booking + `payment_reference`. |
| **D — Verification returns pending** | `usePropertyBooking` returns `false` → retries 5× → `pending_sync`. `useCalendar` treats HTTP 200 as success! | **Defect (F-02 in Calendar; F-01 copy in Modal):** Must stay explicitly `"Payment Processing"` (never `"Payment Received"` or `"Payment Verified"`). |
| **E — Verification is repeated** | `PaystackCheckoutModal` guards duplicate auto-triggers with `hasTriggeredVerification.current` (`L155`). Manual retry on `booking.tsx` is impossible after close because `pendingBookingId` is wiped; manual retry in `Calendar` reuses the existing `bookingId` + `reference`. | **Partial:** Frontend duplicate-booking prevention after close on `booking.tsx` is missing; backend idempotency on repeated `verify-payment` is **undocumented** (`BACKEND RESPONSE CONTRACT NOT CONFIRMED`). |

---

## 9. Confirmed Frontend Safeguards (Category A)

1. `usePropertyBooking.ts:543-565` — Never shows `Inspection Scheduled` on paid booking creation (`POST /properties/:id/inspections`); waits for `PaystackCheckoutModal` verification.
2. `usePropertyBooking.ts:610-637` — Enforces affirmative `payment_status` (`paid`/`completed`/`verified`/`success`) + booking ID match before returning `true`.
3. `usePropertyBooking.ts:468, 657` — Synchronous double-submit lock (`isSubmittingBookingRef`) and duplicate success-callback guard (`confirmedPaymentBookingIdRef`).
4. `PaystackCheckoutModal.tsx:155, 213-230` — Single verification trigger guard (`hasTriggeredVerification.current`) and WebView callback interception preventing duplicate calls.
5. `inspectionApi.ts:166` — `verifyInspectionPayment` invalidates `['Inspections']` RTK Query cache tag.
6. `booking.tsx:411-463, 475-479` — Preserves accepted Client-R03 `M-15.4` Escrow & Protection Policy disclosure and mandatory consent checkbox.

---

## 10. Confirmed Frontend Defects (Category B)

| ID | Severity | Location | Defect |
| :--- | :---: | :--- | :--- |
| **F-01** | **P0** | `PaystackCheckoutModal.tsx:53, 161-187, 421-440` | Boolean verification return collapses definitive failure (`400` abandoned/failed), pending, and network error into `pending_sync` showing **`"Payment Received"`**; `'failed'` UI state is dead code. |
| **F-02** | **P0** | `useCalendar.ts:667, 729` | Calendar payment verification treats any HTTP 200 (`res?.success !== false`) as verified payment success without inspecting `payment_status` or booking ID. |
| **F-03** | **P1** | `usePropertyBooking.ts:679-684` | `handlePaystackClose` wipes `pendingBookingId` & `paystackReference`, removing any in-screen `"Recheck Payment Status"` recovery path on `booking.tsx` after network interruption. |
| **F-04** | **P2** | `PaystackCheckoutModal.tsx:259-268, 443-459` | Cancelled overlay asserts `"No charges were made to your account"` without verification, and `booking.tsx` closes the modal immediately on `onCancel`. |
| **F-05** | **P2** | `PaystackCheckoutModal.tsx:394, 412-415, 429` | Displays `"subscription"` and legacy `"TapRent"` copy during inspection fee payments. |

---

## 11. Backend Contract Gaps (Category C — Clarification Required)

1. **Definitive Failure vs. Pending Contract (`BACKEND RESPONSE CONTRACT NOT CONFIRMED`):** Confirm exact HTTP codes and `payment_status` / `error` values returned by `POST /inspections/:id/verify-payment` for `failed`, `abandoned`, `reversed`, and `pending`/`ongoing` Paystack statuses.
2. **Repeat-Verification Idempotency:** Confirm whether calling `POST /inspections/:id/verify-payment` on an already-`paid` booking returns `200 OK` with `payment_status: "paid"` (safe to retry) or `400`.
3. **Async Webhook Behavior:** Confirm whether `POST /webhooks/paystack` (`charge.success`) updates inspection bookings automatically when a mobile device loses connectivity before calling `verify-payment`.
4. **Unpaid Slot Expiry:** Confirm whether a `pending_payment` booking automatically releases the slot after timeout if the tenant abandons Paystack.

---

## 12. Existing Test Coverage & Non-Mutating Verification Results

### Coverage Matrix (Existing Suites)
- `scripts/test_rem04_inspection_availability.mjs` (24 tests): Covers slot availability, date windows, and chunked creation. **0 tests** for payment verification responses.
- `scripts/test_client_r03.mjs` (13 tests): Covers `M-15.4` Escrow policy & checkbox on `booking.tsx`. **0 tests** for `verify-payment` success/failure/pending/network outcomes.
- `scripts/test_phase2_client_fixes.mjs` (10 tests): Covers Calendar attendance confirmation & escrow release modal. **0 tests** for `handleVerifyCalendarPayment` / `handleCalendarPaystackVerify`.
- **Gap:** None of the 10 payment-response scenarios (verified success, explicit failure, pending, cancellation, unknown, network interruption, retry, refresh, duplicate guard, reference preservation) currently have dedicated automated unit tests.

### Executed Non-Mutating Checks (All PASS)

| Command | Exit Code | Result |
| :--- | :---: | :--- |
| `npx tsc --noEmit --incremental false` | `0` | **PASS (0 errors)** |
| `node scripts/test_rem04_inspection_availability.mjs` | `0` | **PASS (24 / 24)** |
| `node scripts/test_client_r03.mjs` | `0` | **PASS (13 / 13)** |
| `node scripts/test_phase2_client_fixes.mjs` | `0` | **PASS (10 / 10)** |
| `git diff --check` | `0` | **PASS** |

---

## 13. Minimal Proposed Corrections (Pending Owner Authorization)

1. **Structured Verification Result in `PaystackCheckoutModal.tsx` (Backward-Compatible):**
   - Allow `onVerifyEntitlement` to return `Promise<boolean | { outcome: 'paid' | 'failed' | 'pending' | 'unknown'; message?: string }>` so existing Subscription/Wallet callers keep working while inspection verification can stop retrying immediately on `'failed'` and render distinct UI states:
     - `'paid'` → **Payment Successful** (context-aware copy for Inspection vs. Wallet vs. Subscription; `RENTA` branding).
     - `'failed'` → **Payment Failed** (displays backend reason, offers `"Try Again"` / `"Close"`).
     - `'pending'` → **Payment Processing** (truthful copy—never `"Payment Received"`—with `"Check Status Again"` + `"View in Calendar"`).
     - `'unknown'` (network/timeout) → **Unable to Confirm Payment** (preserves booking ID & reference; offers `"Recheck Payment Status"` without creating a new booking).
     - `'cancelled'` → **Payment Cancelled** (truthful copy without claiming unverified charge immunity).
2. **Shared Affirmative Payment Response Parser (`src/utils/inspectionPayment.ts`):**
   - Use one pure, unit-tested parser in **both** `usePropertyBooking.ts` and `useCalendar.ts` so Calendar no longer treats raw HTTP 200 as confirmed payment success (`F-02`).
3. **Preserve Unverified Booking Reference on `booking.tsx` (`F-03`):**
   - When closing after `pending` or `unknown`, keep `lastPendingBooking` (`id`, `reference`, `formattedDateStr`) in state so `booking.tsx` displays a compact recovery banner (`"Recheck Payment Status"` / `"View in Calendar"`) instead of letting the user accidentally create a duplicate booking.

---

## 14. Safe QA Plan (Mocks / Sandbox — Zero Live Charges)

1. **Automated Unit Tests (`scripts/test_inspection_payment_responses.mjs`):** Mock all 10 outcomes against the pure response parser (`paid`, `400 abandoned`, `failed`, `pending_payment`, `200 missing payment_status`, `booking ID mismatch`, `network timeout`, `repeated verification`, `cancelled`, `Calendar + Booking parity`).
2. **Staging / Paystack Test-Mode Device QA:**
   - Test card **Success** → confirm `"Payment Successful"`, booking refreshed in Calendar.
   - Test card **Declined / Abandoned** → confirm immediate `"Payment Failed"` (never `"Payment Received"`).
   - **Close Paystack (`×`)** → confirm `"Payment Cancelled"` / dismissal state without unverified `"No charges"` claim.
   - **Airplane Mode After Paystack Redirect** → confirm `"Unable to Confirm Payment"` + `"Recheck Payment Status"` reuses existing booking ID & reference without creating a duplicate booking.

---

## 15. Final Git Safety Snapshot

*(Verified immediately after creating `INSPECTION_PAYMENT_RESPONSE_HANDLING_AUDIT.md`.)*

- **Branch:** `dev-v2` (unchanged)
- **HEAD SHA:** `4452520b3135e161273a02d4c0e26ddff3e37b72` (unchanged)
- **Staged / Unstaged Changes:** None
- **Untracked Files:** Pre-existing `WAVE3-CHECKPOINT4-SCOPE-AUDIT.md` + newly created `INSPECTION_PAYMENT_RESPONSE_HANDLING_AUDIT.md`.

---

## 16. Explicit Owner Approval Gate

No application code, tests, or backend contracts were modified. Please review Sections 10, 11, and 13 and confirm:
1. Whether you approve implementing the minimal frontend corrections (`F-01` through `F-05` + shared parser + automated unit suite).
2. Whether backend engineering can confirm the four contract clarifications in Section 11 (exact `failed`/`pending` shapes, repeat-verify idempotency, webhook behavior, and unpaid slot expiry).

**FINAL STATUS:** `AUDIT COMPLETE — FRONTEND CORRECTION PROPOSED`

