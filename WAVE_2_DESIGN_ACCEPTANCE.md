# RENTA Mobile — Wave 2 Design Acceptance & Regression QA Report

**Initiative:** Architectural Calm Design Refinement — Wave 2 (Core Property Experience)  
**Scope:** Checkpoint 1 (Property Details) · Checkpoint 2 (Inspection Booking + Integrity Hardening) · Checkpoint 3 (Rental Application + Payment Verification Contract)  
**Branch:** `dev-v2`  
**Current HEAD:** `8ce39b4` *(zero Git mutations performed by agent)*  
**Status:** **Implementation Complete — Pending Simulator, Physical-Device & Staging Acceptance QA**  
*(Wave 2 is NOT formally closed until the manual simulator/device and staging checks in Section 6 pass.)*

---

## 1. Complete Tenant Journey Audit (Phase A)

| Stage | Expected User Experience | Supported Backend Behaviour | Critical Failure States Handled |
| :--- | :--- | :--- | :--- |
| **1. Home Discovery** (`(tabs)/index.tsx`) | Tenant scans 1-column Architectural Calm cards (`16/9.5` hero, clear price, 2-line title, location), filters via single `Filters` anchor, or sets `New listing alerts`. | `GET /properties` paginated search & filters; `GET /notifications` real unread badge. | Initial load error (`EmptyState` + Retry), pagination footer error + Retry, missing photos (`Photo unavailable`). |
| **2. Property Details** (`property/details.tsx`) | Natural continuation of Home card: unobstructed gallery + thumbnail strip below hero, tag/price/title/location, responsive `PropertySpecsRow`, Amenities, `Cost Breakdown`, `About`, **Reviews & Ratings**, **Publisher Details** (`Direct Landlord`/`Property Agent` + separate `Verified Account` pill), `Similar Properties`, safe-area sticky bar. | `GET /properties/:id`, `GET /reviews`, `GET /landlords/:id/public`, `GET /agents/:id/public`, `GET /tenant/applications`, `POST /conversations`. | Missing/failed property (`ScreenHeader` + `EmptyState` + Retry), unavailable listings (`sold`, `rented`, `deleted`, `unpublished`, `draft`, `is_active === false`) block new transactions while preserving existing application management & host contact. |
| **3. Inspection Booking** (`property/booking.tsx`) | Dedicated Property & Fee Context Card, calendar separating selected date (solid forest green) from available dates (`Surface.tint` + green dot), `44pt` time-slot pills, `Selected Appointment` summary card, approved `M-15.4` Escrow & Protection Policy with required consent checkbox (paid listings), safe-area sticky CTA, calm Safety Guidelines modal. | `GET /properties/:id`, `GET /properties/:id/inspection-availability` (with 3-month continuation window), `POST /properties/:id/inspections`, Paystack checkout, `POST /inspections/:id/verify-payment`. | Missing `propertyId` (`Property Not Selected`), loading/failed property load (blocks booking & prevents `Free` fee bypass), unavailable listing direct navigation, empty date (`No slots available for this date`), availability error + Retry, cancelled Paystack checkout, failed/unverified payment (`pending_sync` — never false success), double-tap & duplicate callback locks. |
| **4. Calendar** (`profile/calendar.tsx`) | `View in Calendar` from the `Inspection Scheduled` confirmation modal opens the tenant's inspection schedule showing `Pending Host Confirmation` / confirmed appointments and attendance confirmation. | `GET /inspections?limit=100`, `POST /inspections/:id/confirm-tenant`, `POST /inspections/:id/cancel`. | Preserved untouched in Wave 2; existing escrow release disclosure (`test_phase2_client_fixes.mjs`) verified passing. |
| **5. Rental Application** (`property/apply.tsx` + `RecommendInspectionModal.tsx`) | Tapping `Apply for Rent` opens calm light `RecommendInspectionModal` (`Book Inspection First` primary, `Proceed with Application` secondary). Application screen shows property thumbnail/title/location/listed rent, `Required` vs `Optional` lease preferences (`Proposed Move-In Date`, `6/12/24 Months`, optional `Offered Rent`, optional `Notes`), no-upfront-charge notice, and safe-area sticky `Cancel` / `Submit Application` bar. | `GET /properties/:id`, `GET /tenant/applications`, `POST /properties/:id/apply`. | Missing/loading/failed property, direct navigation on `for_sale` or unavailable listings, existing active/declined application guard (while allowing `withdrawn`/`cancelled` reapplication), invalid calendar dates (e.g., `2026-02-31`), past dates, invalid numeric rent, double-submit lock, and input preservation on recoverable network errors. |
| **6. Application Status & Management** (`ManageApplicationModal.tsx`) | Returning to Property Details reflects `Applied` / `Accepted` / `Declined` / `Withdrawn` banners and sticky action status; tapping opens `ManageApplicationModal` to inspect terms or withdraw (`POST /properties/:id/apply/cancel`). | `GET /tenant/applications`, `GET /tenant/applications/:id`, `POST /properties/:id/apply/cancel`. | Preserved intact; all 27/27 T25 application detail & withdrawal tests passing. |

---

## 2. Application Rules & Contract Verification (Phase B)

Audited against [TapRent.postman_collection.json](file:///Users/macbook/devs/RENTA-MOBILE-APP/TapRent.postman_collection.json), [tenantApi.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/tenantApi.ts), [tenant.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/types/tenant.ts), [usePropertyDetails.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/usePropertyDetails.ts), and [apply.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/apply.tsx):

- **Payload contract match:** `POST /properties/:property_id/apply` sends `{ proposed_move_in_date: "YYYY-MM-DD", lease_duration_months: 6 | 12 | 24, offered_rent?: number, notes?: string }` — exact match with Postman (`APPLY FOR RENT / Tenancy`).
- **Status & reapplication rules:**
  - `POST /properties/:id/apply/cancel` transitions `status` to `'withdrawn'` (verified in Postman `200 - Success`).
  - Blocking `'pending'`, `'accepted'`, and `'rejected'`/`'declined'` applications while allowing `'withdrawn'`/`'cancelled'` applications to reapply matches the existing `usePropertyDetails.ts` business rules (`hasApplied` vs `isWithdrawn`). No new eligibility rules were invented.
  - Note: Backend also enforces server-side rules such as `400: "cannot apply to your own property"` (Postman `400 - Bad request`); `apply.tsx` surfaces these errors cleanly without clearing user inputs.
- **Date parsing & timezone safety:** `apply.tsx` parses `YYYY-MM-DD` using local components `new Date(year, month - 1, day)` (avoiding UTC midnight shift bugs from `new Date("YYYY-MM-DD")`), verifies `isRealCalendarDate` (rejects `2026-02-31`), and compares against local `today` at `00:00:00`.
- **Numerical rent validation:** Strips non-numeric formatting characters (`replace(/[^0-9.]/g, '')`), rejects `NaN` or `<= 0`, and omits `offered_rent` when left blank so the listed rent is accepted without fabricating a number.
- **Submission response handling:** Rejects `!res`, `res.success === false`, and `res.error`; invokes `refetchApplications()` and navigates back only on confirmed backend creation.

---

## 3. Payment Verification Contract Audit (Phase C)

Audited against [TapRent.postman_collection.json](file:///Users/macbook/devs/RENTA-MOBILE-APP/TapRent.postman_collection.json), [inspectionApi.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/inspectionApi.ts), [inspection.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/types/inspection.ts), [PaystackCheckoutModal.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/billing/PaystackCheckoutModal.tsx), and [usePropertyBooking.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/usePropertyBooking.ts):

- **Postman specification finding:** `POST /inspections/:booking_id/verify-payment` documents the request body `{ "reference": "" }` and a `400` abandoned-payment error (`{ "success": false, "error": "transaction verification failed: payment status is 'abandoned'" }`), **but does not include a saved `200` success response example**.
- **TypeScript contract (`VerifyInspectionPaymentData`):** Defines `{ booking?: InspectionBooking; payment_status?: string; inspection_fee?: number }` where `InspectionBooking` carries `id`, `status`, and `payment_status: 'paid' | 'free' | 'pending_payment' | 'failed'`.
- **Frontend guard (not weakened):** `handleVerifyInspectionPayment` requires:
  1. `verifyRes && verifyRes.success !== false && !verifyRes.error && verifyData?.verified !== false`.
  2. If `verifyData?.booking?.id` or `verifyData?.id` is present, it **must** equal the active checkout's `bookingIdToVerify`.
  3. **Affirmative payment completion:** `verifyData?.verified === true` OR `payment_status` in `['paid', 'completed', 'verified', 'success']`.
- **Documented backend dependency:** Staging must be tested to confirm `POST /inspections/:id/verify-payment` returns affirmative `payment_status: 'paid'` (or `verified: true`) on a successful Paystack payment. If the live backend omits `payment_status` and `verified` on HTTP 200, the modal will intentionally enter `pending_sync` rather than falsely claiming verified payment until the backend contract is confirmed.

---

## 4. All Wave 2 Files Changed

*(Committed by `ezekiel` on `dev-v2`: `054f578`, `afca212`, `8ce39b4`; working tree clean except this acceptance report; zero Git mutations by agent.)*

1. [src/app/(app)/property/details.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/details.tsx)
2. [src/hooks/usePropertyDetails.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/usePropertyDetails.ts)
3. [src/components/property/details/PropertySpecsRow.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/property/details/PropertySpecsRow.tsx)
4. [src/components/ui/property-details-skeleton.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/ui/property-details-skeleton.tsx)
5. [src/app/(app)/property/booking.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/booking.tsx)
6. [src/hooks/usePropertyBooking.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/usePropertyBooking.ts)
7. [src/app/(app)/property/apply.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/apply.tsx)
8. [src/components/property/details/RecommendInspectionModal.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/property/details/RecommendInspectionModal.tsx)

---

## 5. Automated Acceptance Check Results (Phase E)

| Suite / Check | Status | Details |
| :--- | :--- | :--- |
| `npx tsc --noEmit --incremental false` | **PASSED** | 0 TypeScript errors across the entire project |
| `npx eslint` (all 8 Wave 2 files) | **PASSED** | 0 errors, 0 warnings |
| `scripts/test_phase2_client_fixes.mjs` | **PASSED** | 10 / 10 passed |
| `scripts/test_property_price_breakdown.mjs` | **PASSED** | 12 / 12 passed |
| `scripts/test_t25_application_details.mjs` | **PASSED** | 27 / 27 passed |
| `scripts/test_rem04_inspection_availability.mjs` | **PASSED** | 24 / 24 passed |
| `scripts/test_client_r03.mjs` (incl. `M-15.4` Escrow) | **PASSED** | 13 / 13 passed |
| `scripts/test_client_r02.mjs` | **PASSED** | 17 / 17 passed |
| `scripts/test_client_r01.mjs` | **PASSED** | 15 / 15 passed |
| `scripts/test_legal_practitioner_removal.mjs` | **PASSED** | 30 / 30 passed |
| `git diff --check` | **PASSED** | Clean formatting / zero conflict markers |
| `scripts/test_client_r04_track_a.mjs` (`A-1.2`) | **NOT TESTED (Pre-existing known failure)** | Pre-Wave-1 commit `7892a09` changed `'Confirm & Issue Receipt'` → `'Issue Receipt'`; unrelated to Wave 2 |
| Live Paystack `verify-payment` HTTP 200 payload | **BLOCKED BY BACKEND / STAGING** | Postman lacks saved 200 example; requires live staging verification |
| Simulator & Physical-Device Visual / Gesture QA | **NOT TESTED** | Requires running iOS Simulator & Android device (guide below) |

---

## 6. Manual Simulator & Physical-Device QA Guide (Phase F)

*Prerequisites:* Sign in with a staging **Tenant** account (plus a staging **Landlord/Agent** account if creating/toggling listing statuses). Do not use hardcoded credentials.

1. **Active Rental Property:** Open an active `for_rent` listing from Home → confirm light status bar, unobstructed hero photo + thumbnails below, price above title, `PropertySpecsRow`, Amenities, `Cost Breakdown`, `About`, **Reviews & Ratings above Publisher Details**, `Verified Account` pill separate from role (for verified hosts), `Similar Properties`, and safe-area sticky bar (`Apply for Rent` + `Book Inspection`).
2. **Property for Sale:** Open a `for_sale` listing → confirm `FOR SALE` pill, `Purchase Inquiry` + `Book Inspection` in sticky bar, and confirm direct navigation to `apply` shows `Listed for Sale` blocked state.
3. **Sold or Rented Property:** Open a `sold`, `rented`, or `is_active: false` listing → confirm `SOLD`/`RENTED`/`UNAVAILABLE` pill, unavailable notice banner, blocked sticky bar (`Listing Sold`/`Listing Rented`), `View Application` preserved if an existing application exists, and direct navigation to `booking` or `apply` blocked with `Back to Listing`.
4. **Free Inspection (`₦0`):** Tap `Book Inspection` on a free listing → confirm `Free` fee pill, calendar green dots on available dates, forest-green selected date, `Selected Appointment` summary card, no Escrow checkbox shown, Paystack does **not** open, `Inspection Scheduled` modal appears, and `View in Calendar` opens `/(app)/profile/calendar`.
5. **Paid Inspection (`> ₦0`):** Tap `Book Inspection` on a paid listing → confirm fee pill + escrow note, confirm sticky `Pay ₦X,XXX & Confirm Booking` stays disabled until BOTH a slot is selected AND the Escrow & Protection Policy checkbox is checked → complete Paystack test payment → confirm verification succeeds and `Inspection Scheduled` reflects returned backend status.
6. **Cancelled / Failed Payment:** Start a paid inspection checkout → close/cancel Paystack modal → confirm **no** `Inspection Scheduled` modal appears and retry works cleanly.
7. **Rental Application Submission:** Tap `Apply for Rent` on an active rental → confirm calm light `RecommendInspectionModal` → tap `Proceed with Application` → test invalid date (`2026-02-31`), past date, and offline submit (confirm inputs are preserved!) → submit valid terms → confirm `Application Submitted` modal and updated `Applied` banner on Property Details.
8. **Application Management & Withdrawal:** On the applied listing, tap `Applied ▾` / `Manage` → inspect details in `ManageApplicationModal` → withdraw application → confirm `Application Withdrawn` banner and `Re-apply` button allow submitting a new application.
9. **Missing / Failed Property Loading:** Navigate to `details`, `booking`, or `apply` offline or with a missing/invalid `propertyId` → confirm `Property Not Selected` or `Unable to Load Property` + working `Retry` (never enables free booking on failed load).
10. **Accessibility Fonts & Narrow Screens (360dp Android & iPhone 17 Pro):** Enable large OS font scaling → confirm `PropertySpecsRow` wraps cleanly without truncating values, Cost Breakdown rows align cleanly, and sticky bottom bars clear the home indicator / gesture bar on all 3 screens.

---

## 7. Closure Summary, Risks & Release Readiness (Phase G)

- **Major Design Decisions & UX Improvements:** Unified Property Details, Inspection Booking, and Rental Application onto the Architectural Calm system (`Surface.card`, `Surface.canvas`, `Surface.tint`, `Surface.hairline`, `Radii`, `TouchTarget.min`, light `ScreenHeader` + dark `StatusBar`, safe-area sticky footers). Corrected information hierarchy (`Reviews` above `Publisher`), clarified `Verified Account` KYC vs role, eliminated dark-green modal/header clutter, and made `PropertySpecsRow` wrap cleanly at narrow/large-font sizes.
- **Functional Safeguards Added:** Removed hardcoded booking fallback UUID; blocked loading/failed/missing/unavailable listings across Details, Booking, and Apply; added synchronous double-submit locks and duplicate Paystack callback guards; enforced affirmative payment verification + booking ID matching; preserved user form inputs on recoverable errors.
- **Unresolved Risks & Backend Dependencies:**
  1. Staging verification of `POST /inspections/:id/verify-payment` HTTP 200 payload (must include affirmative `payment_status: 'paid'` or `verified: true`).
  2. Server-side slot release / idempotency after abandoned Paystack checkouts.
  3. Simulator & physical-device visual QA on iPhone 17 Pro and narrow Android.
- **Release Readiness Recommendation:** **Ready for Staging & Device Acceptance QA** (do not ship to production until the 10-point manual QA checklist and live staging `verify-payment` check pass).

