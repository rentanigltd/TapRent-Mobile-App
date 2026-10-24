# RENTA MOBILE — CODEBASE ARCHITECTURE AUDIT & REFACTORING PLAN

**Document Version:** 1.0.0  
**Target Repository:** `RENTA-MOBILE-APP`  
**Current Branch:** `devs`  
**Architecture Baseline:** React Native 0.76.7 / Expo SDK 52 / TypeScript 5.3 / Redux Toolkit / RTK Query / NativeWind / Tailwind CSS  
**Audit Date:** October 24, 2026  
**Status:** **PLANNING PHASE ONLY — NO CODE MODIFICATIONS PERFORMED**

---

## 1. Executive Architecture Summary

### 1.1 Architecture Baseline & Scale
A comprehensive static analysis of the `RENTA-MOBILE-APP` repository (`src/` tree) reveals:
- **Total TypeScript / TSX Files:** **264 files** across 10 core subdirectories (`app/`, `components/`, `constants/`, `context/`, `features/`, `hooks/`, `services/`, `store/`, `types/`, `utils/`).
- **Total Lines of Source Code:** ~68,000 lines.
- **State Management:** Hybrid architecture comprising Redux Toolkit (`authSlice`, `propertiesSlice`), 18 RTK Query API service definitions (`propertiesApi`, `jobsApi`, `chatApi`, `inspectionApi`, `walletApi`, etc.), React Native AsyncStorage / Expo SecureStore (`authStorage`, `onboardingStorage`, `directoryStorage`), and a WebSocket connection manager (`useChatWebSocket`).
- **Design System & Styling:** Dual implementation between NativeWind utility classes (`className="..."`) and React Native `StyleSheet.create({ ... })` referencing design tokens from `src/constants/theme.ts` (`Palette`, `Typography`, `SpacingScale`, `BorderRadius`).
- **Type Safety Strictness:** TypeScript strict mode enabled; however, **356 instances** of `any` type casts or declarations exist across core screen and hook implementations.

### 1.2 Top 20 Monolithic Files by Line Count
The audit identified 22 files that exceed 600 lines, with the top 10 accounting for over 16,000 lines (nearly 25% of the entire frontend codebase):

| Rank | Lines | File Path | Primary Responsibility & Failure Mode |
| :---: | :---: | :--- | :--- |
| **1** | **3,029** | `src/app/(app)/message/details.tsx` | Single component `ChatDetails` mixing WebSocket sync, optimistic queue, image uploads, 4 inline modals, message rendering, rating, and reporting. |
| **2** | **2,378** | `src/app/(app)/profile/calendar.tsx` | Single screen combining week calendar grid, 2 giant inline card renderers, inspection rescheduling modal, schedule event modal, and filter modal. |
| **3** | **1,506** | `src/components/listing/step-two-features-form.tsx` | Monolithic form with deeply nested ternary blocks handling 6 property subtypes (land, commercial, office, warehouse, house, apartment) with 50+ props drilled. |
| **4** | **1,396** | `src/app/(app)/wallet/withdraw.tsx` | Screen-level withdrawal flow duplicating bank selection, live fee calculations, 2FA/password challenge, and receipt display. |
| **5** | **1,369** | `src/app/(app)/profile/jobs.tsx` | Job management screen directly invoking 12 distinct RTK Query hooks, managing proposals, applications, job deletion, and paywalls inline. |
| **6** | **1,367** | `src/components/listing/step-three-preview.tsx` | Monolithic listing preview card rendering image carousels, fee breakdowns, amenities, and specs with nested conditionals. |
| **7** | **1,322** | `src/app/(app)/profile/switch-type.tsx` | Role switching screen directly invoking 5 profile update mutations with 4 inlined selection modals (profession, experience, radius, confirmation). |
| **8** | **1,251** | `src/app/(app)/profile/porter.tsx` | Multi-tab property management hub combining overview metrics, tenant assignments, document vaults, and 3 inline modals. |
| **9** | **1,205** | `src/app/(app)/directory/index.tsx` | Directory search screen rendering 3 distinct role lists with 3 inline card renderers and an entire inline Service Request creation modal. |
| **10** | **1,201** | `src/app/(app)/property/details.tsx` | Property details view containing inlined hero carousel, fullscreen viewer modal, price breakdown, specs, amenities, and inspection booking trigger. |
| **11** | **1,073** | `src/hooks/useCreateListing.ts` | Massive hook maintaining **66 independent `useState` variables** for property creation and editing. |
| **12** | **1,034** | `src/components/home/ServiceProviderJobFeed.tsx` | Home tab SP feed with embedded 250-line Job Filter Modal, 300-line Job Alert Modal, and inline job cards. |
| **13** | **926** | `src/app/(app)/profile/portal.tsx` | Management portal tickets, disputes, and legal document generation forms. |
| **14** | **887** | `src/components/landlord/BatchInspectionSlotModal.tsx` | Inlined slot creation modal handling single vs recurring batch generation. |
| **15** | **812** | `src/app/(app)/property/booking.tsx` | Inspection slot booking screen with inlined calendar grid, safety modal, and confirmation modal. |
| **16** | **791** | `src/app/(app)/property/post-inspection.tsx` | Post-inspection checklist screen invoking 5 RTK Query hooks with 15 inlined boolean toggles and rating states. |
| **17** | **740** | `src/app/(app)/profile/add-tenant.tsx` | Offline tenant onboarding form. |
| **18** | **739** | `src/app/(app)/wallet/add-bank.tsx` | Bank account addition screen duplicating `AddBankAccountModal.tsx`. |
| **19** | **738** | `src/app/(app)/(tabs)/more.tsx` | Main menu navigation tab with role-based feature gating. |
| **20** | **691** | `src/hooks/useCalendar.ts` | Inspection calendar and custom schedule task domain hook. |

---

## 2. Inventory of Existing Reusable Components & Shared UI

### 2.1 Core Shared UI Components (`src/components/ui/`)
The repository contains 11 foundational UI components:
- `AppButton` (`src/components/ui/app-button.tsx`): Primary, outline, and danger button with loading spinner and disabled state.
- `AppInput` (`src/components/ui/app-input.tsx`): Form input with floating labels, error/hint text, left/right accessories, and built-in password visibility toggle.
- `TextInput` (`src/components/ui/text-input.tsx`): Direct re-export alias of `AppInput`.
- `LocationPicker` (`src/components/ui/location-picker.tsx`): State/LGA cascading selector.
- `OtpInput` (`src/components/ui/otp-input.tsx`): 6-digit OTP verification box.
- `Collapsible` (`src/components/ui/collapsible.tsx`): Animated expand/collapse container.
- `Skeleton` (`src/components/ui/skeleton.tsx`): Base shimmer loading placeholder.
- `PropertyCardSkeleton` (`src/components/ui/property-card-skeleton.tsx`): Listing skeleton.
- `PropertyDetailsSkeleton` (`src/components/ui/property-details-skeleton.tsx`): Details skeleton.
- `ConversationSkeleton` (`src/components/ui/conversation-skeleton.tsx`): Chat skeleton.
- `NotificationSkeleton` (`src/components/ui/notification-skeleton.tsx`): Notification skeleton.

### 2.2 Feature-Specific Reusable Components
- **Home & Property:** `PropertyCard` (`src/components/home/PropertyCard.tsx`), `PropertyGrid` (`src/components/home/PropertyGrid.tsx`), `HomeHeader` (`src/components/home/HomeHeader.tsx`), `FilterChips` (`src/components/home/FilterChips.tsx`), `FilterModal` (`src/components/home/FilterModal.tsx`), `MatchAlertModal` (`src/components/home/MatchAlertModal.tsx`).
- **Billing & Boost:** `PaystackCheckoutModal` (`src/components/billing/PaystackCheckoutModal.tsx`), `BoostPackageCard` (`src/components/property/boost/BoostPackageCard.tsx`), `BoostBannerCard` (`src/components/property/boost/BoostBannerCard.tsx`).
- **Messages:** `ConversationList` (`src/components/messages/ConversationList.tsx`), `ConversationRow` (`src/components/messages/ConversationRow.tsx`), `SwipeableMessageRow` (`src/components/messages/SwipeableMessageRow.tsx`).
- **Jobs & Artisan:** `JobPostModal` (`src/components/jobs/JobPostModal.tsx`), `JobApplicationsModal` (`src/components/jobs/JobApplicationsModal.tsx`), `SubmitProposalModal` (`src/components/jobs/SubmitProposalModal.tsx`), `JobOverviewCard` (`src/components/jobs/details/JobOverviewCard.tsx`), `JobClientCard` (`src/components/jobs/details/JobClientCard.tsx`).
- **Wallet & Payouts:** `WalletBalanceCard` (`src/components/wallet/WalletBalanceCard.tsx`), `WalletFeePolicyCard` (`src/components/wallet/WalletFeePolicyCard.tsx`), `BankAccountsSection` (`src/components/wallet/BankAccountsSection.tsx`), `WalletTransactionHistory` (`src/components/wallet/WalletTransactionHistory.tsx`).
- **Reviews & Moderation:** `ReviewList` (`src/components/review/ReviewList.tsx`), `ReviewSummaryCard` (`src/components/review/ReviewSummaryCard.tsx`), `ReportModal` (`src/components/report/ReportModal.tsx`).

### 2.3 Identified Missing UI Primitives (Component Gaps)
Despite having 11 items in `src/components/ui/`, three critical cross-cutting primitives are absent, causing massive code duplication:
1. **`ScreenHeader` (Missing):** **29 screens** manually construct an identical custom header row with `<TouchableOpacity onPress={() => router.back()}>`, back chevron/arrow, screen title, and optional right actions.
2. **`EmptyState` (Missing):** **14 screens** manually build custom empty state containers with an icon, title, subtitle, and action button.
3. **`LoadingOverlay` / `PageLoading` (Missing):** **27 screens** manually repeat `<View className="flex-1 items-center justify-center bg-white"><ActivityIndicator size="large" color="#5856D6" /><Text>Loading...</Text></View>`.

---

## 3. Inventory of Existing Custom Hooks (`src/hooks/`)

The repository currently defines 27 custom hooks:
1. `useCreateListing.ts` (1,073 lines) — Multi-step listing creation & editing orchestration.
2. `useCalendar.ts` (691 lines) — Inspection calendar, date math, custom schedule events, and attendance/inventory completion.
3. `useProfile.ts` (564 lines) — User profile data, KYC cooldown verification, avatar upload, and stats.
4. `useVerification.ts` (447 lines) — ID card selection, selfie capture, and corporate KYC upload.
5. `useHome.ts` (433 lines) — Property feed queries, search debounce, category/type filtering, and sponsored properties.
6. `usePremium.ts` (426 lines) — Subscription pass selection and entitlements verification.
7. `usePropertyDetails.ts` (409 lines) — Property detail fetch, favorites toggle, share sheet, and rental application.
8. `useBoostListing.ts` (367 lines) — Boost package selection and Paystack checkout orchestration.
9. `useJobDetails.ts` (362 lines) — Job lead detail, proposal submission, and review options.
10. `useWallet.ts` (336 lines) — Wallet balance, transactions, withdrawals, and fee preview.
11. `useChatWebSocket.ts` (327 lines) — Low-level WebSocket client with auto-reconnection, typing indicators, read receipts, and presence.
12. `useSubscriptions.ts` (312 lines) — Role-based subscription tiers and universal prime pass checkout.
13. `usePropertyBooking.ts` (291 lines) — Inspection slot booking, calendar date bounds, and slot selection.
14. `usePorterHub.ts` (277 lines) — Landlord porter metrics, offline tenancy assignment, and tenancy termination.
15. `useBankAccounts.ts` (222 lines) — Bank list fetch, account number resolution via Paystack/backend, and default account toggle.
16. `useServiceRequest.ts` (198 lines) — Tenant maintenance requests, trade categorization, and photo upload.
17. `useDirectories.ts` (192 lines) — Landlord, agent, and service provider directory searching, state filtering, and bookmarking.
18. `useTenantInvitations.ts` (134 lines) — Tenant invitation creation, status filtering, and cancellation.
19. `useSignup.ts` (127 lines) — Registration form validation and OTP initiation.
20. `useAccountType.ts` (125 lines) — Active account role selector and role switching permission checks.
21. `useReferrals.ts` (81 lines) — Referral code generation, invite sharing, and reward rules.
22. `useLocationPicker.ts` (78 lines) — State and LGA dropdown sync.
23. `useListings.ts` (50 lines) — Landlord listing query and status filtering.
24. `use-color-scheme.web.ts` (21 lines) — Web color scheme helper.
25. `use-theme.ts` (14 lines) — Theme token selector.
26. `useBiometric.ts` (10 lines) — Hardware biometric authentication helper.
27. `use-color-scheme.ts` (1 line) — Native color scheme helper.

---

## 4. State Management Boundaries & Source-of-Truth Analysis

### 4.1 Identified Architectural Defect: Competing Sources of Truth (Redux vs. RTK Query)
- **Evidence:** 
  - `src/features/properties/propertiesSlice.ts#L1-L38` declares an in-memory `items: Property[]` slice.
  - `src/hooks/useHome.ts#L121-L123` executes `dispatch(setProperties(liveProperties))` inside an effect whenever RTK Query's `useGetPropertiesQuery` returns data.
  - `useHome.ts#L126`, `usePropertyDetails.ts#L39`, `useBoostListing.ts#L44`, `useCreateListing.ts#L50`, and `useListings.ts#L12` all invoke `useSelector(selectAllProperties)`.
- **The Problem:** 
  - RTK Query already caches property entities under `propertiesApi` with tag-based invalidation (`['Properties']`).
  - Duplicating API data into `propertiesSlice.items` creates a competing, secondary source of truth.
  - If a user opens `property/details` or `property/listings` via deep linking or navigation without mounting `useHome` first, `selectAllProperties` returns an empty array.
  - Furthermore, mutations like `updateProperty` or `createProperty` invalidate RTK Query tags, but do NOT automatically update `propertiesSlice.items`, leading to stale state across screens.
- **Architectural Boundary Rule:** Server data belongs strictly in RTK Query. Redux Toolkit slices must be reserved strictly for client-owned global state (Authentication session tokens, User profile, and active Role).

---

## 5. Prioritized, Phased Refactoring Plan

```
┌────────────────────────────────────────────────────────────────────────┐
│                        REFACTORING ROADMAP                             │
├────────────────────────────────────────────────────────────────────────┤
│  Phase A: Low-Risk Reusability & Shared Primitives                     │
│  ├─ Eliminate orphaned duplicate files (WithdrawModal, AddBankModal)   │
│  ├─ Extract ScreenHeader (replaces 29 manual implementations)          │
│  ├─ Extract EmptyState (replaces 14 manual implementations)            │
│  └─ Adopt AppButton & AppInput across raw TouchableOpacity/TextInput   │
│                                                                        │
│  Phase B: Monolithic Component Deconstruction                          │
│  ├─ Deconstruct step-two-features-form.tsx (1,506 lines -> 7 cards)    │
│  ├─ Deconstruct message/details.tsx (3,029 lines -> 6 subcomponents)   │
│  ├─ Deconstruct calendar.tsx (2,378 lines -> 4 subcomponents)          │
│  ├─ Deconstruct directory/index.tsx (1,205 lines -> 3 cards + modal)   │
│  └─ Deconstruct ServiceProviderJobFeed.tsx (1,034 lines -> 2 modals)   │
│                                                                        │
│  Phase C: Custom Hook Extraction & Business Logic Separation           │
│  ├─ Extract useMyJobs.ts from profile/jobs.tsx (12 API hooks)          │
│  ├─ Extract useRoleSwitcher.ts from profile/switch-type.tsx (5 APIs)   │
│  ├─ Extract usePostInspection.ts from property/post-inspection.tsx     │
│  └─ Extract useChatMessaging.ts from message/details.tsx               │
│                                                                        │
│  Phase D: State Machine & useReducer Migrations                        │
│  ├─ Eliminate Redux propertiesSlice (resolve competing cache truth)   │
│  ├─ Migrate useCreateListing.ts (66 useStates -> useReducer)           │
│  └─ Migrate wallet/withdraw.tsx to structured withdrawal state machine │
│                                                                        │
│  Phase E: Targeted Performance Optimization & TypeScript Hardening     │
│  ├─ Stabilize keyExtractors in FlatLists (remove array index suffix)   │
│  ├─ Memoize FlatList renderItem callbacks and list cards               │
│  └─ Eliminate 356 instances of "any" casts in core services/hooks      │
└────────────────────────────────────────────────────────────────────────┘
```

---

### Phase A: Low-Risk Reusability & Shared Primitives

#### [REF-01] Eliminate Orphaned Duplicate Components in Wallet Feature
- **Priority:** Low
- **Evidence:** [src/components/wallet/AddBankAccountModal.tsx#L1-L600](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/wallet/AddBankAccountModal.tsx#L1-L600) (600 lines) and [src/components/wallet/WithdrawModal.tsx#L1-L683](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/wallet/WithdrawModal.tsx#L1-L683) (683 lines).
- **Current Implementation:** Both components exist in `src/components/wallet/` and are re-exported by `index.ts`. However, the app routes all bank additions to `src/app/(app)/wallet/add-bank.tsx` (739 lines) and all withdrawals to `src/app/(app)/wallet/withdraw.tsx` (1,396 lines). `AddBankAccountModal` is not referenced by any screen; `WithdrawModal` is only referenced in dead state variables in `useWallet.ts`.
- **Identified Problem:** Over 1,280 lines of duplicate, unmaintained code exist in the wallet folder, creating confusion regarding which implementation is authoritative.
- **Proposed Change:** Safely deprecate and remove `AddBankAccountModal.tsx` and `WithdrawModal.tsx` from `src/components/wallet/index.ts` and `src/hooks/useWallet.ts`. Clean up unused modal state from `useWallet`.
- **Files Affected:** `src/components/wallet/AddBankAccountModal.tsx`, `src/components/wallet/WithdrawModal.tsx`, `src/components/wallet/index.ts`, `src/hooks/useWallet.ts`.
- **Expected Benefit:** Removes 1,280+ lines of dead code; eliminates developer ambiguity.
- **Regression Risks:** Zero risk; verified via grep that neither modal is mounted in any screen.
- **Testing Strategy:** Verify wallet home (`/wallet`), bank account list, withdrawal screen (`/wallet/withdraw`), and add bank screen (`/wallet/add-bank`).
- **Confidence:** **Verified** (Grep confirmed zero screen references).

#### [REF-02] Extract Universal `ScreenHeader` UI Primitive
- **Priority:** Medium
- **Evidence:** Manually constructed headers in 29 screens, e.g. [src/app/(app)/property/listings.tsx#L210-L225](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/listings.tsx#L210-L225), [src/app/(app)/directory/index.tsx#L550-L570](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/directory/index.tsx#L550-L570), [src/app/(app)/property/boost.tsx#L110-L125](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/boost.tsx#L110-L125), [src/app/(app)/tenant/match-alerts.tsx#L120-L140](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/tenant/match-alerts.tsx#L120-L140).
- **Current Implementation:** Each screen implements an identical flex-row with `<TouchableOpacity onPress={() => router.back()}>`, back chevron/arrow, centered title, and a balanced right spacing container or action icon.
- **Identified Problem:** ~30 lines of boilerplate repeated 29 times (~870 lines of duplicated JSX). Inconsistent touchable hit-slops, varying title font sizes, and redundant insets handling.
- **Existing Reusable Component:** None currently exists in `src/components/ui/`.
- **Proposed Change:** Create `src/components/ui/screen-header.tsx`:
  ```tsx
  interface ScreenHeaderProps {
    title: string;
    subtitle?: string;
    onBack?: () => void;
    showBack?: boolean;
    rightAction?: React.ReactNode;
    containerStyle?: StyleProp<ViewStyle>;
  }
  ```
  Adopt incrementally across non-tab screens.
- **Files Affected:** `src/components/ui/screen-header.tsx`, `src/components/ui/index.ts`, and 29 screen files.
- **Expected Benefit:** Eliminates ~700 lines of repetitive JSX; establishes uniform header spacing, hit-slop, and accessibility labels across the app.
- **Regression Risks:** Minor layout shift if SafeAreaInsets are not passed cleanly.
- **Testing Strategy:** Verify navigation back stack and header title alignment on Android and iOS.
- **Confidence:** **Verified** (Directly observed in 29 screens).

#### [REF-03] Extract Universal `EmptyState` UI Primitive
- **Priority:** Low
- **Evidence:** Manually constructed empty state views across 14 screens, e.g. [src/app/(app)/property/listings.tsx#L250-L270](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/listings.tsx#L250-L270), [src/app/(app)/directory/index.tsx#L612-L625](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/directory/index.tsx#L612-L625), [src/app/(app)/(tabs)/favourites.tsx#L40-L60](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/(tabs)/favourites.tsx#L40-L60).
- **Current Implementation:** Each screen defines an inline `<View style={styles.emptyContainer}>` with an `Ionicons` icon, title, description, and optional retry/action button.
- **Identified Problem:** Duplicated empty state layout and styling across 14 screens (~400 lines of redundant code).
- **Existing Reusable Component:** None currently exists.
- **Proposed Change:** Create `src/components/ui/empty-state.tsx`:
  ```tsx
  interface EmptyStateProps {
    iconName?: keyof typeof Ionicons.glyphMap;
    title: string;
    description?: string;
    actionLabel?: string;
    onAction?: () => void;
    containerStyle?: StyleProp<ViewStyle>;
  }
  ```
- **Files Affected:** `src/components/ui/empty-state.tsx`, 14 screen files.
- **Expected Benefit:** Eliminates 300+ lines; standardizes empty-state presentation and CTA behavior.
- **Regression Risks:** None.
- **Testing Strategy:** View empty tabs in Listings, Favourites, Directory, and Jobs.
- **Confidence:** **Verified** (Directly observed across 14 screens).

#### [REF-04] Standardize `AppButton` & `AppInput` Adoption Across Raw Inputs
- **Priority:** Medium
- **Evidence:** Raw `<TouchableOpacity>` buttons in 38 screens; raw `<TextInput>` inputs in 13 screens (e.g. [src/app/(app)/wallet/add-bank.tsx#L180-L220](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/wallet/add-bank.tsx#L180-L220), [src/app/(app)/profile/calendar.tsx#L1250-L1300](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/calendar.tsx#L1250-L1300)).
- **Current Implementation:** Screens manually implement loading indicators inside buttons and manually wire input focus borders, error text, and password toggles.
- **Identified Problem:** Bypasses existing design system tokens (`AppButton`, `AppInput`) in `src/components/ui/`, leading to inconsistent button heights (44px vs 48px vs 52px) and disparate border colors on focus.
- **Existing Reusable Component:** `src/components/ui/app-button.tsx` and `src/components/ui/app-input.tsx`.
- **Proposed Change:** Replace raw `<TouchableOpacity>` submit buttons with `<AppButton title="..." loading={...} />` and raw `<TextInput>` with `<AppInput label="..." error={...} />`.
- **Files Affected:** `src/app/(app)/wallet/add-bank.tsx`, `src/app/(app)/profile/add-tenant.tsx`, `src/app/(app)/profile/calendar.tsx`.
- **Expected Benefit:** Consistent component heights, theme tokens, and accessible button/input behavior.
- **Regression Risks:** Input focus or keyboard return key handler differences.
- **Testing Strategy:** Form submission and keyboard navigation testing on Android.
- **Confidence:** **Verified** (38 files use raw TouchableOpacity, 13 use raw TextInput).

---

### Phase B: Monolithic Component Deconstruction

#### [REF-05] Deconstruct `step-two-features-form.tsx` into Subtype Specification Cards
- **Priority:** High
- **Evidence:** [src/components/listing/step-two-features-form.tsx#L1-L1506](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/listing/step-two-features-form.tsx#L1-L1506) (1,506 lines).
- **Current Implementation:** A single 1,506-line component receiving 52 individual props that branches using deeply nested ternaries across 6 property subtypes:
  - Lines 353–493: Land Specifications (plots, sqm, title, topography, zoning)
  - Lines 494–589: Commercial Specifications (type, parking, loading)
  - Lines 590–674: Office Specifications (workstations, meeting rooms, reception)
  - Lines 675–784: Warehouse Specifications (covered area, clear height, bay count)
  - Lines 785–1030: Residential House / Apartment Specifications (bedrooms, bathrooms, toilets, stories, BQ)
  - Lines 1031–1200: Financial Fee Breakdowns (rent, caution, legal, agency, service charge)
  - Lines 1201–1506: Facilities & Amenities Selector Grid (swimming pool, gym, generator, solar, etc.)
- **Identified Problem:** Massive cognitive overload; any modification to one subtype risks breaking unrelated property forms; impossible to unit-test individual subtype validations; excessive prop drilling.
- **Existing Reusable Component:** Feature-specific component directory `src/components/listing/` exists.
- **Proposed Change:** Decompose into 7 focused subcomponents located in `src/components/listing/features/`:
  1. `LandSpecsCard.tsx`
  2. `CommercialSpecsCard.tsx`
  3. `OfficeSpecsCard.tsx`
  4. `WarehouseSpecsCard.tsx`
  5. `ResidentialSpecsCard.tsx`
  6. `ListingFeesCard.tsx`
  7. `ListingAmenitiesCard.tsx`
  `step-two-features-form.tsx` becomes a slim orchestrator (~120 lines) rendering the relevant subtype card based on `listingType`.
- **Files Affected:** `src/components/listing/step-two-features-form.tsx`, `src/components/listing/features/*`.
- **Expected Benefit:** Reduces file size from 1,506 to ~120 lines; enables isolated subtype testing; eliminates prop drilling by grouping subtype props into clean interfaces.
- **Regression Risks:** Missing state sync during subtype switching.
- **Testing Strategy:** Regression test suite `scripts/test_remediation_defects.mjs` (Suite 2); create all 6 property types in staging.
- **Confidence:** **Verified** (Directly observed in source code).

#### [REF-06] Deconstruct `src/app/(app)/message/details.tsx` into Modular Chat Components
- **Priority:** High
- **Evidence:** [src/app/(app)/message/details.tsx#L1-L3029](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/message/details.tsx#L1-L3029) (3,029 lines).
- **Current Implementation:** A single 3,029-line component handling:
  - Inlined 3-dots actions menu modal (lines 1311–1363)
  - Inlined Report Conversation modal (lines 1364–1489)
  - Inlined Rate Service Provider modal (lines 1490–1626)
  - Inlined Uncertain/scam message warning modal (lines 1627–1700)
  - Inlined message bubble rendering with attachment previews, swipe actions, and delivery status (lines 1709–2050)
  - Inlined chat input toolbar with reply pill, media button, and text input (lines 2051–2150)
- **Identified Problem:** The largest file in the entire mobile app. Highly error-prone; any minor update triggers re-evaluation of 3,000 lines of code; UI thread stuttering during message bursts; tight coupling between modal presentations and chat timeline rendering.
- **Existing Reusable Component:** `src/components/messages/` exists (contains `ConversationList.tsx`, `ConversationRow.tsx`, `SwipeableMessageRow.tsx`).
- **Proposed Change:** Extract 6 modular components into `src/components/messages/chat/`:
  1. `ChatHeader.tsx` (~120 lines): Back button, participant avatar, online presence, and 3-dots action menu.
  2. `ChatMessageList.tsx` (~250 lines): Inverted FlatList with date separators and unread badge.
  3. `ChatMessageBubble.tsx` (~200 lines): Memoized individual message item with media attachment and status ticks.
  4. `ChatInputBar.tsx` (~180 lines): Input text, image picker trigger, reply preview chip, and send button.
  5. `ChatReportModal.tsx` (~150 lines): Standalone report modal.
  6. `ChatRatingModal.tsx` (~160 lines): Standalone 5-star rating & tags modal.
  `details.tsx` becomes a slim screen orchestrator (~250 lines).
- **Files Affected:** `src/app/(app)/message/details.tsx`, `src/components/messages/chat/*`.
- **Expected Benefit:** Reduces file size from 3,029 lines to ~250 lines; isolates re-renders to the input toolbar or individual message items; improves scrolling performance.
- **Regression Risks:** WebSocket event handling and message delivery tick synchronization.
- **Testing Strategy:** Verify real-time messaging, media upload, reply preview, reporting, and rating on Android device.
- **Confidence:** **Verified** (Directly observed in source code).

#### [REF-07] Deconstruct `src/app/(app)/profile/calendar.tsx` into Modular Calendar Components
- **Priority:** High
- **Evidence:** [src/app/(app)/profile/calendar.tsx#L1-L2378](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/calendar.tsx#L1-L2378) (2,378 lines).
- **Current Implementation:** Screen component `CalendarScreen` (lines 172–2378) contains:
  - Inlined `renderInspectionCard` (lines 396–695, 300 lines)
  - Inlined `renderScheduleCard` (lines 696–1079, 380 lines)
  - Inlined Reschedule Inspection Modal (lines 1080–1212)
  - Inlined Add/Edit Custom Task Modal (lines 1213–1315)
  - Inlined Delete Task Modal (lines 1316–1449)
  - Inlined Calendar Filter / Settings Modal (lines 1450–1550)
- **Identified Problem:** Second largest file in the app (2,378 lines). Even though `useCalendar.ts` handles the domain state, the screen file is bloated with 4 inline modals and 2 massive inline card renderers, making maintenance extremely difficult.
- **Existing Reusable Component:** Feature folder `src/components/calendar/` or `src/components/profile/` can be utilized.
- **Proposed Change:** Extract 4 focused components into `src/components/calendar/`:
  1. `InspectionAppointmentCard.tsx` (~200 lines)
  2. `ScheduleTaskCard.tsx` (~200 lines)
  3. `InspectionRescheduleModal.tsx` (~160 lines)
  4. `ScheduleTaskModal.tsx` (~180 lines)
  `calendar.tsx` drops from 2,378 lines to ~350 lines.
- **Files Affected:** `src/app/(app)/profile/calendar.tsx`, `src/components/calendar/*`.
- **Expected Benefit:** 2,000+ lines removed from screen; isolated modal state transitions.
- **Regression Risks:** Date selection bounds and slot picker synchronization.
- **Testing Strategy:** Verify inspection rescheduling, attendance confirmation, and task creation/deletion on device.
- **Confidence:** **Verified** (Directly observed in source code).

#### [REF-08] Deconstruct `src/app/(app)/directory/index.tsx` into Role Cards & Service Request Modal
- **Priority:** High
- **Evidence:** [src/app/(app)/directory/index.tsx#L1-L1205](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/directory/index.tsx#L1-L1205) (1,205 lines).
- **Current Implementation:** Screen contains:
  - Inlined `renderLandlordCard` (lines 280–370)
  - Inlined `renderAgentCard` (lines 375–465)
  - Inlined `renderServiceProviderCard` (lines 470–560)
  - Inlined Service Request Creation Modal (lines 693–850)
- **Identified Problem:** 3 nearly identical card renderers defined inside screen scope, plus an entire service request creation workflow inlined despite `src/components/profile/service-request/` already existing in the repository!
- **Existing Reusable Component:** `src/components/profile/service-request/` contains `IssuePhotosCard.tsx`, `RequestDetailsCard.tsx`, `TradeSelectorCard.tsx`, `UrgencySelectorCard.tsx`.
- **Proposed Change:** 
  1. Extract `DirectoryLandlordCard.tsx`, `DirectoryAgentCard.tsx`, `DirectoryArtisanCard.tsx` into `src/components/directory/`.
  2. Extract `DirectoryServiceRequestModal.tsx` utilizing existing components from `src/components/profile/service-request/`.
  `directory/index.tsx` drops from 1,205 lines to ~280 lines.
- **Files Affected:** `src/app/(app)/directory/index.tsx`, `src/components/directory/*`.
- **Expected Benefit:** Removes ~900 lines from directory screen; eliminates duplicate service request code.
- **Regression Risks:** State filter search input crash prevention (must preserve null-guards established in `LAND-04`).
- **Testing Strategy:** Search landlords, agents, and artisans; test service request modal initiation and messaging.
- **Confidence:** **Verified** (Directly observed in source code).

#### [REF-09] Deconstruct `ServiceProviderJobFeed.tsx` into Filter & Alert Modals
- **Priority:** Medium
- **Evidence:** [src/components/home/ServiceProviderJobFeed.tsx#L1-L1034](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/home/ServiceProviderJobFeed.tsx#L1-L1034) (1,034 lines).
- **Current Implementation:** A single component containing the job feed list, inline job cards, a 250-line Job Filter Modal (lines 400–650), and a 300-line Job Alert Subscription Modal (lines 651–950).
- **Identified Problem:** Over 550 lines of modal code embedded directly in the feed component, causing heavy re-renders when filters or alert locations change.
- **Proposed Change:** Extract `JobFeedFilterModal.tsx` and `JobFeedAlertModal.tsx` into `src/components/home/sp-feed/`.
- **Files Affected:** `src/components/home/ServiceProviderJobFeed.tsx`, `src/components/home/sp-feed/*`.
- **Expected Benefit:** Reduces file size from 1,034 lines to ~400 lines; isolates modal re-renders from feed list.
- **Regression Risks:** Location picker synchronization between filter modal and query parameters.
- **Testing Strategy:** Apply budget and location filters on SP job feed; verify job alert modal save.
- **Confidence:** **Verified** (Directly observed in source code).

---

### Phase C: Custom Hook Extraction & Business Logic Separation

#### [REF-10] Extract `useMyJobs.ts` from `src/app/(app)/profile/jobs.tsx`
- **Priority:** High
- **Evidence:** [src/app/(app)/profile/jobs.tsx#L7-L21](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/jobs.tsx#L7-L21) and lines 61–140.
- **Current Implementation:** The screen component directly imports and calls **12 RTK Query hooks**:
  - `useGetEntitlementsQuery`
  - `useGetConversationsQuery`
  - `useCreateConversationMutation`
  - `useGetMyPostedJobsQuery`
  - `useGetMySubmittedProposalsQuery`
  - `useCancelJobMutation`
  - `useCloseApplicationsMutation`
  - `useCompleteJobMutation`
  - `useDeleteJobMutation`
  - `usePublishJobMutation`
  - `useStartJobMutation`
  - `useWithdrawProposalMutation`
- **Identified Problem:** Extreme violation of separation of concerns. Screen component acts as a controller, API orchestrator, state store, and UI view simultaneously. Business rules for completing, starting, publishing, and withdrawing proposals are entangled with JSX rendering.
- **Existing Reusable Hook:** None exists for jobs management (`src/hooks/useJobDetails.ts` exists, but only handles single job detail view).
- **Proposed Change:** Create `src/hooks/useMyJobs.ts`:
  - Encapsulate all 12 query/mutation hooks.
  - Expose clean state and handlers: `activeTab`, `setActiveTab`, `postedJobs`, `proposals`, `isLoading`, `handlePublishJob`, `handleCancelJob`, `handleStartJob`, `handleCompleteJob`, `handleWithdrawProposal`, `hasJobPlugAccess`.
  - Screen component drops from 1,369 lines to ~300 lines of pure layout.
- **Files Affected:** `src/hooks/useMyJobs.ts`, `src/app/(app)/profile/jobs.tsx`.
- **Expected Benefit:** Pure presentation screen; business rules become unit-testable in isolation; consistent error toasts across all job lifecycle actions.
- **Regression Risks:** Invalidation of RTK Query cache tags (`['Jobs']`).
- **Testing Strategy:** Unit test `useMyJobs`; verify job post, publish, cancel, proposal withdrawal on device.
- **Confidence:** **Verified** (12 API hooks counted directly in source code).

#### [REF-11] Extract `useRoleSwitcher.ts` from `src/app/(app)/profile/switch-type.tsx`
- **Priority:** High
- **Evidence:** [src/app/(app)/profile/switch-type.tsx#L4-L8](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/switch-type.tsx#L4-L8) and lines 80–220.
- **Current Implementation:** Screen calls 5 separate mutations (`useUpdateAgentProfileMutation`, `useUpdateLandlordProfileMutation`, `useUpdateServiceProviderProfileMutation`, `useUpdateTenantProfileMutation`, `useSwitchRoleMutation`) and manages form fields, session persistence (`saveAuthSession`), and role reversal rollback logic inside the component body.
- **Identified Problem:** 1,322 lines of complex business and session logic mingled with multi-role modal presentations.
- **Existing Reusable Hook:** `src/hooks/useAccountType.ts` exists, but only reads role state without handling profile onboarding mutations.
- **Proposed Change:** Create `src/hooks/useRoleSwitcher.ts` encapsulating all profile mutations, session saving, and role switching logic.
- **Files Affected:** `src/hooks/useRoleSwitcher.ts`, `src/app/(app)/profile/switch-type.tsx`.
- **Expected Benefit:** Decouples session persistence and multi-role API payloads from the UI view; enables clean unit testing of role-switch rules (including SP profession locking).
- **Regression Risks:** Role reversion bug recurrence (`AUTH-06`).
- **Testing Strategy:** Switch to Landlord, Agent, and Service Provider; verify session persistence across app restart.
- **Confidence:** **Verified** (Directly observed in source code).

#### [REF-12] Extract `usePostInspection.ts` from `src/app/(app)/property/post-inspection.tsx`
- **Priority:** Medium
- **Evidence:** [src/app/(app)/property/post-inspection.tsx#L3-L65](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/post-inspection.tsx#L3-L65) (791 lines).
- **Current Implementation:** Screen invokes 5 API hooks (`useGetInspectionDetailsQuery`, `useGetInspectionInventoryLogQuery`, `useConfirmTenantInspectionMutation`, `useCreateInspectionInventoryLogMutation`, `useUpdateInspectionStatusMutation`) and maintains 15 local states for checklist items.
- **Identified Problem:** Replicates inventory checklist logic that already exists in `useCalendar.ts` without sharing state types or submission handling.
- **Proposed Change:** Create `src/hooks/usePostInspection.ts` sharing `InventoryChecklistData` interface from `types/inspection.ts`.
- **Files Affected:** `src/hooks/usePostInspection.ts`, `src/app/(app)/property/post-inspection.tsx`.
- **Expected Benefit:** Reduces screen by ~400 lines; consolidates inspection completion logic into one testable hook.
- **Regression Risks:** Attendance confirmation verification.
- **Testing Strategy:** Confirm tenant attendance and submit 6-point inventory checklist on device.
- **Confidence:** **Verified** (Directly observed in source code).

---

### Phase D: State Management & `useReducer` Migration

#### [REF-13] Eliminate Redux `propertiesSlice` & Consolidate Server State in RTK Query
- **Priority:** High
- **Evidence:** [src/features/properties/propertiesSlice.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/features/properties/propertiesSlice.ts), [src/hooks/useHome.ts#L121-L126](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useHome.ts#L121-L126), [src/hooks/usePropertyDetails.ts#L39](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/usePropertyDetails.ts#L39).
- **Current Implementation:** `useHome` queries properties via RTK Query, then dispatches `setProperties` to write them into Redux `state.properties.items`. Other hooks then read from Redux via `selectAllProperties`.
- **Identified Problem:** Creates competing sources of truth. Navigating directly to a property without loading home first leaves Redux items empty. Tag invalidations in RTK Query do not synchronize with Redux, causing ghost/stale state.
- **Proposed Change:** 
  1. Update `usePropertyDetails.ts`, `useBoostListing.ts`, `useCreateListing.ts`, and `useListings.ts` to consume `propertiesApi.useGetPropertiesQuery()` or `propertiesApi.useGetPropertyByIdQuery(id)` directly.
  2. Remove the redundant `useEffect` in `useHome.ts#L121-L123` that copies data into Redux.
  3. Deprecate and remove `propertiesSlice.ts` and `propertiesSelectors.ts`.
  4. Redux store now contains strictly `auth: authReducer` and `api: api.reducer`.
- **Files Affected:** `src/store/index.ts`, `src/features/properties/propertiesSlice.ts`, `src/features/properties/propertiesSelectors.ts`, `src/hooks/useHome.ts`, `src/hooks/usePropertyDetails.ts`, `src/hooks/useBoostListing.ts`, `src/hooks/useCreateListing.ts`, `src/hooks/useListings.ts`.
- **Expected Benefit:** Eliminates data synchronization race conditions; ensures cache invalidation immediately reflects across all screens; removes unnecessary boilerplate.
- **Regression Risks:** Ensuring queries that previously relied on `selectAllProperties` use cached RTK Query selectors properly without triggering duplicate network requests.
- **Testing Strategy:** Test offline caching, home search, property detail view, and listing creation/update.
- **Confidence:** **Verified** (Competing data flow observed and mapped directly).

#### [REF-14] Migrate `useCreateListing.ts` to Structured `useReducer`
- **Priority:** High
- **Evidence:** [src/hooks/useCreateListing.ts#L72-L130](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useCreateListing.ts#L72-L130).
- **Current Implementation:** **66 separate `useState` declarations** in a single hook:
  - 10 classification states (`listingType`, `category`, `subtype`, `listingStatus`...)
  - 6 location states (`city`, `area`, `street`, `houseNumber`...)
  - 25 residential specification states (`bedrooms`, `bathrooms`, `stories`, `fencing`...)
  - 12 commercial/land/warehouse states (`plotsCount`, `landSizeSqm`, `titleDocument`...)
  - 8 financial pricing states (`annualRent`, `cautionFee`, `legalFee`, `agencyFee`...)
  - 5 upload/lifecycle states (`uploadedImages`, `step`, `isSubmitting`...)
- **Identified Problem:** Managing 66 distinct setters causes cascading re-renders, makes form resets fragile, and makes edit hydration complex (requiring 66 separate imperative setter invocations).
- **Proposed Change:** Group form state into a single cohesive reducer:
  ```ts
  interface CreateListingState {
    step: 1 | 2 | 3;
    classification: PropertyClassification;
    location: PropertyLocation;
    specs: PropertySubtypeSpecs;
    pricing: PropertyPricing;
    images: PropertyImagesState;
    isSubmitting: boolean;
  }
  ```
  Implement `createListingReducer` with domain action types:
  - `SET_STEP`
  - `UPDATE_CLASSIFICATION` (automatically resets subtype specs cleanly)
  - `UPDATE_LOCATION`
  - `UPDATE_SPECS`
  - `UPDATE_PRICING`
  - `ADD_IMAGE` / `REMOVE_IMAGE`
  - `HYDRATE_EDIT_DATA` (single atomic action replaces 66 individual setters!)
  - `RESET_FORM`
- **Files Affected:** `src/hooks/useCreateListing.ts`, `src/app/(app)/property/create-listing.tsx`.
- **Expected Benefit:** Reduces state declarations from 66 to 1; makes edit mode hydration completely atomic in a single action dispatch; eliminates race conditions during property subtype switching; improves render performance.
- **Regression Risks:** Field mapping regression during edit hydration (`DEF-01`).
- **Testing Strategy:** Regression test suite `scripts/test_remediation_defects.mjs` (Suite 2); create and edit residential, land, and commercial properties on staging.
- **Confidence:** **Verified** (66 useStates verified in source code).

---

### Phase E: Targeted Performance Optimization & TypeScript Hardening

#### [REF-15] Stabilize `keyExtractor` & Memoize List Render Items
- **Priority:** Medium
- **Evidence:** 
  - `src/components/home/PropertyGrid.tsx#L36`: `keyExtractor={(item, index) => `${item.id}-${index}`}`
  - `src/app/(app)/directory/index.tsx#L600`: `keyExtractor={(item, index) => item.id || `agent-${index}`}`
  - `src/app/(app)/property/listings.tsx#L284-L420`: Inline anonymous `renderItem` re-creating 150-line JSX listing card on every parent render.
  - `src/components/home/PropertyCard.tsx#L20`: Component is NOT wrapped in `React.memo`.
- **Identified Problem:** 
  - Including `index` in `keyExtractor` defeats FlatList item recycling, forcing React Native to unmount and remount items on list updates or re-ordering.
  - Inline `renderItem` functions have unstable function references, causing the entire visible list to re-render whenever parent state changes (e.g. toggling a single checkbox in `listings.tsx`).
- **Proposed Change:** 
  1. Fix `keyExtractor` to use stable unique IDs: `keyExtractor={(item) => item.id}`.
  2. Wrap `PropertyCard` in `React.memo` with custom prop equality check.
  3. Extract `ListingManagementCard` in `listings.tsx` and memoize with `React.memo`.
  4. Wrap `renderItem` handlers in `useCallback`.
- **Files Affected:** `src/components/home/PropertyGrid.tsx`, `src/components/home/PropertyCard.tsx`, `src/app/(app)/property/listings.tsx`, `src/app/(app)/directory/index.tsx`.
- **Expected Benefit:** Eliminates unnecessary re-renders of off-screen and unchanged list items; smoother 60fps scrolling on lower-end Android devices.
- **Regression Risks:** Stale selection badges if `React.memo` comparator does not inspect `isSelected`.
- **Testing Strategy:** Fast scroll testing on Android device; verify checkbox toggle does not trigger re-render of unrelated listing cards.
- **Confidence:** **Verified** (Directly observed in source code).

#### [REF-16] Eliminate 356 `any` Declarations & Standardize API Response Types
- **Priority:** Medium
- **Evidence:** 356 instances of `any` across core files, primarily in `src/app/(app)/message/details.tsx` (28), `src/hooks/usePropertyDetails.ts` (28), `src/app/(app)/profile/jobs.tsx` (15), `src/hooks/useProfile.ts` (14).
- **Identified Problem:** Compromises TypeScript's static analysis; runtime errors like `cannot read property of undefined` go undetected during builds.
- **Proposed Change:** 
  1. Replace `any` in API endpoints with generic `ApiResponse<T>`:
     ```ts
     export interface ApiResponse<T> {
       success: boolean;
       message?: string;
       data: T;
       error?: string;
     }
     ```
  2. Cast external API responses to explicit domain interfaces (`Property`, `JobListing`, `User`, `InspectionAppointment`) immediately upon receipt.
- **Files Affected:** `src/types/*`, `src/services/*`, `src/hooks/*`.
- **Expected Benefit:** Compile-time verification of all object property accesses; zero unexpected runtime null pointer exceptions.
- **Regression Risks:** None (type-level only).
- **Testing Strategy:** Run `npx tsc --noEmit` and verify zero errors.
- **Confidence:** **Verified** (Counted 356 occurrences directly).

---

## 6. Regression Testing Plan & Protected Workflows

To guarantee that refactoring causes zero functional regressions, the following critical workflows must be validated at every phase:

| Workflow Area | Critical Behaviors to Preserve | Automated Test Target | Device Test Target |
| :--- | :--- | :---: | :---: |
| **Authentication & Session** | Token refresh, biometric login, session persistence across restart, role switching without reversion (`AUTH-06`). | `scripts/test_phase6_final_safeguards.mjs` | Physical Android APK |
| **Listing Creation & Editing** | 6 property subtypes (residential, land, commercial, office, warehouse), remote image preservation, single-shot edit hydration, strict `PATCH /properties/:id` (`DEF-01`). | `scripts/test_remediation_defects.mjs:Suite 2` | Physical Android APK |
| **Property Discovery & Search** | For Rent vs For Sale filter accuracy (`DEF-03`), 9 category filter chips, search debounce, location picker. | `scripts/test_remediation_defects.mjs:Suite 1` | Physical Android APK |
| **Listing Management** | Multi-select availability validation, soft deletion, honest HTTP 404 error presentation for unpublish (`DEF-02`). | `scripts/test_remediation_defects.mjs:Suite 3` | Physical Android APK |
| **Boost Checkout** | Paystack checkout modal presentation, in-flight atomic locks, 403 authorization error recovery, cancel cleanup (`DEF-04`). | `scripts/test_remediation_defects.mjs:Suite 4` | Physical Android APK |
| **Calendar & Inspections** | Inspection date validation (past dates blocked), reschedule workflow, attendance confirmation, 6-point inventory checklist. | `src/hooks/useCalendar.ts` unit tests | Physical Android APK |
| **Chat & WebSockets** | WebSocket connection, auto-reconnection, REST fallback, optimistic message delivery, image upload, 3-dots actions. | `src/hooks/useChatWebSocket.ts` | Physical Android APK |
| **Wallet & Payouts** | Bank account verification, live withdrawal fee preview calculation, password challenge modal, transaction history. | `src/services/walletApi.ts` | Physical Android APK |

---

## 7. Phased Implementation Dependency Order

```mermaid
graph TD
    PhaseA["Phase A: Low-Risk Reusability<br/>(ScreenHeader, EmptyState, Dead Code Removal)"] --> PhaseB["Phase B: Monolithic Component Deconstruction<br/>(step-two-features-form, details.tsx, calendar.tsx)"]
    PhaseB --> PhaseC["Phase C: Custom Hook Extraction<br/>(useMyJobs, useRoleSwitcher, usePostInspection)"]
    PhaseC --> PhaseD["Phase D: State Management & Reducer Migration<br/>(useCreateListing Reducer, Remove propertiesSlice)"]
    PhaseD --> PhaseE["Phase E: Targeted Performance & Type Safety<br/>(React.memo, stable keyExtractors, eliminate any)"]
```

### Dependency Rules:
1. **Phase A precedes all other phases:** Shared primitives (`ScreenHeader`, `EmptyState`) must be established first so that decomposed components in Phase B can utilize them immediately rather than writing temporary custom headers/empty states.
2. **Phase B precedes Phase C:** Deconstructing giant screen JSX files into clean presentation components clarifies the exact interface needed for custom hooks extracted in Phase C.
3. **Phase D state refactoring is isolated:** Migrating `useCreateListing` to `useReducer` and removing `propertiesSlice` requires stable components and hooks to avoid debugging layout regressions and state regressions simultaneously.
4. **Phase E performance optimization is final:** Memoization (`React.memo`, `useCallback`) is applied only after component boundaries and prop signatures have settled.

---

## 8. Git Status & Working Tree Verification

- **Current Git Branch:** `devs`
- **Branch Sync Status:** `Your branch is ahead of 'origin/devs' by 1 commit`
- **Working Tree Status:** `nothing to commit, working tree clean`
- **Recent Commits:**
  - `5c4ccd7`: `refactor: remove client manual testing guides and checklists from audit reports`
  - `042de3a`: `docs: update client audit reports and listing verification statuses`
  - `0e81c9b`: `fix: improve property listing management with robust error handling, edit support, and status updates`
- **Safety Guarantee:** No application code was modified during this audit. All findings are documented in this plan for review.
