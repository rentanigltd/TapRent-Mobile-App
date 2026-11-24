# RENTA MOBILE — WAVE 5
## High-Frequency Operational Hubs — Architectural Calm Scope Audit

**Repository:** `/Users/macbook/devs/RENTA-MOBILE-APP`  
**Milestone:** Wave 5 — High-Frequency Operational Hubs  
**Mode:** READ-ONLY SCOPE AUDIT  
**Implementation Authorization:** NOT GRANTED  
**Previously Completed:** Waves 1–3 and Wave 4 Checkpoint 1 — ACCEPTED & CLOSED  

---

## 1. Executive Summary

This read-only scope audit evaluates the six remaining high-frequency operational routes reached from Home and More — totaling **5,934 lines** in the route files alone and **8,545+ additional lines** across their direct hooks and sub-components:

1. `src/app/(app)/notifications.tsx` (`130` lines)
2. `src/app/(app)/notification/[id].tsx` (`503` lines)
3. `src/app/(app)/profile/calendar.tsx` (`2,565` lines; `useCalendar.ts` `985` lines)
4. `src/app/(app)/profile/porter.tsx` (`1,325` lines; `usePorterHub.ts` `340` lines + 6 Porter components)
5. `src/app/(app)/property/listings.tsx` (`772` lines; `useListings.ts` `63` lines)
6. `src/app/(app)/property/create-listing.tsx` (`639` lines; `useCreateListing.ts` `1,899` lines + 7 listing components totaling `5,661` lines)

**Core Audit Conclusions:**

- **Universal Architectural Calm Gap:** All six routes still render legacy solid dark-green (`Palette.primary.darkGreen` `#0F3D26`) headers/backgrounds, **zero** use `Surface.*`, `TouchTarget.min`, or `EmptyState` in their route files, **five of six** omit `<StatusBar>` altogether, and **191 raw hex values** appear across the six route files (`calendar.tsx`: 119, `porter.tsx`: 42, `listings.tsx`: 29, `create-listing.tsx`: 1).
- **Customer-Facing `TapRent` Brand Drift (6 Live Occurrences):**
  - `src/app/(app)/profile/calendar.tsx:1512`: `"Would you recommend this property to other TapRent users?"`
  - `src/app/(app)/profile/porter.tsx:409`: `tenant.rentaId.replace(/^RENTA/i, 'TAPRENT')` (actively rewrites `RENTA` prefix to `TAPRENT` on tenant IDs!)
  - `src/components/porter/PorterTicketsList.tsx:104`: `"Your taprent property has no ongoing repair or service tickets at this time."`
  - `src/components/porter/TenantLeaseCard.tsx:67,84`: `"Synchronizing your tenancy details from TapRent."` and `"You do not have an active tenancy registered on TapRent right now."`
  - `src/components/porter/LandlordMetricsCard.tsx:52`: `"Listed on TapRent"`
- **Real Existing-Backend Error/Refresh Gaps (No New Endpoints Needed):**
  - `notifications.tsx` ignores `isError`, `isFetching`, and `refetch` from `useGetNotificationsQuery()`, lacks pull-to-refresh, and does not wire existing `useMarkAllNotificationsReadMutation` (`PATCH /notifications/read-all`).
  - `notification/[id].tsx` duplicates list-unwrapping logic and lacks loading/error/deleted-item states when deep-linked without route params.
  - `listings.tsx` / `useListings.ts` ignores `isError` and `isFetching` (pull-to-refresh binds `refreshing={isLoading}` instead of `isFetching`, and API failures silently render empty/stale data).
  - `calendar.tsx` / `useCalendar.ts` does not expose `isError` from `useGetInspectionsQuery`.
- **Safer Implementation Splitting Recommended:** Because `calendar.tsx` (`2,565` lines) contains financially sensitive Paystack, escrow-release, and Touchpoint 3 verification boundaries, and `create-listing.tsx` + its 3 steps exceed `5,600` lines, this audit recommends **five bounded checkpoints** (`5.1 Notifications`, `5.2A My Portal`, `5.2B Calendar (Visual-Only, Financial Logic Frozen)`, `5.3A My Listings`, `5.3B Create/Edit Listing`) instead of combining high-risk monoliths.

---

## 2. Initial Git Snapshot

Captured via read-only Git commands prior to file inspection:

| Field | Value |
|---|---|
| **Branch** | `dev-v2` |
| **Full HEAD SHA** | `6000436d0932e8327d2f82375d69e1623b31036a` |
| **Staged Changes** | None |
| **Unstaged Changes** | `M RENTA_ANTIGRAVITY_MASTER_TASKS.md`, `M WAVE4-CHECKPOINT1-AUTH-ONBOARDING-IMPLEMENTATION-REPORT.md` (pre-existing Wave 4 Checkpoint 1 acceptance closure) |
| **Untracked Files** | None (before creating this audit report) |

---

## 3. Six-Route Inventory

| # | Route | Lines | Primary Hook(s) | Key Sub-Components | Risk Tier |
|---|---|---|---|---|---|
| 1 | `src/app/(app)/notifications.tsx` | 130 | `useGetNotificationsQuery`, `useMarkNotificationReadMutation` | `ScreenHeader`, `NotificationList`, `NotificationCard`, `NotificationListSkeleton` | **Low** |
| 2 | `src/app/(app)/notification/[id].tsx` | 503 | `useGetNotificationsQuery`, `useMarkNotificationReadMutation` | Inline card, category resolver, deep-link action router | **Low–Med** (Touchpoint 3 params) |
| 3 | `src/app/(app)/profile/calendar.tsx` | 2,565 | `useCalendar` (985L), `useGetInspectionAvailabilityQuery`, `useGetInspectionInventoryLogQuery`, `useGetEntitlementsQuery` | `PaystackCheckoutModal`, `InspectionPayoutNoticeCard`, `ReviewForm`, 5 inline modals | **High** (Financial/Escrow) |
| 4 | `src/app/(app)/profile/porter.tsx` | 1,325 | `usePorterHub` (340L), `useTerminateTenancyMutation`, `useAssignOfflineTenantMutation` | `PorterHeroCard`, `TenantLeaseCard`, `LandlordMetricsCard`, `PorterQuickActions`, `PorterTicketsList`, `DocumentVaultList`, 3 inline modals | **Medium** (REM-03 frozen) |
| 5 | `src/app/(app)/property/listings.tsx` | 772 | `useListings` (63L), `useDeletePropertyMutation`, `useRevalidatePropertyMutation` | `BatchInspectionSlotModal`, `PropertyGridSkeleton` | **Medium** |
| 6 | `src/app/(app)/property/create-listing.tsx` | 639 | `useCreateListing` (1,899L) | `StepHeader`, `PropertyImagesPicker`, `StepOneLocationForm`, `StepTwoFeaturesForm` (1,570L), `StepThreePreviewForm` (1,500L), `ConfigureSlotsModal` (1,003L), `ConfigureSlotsCard` (479L) | **High** (Multi-step form) |

---

## 4. Architectural Calm Inconsistency Matrix

| Route | Header | Canvas / Card | StatusBar | Raw Hexes | `Surface.*` / `TouchTarget` | Typography Floor | `TapRent` Strings | Error / Retry |
|---|---|---|---|---|---|---|---|---|
| `notifications.tsx` | Dark green (`ScreenHeader`) | White / `#FFF` | Missing | 0 (route) | 0 / 0 | `NotificationCard` `newPillText`: `9px` (`L183`), `timeText`: `11px` (`L167`) | None | Missing (`isError`/`refetch` unused) |
| `notification/[id].tsx` | Dark green custom `headerBar` | `#F7F9F7` (`offWhite`) + rounded sheet | RN `StatusBar` `light-content` | 0 | 0 / 0 | `categoryBadgeText` & `readBadgeText`: `11px` (`L434,447`) | None | Missing (no loading/error/deleted state) |
| `profile/calendar.tsx` | Dark green custom `headerBar` | Legacy white/grey + heavy inline modals | Missing | **119** | 0 / 0 | Sub-12px badges & dense buttons | 1 (`L1512`: `other TapRent users`) | `useCalendar` omits `isError` |
| `profile/porter.tsx` | Dark green custom `headerBar` | Legacy white/grey + 3 inline modals | Missing | **42** | 0 / 0 | Small toolbar pills (`< 44pt`) | 1 in route (`L409`: `TAPRENT`) + **4** in Porter cards | Strong on Tenant Lease & Owner Roster; none on Conversations |
| `property/listings.tsx` | Dark green custom `headerBar` | `#F8FAF8` + `#FFFFFF` cards | Missing | **29** | 0 / 0 | `statusBadgeText`, `boostPillText`, `revalidationPillText`: `10px` (`L617,662,681`); `inspectionFeeTag`: `11px` (`L648`) | None | Missing (`isError`/`isFetching` unused) |
| `property/create-listing.tsx` | Dark green `headerBar` + dark green `StepHeader` | `#F7F9F7` | Missing | 1 (route); many in step sub-forms | 0 / 0 | `StepHeader`: `11px` (`L108,117`) | None | Edit load error + Retry present; Step 2 validation is toast-only |

---

## 5. Notifications List & Detail Contract Map (Checkpoint 1)

### API Surface (`src/services/notificationApi.ts`)
- `GET /notifications` (`useGetNotificationsQuery`, provides tag `'Notifications'`)
- `PATCH /notifications/:notification_id/read` (`useMarkNotificationReadMutation`, invalidates `'Notifications'`)
- `PATCH /notifications/read-all` (`useMarkAllNotificationsReadMutation`, invalidates `'Notifications'`) — **already defined and exported, currently unused in UI**.

### Current Behavior & Gaps
- **`notifications.tsx` (`130` lines):**
  - Unwraps `notificationRes` across 3 response shapes (`Array`, `data[]`, `data.notifications[]`).
  - On tap: fires `markRead(item.id)` if `!item.isRead`, extracts `entityId`, `entityType`, `propertyId`, `inspectionId`, `reference`, and pushes `/(app)/notification/[id]`.
  - Top-right headset icon triggers a stub `toast.info("Contact Support")` (`L74`).
  - **Missing states:** Does not destructure `isError`, `isFetching`, or `refetch`; API failures render `"All Caught Up!"` (`NotificationList` empty state). No `RefreshControl`. No pagination on backend (do NOT fabricate pagination).
- **`notification/[id].tsx` (`503` lines):**
  - Duplicates the exact `notificationRes` unwrapping (`L40–50`) and calls `markRead(params.id)` on mount (`L91–95`).
  - Resolves category badge + deep-link action across 10 destinations: Inspection Calendar (with **Touchpoint 3** `verifyInspectionId` + `reference`), Property Details, Match Alerts, Jobs, My Portal (`porter`), Document Vault, Wallet, Messages, My Listings, or Back.
  - **Missing states:** Does not handle `isLoading` or `isError` when opened via deep link without route params, nor a deleted/unavailable notification (`!matched && !params.title`).
- **Checkpoint Boundary Assessment:** `notifications.tsx`, `notification/[id].tsx`, `NotificationList.tsx`, and `NotificationCard.tsx` are tightly coupled, low-risk, and **ideal as a single Checkpoint 1**.

---

## 6. Calendar Complexity & Sensitive-Code Boundaries (Checkpoint 2B)

`src/app/(app)/profile/calendar.tsx` (`2,565` lines) + `src/hooks/useCalendar.ts` (`985` lines) is the **highest-risk screen in Wave 5**.

### Financially & Operationally Sensitive Boundaries (STRICTLY FROZEN)
1. **Touchpoint 3 Deep-Link Payment Verification (`calendar.tsx:232–237`):** `useEffect` calling `handleVerifyCalendarPayment(searchParams.verifyInspectionId, searchParams.reference)`. **Do not touch.**
2. **Paystack Checkout Modal & Callbacks (`calendar.tsx:208–217` & modal render):** `PaystackCheckoutModal`, `handlePayInspectionFee` (`L690`), `handleCalendarPaystackVerify`, `handleCalendarPaystackSuccess`, `handleCalendarPaystackClose`. **Do not touch.**
3. **Inspection Attendance & Escrow Settlement (`calendar.tsx:741, 759`, `useCalendar.ts`):** `handleConfirmAttendance(bookingId)` and its escrow release confirmation modal. **Do not touch.**
4. **Host Payout Disclosure (`calendar.tsx:14–16, 220–224, 702`):** `InspectionPayoutNoticeCard` + `extractInspectionFeeRules(billingEntitlements)` (verified by `test_client_r03.mjs` `M-15.3`). **Must remain rendered and unchanged.**
5. **Property Accuracy Log Fetch Guard (`calendar.tsx:49–175`):** `InspectionAccuracyAction` / `InspectionAccuracyFetcher` — specifically treats only `404` as "no log exists" so `500`/network errors never enable duplicate submissions. **Preserve verbatim.**
6. **Five Inline Modals:** Reschedule (`useGetInspectionAvailabilityQuery`), Cancel, Inventory Accuracy Log (contains `L1512` `TapRent` copy), Rate Property (`ReviewForm` → `POST /reviews`), Service Provider Add/Edit Schedule Event (`local_task`).

### Safe Extraction / Redesign Assessment
- **Do NOT perform a broad architectural rewrite of Calendar.**
- In a dedicated **Checkpoint 2B** (separated from My Portal), limit changes to:
  - Light Architectural Calm header + `<StatusBar style="dark" />` + `Surface.canvas` / `Surface.card` / `Surface.hairline` styling.
  - Replacing raw hexes (`119` occurrences) with theme tokens and fixing `44pt` touch targets on header, week-strip navigation, and tab/filter toggles.
  - Fixing `"TapRent"` → `"RENTA"` at `L1512`.
  - Exposing `isError` from `useGetInspectionsQuery` in `useCalendar.ts` (read-only error banner + Retry via existing `refetch`, without touching any mutation/payment handler).
  - Optional low-risk **presentation-only** extraction of the top header / week-date strip if needed to keep diffs readable, leaving all 5 modals and payment/escrow hooks untouched in place.

---

## 7. My Portal Role & Lease/Ticket Boundaries (Checkpoint 2A)

`src/app/(app)/profile/porter.tsx` (`1,325` lines) + `src/hooks/usePorterHub.ts` (`340` lines) + 6 components in `src/components/porter/`.

### Role-Specific Structure
- **Tenant (`isTenant`):** `PorterHeroCard` + `TenantLeaseCard` (with `tenancyErrorInfo` + `retryTenancy` from accepted REM-02) + `PorterQuickActions` + Tabs (`Overview`, `Tickets`, `Files & Vault`).
- **Landlord / Agent (`isOwnerRole`):** `LandlordMetricsCard` + Tenancy & Properties Roster (`Occupied` vs `Vacant` filter pills, `tenantsErrorInfo` + `retryTenants`, inline tenant action toolbar: Chat, Invite, Edit, Docs, Terminate, and Vacant `Assign Tenant` modal) + Tabs (`Overview`, `Ticket Review`, `Files & Vault`).
- **Service Provider:** `PorterHeroCard` + `PorterQuickActions` + Tabs (`Overview`, `Jobs`, `Files & Vault`).

### Strict Boundaries & Findings
- **REM-03 Ticket Restriction (FROZEN):** `PorterTicketsList` (`tickets` mapped from `useGetConversationsQuery` where `context_type === 'service_request'`) must NOT alter ticket recipient visibility, permissions, or role filtering. Only fix the `"taprent"` typo (`PorterTicketsList.tsx:104`) and apply calm card/surface tokens.
- **Accepted REM-02 Lease Safeguards (FROZEN):** Preserve `normalizeActiveTenancy`, `normalizeLandlordTenantsList`, `classifyTenancyError`, neutral unverified payment status wording, and `canRoleViewTenantActiveLease` / `canRoleAccessOwnerTenants`.
- **Brand Copy Drift (5 Occurrences):**
  - `porter.tsx:409`: `tenant.rentaId.replace(/^RENTA/i, 'TAPRENT')` → display `tenant.rentaId` directly as RENTA!
  - `TenantLeaseCard.tsx:67,84`, `LandlordMetricsCard.tsx:52`, `PorterTicketsList.tsx:104`: replace `TapRent`/`taprent` with `RENTA`.
- **Honest Caveat Found (`porter.tsx:176–180`):** `handleSaveEditTenancy` currently displays a local `toast.success` without calling a backend mutation. Do **not** fabricate an undocumented edit-tenancy endpoint; keep existing behavior untouched and note it as a backend dependency.

---

## 8. My Listings Existing Behavior (Checkpoint 3A)

`src/app/(app)/property/listings.tsx` (`772` lines) + `src/hooks/useListings.ts` (`63` lines).

- **Data Source:** `useGetMyPropertiesQuery()` (`GET /properties/me`) with offline fallback to Redux `selectAllProperties` filtered by `owner_id`.
- **Supported Status Values Observed (`L24–32, 285–287`):**
  - Available states: `available`, `for_rent`, `for_sale`, `lease`, `short_let` → badge `"Available"`.
  - Unavailable states: `rented` → `"Rented"`, `sold` → `"Sold"`, `deleted` → unavailable.
  - Draft/unpublished: `unpublished`, `draft` (suppresses `"Boosted"` badge).
  - Revalidation status: `revalidation_status === 'validated'` (`"Validated"`) vs due (`"Revalidation Due"`).
- **Actions Per Card:** Tap card → `/(app)/property/details`; **Edit** → `/(app)/property/create-listing?edit_id=...`; **Slots** → `BatchInspectionSlotModal` (T24); **Boost** → `/(app)/property/boost?property_id=...`; **Revalidate** → `POST /properties/:id/revalidate` (`useRevalidatePropertyMutation`); **Delete** → `DELETE /properties/:id` (`useDeletePropertyMutation`).
- **Gaps Identified:**
  1. Legacy dark-green header, 29 raw hexes, no `<StatusBar style="dark" />`, `10px` status/boost/revalidation badges, `< 44pt` filter chips and card action pills.
  2. `useListings.ts` ignores `isError` and `isFetching`; `RefreshControl` uses `refreshing={isLoading}` (so pull-to-refresh never spins on refetch) and API failures have no Retry state.
  3. Bulk selection toolbar (`Select All` + per-card checkboxes, `L233–250`) has checkboxes wired to `selectedIds` but no bulk action button — preserve existing selection behavior without inventing unsupported bulk API mutations.

---

## 9. Create/Edit Listing Three-Step Map (Checkpoint 3B)

`src/app/(app)/property/create-listing.tsx` (`639` lines) + `src/hooks/useCreateListing.ts` (`1,899` lines).

| Step | Component(s) | Exact Contents (Code-Verified) |
|---|---|---|
| **Step 1: Location & Media** | `PropertyImagesPicker` (`363`L) + `StepOneLocationForm` (`617`L) | Up to 8 photos (multi-select + single **4:3 crop** via `handleAddCroppedImage` / `handleReplaceImageWithCrop` — accepted Client-R02); 6 `ListingType`s (`apartment`, `house`, `land`, `commercial`, `office`, `warehouse`) + subtypes (accepted Client-R01); `ListingStatus` (`for_rent`, `for_sale`, `short_let`, `lease`); State/LGA `LocationPicker`, City, Area, Street, House Number, Nearest Bus Stop, Description. |
| **Step 2: Features, Pricing & Slots** | `StepTwoFeaturesForm` (`1,570`L) + `ConfigureSlotsCard` (`479`L) + `InspectionPayoutNoticeCard` + `ConfigureSlotsModal` (`1,003`L) | Conditional specs for 5 branches (`land`, `commercial`, `office`, `warehouse`, `house`/`apartment`); Financials (Rent/Price, Agency/Agent fee, Caution, Legal/Agreement, Utility, Service Charge, Inspection Fee); `InspectionPayoutNoticeCard` (Client-R03 M-15.3); optional inspection slot configuration (`draftSlots` in create mode / `persistedSlots` in edit mode — accepted T24 & REM-04). |
| **Step 3: Preview & Publish** | `StepThreePreviewForm` (`1,500`L) | Full listing preview (gallery, title/location, specs, fee breakdown, slots summary, host info), jump-to-edit step buttons (`onEditStep`), and final `handlePostListing` (`POST /properties` or `PUT /properties/:id`). |

**Preserved Contracts & Blocked Feature:**
- Access guard (`canConfigureSlots` — Landlord/Agent only), Edit-mode loading/error/retry (`isLoadingProperty`, `isPropertyError`, `refetchProperty`), Client-R01 subtypes, Client-R02 4:3 crop, Client-R03 `InspectionPayoutNoticeCard`, T24/REM-04 slot batching, and auto-generated title (`${category} at ${area}`, `useCreateListing.ts:1511`).
- **`M-01B` Custom Property Title remains BACKEND-BLOCKED:** Do NOT add a custom title input field to Step 1 or payload.

---

## 10. Step 2 Redesign Opportunities (`step-two-features-form.tsx`)

`StepTwoFeaturesForm` (`1,570` lines) is the densest form in the app:
- **Current Friction:** All 5 property-type branches + financial fields + `InspectionPayoutNoticeCard` + `ConfigureSlotsCard` + navigation buttons render inside one long vertical stream using raw `TextInput`s, inconsistent border/background hexes, small segmented controls (`< 44pt`), and no visual section rhythm between **Specifications**, **Pricing & Fees**, and **Inspection Availability**.
- **Safe Group A Visual Improvements (Zero Business-Logic Changes):**
  - Wrap each logical group (`Specifications`, `Pricing & Fee Breakdown`, `Inspection Availability`) in crisp Architectural Calm `Surface.card` + `Surface.hairline` + `Radii.lg` section cards with clear section titles and consistent spacing.
  - Align raw `TextInput` styles with `AppInput`'s Architectural Calm tokens (`Surface.card`, `Surface.inputBorder`, `Surface.inputFocus`, `Radii.md`, `minHeight: 48`) without altering any `value`/`onChangeText`/numeric handler.
  - Upgrade `SegmentedControl` and `MultiOptionChips` to `minHeight: TouchTarget.min` (`44pt`), `>= 12px` text, and `accessibilityRole="radio"` / `accessibilityState={{ selected }}`.
  - Keep `StepHeader` on a light `Surface.card` + `Surface.hairline` bar (instead of heavy dark green) with `>= 12px` labels and `44pt` step tabs, preserving `step` / `setStep` / `onNextStep` state retention across back/forward navigation.
- **Excluded from Step 2 Redesign:** Do NOT change `useCreateListing.ts` validation rules, fee math, payload keys, `ConfigureSlotsModal`, or `InspectionPayoutNoticeCard` payout disclosure.

---

## 11. Backend / API Contract Freeze Matrix

| Checkpoint | Frozen Services & Endpoints |
|---|---|
| **5.1 Notifications** | `notificationApi.ts`: `GET /notifications`, `PATCH /notifications/:id/read`, `PATCH /notifications/read-all`. Preserve Touchpoint 3 params (`verifyInspectionId`, `reference`). |
| **5.2A My Portal** | `tenantApi.ts` (`GET /tenant/active-tenancy`, `GET /tenant/applications`), `landlordApi.ts` (`GET /landlord/dashboard`, `GET /landlord/tenants`, `GET /landlord/applications`, `POST /landlord/tenancies/:id/terminate`, `POST /landlord/properties/:id/assign-tenant`), `chatApi.ts` (`GET /conversations`), `tenancyNormalizer.ts` (REM-02). |
| **5.2B Calendar** | `inspectionApi.ts`, `billingApi.ts`, `useCalendar.ts` payment/escrow/attendance/reschedule/cancel/inventory-log mutations, `PaystackCheckoutModal`, `InspectionPayoutNoticeCard`. |
| **5.3A My Listings** | `propertiesApi.ts`: `GET /properties/me`, `DELETE /properties/:id`, `POST /properties/:id/revalidate`, `BatchInspectionSlotModal`. |
| **5.3B Create/Edit Listing** | `propertiesApi.ts` (`POST /properties`, `PUT /properties/:id`, `GET /properties/:id`), `useCreateListing.ts` payloads/validation/4:3 crop/slot batching, `ConfigureSlotsModal`. |

---

## 12. Group A — Visual & Accessibility Improvements (All 6 Routes)

1. Migrate all six screens from dark-green headers to light Architectural Calm headers (`Surface.card` + `Surface.hairline` bottom border, `Palette.neutrals.ink` title/icons, `<StatusBar style="dark" />`) and `Surface.canvas` page backgrounds.
2. Replace all `191+` raw hex values across routes and sub-components with `Surface.*`, `Palette.*`, and `Radii.*` tokens.
3. Enforce `TouchTarget.min` (`44pt`) and `accessibilityRole`/`accessibilityLabel`/`accessibilityState` on all header icons, filter chips, tab toggles, action pills, and segmented controls.
4. Lift all `9px–11px` badges/pills/subtitles (`NotificationCard`, `notification/[id]`, `listings.tsx`, `StepHeader`) to the `>= 12px` practical readability floor (or `11px` minimum only for compact micro-pills where wrapping would break layout, never `9px`/`10px`).
5. Standardize all 6 live customer-facing `TapRent`/`TAPRENT` strings to **RENTA**.
6. Adopt shared `EmptyState` and `AppButton` consistently where hand-rolled equivalents exist.

---

## 13. Group B — Existing-Backend UX Improvements (No New Endpoints)

1. **Notifications (`5.1`):**
   - Wire `isError`, `isFetching`, and `refetch` on `notifications.tsx` (explicit error + Retry state + `RefreshControl`).
   - Wire existing `useMarkAllNotificationsReadMutation` (`PATCH /notifications/read-all`) as a calm `"Mark all read"` header/bar action when unread count > 0.
   - Extract shared `unwrapNotifications` helper to eliminate list/detail duplication; add explicit loading, error + Retry, and unavailable/deleted-notification states on `notification/[id].tsx`.
2. **My Portal (`5.2A`):**
   - Expose clear pull-to-refresh feedback and accessible tab/filter switching while preserving all REM-02 error/retry cards and REM-03 ticket boundaries verbatim.
3. **Calendar (`5.2B`):**
   - Surface read-only `isError` + Retry state from `useGetInspectionsQuery` in `calendar.tsx` without touching any mutation, payment, or escrow handler.
4. **My Listings (`5.3A`):**
   - Expose `isError` and `isFetching` from `useListings.ts`; bind `RefreshControl` to `isFetching` and render an explicit `EmptyState` error + Retry view when `GET /properties/me` fails.
5. **Create/Edit Listing (`5.3B`):**
   - Improve Step 2 visual grouping, keyboard scrolling, and step-navigation clarity without changing validation rules or payloads.

---

## 14. Proposed Checkpoint Implementation Plan

Rather than combining high-risk monoliths, this audit recommends **5 bounded checkpoints** (splitting proposed Checkpoints 2 and 3 into `A`/`B` sub-checkpoints):

| Checkpoint | Routes & Scope | Why This Boundary Is Safer |
|---|---|---|
| **5.1 — Notifications** | `notifications.tsx`, `notification/[id].tsx`, `NotificationList`, `NotificationCard` | Low risk, self-contained, quick win; fixes missing error/retry & wires existing `markAllRead`. |
| **5.2A — My Portal** | `profile/porter.tsx` + 6 `components/porter/*` | Isolates REM-02/REM-03 & 5 `TapRent` fixes away from Calendar's payment/escrow state machines. |
| **5.2B — Calendar (Visual-Only)** | `profile/calendar.tsx` (+ read-only `isError` pass-through in `useCalendar.ts`) | Dedicated focus on 2,565-line screen with Paystack/escrow/attendance strictly frozen and regression-gated. |
| **5.3A — My Listings** | `property/listings.tsx` + `useListings.ts` (`isError`/`isFetching`) | Self-contained 772-line list; fixes `10px` badges, pull-to-refresh, and API error/retry state. |
| **5.3B — Create/Edit Listing** | `property/create-listing.tsx`, `step-header`, `property-images-picker`, `step-one`, `step-two`, `step-three` | Dedicated focus on 3-step form & Step 2 rhythm while freezing `useCreateListing.ts` (1,899L) & `ConfigureSlotsModal`. |

---

## 15. Automated Regression Coverage & Non-Mutating Baseline Results

### Executed Baseline Results (Read-Only, `HEAD 6000436d0932e8327d2f82375d69e1623b31036a`)

| Command | Exit | Result | Notes |
|---|---|---|---|
| `npx tsc --noEmit --incremental false` | `0` | **PASS** | 0 TypeScript errors |
| `git diff --check -- src/` | `0` | **PASS** | Clean |
| `node scripts/test_client_r01.mjs` | `0` | **15 / 15 PASS** | Listing subtypes & directory intact |
| `node scripts/test_client_r02.mjs` | `0` | **17 / 17 PASS** | 4:3 crop & responsive cards intact |
| `node scripts/test_client_r03.mjs` | `0` | **13 / 13 PASS** | `InspectionPayoutNoticeCard` & billing intact |
| `node scripts/test_configure_slots.mjs` | `0` | **36 / 36 PASS** | T24 slot creation/edit intact |
| `node scripts/test_rem04_inspection_availability.mjs` | `0` | **24 / 24 PASS** | 3-month availability batching intact |
| `node scripts/test_legal_practitioner_removal.mjs` | `0` | **30 / 30 PASS** | 4-role taxonomy intact |
| `node scripts/test_rem02_active_lease_porter.mjs` | `0` | **23 / 24** | 1 pre-existing static assertion (`PAY-REM02-04` on untouched `TenantLeaseCard.tsx`) |
| `node scripts/test_wave4_checkpoint1_auth_onboarding.mjs` | `0` | **51 / 52** | 1 expected git-diff check (`W4C1-50`) due to unstaged owner-authorized `RENTA_ANTIGRAVITY_MASTER_TASKS.md` closure |

*(Known pre-existing Wave 3 exceptions `W3C4-28` and `W3C3-26` remain tracked separately from Wave 5.)*

### Coverage Gaps
- **Zero dedicated automated test suites** exist for `notifications.tsx`, `notification/[id].tsx`, or `listings.tsx`. Each Wave 5 checkpoint should add a focused `scripts/test_wave5_checkpoint*.mjs` suite.

---

## 16. Physical-Device QA Recommendations (Not Run)

- **Checkpoint 5.1 (Notifications):** Unread vs read rendering, tap → `markRead` → detail view, `Mark all read`, pull-to-refresh, offline error + Retry, deep-link into inspection/property/wallet/portal destinations, unavailable notification fallback, back navigation.
- **Checkpoint 5.2A (My Portal):** Tenant active lease & error/retry, Landlord/Agent Occupied vs Vacant roster, RENTA ID formatting (no `TAPRENT`), Terminate & Assign Tenant modals, Tickets tab untouched (REM-03 frozen), Files & Vault tab.
- **Checkpoint 5.2B (Calendar):** Week navigation & Today jump, Inspections vs Schedule tabs, All vs Selected Date filter, Reschedule/Cancel/Accuracy/Rate/Add-Event modals, Paystack checkout & Attendance confirmation untouched, `InspectionPayoutNoticeCard` visible for hosts.
- **Checkpoint 5.3A (My Listings):** Owned listings across All/Rented tabs, status/boost/revalidation badges, pull-to-refresh, offline error + Retry, Edit/Slots/Boost/Revalidate/Remove actions.
- **Checkpoint 5.3B (Create/Edit Listing):** 3-step Create & Edit flows across residential + land/commercial, 4:3 image crop & multi-upload, Step 2 layout/keyboard scrolling/state retention on back/forward, optional slot configuration, Step 3 preview & submission.

---

## 17. Backend Dependencies & Deferred Features

- **`M-01B` Custom Property Title:** Backend-blocked — do not implement.
- **`REM-03` Ticket Role Isolation & Recipient Transparency:** Fully deferred — do not touch.
- **Edit Tenancy API (`porter.tsx:176–180`):** Currently a local toast stub; no backend update-tenancy endpoint exists — do not fabricate.
- **Inspection Payment & Escrow Verification:** Explicitly excluded — do not touch.
- **Notifications Pagination / Server-Side Filtering:** Not exposed by `GET /notifications` — do not fabricate.
- **Bulk Listing Actions (`listings.tsx`):** Checkboxes exist locally without a bulk API endpoint — do not fabricate.

---

## 18. Exact Proposed File Modifications (Per Checkpoint — None Executed Yet)

- **5.1 Notifications:** `src/app/(app)/notifications.tsx`, `src/app/(app)/notification/[id].tsx`, `src/components/notifications/NotificationList.tsx`, `src/components/notifications/NotificationCard.tsx`, new `scripts/test_wave5_checkpoint1_notifications.mjs`.
- **5.2A My Portal:** `src/app/(app)/profile/porter.tsx`, `src/components/porter/{PorterHeroCard,TenantLeaseCard,LandlordMetricsCard,PorterQuickActions,PorterTicketsList,DocumentVaultList}.tsx`, new `scripts/test_wave5_checkpoint2a_porter.mjs`.
- **5.2B Calendar:** `src/app/(app)/profile/calendar.tsx`, minimal read-only `isError` export in `src/hooks/useCalendar.ts`, new `scripts/test_wave5_checkpoint2b_calendar.mjs`.
- **5.3A My Listings:** `src/app/(app)/property/listings.tsx`, `src/hooks/useListings.ts` (`isError`/`isFetching`), new `scripts/test_wave5_checkpoint3a_listings.mjs`.
- **5.3B Create/Edit Listing:** `src/app/(app)/property/create-listing.tsx`, `src/components/listing/{step-header,property-images-picker,step-one-location-form,step-two-features-form,step-three-preview}.tsx`, new `scripts/test_wave5_checkpoint3b_create_listing.mjs`.

---

## 19. Final Git Snapshot

Verified via read-only Git commands after creating this report:

| Field | Value |
|---|---|
| **Branch** | `dev-v2` |
| **Full HEAD SHA** | `6000436d0932e8327d2f82375d69e1623b31036a` (unchanged) |
| **Staged Changes** | None |
| **Unstaged Changes** | `M RENTA_ANTIGRAVITY_MASTER_TASKS.md`, `M WAVE4-CHECKPOINT1-AUTH-ONBOARDING-IMPLEMENTATION-REPORT.md` (pre-existing, untouched) |
| **Untracked Files** | `?? WAVE5-OPERATIONAL-HUBS-SCOPE-AUDIT.md` (this report only) |
| **Application / Test / Existing Report Modifications** | **ZERO** |

---

## 20. Owner Authorization Gate

No Wave 5 implementation is authorized yet. To proceed, please confirm:

1. **Recommended First Step:** Authorize **Wave 5 — Checkpoint 1 (Notifications: Group A + Group B)** (`notifications.tsx`, `notification/[id].tsx`, `NotificationList`, `NotificationCard`).
2. **Checkpoint Splitting Preference:** Confirm whether you approve splitting Checkpoint 2 into **5.2A (My Portal)** + **5.2B (Calendar)** and Checkpoint 3 into **5.3A (My Listings)** + **5.3B (Create/Edit Listing)** for minimal regression risk.

---

**WAVE 5 — OPERATIONAL HUBS SCOPE AUDIT COMPLETE / IMPLEMENTATION APPROVAL PENDING**

