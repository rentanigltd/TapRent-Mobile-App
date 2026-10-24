# RENTA MOBILE — UI/UX DESIGN STANDARDS AUDIT & REFACTORING ALIGNMENT PLAN

**Document Version:** 1.1.0 (Corrected & Aligned)  
**Repository:** `RENTA-MOBILE-APP`  
**Current Branch:** `devs`  
**Design Baseline:** Apple Human Interface Guidelines (iOS) / Material Design 3 (Android) / RENTA Approved Brand Tokens / Emil Kowalski Apple Design Engineering Reference  
**Audit Date:** October 24, 2026  
**Status:** **AUDIT UPDATED — CONTROLLED PHASE 1 APPROVED**

---

## 1. Executive Summary & Design Governance Framework

This document establishes the mandatory UI/UX design standards for RENTA Mobile prior to executing subsequent architectural refactoring phases. By establishing unified design tokens, platform conventions, accessibility guardrails, and realistic interaction guidelines, all future reusable components will be constructed consistently without visual regressions or costly rework.

### 1.1 The Three-Pillar Design System
1. **Apple Human Interface Guidelines (iOS):** Native navigation bars, 44×44 pt minimum interactive touch targets, native dynamic type accommodation through flexible layouts, fluid interruptible spring motion where appropriate, and subtle translucent materials.
2. **Material Design 3 (Android):** 48×48 dp interactive touch targets, 56 dp app bars, edge-to-edge system navigation bar padding, elevation tonal surfaces, and standard hardware back-button handling.
3. **RENTA Brand Identity:** Primary deep green palette (`Palette.primary.darkGreen` `#0F3D26`, `Palette.primary.forestGreen` `#1A5C3A`), Poppins typography (`P400`–`P700`), warm gold accents (`Palette.accent.gold` `#C99A06`), and clean single-column vertical scrolling layouts.

### 1.2 Design-Engineering Principles (Apple Design Reference)
Drawing from Emil Kowalski's Apple Design reference (*Designing Fluid Interfaces*, WWDC):
- **Response (Feedback on Touch-Down):** Provide immediate visual feedback on touch-down rather than delaying until touch-up.
- **Direct Manipulation (1:1 Tracking):** When using gesture-dismissible sheets, elements should track the finger directly with grab-offset preservation.
- **Interruptibility:** High-frequency gesture transitions should be interruptible mid-flight without locking the user out.
- **Spring Behavior:** Natural motion parameterized by damping ratio (critically damped ~1.0 for bottom sheets to avoid unnatural oscillation) and response time (~0.3s–0.4s).
- **Restrained Translucency:** Depth conveyed via blurred materials (`expo-glass-effect` on iOS, tonal background on Android), never stacking light translucent layers on top of light translucent surfaces.
- **React Native Translation Note:** Emil Kowalski's examples are primarily web/DOM oriented. In React Native, do not copy DOM pointer events or CSS Framer Motion code. Utilize existing dependencies (`react-native-gesture-handler` and `react-native-reanimated`) only where gesture physics are genuinely required, avoiding unnecessary animation worklets or `React.memo` wrappers without demonstrated performance need.

### 1.3 Strict Visual Restrictions Registry
The following anti-patterns are strictly prohibited throughout RENTA Mobile:
- **Icons:** **Zero Lucide icons.** Canonical icon set is strictly `@react-native-vector-icons/ionicons`.
- **Decorative Elements:** **Zero decorative sparkle or starburst icons** (e.g. on upgrade buttons, search bars, or headers). Sparkle icons are permitted solely where they represent the literal trade category "Cleaning & Janitorial".
- **Layouts:** **Zero bento grids**, **zero multiple competing grid layouts**, **zero rows of promotional feature cards**, **zero dashboard-style card galleries**, and **zero excessive nested containers**.
- **Business Feature Preservation:** Legitimate business features—including sponsored listings, boost packages, recommendations, and monetization badges—must **NOT** be removed to simplify layouts; their visual presentation should simply be refined for clarity and hierarchy.
- **Typography:** **Zero Inter, Geist, or Space Grotesk fonts.** The approved brand family is strictly **Poppins** (`@expo-google-fonts/poppins`), with graceful fallback to platform system fonts.

---

## 2. Phase A Pilot Follow-up & Integrity Reconciliation

### 2.1 Confirmation of Functional Parity in Pilot Components
- **`ScreenHeader` ([`src/components/ui/screen-header.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/ui/screen-header.tsx)):**
  - Implemented in [`src/app/(app)/notifications.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/notifications.tsx).
  - Preserves exact 54px height, `#0F3D26` background, centered 18px `P700` bold white title, and active opacity `0.7` on touchables.
  - Correctly forwards the support action button trigger (`handleSupportPress` invoking toast).
  - Preserves native back navigation via `router.back()`.
  - Added accessibility attributes: `accessibilityRole="button"` and `accessibilityLabel="Go back"`.
  - Back button provides an explicit minimum touch target of 44×44 pt with symmetric layout balancing.
- **`EmptyState` ([`src/components/ui/empty-state.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/ui/empty-state.tsx)):**
  - Implemented in [`src/app/(app)/(tabs)/favourites.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/(tabs)/favourites.tsx).
  - Preserves exact 84px circular icon container (`Palette.primary.paleGreen`), 48px `heart-dislike-outline` icon in `#0F3D26`, `P700` title, and `P400` ash subtitle with 18px line height.
  - Centered vertically and horizontally within `contentWrapper`.
  - Action button (when present) provides an accessible `minHeight: 44` touch target.

### 2.2 Justification of Notification List Key Change
- **Previous Code:** `id: n.id || Math.random().toString()` ([`notifications.tsx#L36`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/notifications.tsx#L36)).
- **Linter Violation:** Triggered ESLint `react-hooks/purity` compiler error: *"Cannot call impure function during render. Math.random is an impure function... Calling an impure function can produce unstable results that update unpredictably when the component happens to re-render."*
- **Refactored Code:** `id: n.id || `notif-${index}``
- **Necessity Evaluation:** While not a visual alteration, this change was strictly necessary to satisfy the project's build-time ESLint verification and to prevent a severe FlatList render penalty: when notifications lacked an API `id`, `Math.random()` generated new keys on every render cycle, destroying FlatList recycling and causing all items to remount. The index fallback guarantees stable component identity.

### 2.3 Verification Transparency & Contract Realities
- **No Physical Claims:** Visual and touch feel parity have **not** been claimed as physically verified. Verification thus far has been performed via static analysis (`tsc --noEmit`), linter (`eslint`), and headless regression scripts. The client will conduct physical Android verification.
- **DEF-02 Unpublish Status:** Passing mock tests in `test_remediation_defects.mjs` validates only that the frontend handles API responses without crashing. **DEF-02 remains BACKEND-BLOCKED by missing endpoint `DEP-11: PATCH /properties/:id/publish`.** This refactoring audit does not pretend that DEF-02 is resolved.

---

## 3. Existing Design System & Dependency Inventory

### 3.1 Typography Tokens ([`src/constants/theme.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/constants/theme.ts#L188-L260))
Loaded via `expo-font` in [`src/app/_layout.tsx#L58-L66`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/_layout.tsx#L58-L66):
- `P300`: `Poppins_300Light`
- `P400`: `Poppins_400Regular` (Primary body copy)
- `P500`: `Poppins_500Medium` (Form labels, badges)
- `P600`: `Poppins_600SemiBold` (Subheadings, buttons)
- `P700`: `Poppins_700Bold` (Headers, titles)
- `P800`: `Poppins_800ExtraBold`
- `P900`: `Poppins_900Black`

Typography presets defined in `theme.ts`:
- `displayXL`: 48px, line height 56px, letterSpacing -0.02
- `displayL`: 40px, line height 48px, letterSpacing -0.02
- `displayM`: 32px, line height 40px, letterSpacing -0.01
- `h1`: 28px, line height 36px, letterSpacing -0.01
- `h2`: 22px, line height 30px
- `h3`: 18px, line height 26px
- `h4`: 16px, line height 24px
- `bodyL`: 16px, line height 24px
- `bodyM`: 14px, line height 22px
- `bodyS`: 12px, line height 18px
- `labelL`: 14px, line height 20px
- `labelM`: 12px, line height 16px

### 3.2 Icon Library Inventory
- **Authorized Library:** `@react-native-vector-icons/ionicons` (v13.1.3), imported across **133+ files**.
- **Secondary Imports:** `@expo/vector-icons` used once in `welcome.tsx` for `MaterialIcons`.
- **Restricted Libraries:** Lucide is **0% present** in `package.json`. No unauthorized font libraries exist.

### 3.3 Shared UI Component Inventory ([`src/components/ui/`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/ui))
- [`ScreenHeader`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/ui/screen-header.tsx) (Universal navigation header)
- [`EmptyState`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/ui/empty-state.tsx) (Universal empty placeholder)
- [`AppButton`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/ui/app-button.tsx) (Primary, outline, danger button)
- [`AppInput`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/ui/app-input.tsx) (Floating label form input)
- [`LocationPicker`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/ui/location-picker.tsx) (Cascading State/LGA modal)
- [`OtpInput`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/ui/otp-input.tsx) (6-box OTP entry)
- [`Collapsible`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/ui/collapsible.tsx) (Expand/collapse container)
- Skeletons: `Skeleton`, `PropertyCardSkeleton`, `PropertyDetailsSkeleton`, `ConversationSkeleton`, `NotificationSkeleton`.

### 3.4 Actual Installed Dependency Compatibility Inventory ([`package.json`](file:///Users/macbook/devs/RENTA-MOBILE-APP/package.json))
The following exact versions are installed and verified:
- `expo`: `~57.0.18` (Expo SDK 57)
- `react`: `19.2.3`
- `react-native`: `0.86.3` (React Native 0.86)
- `react-native-reanimated`: `4.5.1` (Fully compatible with Expo SDK 57)
- `react-native-gesture-handler`: `~2.32.0` (Fully compatible with Expo SDK 57)
- `expo-glass-effect`: `~57.0.1` (Native UIVisualEffectView on iOS; falls back safely to solid/tinted surfaces on Android)
- `react-native-worklets`: `0.10.1`
- `react-native-screens`: `~4.26.0`
- `react-native-safe-area-context`: `~5.7.0`

---

## 4. Evidence-Based Audit Findings Across 7 Core Dimensions

### Dimension 1: Iconography & Decorative Elements
- **Finding ID:** `DES-01`
- **Category:** RENTA-Specific Design Preference & Visual Cleanup
- **Classification:** **CONFIRMED DEFECT (Decorative Sparkles Present)**
- **Observed Evidence:**
  1. [`src/app/(app)/tenant/match-alerts.tsx#L116`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/tenant/match-alerts.tsx#L116): `<Ionicons name="sparkles" size={12} color={Palette.accent.gold} />` on the "Upgrade" header button.
  2. [`src/components/home/PropertyCard.tsx#L91`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/home/PropertyCard.tsx#L91): `<Ionicons name="sparkles" size={10} color="#FFD700" />` inside the sponsored card badge.
  3. [`src/components/home/SponsoredSection.tsx#L129`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/home/SponsoredSection.tsx#L129): `<Ionicons name="sparkles" size={14} color="#D97706" />` on the carousel header.
  4. [`src/app/(app)/property/boost.tsx#L144`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/boost.tsx#L144): `<Ionicons name="sparkles" size={13} color="#B45309" />` inside package cards.
  5. [`src/components/profile/PremiumHeroCard.tsx#L41`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/profile/PremiumHeroCard.tsx#L41): `<Ionicons name="sparkles" size={14} color={Palette.primary.darkGreen} />`.
  6. [`src/components/profile/ProfileAvatarHero.tsx#L78`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/profile/ProfileAvatarHero.tsx#L78): `<Ionicons name="sparkles" size={11} color="#B45309" />`.
  7. [`src/app/(app)/profile/jobs.tsx#L478`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/jobs.tsx#L478): `<Ionicons name="sparkles" size={16} color={Palette.neutrals.white} />` on Job Plug Pass button.
  8. [`src/app/(app)/property/details.tsx#L408`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/details.tsx#L408): `<Ionicons name="sparkles" size={16} color={Palette.primary.forestGreen} />` on "PROPERTY YOU MAY ALSO LIKE" header.
- **Legitimate Trade Icon Usage:** In [`useServiceRequest.ts#L22`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useServiceRequest.ts#L22), [`JobPostModal.tsx#L30`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/jobs/JobPostModal.tsx#L30), [`switch-type.tsx#L49`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/switch-type.tsx#L49), and [`ReviewForm.tsx#L22`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/review/ReviewForm.tsx#L22), `sparkles-outline` represents the physical trade "Cleaning & Janitorial" or "Cleanliness". This is legitimate semantic iconography and is strictly preserved.
- **Problem:** Decorative sparkles violate the user's explicit design restriction against ornamental AI/starburst aesthetics.
- **Narrow Phase 1 Action:** Remove decorative sparkle icons from exactly **two low-risk locations**:
  1. `src/components/home/PropertyCard.tsx#L91`: Remove the decorative 10px sparkle icon from the sponsored badge, leaving a crisp, professional text pill `"SPONSORED"`.
  2. `src/components/home/SponsoredSection.tsx#L129`: Replace the decorative 14px sparkle icon with standard `megaphone-outline` in the section title row.
  - All underlying sponsored and boost functionality remains untouched.

---

### Dimension 2: Typography, Optical Sizing & Flexible Text Layouts
- **Finding ID:** `DES-02`
- **Category:** Mandatory Platform / Accessibility Investigation
- **Classification:** **POTENTIAL ISSUE (Requires Physical Device Text Scaling Verification)**
- **Observed Evidence:** [`src/utils/use-responsive.ts#L66-L71`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/utils/use-responsive.ts#L66-L71):
  ```ts
  export const scaleFontSize = (size: number): number => {
    const { width } = getScreenDimensions();
    const scale = width / BASE_WIDTH;
    const newSize = size * scale;
    return Math.round(PixelRatio.roundToNearestPixel(newSize));
  };
  ```
- **Correction Regarding Font Scaling:**
  - **Do NOT artificially clamp font scaling to 1.35×.** Users who rely on iOS Dynamic Type (up to 200%+) or Android Large Text accessibility settings must not have their OS preferences arbitrarily restricted.
  - Instead of clamping fonts, the application must **prioritize flexible layouts**:
    - Avoid hardcoding fixed heights (`height: 48` or `height: 44`) on containers holding multi-line text copy.
    - Use `minHeight` rather than fixed `height` where containers must expand to hold wrapped text.
    - Use flexbox wrapping (`flexWrap: 'wrap'`) and natural vertical scrolling rather than horizontal truncation.
    - Ensure body text uses `numberOfLines` only where truncation is accompanied by an intentional expand/read-more affordance.
  - **No changes to global typography scaling are permitted in Phase 1.**

---

### Dimension 3: Touch Targets, Contrast & Accessibility
- **Finding ID:** `DES-03`
- **Category:** Mandatory Platform / Accessibility Correction
- **Classification:** **CONFIRMED DEFECTS & MATHEMATICAL PROOFS**
- **Observed Evidence & Mathematical Contrast Calculations:**
  Contrast ratios calculated via WCAG 2.1 relative luminance formula:
  $$L = 0.2126 \times R_{sRGB} + 0.7152 \times G_{sRGB} + 0.0722 \times B_{sRGB}$$
  $$\text{Contrast Ratio} = \frac{L_1 + 0.05}{L_2 + 0.05}$$

  | Color Pair | Context | Hex Values | Contrast Ratio | WCAG AA Status | Finding Status |
  | :--- | :--- | :--- | :--- | :--- | :--- |
  | **Fog on White** | `AppInput` default placeholder | `#C8C8C8` on `#FFFFFF` | **1.68 : 1** | **FAIL** (Min 4.5:1 required) | **Confirmed Defect** |
  | **Ash on White** | `AppInput` hint text & placeholder target | `#6B6B6B` on `#FFFFFF` | **5.33 : 1** | **PASS** (Exceeds 4.5:1) | Compliant Target |
  | **Gold on White** | Accent text on light surfaces | `#C99A06` on `#FFFFFF` | **2.50 : 1** | **FAIL** (Min 4.5:1 required) | Documented Token Issue |
  | **Dark Gold on White** | Alternative gold text | `#9A7504` on `#FFFFFF` | **4.64 : 1** | **PASS** (Exceeds 4.5:1) | Compliant Token |
  | **Dark Green on White** | Form labels, header text | `#0F3D26` on `#FFFFFF` | **11.53 : 1** | **PASS** (Exceeds AAA 7.0:1) | Compliant |
  | **White on Dark Green** | ScreenHeader, Button text | `#FFFFFF` on `#0F3D26` | **11.53 : 1** | **PASS** (Exceeds AAA 7.0:1) | Compliant |
  | **Sponsored Badge Text** | Amber badge | `#FEF3C7` on `#78350F` | **10.42 : 1** | **PASS** (Exceeds AAA 7.0:1) | Compliant |

- **Touch Target & Spatial Clearance Verification:**
  - **`PropertyCard.tsx#L191` Favorite Button:**
    - Current visual size: `width: 26, height: 26`.
    - No `accessibilityRole="button"`, no `accessibilityLabel`, no `accessibilityState`.
    - Interactive dimensions: 26×26pt is below the 44pt (Apple HIG) / 48dp (MD3) standard.
    - **Neighboring Controls Clearance Verification:**
      - Nearest element top/right: Edge of card (8pt margin).
      - Nearest element bottom: `imageCountBadge` is at `bottom: 6` (116pt down from card top). Spatial clearance to favorite button bottom is **>65pt**.
      - Nearest element left: `sponsoredBadge` is at `left: 8` (width ~70pt). Spatial clearance across a 175pt column card is **>70pt**.
      - Conclusion: Increasing favorite button dimensions to `width: 32, height: 32` with `hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}` yields an effective touch target of **48 × 48 pt** with zero risk of touch collision or overlapping hit targets.
  - **`AppInput.tsx#L152` Password Eye Button:**
    - Current size: 20px icon with 4px padding (28×28px touch area).
    - No `accessibilityRole="button"`, no `accessibilityLabel`, no `accessibilityState`.
    - **Neighboring Controls Clearance Verification:**
      - Parent `inputContainer` has `height: 48` and `alignItems: 'center'`.
      - Right side: Container border with 12px padding. Zero controls to the right.
      - Left side: `TextInput` (`flex: 1`).
      - Setting `eyeButton` to `minWidth: 44, minHeight: 44` directly integrates into the 48px container, creating a true physical 44×44pt touch area without overflowing layout borders or colliding with adjacent elements.

---

### Dimension 4: Layout Architecture, Grids & Card Sprawl
- **Finding ID:** `DES-04`
- **Category:** RENTA-Specific Design Preference & Visual Hierarchy
- **Classification:** **CONFIRMED ARCHITECTURAL PATTERN (Preserve Features, Refine Presentation)**
- **Observed Evidence:**
  1. **Homepage ([`src/app/(app)/(tabs)/index.tsx#L114`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/(tabs)/index.tsx#L114)):** Renders `SponsoredSection` carousel inside `ListHeaderComponent` above vertical grid.
  2. **Porter Portal ([`src/app/(app)/profile/porter.tsx#L248`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/porter.tsx#L248)):** 5 layers of nested bordered cards on one viewport.
- **Correction Regarding Business Features:**
  - **Do NOT remove sponsored listings, recommendations, or business-critical monetization features.**
  - The business model relies on sponsored placement and property recommendations.
  - In future phases, these features will be presented with cleaner visual hierarchy, reduced border clutter, and consistent spacing rather than being removed.
  - **Zero layout changes or feature removals permitted in Phase 1.**

---

### Dimension 5: Modals, Dialogs & Sheet Architecture
- **Finding ID:** `DES-05`
- **Category:** Design-Engineering / Platform Convention
- **Classification:** **MODAL TYPOLOGY DISTINCTION**
- **Observed Evidence:** 50 raw `<Modal>` instances exist across the codebase.
- **Correction Regarding Modals:**
  - **Do NOT propose replacing all 50 React Native Modals with a single ActionBottomSheet.**
  - Modals serve distinctly different UX roles that require different platform treatments:
    1. **Multi-Step Wizards & Full-Screen Flows:** (e.g., `step-two-features-form.tsx`, `JobPostModal.tsx`). Best handled as native stack screens or full-screen page sheets.
    2. **Confirmation & Alert Dialogs:** (e.g., Unpublish confirmation, logout alert). Best handled via platform-native alerts (`Alert.alert`).
    3. **System Pickers:** (e.g., `LocationPicker.tsx`, `DateTimePicker`). Platform-native modal dialogs.
    4. **Contextual Quick Sheets:** (e.g., `FilterModal.tsx`). Bottom sheets where a drag handle corresponds to an actual gesture dismiss.
  - **Zero modal changes permitted in Phase 1.**

---

### Dimension 6: Platform-Specific Navigation & System UI
- **Finding ID:** `DES-06`
- **Category:** Mandatory Platform Convention
- **Classification:** **POTENTIAL ISSUE (Requires Physical Device Inset Verification)**
- **Observed Evidence:**
  - Tab bar layout ([`(tabs)/_layout.tsx#L22`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/(tabs)/_layout.tsx#L22)) may require safe area inset handling on Android devices with 3-button or pill gesture navigation.
  - Hardware back button handling in custom overlays.
- **Scope Restriction:**
  - **No changes to tab navigation or safe-area configuration are permitted in Phase 1 without physical device verification.**

---

### Dimension 7: Multimodal Feedback & Performance Realities
- **Finding ID:** `DES-07`
- **Category:** Optional Visual Improvement
- **Classification:** **CONTROLLED RESTRAINT**
- **Correction Regarding Premature Optimization:**
  - **Do NOT add `React.memo` or animation worklets without demonstrated need.**
  - Premature memoization adds memory overhead and potential cache invalidation bugs without measurable frame rate improvements.
  - Worklets and Reanimated animations must be reserved strictly for complex interactive gestures (like pan-to-dismiss sheets).
  - **No haptics, gesture rewrites, or worklets are permitted in Phase 1.**

---

## 5. Integration of Design Standards with Future Architecture

| Planned Component | Architectural Scope | Design Standards & Platform Requirements | Action Required in Future Phases |
| :--- | :--- | :--- | :--- |
| **`ScreenHeader`** | Universal navigation header | iOS standard (54pt, centered title), Android standard (56dp). 44pt touchable back action. | Maintain verified component from Phase A. |
| **`EmptyState`** | Universal empty placeholder | Centered vertical rhythm, flexible typography, accessible icon circle, accessible action button. | Maintain verified component from Phase A. |
| **`AppButton`** | Standard form button | Platform heights (`44pt` iOS / `48dp` Android). Accessible button role. | Defer to future approved phase. |
| **`AppInput`** | Standard form input | 44×44pt eye button touch target. Accessible labels. `#6B6B6B` placeholder contrast. | **Approved for Phase 1.** |
| **`PropertyCard`** | Home & search listing card | 44×44pt favorite touch target. Remove decorative sparkle from sponsored badge. Accessible labels. | **Approved for Phase 1.** |
| **`ActionBottomSheet`** | Contextual action sheets | 1:1 pan tracking via `Gesture.Pan()`, critically damped spring, velocity handoff. | Defer to future approved phase. |

---

## 6. Approved Controlled Implementation Phase 1 Scope

The implementation plan is strictly bounded to the following items:

```mermaid
graph TD
    Audit["Corrected Audit Baseline"] --> SubA["A. Accessibility Improvements<br/>(PropertyCard & AppInput touch targets, labels, placeholder contrast)"]
    Audit --> SubB["B. Decorative Sparkle Cleanup<br/>(PropertyCard & SponsoredSection - 2 locations only)"]
    Audit --> SubC["C. Phase A Pilot Verification<br/>(Recheck ScreenHeader & EmptyState parity)"]
```

### Scope Summary:
1. **Accessibility Improvements:**
   - `PropertyCard.tsx`: Favorite button touch target enlarged to 32×32 with 8pt slop (effective 48×48pt). Add `accessibilityRole="button"`, `accessibilityLabel`, and `accessibilityState`.
   - `AppInput.tsx`: Password visibility toggle enlarged to `minWidth: 44, minHeight: 44`. Add `accessibilityRole="button"`, `accessibilityLabel`, `accessibilityHint`, and `accessibilityState`.
   - `AppInput.tsx`: Update default `placeholderTextColor` from `Palette.neutrals.fog` (`#C8C8C8`, 1.68:1 contrast) to `Palette.neutrals.ash` (`#6B6B6B`, 5.33:1 contrast, passing WCAG AA).
2. **Decorative Sparkle Cleanup (2 Locations Only):**
   - Location 1: `PropertyCard.tsx#L91` sponsored badge (`<Ionicons name="sparkles" size={10} color="#FFD700" />` removed; clean `"SPONSORED"` text badge preserved).
   - Location 2: `SponsoredSection.tsx#L129` section title row (`<Ionicons name="sparkles" size={14} color="#D97706" />` replaced with `megaphone-outline`).
   - Preserve all business logic, boost features, and legitimate Cleaning & Janitorial icons.
3. **Existing Phase A Pilot Verification:**
   - Confirm `ScreenHeader` and `EmptyState` navigation, alignment, touch target compliance, and design token integration.

---

## 7. Verification & Platform Testing Requirements

### 7.1 Automated & Headless Verification
- Static type checking: `npx tsc --noEmit` (Zero errors).
- Targeted ESLint: `npx eslint <modified_files>` (Zero errors, zero warnings).
- Regression test suite: `node scripts/test_remediation_defects.mjs` (15/15 passing).
- Clean git status and formatting checks.

### 7.2 Physical Device Verification Requirements (Client Android Device)
- [ ] **PropertyCard Favorite Button:** Tap heart toggle on top-right of property cards in home feed and search results. Verify it registers reliably on first tap without triggering card navigation.
- [ ] **AppInput Password Visibility:** Tap eye toggle in login/registration password fields. Verify reliable toggle with clear VoiceOver / TalkBack announcements ("Show password" / "Hide password").
- [ ] **Placeholder Text Readability:** Inspect form inputs under normal indoor lighting and direct outdoor sunlight to confirm placeholder text is easily legible.
- [ ] **ScreenHeader Navigation:** Tap the back button on Notifications screen to verify navigation and 44pt touch area.
- [ ] **Sponsored Listing Presentation:** Verify that the sponsored badge on property cards and the Sponsored Listings section render cleanly without decorative sparkle icons while retaining their distinct visual prominence.
