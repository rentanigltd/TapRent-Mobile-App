# RENTA MOBILE — UI/UX DELIVERY PROGRESS REPORT

**Document Version:** 1.0.0  
**Repository:** `RENTA-MOBILE-APP`  
**Branch:** `devs`  
**Date:** October 2026  
**Status:** In Progress (Deadline-Driven Delivery Workstream)  

---

## 1. EXECUTIVE BASELINE & GOVERNANCE

This document tracks the deadline-driven implementation of visual polish, accessibility compliance, and UI consistency across RENTA Mobile in accordance with Apple Human Interface Guidelines, Android Material Design 3 principles, and approved RENTA brand standards (`#0F3D26` dark green, `#C99A06` gold, Poppins typography, and Ionicons).

### Preserved Verified Baselines
- UI/UX Phase 1 accessibility and visual improvements.
- Favourite-heart visual feedback and bidirectional state synchronization.
- Android verification of favourite behaviour.
- Phase B1 `PropertySpecsRow` extraction and Android verification across all 5 property categories.
- Phase B2.1 pricing audit.
- Phase B2.2 pricing regression test suite (`scripts/test_property_price_breakdown.mjs`).
- Phase B2.3 `PropertyPriceBreakdownCard` extraction is explicitly DEFERRED.

---

## 2. BATCH 0 — PRIORITIZED UI/UX BACKLOG

Each finding is verified against the active source code, classified by priority (P0: Critical, P1: High, P2: Polish), and scoped to minimal, non-destabilizing presentation improvements.

| ID | Screen / Component | Current Issue & Code Evidence | User Impact | Minimal Change Scope | Priority | Files Involved | Regression Risk | Verification Approach |
| :---: | :--- | :--- | :--- | :--- | :---: | :--- | :---: | :--- |
| **UX-01** | `AppButton.tsx` | Fixed `height: 44` clips text when OS font scaling increases; missing `accessibilityRole="button"` and `accessibilityState`. | Accessible users with larger text settings experience truncated button text; screen readers do not announce button role or loading states. | Update to `minHeight: 48` (MD3/HIG standard), flexible vertical padding, add `accessibilityRole="button"`, `accessibilityState`, and default `accessibilityLabel`. | **P1** | `src/components/ui/app-button.tsx` | Very Low | Automated `tsc`, visual inspections across auth/buttons. |
| **UX-02** | `AppInput.tsx` | `errorText` and `hintText` do not specify `fontFamily: 'P400'`; missing `accessibilityInvalid` and `accessibilityHint` bindings on `TextInput`. | System font fallbacks render inconsistent error styling; TalkBack does not announce field validation errors dynamically. | Add `fontFamily: 'P400'` to error and hint texts; bind `accessibilityInvalid={Boolean(error)}` and `accessibilityHint={error \|\| hint}` to `TextInput`. | **P1** | `src/components/ui/app-input.tsx` | Very Low | Automated `tsc`, targeted ESLint. |
| **UX-03** | `NotificationList.tsx` | Contains rogue `console.log` on line 21; uses ad-hoc empty container instead of standardized `EmptyState` component. | Unnecessary render-cycle log noise; visual inconsistency with the canonical empty states across the app. | Remove `console.log`; adopt `EmptyState` component for the zero-notifications state. | **P1** | `src/components/notifications/NotificationList.tsx` | Very Low | Component unit test & headless test run. |
| **UX-04** | `FilterModal.tsx` | Filter chips, "Reset All" (line 171), and "Clear" buttons lack accessible roles/labels; touch target on reset link is tight (no padding/hitSlop). | Screen reader users cannot tell which filter chip is active; small touch targets cause accidental sheet dismissals. | Add `accessibilityRole="button"`, `accessibilityState={{ selected }}` on all filter chips; add 44pt touch area / hitSlop to Reset All and Clear actions. | **P1** | `src/components/home/FilterModal.tsx` | Low | Manual verification of filter selection and sheet dismissal. |
| **UX-05** | `details.tsx` | Line 332 renders `<Ionicons name="sparkles" size={16} ... />` on "PROPERTY YOU MAY ALSO LIKE" header. | Violates standing design prohibition against decorative AI starbursts; undermines professional real estate visual tone. | Replace decorative `sparkles` with canonical `home-outline` icon. | **P1** | `src/app/(app)/property/details.tsx` | Very Low | Test suites (`test_property_specs_row.mjs`, `test_property_price_breakdown.mjs`). |
| **UX-06** | `match-alerts.tsx` | Header back button (`iconBtn`) has 30×30 touch target with no accessibility label; line 116 renders decorative `sparkles` icon on Upgrade button. | Back navigation fails touch target accessibility; decorative sparkle icon violates brand rules. | Adopt `ScreenHeader` or enlarge `iconBtn` to `minWidth: 44, minHeight: 44` with `accessibilityRole="button"`; replace `sparkles` with `ribbon-outline` or `shield-checkmark-outline`. | **P1** | `src/app/(app)/tenant/match-alerts.tsx` | Low | TypeScript check, manual navigation verification. |
| **UX-07** | `ProfileAvatarHero.tsx` & `PremiumHeroCard.tsx` | Line 78 of `ProfileAvatarHero` and line 41 of `PremiumHeroCard` render decorative `sparkles` on membership badges. | Visual clutter; inconsistent badge iconography across profile screens. | Replace with canonical `shield-checkmark` (Prime) and `diamond-outline` (Rental Pro). | **P2** | `src/components/profile/ProfileAvatarHero.tsx`, `src/components/profile/PremiumHeroCard.tsx` | Very Low | TypeScript check, profile visual check. |
| **UX-08** | `step-two-features-form.tsx` | Line 896 renders `<Ionicons name="sparkles" size={18} ... />` on "Amenities & Security Features" card header. | AI starburst icon used in place of physical building amenity iconography. | Replace with semantic `shield-checkmark-outline` or `cube-outline`. | **P2** | `src/components/listing/step-two-features-form.tsx` | Very Low | TypeScript check, regression suite. |
| **UX-09** | `boost.tsx` | Lines 77 and 144 render `sparkles-outline` (info button) and `sparkles` (Prime benefit). | Confusing iconography; info button should convey help, Prime benefit should convey speed/prominence. | Replace info button with `information-circle-outline`; replace Prime badge with `flash` or `rocket-outline`. | **P2** | `src/app/(app)/property/boost.tsx` | Very Low | `test_remediation_defects.mjs` (DEF-04 boost payment intact). |
| **UX-10** | `message/details.tsx` | Line 1757 renders decorative `sparkles` icon on automated system notification message cards. | AI starburst icon appears on legal/transaction system messages. | Replace with `information-circle-outline` or `shield-checkmark-outline` (presentation only; messaging engine untouched). | **P2** | `src/app/(app)/message/details.tsx` | Very Low | TypeScript check; zero modifications to WebSockets or message state. |

---

## 3. BATCH IMPLEMENTATION STATUS

- **Batch 0 (Inventory & Backlog):** COMPLETED.
- **Batch 1 (Shared UI Consistency):** IN PROGRESS.
- **Batch 2 (Property Discovery):** PENDING.
- **Batch 3 (Listing & Profile Experience):** PENDING.
- **Batch 4 (Communication & Monetization UI):** PENDING.
- **Batch 5 (Cross-Screen Consistency & Release Verification):** PENDING.
