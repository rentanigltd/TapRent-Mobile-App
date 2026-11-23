# RENTA Mobile — Wave 1 Design Closure Report

**Initiative:** Architectural Calm Design Refinement — Wave 1 (Foundation + Navigation Shell + Home Discovery + Favourites)  
**Branch:** `dev-v2`  
**Current HEAD:** `7c757b6` *(plus Checkpoint 4 unstaged changes; zero Git mutations performed by agent)*  
**Status:** **Pending Physical-Device & Simulator Visual QA** — *Wave 1 is NOT declared fully accepted until all revised screens are visually verified on a running iOS simulator and physical Android/iOS devices.*

---

## 1. All Wave 1 Files Changed

### Checkpoint 1 — Design Foundation (Committed in `755ff9e` by `ezekiel`)
- `src/constants/theme.ts`
- `src/components/ui/app-button.tsx`
- `src/components/ui/app-input.tsx`
- `src/components/ui/screen-header.tsx`
- `src/components/ui/empty-state.tsx`

### Checkpoint 2 — Navigation Shell (Committed in `1622727` by `ezekiel`)
- `src/app/(app)/(tabs)/_layout.tsx`
- `src/app/(app)/_layout.tsx`
- `src/components/more/MoreHeader.tsx`
- `src/app/(app)/(tabs)/more.tsx`
- `src/components/messages/MessageHeader.tsx`
- `src/app/(app)/(tabs)/message.tsx`
- `src/app/(app)/(tabs)/favourites.tsx` *(initial header chrome alignment)*

### Checkpoint 3 — Home Discovery & Visual Polish (Committed in `1622727` & `7c757b6` by `ezekiel`)
- `src/components/home/HomeHeader.tsx`
- `src/components/home/FilterChips.tsx`
- `src/components/home/FilterModal.tsx`
- `src/components/home/PropertyCard.tsx`
- `src/components/home/PropertyGrid.tsx`
- `src/components/home/SponsoredSection.tsx`
- `src/components/ui/property-card-skeleton.tsx`
- `src/hooks/useHome.ts`
- `src/hooks/usePropertyDetails.ts`
- `src/app/(app)/(tabs)/index.tsx`

### Checkpoint 4 — Favourites Shortlist & Skeleton/Price Validation (Current Unstaged Working Tree)
- `src/app/(app)/(tabs)/favourites.tsx`
- `src/components/ui/property-card-skeleton.tsx`
- `src/components/home/PropertyCard.tsx`
- `src/components/home/SponsoredSection.tsx`

### Git HEAD Audit Note (Read-Only Verification)
All HEAD transitions observed during Wave 1 were commits authored directly by `ezekiel` on `dev-v2`:
- `755ff9e` (`2026-11-23 11:59:55 +0100`): `refactor: standardize design system tokens and typography in UI components` (Checkpoint 1)
- `1622727` (`2026-11-23 12:37:36 +0100`): `refactor: update home tab UI, headers, and navigation styles` (Checkpoints 2 & 3)
- `7c757b6` (`2026-11-23 12:49:23 +0100`): `refactor: improve filter components UI, accessibility, and safe area handling` (Wave 1 P0/P1 visual polish)

Zero Git mutations were performed by the agent.

---

## 2. Design-System Decisions ("Architectural Calm")

- **Additive Surface & Geometry Tokens (`theme.ts`):** Introduced `Surface` (`canvas: #F7F8F6`, `card: #FFFFFF`, `subtle: #F1F3F1`, `muted: #E8ECE9`, `tint: #EAF4EE`, `hairline: #E6E8E6`, `inputBorder: #D1D5DB`, `inputFocus: #0F3D26`), `Radii` (`sm: 8`, `md: 12`, `lg: 16`, `pill: 9999`), and `TouchTarget` (`min: 44`) without breaking any existing `Palette` or `Typography` exports.
- **Brand Restraint:** Reserved forest green (`Palette.primary.forestGreen`) for active navigation states, primary CTAs, and active filter selections; retired heavy `#0F3D26` card blocks and dark tab headers in favor of crisp light `Surface.card` + `1px Surface.hairline` borders.
- **Shared Primitive Upgrades:** Added `secondary`/`ghost` variants and `size` to `AppButton`; calm `1px` rest / `1.5px` focus states and `minHeight: 48` to `AppInput`; `variant="brand" | "light"` and `44×44` hit targets to `ScreenHeader`; `variant="empty" | "error"` to `EmptyState`.
- **No Incomplete Dark Mode:** Locked the tab bar and `<StatusBar style="dark" />` to the Architectural Calm light palette matching `RootLayout`'s `DefaultTheme`, preventing dark-green tab bar clashes under OS Dark Mode.

---

## 3. Navigation & Role-Specific Behaviour Preserved

- **Tenant, Landlord, Agent:** Exact 4-tab shell (`Home`, `Favourites`, `Messages`, `More`) with unchanged routes, ordering, and destinations.
- **Service Provider:** `hidePropertyFavourites` (`isServiceProviderRole`) continues to hide the `favourites` tab (`href: null`), preserving the 3-tab shell (`Home`, `Messages`, `More`) and `ServiceProviderJobFeed` on Home.
- **Landlord & Agent Quick Action:** Preserved the `+` Create Listing header button on Home (`44×44` `Surface.tint` circular target).
- **Unsupported Role (Admin):** Preserved safe fallback card with `Switch Account Role` action and updated ordinary UI copy from `TapRent` to `RENTA`.
- **Safe-Area & Keyboard:** `tabBarHideOnKeyboard: true` hides the tab bar during search typing; tab bar height uses `52 + bottomPadding` (`Platform.OS === 'ios' ? Math.max(insets.bottom - 4, 8) : Math.max(insets.bottom, 6)`) without double padding.

---

## 4. Home Discovery Improvements

- **Honest Notification Trust:** Replaced hardcoded `hasUnreadNotifications={true}` with real unread derivation from `useGetNotificationsQuery()` (`is_read === false`), defaulting to `false` when loading, empty, or failed.
- **Single Filter Entry & Separated Match Alert:** Removed the duplicate filter icon from `HomeHeader`'s search bar; anchored `"Filters"` first in `FilterChips` with active count badge and contextual `"Reset"` chip; moved Match Alert into a dedicated non-truncating `"New listing alerts"` / `"Set up >"` strip.
- **Editorial `PropertyCard` & Responsive `PropertyGrid`:** Switched phones (`width < 600pt`) to 1-column `16 / 9.5` hero cards and tablets/landscape (`width >= 600pt`) to 2-column grids; removed fake Unsplash stock image fallbacks, fabricated `'Verified Agent'` fallbacks, and the unsubstantiated `"Verified"` badge (which was tied to landlord revalidation, not platform verification); added `React.memo`, `adjustsFontSizeToFit` with legible `0.85` floor (`>= 15px`), and 2-line title ellipsis.
- **Refined `SponsoredSection` & `FilterModal`:** Upgraded sponsored cards to responsive `248–280px` Architectural Calm light cards with 2-line titles, `"Featured Listings"` / `"Sponsored"` header, and `"All Listings"` divider; added explicit `44×44` Close (`×`) button, section dividers, forest-green selected states, and safe-area footer padding to `FilterModal`.
- **Concise Feedback & Skeleton Parity:** Simplified favourite toasts to `"Saved to favorites"` / `"Removed from favorites"` across `useHome.ts` and `usePropertyDetails.ts`; matched `PropertyGridSkeleton` 1-to-1 to `PropertyCard` (`16 / 9.5`, `padding: 12`, `marginBottom: 14`, `paddingTop: 12`).

---

## 5. Favourites Improvements (Checkpoint 4)

- **Functional Customer Support Routing:** Replaced placeholder `toast.info('Contact Support')` with real navigation to `/(app)/message/details` (`id: 'cnv_support'`, matching `More` and `Messages`).
- **Personal Shortlist Framing:** Added a calm shortlist count header (`"1 saved property"` / `"N saved properties"`) and aligned the header title to `"Favourites"`.
- **Full State Coverage:** Implemented initial-load skeleton (`PropertyGridSkeleton` without background refetch flashes), pull-to-refresh (`refreshing` / `onRefresh`), dedicated error state (`EmptyState variant="error"` + `Retry`), and empty shortlist state (`EmptyState variant="empty"` + `Explore Properties` navigating to Home).
- **Reliable Optimistic Removal & Rollback:** Optimistically removes unsaved items via `pendingRemovedIds` + Redux `toggleFavorite`, trusts authoritative server results when `favoritesRes !== undefined` (eliminating stale Redux resurrection when removing the last item), and rolls back both local and Redux state with an error toast if `removeFavorite` fails.

---

## 6. Automated Verification Results

*(All checks executed on current working tree at HEAD `7c757b6`. Physical device / simulator visual QA has NOT been executed by the agent.)*

| Check | Result | Notes |
| :--- | :--- | :--- |
| `npx tsc --noEmit --incremental false` | **PASS (0 errors)** | Full TypeScript project check |
| `npx eslint` (Checkpoint 4 + modified UI files) | **PASS (0 errors, 0 warnings)** | `favourites.tsx`, `property-card-skeleton.tsx`, `PropertyCard.tsx`, `SponsoredSection.tsx` (and earlier `FilterChips`, `FilterModal`, `HomeHeader`, `PropertyGrid`, `_layout`, `index`, `more`, `message`, `MoreHeader`, `MessageHeader`) |
| `node scripts/test_client_r01.mjs` | **15/15 PASS** | Listing subtypes, directory ratings, service requests |
| `node scripts/test_client_r02.mjs` | **17/17 PASS** | Listing description, image crop, Home pagination (`M-05.4`), SP pre-trial layout |
| `node scripts/test_client_r03.mjs` | **13/13 PASS** | Prime boost credits, subscription cancellation, wallet checkout, escrow |
| `node scripts/test_more_refactor.mjs` | **21/21 PASS** | More screen hook, header, profile card, sections |
| `node scripts/test_message_refactor.mjs` | **29/29 PASS** | Inbox hook, header, search, filters, <= 120 lines |
| `node scripts/test_legal_practitioner_removal.mjs` | **30/30 PASS** | Role removal & legal document guardrails |
| Favourites & Skeleton Parity Assertions | **9/9 PASS** | `FAV-01..07`, `POLISH-01..02` |
| `git diff --check` | **PASS** | No whitespace/conflict issues |

### Pre-Existing Failures & Unexecuted Tests (Separated from Wave 1)
- **`scripts/test_client_r04_track_a.mjs` (`A-1.2` — Pre-existing, not re-run in Checkpoint 4):** Known pre-Wave-1 failure caused by commit `7892a09` changing `'Confirm & Issue Receipt'` → `'Issue Receipt'` in `RentReceiptPreviewModal.tsx`. Unrelated to Wave 1 and left untouched per owner instruction.
- **`src/hooks/useHome.ts` ESLint (`react-hooks/set-state-in-effect`, lines 316 & 384 — Pre-existing):** Inside accepted Client-R02 pagination effects; untouched to preserve pagination contracts. Wave 1 additions in `useHome.ts` have 0 lint issues.
- **Device/E2E UI runtime tests:** Not executed in this CLI environment; require iOS Simulator & physical Android/iOS device verification below.

---

## 7. Existing Technical Debt (Logged, Not Touched in Wave 1)

1. `test_client_r04_track_a.mjs` assertion `A-1.2` expects `'Confirm & Issue Receipt'` while `RentReceiptPreviewModal.tsx` uses `'Issue Receipt'` (from pre-Wave-1 commit `7892a09`).
2. `useHome.ts` has two pre-existing `react-hooks/set-state-in-effect` lint violations in pagination reset/accumulation effects.
3. `useMoreMenu.tsx` and `useConversations.ts` still pass `userName: 'TapRent Customer Support'` on `cnv_support` navigation (left untouched outside Wave 1 scope; ready to unify to `'RENTA Customer Support'` in Wave 2 Messages/More).
4. `HomeHeader.tsx` keeps unused `onFilterPress?: () => void` in `HomeHeaderProps` for backward compatibility.

---

## 8. Manual Simulator & Physical-Device QA Checklist

- [ ] **Favourites — Populated Shortlist:** Save 2+ properties on Home → open Favourites → verify shortlist count header (`"N saved properties"`), crisp 1-column cards, and tap-to-open Property Details.
- [ ] **Favourites — Removal & Last Item:** Tap heart to remove a property → verify immediate optimistic removal and `"Removed from favorites"` toast; remove the last property → verify clean transition to `"Your Shortlist Is Empty"` with `"Explore Properties"` CTA (no stale Redux items).
- [ ] **Favourites — Failure Rollback & Error State:** Simulate offline/airplane mode → attempt removal → verify property rolls back into shortlist with error toast; pull-to-refresh or cold-load offline → verify `"Unable to Load Shortlist"` error state and working `"Retry"` button.
- [ ] **Favourites — Customer Support & Explore:** Tap header `headset` icon → confirm navigation to `cnv_support` chat screen; tap `"Explore Properties"` on empty shortlist → confirm navigation to Home tab.
- [ ] **Home — Visual Polish Validation (Small Android 360pt & iPhone 17 Pro):** Verify `"New listing alerts"` + `"Set up >"` does not truncate, filter chips do not clip horizontally, `"Featured Listings"` 2-line titles and `"All Listings"` divider look balanced, no `"Verified"` badge appears, and loading skeletons match card height cleanly.
- [ ] **Home — Dynamic Font Scaling & Extreme Prices:** Increase OS text size → verify prices remain legible (`>= 14–15px`) without overlapping or clipping, and `FilterModal` `×` Close button and safe-area footer CTA behave cleanly.
- [ ] **Light & Dark OS Appearance:** Toggle system Dark Mode on both Android and iOS → confirm dark status bar icons, white tab bar with native height (no double padding), and clean light headers across all 4 tabs.
- [ ] **All 4 Roles:** Verify Tenant, Landlord/Agent (`+` button), and Service Provider (`Favourites` hidden, `ServiceProviderJobFeed` intact).

---

## 9. Remaining Design Risks

- **Staging Data Quality:** Extreme placeholder prices (e.g. 12+ digits) or missing photos in staging data are now safely handled, but real production listing quality (photo resolution, concise titles) will determine final visual polish.
- **Cross-Tab Visual Transition into Wave 2 Screens:** While `Messages` and `More` headers now match the Architectural Calm shell, their inner lists/cards (`ConversationList`, `MoreProfileCard`, `MoreMenuSection`) still carry pre-Wave-1 density and pill styling until Wave 2.

---

## 10. Recommended Wave 2 Scope

1. **Messages & Inbox Refinement (P2-1):** Simplify conversation row badges and metadata density (3 scannable elements per row, restrained neutral role metadata, forest green reserved for unread/active states) and unify `cnv_support` display title to `'RENTA Customer Support'`.
2. **More Menu & Role-Specific Quick Access (P2-2):** Refine `MoreProfileCard` and `MoreMenuSection` to Architectural Calm surfaces and introduce high-frequency role quick actions for Landlords/Agents (`My Listings`, `Inspections`, `Portal`, `Wallet`) and Service Providers (`My Jobs`, `Wallet`, `Profile`).
3. **Property Details Polish:** Align Property Details gallery overlays, price/fee breakdown hierarchy, and sticky action bar with Wave 1 `Surface`, `Radii`, and `AppButton` tokens.

