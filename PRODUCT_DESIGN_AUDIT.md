# RENTA MOBILE — Comprehensive Product-Wide UX/UI Design Audit

**Prepared by:** Principal Product Design Director  
**Repository:** `/Users/macbook/devs/RENTA-MOBILE-APP`  
**Audit Mode:** Read-Only Product & Codebase Audit (**Zero application code modified; zero Git mutations**)  
**Date:** 2026-11-23  
**Design Standard:** Classic · Clean · Premium · Human · Intuitive · Consistent · Trustworthy · Emotionally Engaging

---

## 1. Product Understanding & User Roles

### 1.1 What RENTA Actually Does
RENTA (TapRent) is a multi-sided Nigerian real estate, property management, and home-services marketplace covering **62 mobile screens** across six interconnected pillars:
1. **Property Discovery & Leasing:** Search, filter, favorite, inspect (with escrow-protected inspection fees), apply for rent, and track active tenancies.
2. **Listing & Portfolio Management:** 3-step polymorphic listing creation/editing (`Apartment`, `House`, `Land`, `Commercial`, `Office`, `Warehouse`), inspection slot scheduling, applicant management, and listing boosts.
3. **Artisan & Service Provider Marketplace:** Published job feed, proposals, direct service requests, trade taxonomy, and free-trial / Job-Plug entitlements.
4. **Trust, Verification & Reputation:** KYC/identity verification, verified-interaction reviews, received reviews hub, and public agent/provider directories.
5. **Financial Operations:** NGN Wallet (`available_balance`, `pending_balance`, `escrow_balance`), Paystack top-ups, bank withdrawals with fee preview, transaction ledger, subscriptions, and Prime benefits.
6. **Legal & Tenancy Documentation:** Document Portal and cryptographically verified Document Vault (Rent Receipts, Property Inventory Checklists, Guarantor Forms, Tenancy Agreements, and Statutory Notices).

### 1.2 Supported Mobile User Roles & Core Objectives

| Role | Primary Objectives | Highest-Frequency Screens | Primary Trust Triggers |
|---|---|---|---|
| **Tenant** | Discover genuine properties, filter by budget/location, book daylight inspections safely, apply for rent, track active leases, hire artisans, store receipts & agreements. | Home Feed, Property Details, Inspection Booking, Messages, Favourites, Calendar, Document Vault. | Clear total costs, real ratings (no fake 5.0), escrow fee protection, responsive hosts, verifiable documents. |
| **Landlord** | Publish & edit accurate listings, configure inspection slots, manage bookings & applicants, issue Rent Receipts & Inventory Checklists, boost listings, withdraw payouts. | Home Feed, Create/Edit Listing, My Listings, Calendar, Wallet, Legal Document Portal, Messages. | Clear payout/fee math, reliable calendar slots, fast listing editing, transparent subscription/boost rules. |
| **Agent** | Same operational loop as Landlord across managed portfolios, plus public directory presence, profile credibility, and client acquisition. | Home Feed, Create/Edit Listing, Directory Profile, Calendar, Messages, Boost Listing, Wallet. | Accurate active-listing count, authentic reviews, fast communication, clean listing presentation. |
| **Service Provider** | Discover published jobs in their trade, claim trial / subscribe to unlock client details, submit proposals, manage direct service requests, receive payouts. | SP Job Feed (Home), Job Details, Jobs/Proposals Hub, Messages, Wallet, Verification, More/Profile. | Transparent trial/paywall state, clear job scope & budget, reliable chat, clear payout ledger. |

*(Note: Legal Practitioner and Platform Admin roles are explicitly restricted to the web Admin Portal and excluded from mobile UX.)*

### 1.3 End-to-End User Journeys
- **Acquisition & Onboarding:** `index` → `welcome` (login + biometric) / `signup` → `account-type` (role + trade selection) → `verify-otp` → `(app)/(tabs)`.
- **Tenant Leasing Funnel:** `Home` → `Property Details` → `Inspection Booking` (calendar + escrow policy + Paystack) → `Calendar` (dual confirmation + property rating) → `Apply for Rent` → `My Portal` (active leases) & `Document Vault`.
- **Host Supply Funnel:** `Home (+)` / `My Listings` → `Create Listing` (3 steps: photos/location/description → specs/fees/slots → preview/publish) → `Calendar` → `Boost Listing` → `Wallet` (escrow release & withdrawal).
- **Artisan Funnel:** `SP Job Feed (Home)` → `Job Details` (pre-trial lock / proposal form) → `Jobs Hub` → `Messages` → `Wallet`.

---

## 2. Existing Design-System Assessment (Code-Confirmed Metrics)

An automated inspection of all **267 `.tsx` files** in `src/app/` and `src/components/` reveals strong underlying brand DNA in [src/constants/theme.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/constants/theme.ts) (`forestGreen #1A5C3A`, `darkGreen #0F3D26`, `accent.gold #C99A06`, `Poppins` scale, responsive `SpacingScale`), **undermined by severe token drift across feature screens**:

| Dimension | Code-Confirmed Finding | UX / Brand Impact |
|---|---|---|
| **Color Discipline** | **156 of 267 `.tsx` files (58.4%)** contain hardcoded hex strings (`#F9FAFB`, `#E5E7EB`, `#EF4444`, `#48A174`, `#E8F5E9`, `#FEF3C7`, etc.) instead of `Palette` tokens. | Subtle mismatches in greens, grays, and semantic reds create an "assembled by different teams" feel rather than one timeless brand. |
| **Typography Scale** | **15+ ad-hoc `fontSize` overrides** (`9, 10, 10.5, 11, 11.5, 12, 12.5, 13, 14, 15, 16, 17, 18, 20, 26`) bypass `Typography`. Most critically, `PropertyCard.tsx` uses **`fontSize: 9`** for description, location, and agent name. | Below-minimum legibility on real Android/iOS devices; weak hierarchy where headings and metadata blur together. |
| **Border Radius** | **15+ distinct `borderRadius` values** (`3, 4, 6, 8, 9, 10, 12, 14, 16, 18, 19, 20, 22, 24, 30`) across cards, inputs, chips, and modals. | Visual rhythm feels inconsistent between screens (e.g., `8px` buttons vs `14px` search bar vs `20px` cards vs `14px` property cards). |
| **Styling Paradigm** | **248 files** use `StyleSheet.create`; only **1 file** uses NativeWind `className`. | NativeWind is effectively unused; `StyleSheet` + `theme.ts` tokens is the de-facto architecture and should be standardized cleanly rather than mixed. |
| **Shared Primitives** | `AppInput` (`src/components/ui/app-input.tsx`) uses a loud emerald unfocused border (`#48A174`, `1.5px`) so empty forms feel visually noisy; consequently, many screens (`HomeHeader`, `step-one-location-form`, `booking`) bypass `AppInput` and hand-roll raw `TextInput`s. `AppButton` hardcodes `#EF4444` for danger instead of `Palette.semantic.error` (`#B91C1C`) and lacks secondary/ghost variants. | Forms look and behave differently across Auth, Create Listing, Booking, Wallet, and Legal Docs. |
| **Dark / Light Shell Clash** | `src/app/(app)/(tabs)/_layout.tsx` switches the bottom tab bar to `Colors.dark` (`#072918`) based on OS `useColorScheme()`, while **all screen bodies hardcode light surfaces** (`#FFFFFF` / `#F7F9F7`). | Users with dark-mode phones see a dark-green tab bar bolted onto bright white screens. |
| **Header Inconsistency** | `Home` uses a white header (`HomeHeader`); `Favourites` (`54px`), `Messages`, `More`, `Wallet`, `Portal`, `Create Listing`, `Booking` (`56px`) use solid `darkGreen` headers with varying icon sizes, back-button hit areas, and title weights. | Switching tabs produces a jarring top-chrome jump between white and dark green. |

---

## 3. Screen-by-Screen Audit Findings

### 3.1 Home Discovery (`(tabs)/index.tsx`, `HomeHeader.tsx`, `FilterChips.tsx`, `PropertyCard.tsx`)
- **Code-Confirmed Issues:**
  1. **Permanent fake unread dot (`index.tsx:71`):** `hasUnreadNotifications={true}` is hardcoded unconditionally, training users to ignore the notification bell.
  2. **Heavy, low-legibility `PropertyCard.tsx`:** A 2-column grid with a solid dark-green (`#0F3D26`) bottom panel, **9px muted text** (`description`, `location`, `agentName`), **4 competing photo overlays** (Sponsored/Time pill, heart button, image count), and `title` + `price` competing on one cramped horizontal line.
  3. **Filter bar confusion (`FilterChips.tsx` + `HomeHeader.tsx`):** Two separate buttons open the exact same Filter Modal (`options-outline` inside search bar AND `Filters` pill in chip row). `Match Alert` (a creation/subscription feature) sits inside the filter strip styled in a third green (`#E8F5E9`).
  4. **Inconsistent Service Provider header (`HomeHeader.tsx:52-86`):** Uses ad-hoc inline styles (`fontSize: 11`, `fontSize: 15`) and drops the circular button treatment used for other roles.
  5. **Fallback stock image (`PropertyCard.tsx:83`):** Hardcodes an external Unsplash URL if `imageUrl` is non-string instead of a clean brand placeholder.
- **Requires Device Testing:** Touch-target comfort of the `32x32` heart button on `PropertyCard` on small Android screens; scroll frame rate when rendering 40+ cards during infinite scroll.

### 3.2 Property Details (`property/details.tsx` — 1,865 lines)
- **Code-Confirmed Issues:**
  1. **Monolithic vertical density:** Single 1,865-line screen combining gallery, badges, price breakdown, specs, amenities, description, landlord/agent card, reviews, and sticky dual CTAs (`Apply for Rent` + `Book Inspection`).
  2. **Competing primary CTAs:** Both `Apply for Rent` and `Book Inspection` sit side-by-side at equal visual weight in the bottom bar, even though the product explicitly encourages physical inspection *before* applying (`RecommendInspectionModal`).
  3. **Information overload:** Financial breakdown, amenities, and verification cues use inconsistent card borders, badge pills, and icon-beside-every-heading patterns.
- **Requires User Research / Device Testing:** Whether tenants prioritize inspection fee + location + verified landlord above full fee breakdown on first viewport.

### 3.3 Favourites Tab (`(tabs)/favourites.tsx`)
- **Code-Confirmed Issues:**
  1. **Dead Support button (`favourites.tsx:69`):** Tapping the headset icon only displays `toast.info('Contact Support')` instead of navigating to Customer Support chat (unlike `Messages` and `More`).
  2. **Missing pull-to-refresh & error state:** No `RefreshControl` and no error/retry state if `useGetFavoritesQuery()` fails.
  3. **Inherits `PropertyCard` 9px legibility defect.**

### 3.4 Messages Tab & Chat (`(tabs)/message.tsx`, `message/details.tsx`)
- **Code-Confirmed Issues:**
  1. **Solid functional architecture** (filter tabs, unread counts, search bar, pagination, options menu), but uses a heavy dark-green header contrasting with `Home`'s white header.
  2. Search is hidden behind a 3-dot overflow menu (`MessageOptionsModal`) rather than a direct search icon in the header, adding an unnecessary tap.

### 3.5 More Tab (`(tabs)/more.tsx`, `MoreProfileCard.tsx`, `useMoreMenu.tsx`)
- **Code-Confirmed Issues:**
  1. **Navigation dumping ground:** Because the bottom tab bar only has 4 tabs (`Home`, `Favourites`, `Messages`, `More`), high-frequency operational screens (**Calendar**, **My Listings**, **Wallet**, **My Portal / Leases**, **Jobs**, **Legal Docs / Vault**, **Directory**) are all buried inside `More`.
  2. `MoreProfileCard` uses a green-tinted card (`Palette.primary.lightGreen`) with centered metadata, role badge, trade badge, and trial banner stacked vertically — clean after M-12 overflow fixes, but visually busy when all 3 pills + wallet icon button appear together.

### 3.6 Auth & Onboarding (`(auth)/welcome.tsx`, `account-type.tsx`, `signup.tsx`)
- **Code-Confirmed Issues:**
  1. **Brand naming split:** Codebase alternates between **"RENTA"** (logo, wallet, escrow policy) and **"TapRent"** (`account-type.tsx:42` *"Choose how you want to use TapRent"*, Legal Docs). Naming inconsistency reduces trust during onboarding.
  2. `AppInput`'s bright `#48A174` unfocused border makes login/signup forms feel visually heavy before the user even taps a field.

### 3.7 Wallet, Boost & Subscriptions (`wallet/index.tsx`, `property/boost.tsx`, `profile/premium.tsx`)
- **Code-Confirmed Issues:**
  1. **Functional & contract-sound** after Client-R03 (accurate NGN wallet balance, Paystack/Wallet selector, Prime boost credit display, period-end cancellation disclosure).
  2. **Visual noise:** Stacked high-contrast cards (amber Prime card, green balance hero, ledger summary card, bank accounts card, recent transactions card) with mixed border radii (`12`, `14`, `16`, `20`) and competing visual weights.

### 3.8 Create/Edit Listing, Inspection Booking & Legal Document Portal
- **Code-Confirmed Issues:**
  1. **Create Listing (`create-listing.tsx` + Steps 1–3):** Clean 3-step structure, but Step 2 (`step-two-features-form.tsx`, 1,550+ lines) is a long unbroken scroll of chips, segmented controls, and numeric inputs with raw `TextInput`s that don't match `AppInput`.
  2. **Inspection Booking (`property/booking.tsx`):** Functional and transparent after Client-R03 (escrow policy + consent checkbox), but the screen stacks 5 distinct bordered boxes (banner, calendar, slots, policy card, CTA) with high vertical scroll depth on small Android devices.
  3. **Legal Document Portal & Vault (`portal.tsx`, `RentReceiptFormView`, `PropertyInventoryFormView`):** Cleanest editorial aesthetic in the app (`LEGAL_DOC_COLORS`), especially after Client-R04 Track A. This editorial restraint (warm paper surface, disciplined borders, clear hierarchy) is actually the strongest reference point for RENTA's modern-classic direction!

---

## 4. User Journey & Navigation Issues

1. **Tab Bar vs. Operational Frequency Mismatch:** Landlords, Agents, and Service Providers use **Calendar / Inspections**, **My Listings**, and **Jobs** daily, yet those live inside `More` while `Favourites` occupies a prime bottom tab slot for Landlords/Agents (and is hidden for Service Providers, leaving only 3 tabs).
2. **Broken Cross-Screen Chrome Continuity:** Moving from `Home` (white header, light surface) to `Favourites` / `Messages` / `More` (solid dark-green header) creates a visual jolt on every tab switch.
3. **Broken Support Consistency:** Support headset icon works in `Messages` and `More`, but shows a dead toast in `Favourites`.
4. **False Notification Signal:** Hardcoded `hasUnreadNotifications={true}` on `Home` undermines trust in real alerts.
5. **Dual-Brand Copy Drift:** Alternating between "RENTA" and "TapRent" across onboarding, escrow notices, and legal docs creates brand uncertainty.

---

## 5. Recommended Modern-Classic Visual Direction

**Aesthetic Principle: "Architectural Calm"** — inspired by refined editorial real estate and modern private-banking mobile apps (classic, uncluttered, warm neutral surfaces, authoritative forest green reserved for meaning, photography as the hero).

1. **Surface & Color Architecture:**
   - **Canvas:** Warm off-white (`#F7F8F6` / `Palette.neutrals.offWhite`) or crisp white (`#FFFFFF`) — never heavy dark-green blocks on dense lists.
   - **Primary Brand (`#1A5C3A` forestGreen / `#0F3D26` darkGreen):** Reserved for primary CTAs, active tab/chip states, key prices, and authoritative headers — **not** for filling entire card backgrounds in a 2-column grid.
   - **Accent Gold (`#C99A06`):** Used sparingly for verified/Prime/Sponsored trust markers only.
   - **Borders & Hairlines:** Subtle neutral hairlines (`#E6E8E6`) replacing heavy colored input borders (`#48A174`) and multi-layered shadows.
2. **Typography Discipline:**
   - **Hard floor of `12px`** for any readable body/metadata text (`11px` absolute floor for uppercase overlines/badges only — **eliminate all `9px` and `10px` body text**).
   - **Price & Title First:** On property cards, elevate **Price** (`15–16px P700`) and **Title/Location** (`13px P600` / `12px P400`) on a crisp **white surface** below a taller, clean photograph with at most 2 minimal overlays (heart + single status/sponsored pill).
3. **Component Restraint:**
   - Standardize on **4 border radii only:** `8px` (small chips/tags), `12px` (inputs/buttons), `16px` (cards/sheets), `9999px` (avatars/pills).
   - Standardize all headers to a calm, consistent light or dark-green pattern across tabs (recommended: **light, clean top headers across all 4 tabs** so photography and content lead, reserving dark-green headers only for focused modal/transactional flows if desired — or a unified consistent `ScreenHeader` component).
   - Eliminate decorative icons beside every section heading; use typography, spacing (`16px` / `24px` rhythm), and subtle dividers to create hierarchy.

---

## 6. Proposed Design-System Improvements

1. **Lock `theme.ts` as Single Source of Truth:** Add explicit semantic surface tokens (`surface.canvas`, `surface.card`, `surface.subtle`, `border.hairline`, `border.input`, `border.focus`) and ban raw hex literals in new/refactored components.
2. **Refine Core Primitives (`src/components/ui/`):**
   - `AppInput`: Calm neutral border (`#D1D5DB`) at rest, crisp `forestGreen` (`1.5px`) on focus, clear `error` state; adopt across all forms.
   - `AppButton`: Add `secondary` (pale-green tint) and `ghost` variants; fix `danger` to use `Palette.semantic.error` (`#B91C1C`).
   - `ScreenHeader`: Unified `56px` header with guaranteed `44x44` hit targets, consistent typography, and optional right actions.
   - `StatusBadge`: Single restrained badge primitive (non-color-only with icon/text) replacing 20+ ad-hoc pill styles.
3. **Fix Light/Dark Shell Mismatch (`_layout.tsx`):** Lock tab bar styling to the app's light theme until full dark-mode tokens are implemented across all screens.

---

## 7. Prioritised Redesign Roadmap

### P0 — Critical Usability Problems & Broken / Trust-Eroding Journeys
1. **Home Discovery Experience (`HomeHeader`, `FilterChips`, `PropertyCard`, `TabsLayout`):**
   - Replace dark-green `9px` `PropertyCard` with a crisp, legible, light-surface architectural card (`>=12px` metadata, clean photo, clear price/location hierarchy).
   - Remove hardcoded `hasUnreadNotifications={true}` fake red dot (bind to real unread state or hide dot when unknown).
   - Consolidate duplicate filter entry points in `HomeHeader` / `FilterChips` and separate `Match Alert` cleanly from filters.
   - Unify Service Provider header styling with the main header system.
   - Fix `TabsLayout` dark-mode tab bar clash on light screens.
2. **Favourites Tab Broken Support & Missing States (`favourites.tsx`):**
   - Wire Support icon to real Customer Support chat (matching `Messages`/`More`), add `RefreshControl` pull-to-refresh and error/retry state.
3. **Core Shared Primitives (`AppInput`, `AppButton`, `ScreenHeader`):**
   - Calm unfocused input borders, unify danger/secondary button tokens, enforce `44x44` minimum touch targets.

### P1 — High-Impact Design, Navigation & Consistency Improvements
4. **Property Details Conversion Flow (`property/details.tsx`):**
   - Establish clear primary vs. secondary CTA hierarchy (**Book Inspection** primary, **Apply for Rent** secondary outline — aligning with RENTA's inspect-first safety model).
   - De-clutter metadata sections with restrained editorial grouping and progressive disclosure for long fee/amenity lists.
5. **More Tab & Navigation Clarity (`more.tsx`, `MoreProfileCard.tsx`):**
   - Streamline profile card hierarchy and group role-critical tools (Calendar, My Listings, Wallet, Document Vault) at the top with clear section rhythm.
6. **Wallet, Subscriptions & Boost Visual Cohesion (`wallet/index.tsx`, `profile/premium.tsx`, `property/boost.tsx`):**
   - Standardize card elevation, radii (`16px`), and restrained color usage so financial screens feel calm, private-banking-grade, and trustworthy.
7. **Auth & Onboarding Polish (`welcome.tsx`, `signup.tsx`, `account-type.tsx`):**
   - Standardize brand copy (resolve RENTA vs TapRent naming with owner), adopt refined `AppInput`, refine vertical rhythm.

### P2 — Visual Polish, Micro-Interactions & Delightful Details
8. **Messages & Chat Chrome Refinement (`message.tsx`, `message/details.tsx`):** Surface search directly in header; align top chrome with tabs.
9. **Create Listing & Inspection Booking Flow Polish (`create-listing.tsx`, `booking.tsx`):** Progressive disclosure in Step 2 specs; cleaner vertical pacing on small Android screens.
10. **Subtle Motion & Reduced-Motion Support:** Calm transitions, gentle favorite feedback, and `AccessibilityInfo.isReduceMotionEnabled()` respect.

---

## 8. Recommended Starting Point & Implementation Sequence

### Recommended First Screen / Journey: **Phase 1 — Foundation Tokens + Home Discovery (`TabsLayout`, `HomeHeader`, `FilterChips`, `PropertyCard`)**

**Why start here (Product Rationale):**
1. **Highest Frequency & First Impression:** Home is the landing screen for **100% of authenticated users** across all 4 roles on every single session.
2. **Highest Legibility & Conversion Impact:** `PropertyCard` is reused in **Home**, **Sponsored Section**, and **Favourites** — fixing its `9px` low-contrast dark-green layout immediately upgrades 3 core surfaces at once.
3. **Immediate Trust Recovery:** Removing the hardcoded fake notification dot, eliminating duplicate filter controls, and fixing the dark-mode tab bar clash removes friction every user hits in the first 5 seconds.
4. **Sets the Design Language for Everything Else:** Establishing the calm light-surface card, typography floor (`>=12px`), 4-tier radius system, and refined `AppInput`/`AppButton` primitives first ensures every subsequent screen (Property Details → More/Wallet → Auth → Booking) inherits one cohesive modern-classic system with zero rework.

### Recommended Sequence
1. **Wave 1 (P0 Foundation + Discovery):** `theme.ts` surface/border tokens + `AppInput`/`AppButton` + `TabsLayout` + `HomeHeader` + `FilterChips` + `PropertyCard` + `favourites.tsx` (support link + refresh/error states).
2. **Wave 2 (P1 Core Conversion):** `property/details.tsx` hierarchy & CTA clarity + `booking.tsx` pacing.
3. **Wave 3 (P1 Operations & Trust):** `more.tsx` + `wallet/index.tsx` + `profile/premium.tsx` + `property/boost.tsx`.
4. **Wave 4 (P1/P2 Onboarding & Comms):** `(auth)/*` + `message.tsx` + `create-listing.tsx` Step 2 rhythm.

---

## 9. Accessibility & Interaction-State Requirements

Every redesigned screen must satisfy:
- **Contrast:** Minimum WCAG AA (`4.5:1` for body text, `3:1` for large text & UI borders).
- **Typography Floor & Scaling:** No body/metadata below `12px`; zero fixed `height` on text-containing buttons or banners (`minHeight: 44` + `flexShrink: 1` + `flexWrap: 'wrap'` so large OS accessibility font sizes never clip).
- **Touch Targets:** Minimum `44×44` dp/pt (via layout or `hitSlop`) on all icon buttons, hearts, back arrows, and filter chips.
- **Complete State Matrix:** Every data-driven screen must explicitly handle **Loading (skeleton)**, **Populated**, **Empty (with next action)**, **Error (with retry)**, **Offline/Pending**, and **Disabled** states — never relying on color alone for status.

---

## 10. Measurable Success Criteria & Validation Approach

| Dimension | Validation Method | Target |
|---|---|---|
| **Visual Consistency** | Automated grep audit on modified screens for hardcoded hexes & `fontSize < 11` | `0` ad-hoc hexes and `0` `<12px` body text in redesigned modules |
| **Engineering Integrity** | `npx tsc --noEmit --incremental false` + all existing regression suites (`Client-R01..R04`, `T18–T33`) | `0` TypeScript errors, `0` functional regressions |
| **Device Usability (Requires Physical-Device QA)** | Test on narrow Android (~360dp) + iOS + Large OS Font Scale + OS Dark Mode enabled | Zero clipped text, zero tab-bar contrast clash, smooth 60fps scrolling |
| **Product / User Validation (Requires Owner / User Testing)** | Measure time-to-first-property-tap, filter usage clarity, inspection booking completion, and qualitative trust feedback | Clearer scannability, fewer mis-taps, higher confidence in pricing & availability |

---

## Approval Checkpoint

No application code has been modified. Please review this roadmap and confirm:
1. Do you approve the **"Architectural Calm"** modern-classic visual direction?
2. Should we standardize product-facing brand copy on **RENTA** or **TapRent**?
3. Do you authorize starting with **Wave 1: P0 Foundation (`theme.ts`, `AppInput`, `AppButton`, `TabsLayout`) + Home Discovery (`HomeHeader`, `FilterChips`, `PropertyCard`) + `favourites.tsx`**?

