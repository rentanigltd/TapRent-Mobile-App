# RENTA MOBILE — WAVE 3 / CHECKPOINT 4
## Scope Discovery, Architectural Calm Audit & Implementation Plan

**Project:** RENTA Mobile / TapRent  
**Repository:** `/Users/macbook/devs/RENTA-MOBILE-APP`  
**Milestone:** Wave 3 — Checkpoint 4  
**Mode:** READ-ONLY AUDIT AND PLANNING ONLY  
**Implementation Authorization:** NOT GRANTED (Awaiting Owner Approval)  
**Audit Date:** 2026-11-23  

---

## 1. Executive Summary

Documentary and codebase inspection confirms the authoritative Wave 3 Checkpoint 4 scope:

**Subscriptions / Premium (`src/app/(app)/profile/premium.tsx`) + Property Boost (`src/app/(app)/property/boost.tsx`)** and their five dedicated UI components (`SubscriptionSummaryCard`, `EntitlementCard`, `PlanCard`, `CategoryFilterChips`, `BoostPackageCard`).

### Why This Is Authoritatively Checkpoint 4
- `PRODUCT_DESIGN_AUDIT.md` (`L96-99`, `L170-171`, `L195`) explicitly defines **Wave 3 (P1 Operations & Trust)** as:
  `more.tsx` + `wallet/index.tsx` + **`profile/premium.tsx`** + **`property/boost.tsx`**.
- Wave 3 Checkpoints 1 (`Messages`), 2 (`More`), and 3 (`Wallet`) are now implemented and committed on `dev-v2` (`4452520b3135e161273a02d4c0e26ddff3e37b72`).
- Both screens are directly linked from the accepted Wave 3 surfaces (`WalletHeader` `"Prime"` button → `/(app)/profile/premium`; `More` `"Premium"` → `/(app)/profile/premium`; `More` `"Boost a Listing"` → `/(app)/property/boost`), yet **both still render legacy dark `#0F3D26` headers, hardcoded hexes, sub-44pt buttons, custom inline empty/error states, and `9px` badge typography**, breaking visual continuity immediately upon leaving `More` or `Wallet`.

**Zero application source files, tests, or master task documents were modified during this audit.**

---

## 2. Evidence Identifying the Intended Checkpoint 4 Scope

| Source Document | Exact Evidence | Status |
| :--- | :--- | :--- |
| `PRODUCT_DESIGN_AUDIT.md` (`L96-99`) | Section 3.7 groups `wallet/index.tsx`, `property/boost.tsx`, and `profile/premium.tsx` together as the financial operations cluster with visual noise, mixed radii (`12, 14, 16, 20`), and competing card weights. | Authoritative |
| `PRODUCT_DESIGN_AUDIT.md` (`L170-171`) | P1 Item 6: *"Wallet, Subscriptions & Boost Visual Cohesion (`wallet/index.tsx`, `profile/premium.tsx`, `property/boost.tsx`): Standardize card elevation, radii (`16px`), and restrained color usage so financial screens feel calm, private-banking-grade, and trustworthy."* | Authoritative |
| `PRODUCT_DESIGN_AUDIT.md` (`L195`) | Recommended Sequence — **Wave 3 (P1 Operations & Trust):** `more.tsx` + `wallet/index.tsx` + `profile/premium.tsx` + `property/boost.tsx`. | Authoritative |
| `RENTA_ANTIGRAVITY_MASTER_TASKS.md` (Wave 3 section) | Records Checkpoint 1 (`Messages`), Checkpoint 2 (`More`), and Checkpoint 3 (`Wallet`) completed/committed; `profile/premium.tsx` and `property/boost.tsx` are the exact unaddressed Wave 3 targets. | Verified |

### Dependencies on Accepted Checkpoints 1–3
- **Checkpoint 2 (`More`):** `More` routes directly to `/(app)/profile/premium` (all roles) and `/(app)/property/boost` (Landlords & Agents).
- **Checkpoint 3 (`Wallet`):** `WalletHeader` routes directly to `/(app)/profile/premium`, and both `useSubscriptions.ts` and `useBoostListing.ts` read live server-authoritative NGN balance from `GET /user/wallet` (`extractAvailableWalletBalance`) and invalidate `['Billing', 'Wallet', 'Ledger']` on checkout.

### Explicit Exclusions
- No changes to Client-R03 billing/boost checkout logic, Paystack WebView verification, `payment_method: "wallet" | "paystack"` payloads, Prime boost credit calculation (`prime_access.units_balance`), or subscription cancellation refund disclosure copy (`M-06`, `M-07`, `M-08`, `M-15`).
- No Wallet Group C features, no REM-03 changes, no Legal Practitioner mobile features, no T33 scope expansion.

---

## 3. Initial Git Snapshot

Recorded via read-only Git commands before audit:
- **Current Branch:** `dev-v2`
- **Full HEAD SHA:** `4452520b3135e161273a02d4c0e26ddff3e37b72`
- **Staged Changes:** None
- **Unstaged Changes:** None (working tree clean — Wave 3 Checkpoints 2 & 3 have been committed by the owner)
- **Untracked Files:** None
- **Git Mutations Performed:** Zero.

---

## 4. Source-File & Route Inventory

### Routes (2 Screens)
1. `src/app/(app)/profile/premium.tsx` (`L1-421`) — Subscriptions & Services screen (`My Services` entitlements + recurring subscriptions with cancellation disclosure modal; `Plans & Pricing` role-filtered catalog with Wallet/Paystack checkout).
2. `src/app/(app)/property/boost.tsx` (`L1-673`) — Boost a Listing screen (owned property picker modal, active boost pill, Prime Member 1-click boost card with `prime_access.units_balance` remaining credits, dynamic `listing_boost` catalog packages, Paystack/Wallet checkout).

### Dedicated UI Components (5 Files)
3. `src/components/wallet/SubscriptionSummaryCard.tsx` (`L1-179`) — Active service count, role pill, and `My Services` / `Plans & Pricing` segmented switcher.
4. `src/components/wallet/EntitlementCard.tsx` (`L1-254`) — Displays each `UserEntitlement` (`service_name`, raw `service_code`, status badge, remaining days/units/freemium chips, `Upgrade Plan` / `Renew Pass` row).
5. `src/components/wallet/PlanCard.tsx` (`L1-183`) — Displays catalog `BillingPlan` (`serviceName`, `plan.name`, duration tag, `₦` price, description, feature checklist, `Get Pass` CTA).
6. `src/components/wallet/CategoryFilterChips.tsx` (`L1-97`) — Role-filtered horizontal service category chips (`All`, `Prime Access`, `Match Alerts`, `Job Plug`, `Legal Docs`, `Listing Boost`, `Boost Profile`).
7. `src/components/property/boost/BoostPackageCard.tsx` (`L1-141`) — Selectable boost package card (icon, title, duration, `₦` price, `POPULAR`/`BEST VALUE` badge, features list).

### Hooks & Services (Audited — Preserve Contracts)
- `src/hooks/useSubscriptions.ts` (`L1-387`) — Queries `useGetEntitlementsQuery`, `useGetCatalogQuery`, `useGetSubscriptionsQuery`, `useGetWalletQuery`; executes `useInitiateCheckoutMutation` (`wallet` | `paystack`) and `useCancelSubscriptionMutation`.
- `src/hooks/useBoostListing.ts` (`L1-515`) — Queries `useGetMyPropertiesQuery`, `useGetCatalogQuery`, `useGetEntitlementsQuery`, `useGetWalletQuery`, `useGetPropertyBoostStatusQuery`; executes `useBoostPrimeListingMutation` and `useInitiatePropertyBoostCheckoutMutation` (`wallet` | `paystack`).
- `src/services/billingApi.ts` (`L1-118`) & `src/utils/billingHelpers.ts` (`L1-197`) — Authoritative billing endpoints & Client-R03 helpers.

---

## 5. Current UX & Architectural Assessment

1. **Abrupt Visual Break from Accepted `More` & `Wallet`:**
   - Both `premium.tsx` (`L284-295`) and `boost.tsx` (`L406-417`) still render solid dark `#0F3D26` (`Palette.primary.darkGreen`) headers without `<StatusBar style="dark" />`, causing an immediate light-to-dark flash when tapping `Prime` from the light `WalletHeader` or `Premium` / `Boost a Listing` from the light `More` screen.
2. **Legacy Design Drift & Token Mixing:**
   - `premium.tsx` uses `#FAFAFA`, `#F3F4F6`, `#E5E7EB`, `#FEE2E2`, `#FCA5A5`, `#DC2626` raw hexes; `boost.tsx` uses `Palette.primary.darkGreen` borders, `borderRadius: 14 / 20`, and `fontSize: 9` on `BoostPackageCard.tsx:121` (`badgeTagText`, violating the `>= 11px` typography floor).
   - `EntitlementCard.tsx:85` exposes raw snake_case backend identifiers (`match_alerts`, `listing_boost`, `job_plug`) directly under the human-readable service name.
3. **Accessibility & Touch Target Gaps:**
   - `premium.tsx:296` back button (`padding: 6`, no `minWidth/minHeight: 44`, no `accessibilityLabel`), `cancelSubBtn` (`paddingVertical: 6`, `< 44pt`), `emptyBtn` (`paddingVertical: 8`, `< 44pt`).
   - `SubscriptionSummaryCard.tsx:152` tab buttons (`paddingVertical: 8`, `< 44pt`, no `accessibilityRole="tab"`).
   - `EntitlementCard.tsx:136` action row (`paddingTop: 8`, `< 44pt`, no `accessibilityRole="button"`).
   - `CategoryFilterChips.tsx:73` filter chips (`paddingVertical: 6`, `< 44pt`, no `accessibilityRole="tab"`).
   - `PlanCard.tsx:164` CTA (`paddingVertical: 10`, `< 44pt`) and `BoostPackageCard.tsx:15` lacks `accessibilityRole="radio"` / `accessibilityState={{ selected: isSelected }}`.
4. **Missing Error / Retry States:**
   - `useSubscriptions.ts` does not destructure `isError` from `useGetEntitlementsQuery` or `useGetCatalogQuery`, so network failures silently render `"No Subscriptions"` / `"No Plans Available"` empty states instead of an error view with `Retry`.
   - `useBoostListing.ts` does not expose `isCatalogError` / `refetchCatalog` or `isPropertiesError` / `refetchMyProperties`, so failed catalog fetches render `"No additional boost packages available at this time"` with no retry button.
5. **Legacy `TapRent` Copy:**
   - `useSubscriptions.ts:29` contains `"Full monthly access to all TapRent features..."` inside `FALLBACK_PRIME_PLAN`.
6. **Hardcoded Fallback Plans in `useSubscriptions.ts:23-65` & `usePremium.ts:93-250`:**
   - Note: `useSubscriptions.ts` appends `FALLBACK_PRIME_PLAN` (`₦15,000`) and `FALLBACK_PROFILE_BOOST_PLAN` (`₦5,000`) if missing from catalog; keep catalog contract untouched unless separately authorized, and never fabricate prices or alter Client-R03 checkout logic.

---

## 6. Backend Contract & Role-Permission Inventory

| Endpoint | Role Access | Verified Response / Behavior |
| :--- | :--- | :--- |
| `GET /billing/entitlements` | All authenticated roles | Returns `UserEntitlement[]` (`service_code`, `service_name`, `has_access`, `status`, `days_remaining`, `units_balance`, `freemium_rules`, `expires_at`). Authoritative source for `prime_access.units_balance` (`M-06.1`). |
| `GET /billing/catalog` | All authenticated roles | Returns `CatalogItem[]` (`service`, `plans`). |
| `GET /billing/subscriptions` | All authenticated roles | Returns `UserSubscription[]` (`id`, `plan_name`, `status`, `valid_until`, `current_period_end`, `cancel_at_period_end`, `auto_renew`). |
| `POST /billing/checkout` | All authenticated roles | Accepts `{ plan_id, state?, payment_method: "wallet" \| "paystack", redirect_url? }`; invalidates `['Billing', 'Wallet', 'Ledger']`. |
| `POST /billing/subscriptions/:id/cancel` | Subscription owner | Accepts `{ reason }`; returns period-end cancellation confirmation (`M-07`). |
| `GET /properties/me` | Landlord / Agent | Returns owned properties eligible for boost. |
| `GET /properties/:id/boost` | Landlord / Agent | Returns `PropertyBoostStatus` (`is_boosted`, `days_remaining`, `boost_expires_at`). |
| `POST /properties/:id/boost/prime` | Prime Landlord / Agent | Applies Prime boost credit; enforces server credit exhaustion (`M-06`). |
| `POST /properties/:id/boost/checkout` | Landlord / Agent (`403` for non-owner/agent) | Accepts `{ plan_id, payment_method: "wallet" \| "paystack", state? }`; invalidates `['Billing', 'Properties', 'Wallet', 'Ledger']`. |
| `GET /user/wallet` | All authenticated roles | Supplies authoritative `available_balance` and `is_frozen` via `extractAvailableWalletBalance` (`M-08`). |

---

## 7. Prioritized Findings

### P1 — High Impact
1. **Dark-Header Chrome Clash (`premium.tsx`, `boost.tsx`):** Both routes break Wave 3 Architectural Calm continuity from `More` and `Wallet`.
2. **Silent Error-as-Empty States (`premium.tsx`, `boost.tsx`):** Failed entitlements, catalog, or properties fetches display empty states instead of explicit `EmptyState variant="error"` with `Retry`.
3. **Sub-44pt Interactive Controls Across All 7 Files:** Back buttons, `Cancel` subscription button, filter chips, segmented tabs, `Upgrade Plan`/`Renew Pass`, and `Get Pass` CTAs fall below `TouchTarget.min`.

### P2 — Medium Impact
4. **Raw Backend Codes & Below-Floor Typography:** `EntitlementCard.tsx:85` shows raw `service_code` (`match_alerts`), and `BoostPackageCard.tsx:121` uses `fontSize: 9`.
5. **Legacy `TapRent` Copy (`useSubscriptions.ts:29`):** Ordinary description text references `"TapRent"` instead of `"RENTA"`.
6. **Memoization & Screen-Reader Semantics:** `SubscriptionSummaryCard`, `EntitlementCard`, `PlanCard`, `CategoryFilterChips`, and `BoostPackageCard` are not wrapped in `React.memo` and lack tab/radio/button accessibility semantics.
7. **Wallet Balance Context Visibility on `boost.tsx`:** `useBoostListing` already fetches `walletAvailableBalance` and `isWalletFrozen` (`boost.tsx:38-39`), and `useSubscriptions` already fetches them too, yet neither screen displays a calm read-only wallet availability hint (or frozen notice) before checkout.

---

## 8. Group A — Frontend-Only Architectural Calm Recommendations

1. **Unified Light Architectural Calm Headers & Surfaces (`premium.tsx`, `boost.tsx`):**
   - Replace dark `#0F3D26` headers with `Surface.card` + `1px Surface.hairline` divider, `<StatusBar style="dark" />`, `Palette.neutrals.ink` titles/icons, `TouchTarget.min` (`44×44`) icon buttons, and `Surface.canvas` scroll areas.
2. **Card, Radius & Typography Standardization (`SubscriptionSummaryCard`, `EntitlementCard`, `PlanCard`, `CategoryFilterChips`, `BoostPackageCard`):**
   - Standardize cards onto `Surface.card`, `1px Surface.hairline`, `Radii.lg`/`Radii.md`, `Palette.primary.forestGreen` active states, and `Surface.tint` badges.
   - Raise `BoostPackageCard` badge text from `9px` to `>= 11px`.
   - Hide raw snake_case `service_code` in `EntitlementCard` (or format cleanly as human-readable subtitle).
   - Wrap all 5 components in `React.memo` and add `TouchTarget.min` + accessibility roles/labels (`tab`, `radio`, `button`).
3. **Unified Empty & Loading States:**
   - Adopt `EmptyState` (`@/components/ui/empty-state`) in `premium.tsx` (empty entitlements, empty catalog) and `boost.tsx` (empty properties, empty packages).
4. **Brand Copy Alignment:**
   - Replace `"TapRent"` → `"RENTA"` in `useSubscriptions.ts:29` (ordinary UI copy only; preserve redirect URLs and backend identifiers).

---

## 9. Group B — Existing-Backend Integration Recommendations

1. **Expose & Render Query Error/Retry States (`useSubscriptions.ts`, `useBoostListing.ts`, `premium.tsx`, `boost.tsx`):**
   - Surface `isEntitlementsError`, `isCatalogError`, `isSubscriptionsError` from existing RTK Query hooks in `useSubscriptions.ts`, and `isCatalogError`, `isPropertiesError` + `refetchCatalog`, `refetchMyProperties` in `useBoostListing.ts`.
   - Render `EmptyState variant="error"` with functional `Retry` buttons instead of misleading empty states when requests fail.
2. **Read-Only Authoritative Wallet Balance Context (`boost.tsx`, `premium.tsx`):**
   - Optionally display a compact, calm read-only wallet balance pill (`Wallet: ₦...` or `Wallet Frozen`) using the already-queried `walletAvailableBalance` / `isWalletFrozen` from `GET /user/wallet` (no client-side deductions; purely informational alongside existing Paystack/Wallet checkout modal).
3. **Pull-to-Refresh on `boost.tsx`:**
   - Add `RefreshControl` wired to existing `refetchMyProperties`, `refetchEntitlements`, `refetchWallet`, and `refetchBoostStatus` (matching `premium.tsx` and `wallet/index.tsx`).

---

## 10. Group C — Out-of-Scope & Backend-Dependent Exclusions (DO NOT IMPLEMENT)

- Modifying `POST /billing/checkout`, `POST /properties/:id/boost/checkout`, `POST /properties/:id/boost/prime`, or `POST /billing/subscriptions/:id/cancel` payloads or Client-R03 business rules (`M-06`, `M-07`, `M-08`, `M-15`).
- Removing or altering `FALLBACK_PRIME_PLAN` / `FALLBACK_PROFILE_BOOST_PLAN` pricing logic without backend catalog confirmation.
- Adding automated subscription refunds, proration calculators, coupon/promo codes, or split Wallet+Paystack checkout.
- Modifying `More`, `Messages`, `Wallet`, `REM-03`, `SP-007`, or frozen `T33` release scope.

---

## 11. Proposed Implementation File List (9 Files)

1. `src/app/(app)/profile/premium.tsx`
2. `src/app/(app)/property/boost.tsx`
3. `src/components/wallet/SubscriptionSummaryCard.tsx`
4. `src/components/wallet/EntitlementCard.tsx`
5. `src/components/wallet/PlanCard.tsx`
6. `src/components/wallet/CategoryFilterChips.tsx`
7. `src/components/property/boost/BoostPackageCard.tsx`
8. `src/hooks/useSubscriptions.ts` *(minimal read-only error flags + `TapRent` → `RENTA` copy only; zero checkout/cancellation logic changes)*
9. `src/hooks/useBoostListing.ts` *(minimal read-only error flags + `handleRefresh` only; zero checkout/credit logic changes)*

*(Plus a new automated test suite `scripts/test_wave3_checkpoint4_billing_ui.mjs` upon implementation approval.)*

---

## 12. Regression Risks & Mitigation

1. **Risk:** Accidentally altering Client-R03 `M-06` (Prime Boost Credit Exhaustion), `M-07` (Subscription Cancellation Refund Disclosure), or `M-08` (Wallet Checkout).  
   **Mitigation:** Preserve exact cancellation modal disclosure copy, `useSubscriptions` error title (`'Cancellation Failed'`), `resolvePrimeBoostCredits`, and `extractAvailableWalletBalance`; re-run `scripts/test_client_r03.mjs` (`13/13`) after every edit.
2. **Risk:** Breaking `Wallet` → `Prime` or `More` → `Premium` / `Boost a Listing` navigation.  
   **Mitigation:** Keep route paths and params unchanged; re-run `scripts/test_wave3_checkpoint3_wallet.mjs` (`28/28`) and `scripts/test_more_refactor.mjs` (`21/21`).

---

## 13. Automated Verification Results (Current Baseline)

| Command | Exit Code | Result |
| :--- | :---: | :--- |
| `npx tsc --noEmit --incremental false` | `0` | **PASS (0 errors)** |
| `node scripts/test_client_r03.mjs` | `0` | **PASS (13 / 13)** |
| `node scripts/test_wave3_checkpoint3_wallet.mjs` | `0` | **PASS (28 / 28)** |
| `node scripts/test_more_refactor.mjs` | `0` | **PASS (21 / 21)** |
| `node scripts/test_message_refactor.mjs` | `0` | **PASS (29 / 29)** |
| `git diff --check` | `0` | **PASS** |

---

## 14. Proposed Physical-Device QA Scenarios (Post-Implementation)

1. **QA-01:** Open `Subscriptions` from `More` and from `WalletHeader` `"Prime"` button; verify light Architectural Calm header, dark status bar, and back navigation.
2. **QA-02:** Open `Boost a Listing` from `More` (Landlord/Agent); verify light Architectural Calm header, property picker modal, and pull-to-refresh.
3. **QA-03:** Verify `SubscriptionSummaryCard`, `EntitlementCard`, `CategoryFilterChips`, `PlanCard`, and `BoostPackageCard` on narrow Android (~360dp) and under large Dynamic Type (no `9px` text, no clipping, `>= 44pt` touch targets).
4. **QA-04:** Toggle airplane mode on `Subscriptions` and `Boost a Listing`; confirm explicit error states with working `Retry` (never silent empty states).
5. **QA-05:** Verify Prime Boost remaining credits / exhausted state (`M-06`), Subscription Cancellation refund disclosure modal (`M-07`), and Wallet vs. Paystack checkout selection (`M-08`) remain 100% intact.

---

## 15. Final Git Safety Snapshot

*(Verified immediately after creating `WAVE3-CHECKPOINT4-SCOPE-AUDIT.md`.)*

- **Branch:** `dev-v2` (unchanged)
- **HEAD SHA:** `4452520b3135e161273a02d4c0e26ddff3e37b72` (unchanged)
- **Staged / Unstaged Changes:** None
- **Only Untracked File Created:** `WAVE3-CHECKPOINT4-SCOPE-AUDIT.md`

---

## 16. Explicit Owner Approval Gate

Implementation is **NOT STARTED**. Please review Sections 8–11 and confirm whether you approve implementing **Wave 3 — Checkpoint 4: Subscriptions (`profile/premium.tsx`) & Boost Listing (`property/boost.tsx`)** under **Group A + Group B ONLY**, with **Group C** excluded.

**FINAL STATUS:** `CHECKPOINT 4 SCOPE IDENTIFIED — READY FOR IMPLEMENTATION APPROVAL`

