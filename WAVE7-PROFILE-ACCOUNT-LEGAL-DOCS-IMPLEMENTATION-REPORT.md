# TAPRENT — WAVE 7: PROFILE, ACCOUNT, LEGAL DOCUMENTS & UTILITIES
## ARCHITECTURAL CALM IMPLEMENTATION & GLOBAL TAPRENT BRAND AUDIT REPORT

**Repository:** `/Users/macbook/devs/RENTA-MOBILE-APP`  
**Milestone:** Wave 7 — Profile, Account, Settings, Legal Documents, Utilities & Global TAPRENT Brand Audit (Final 20 Routes)  
**Design Standard:** Architectural Calm  
**Brand Standard:** TAPRENT  
**Physical-Device QA:** **OWNER-CONFIRMED: PASS**  
**Batch Status:** **ACCEPTED — OWNER-CONFIRMED DEVICE QA PASSED — WAVE 7 CLOSED.**

---

## 1. Exact Route Mapping (All 20 Remaining Routes)

### Category 1 — Profile, Account and Settings (8 routes)
1. `src/app/(app)/profile/index.tsx`
2. `src/app/(app)/profile/settings.tsx`
3. `src/app/(app)/profile/switch-type.tsx`
4. `src/app/(app)/profile/received-reviews.tsx`
5. `src/app/(app)/profile/referrals.tsx`
6. `src/app/(app)/profile/report.tsx`
7. `src/app/(app)/verification/index.tsx`
8. `src/app/(app)/verification/service-provider.tsx`

*Direct supporting components updated:* `src/components/profile/ProfileHeader.tsx`, `src/components/settings/SettingsHeader.tsx`, `src/components/report/ReportHeader.tsx`, `src/components/report/ReportTabs.tsx`.

### Category 2 — Legal Documents and Utilities (12 routes)
9. `src/app/(app)/profile/portal.tsx`
10. `src/app/(app)/profile/legal-doc/[id].tsx`
11. `src/app/(app)/profile/legal-doc/final-notice-to-vacate.tsx`
12. `src/app/(app)/profile/legal-doc/guarantor-form.tsx`
13. `src/app/(app)/profile/legal-doc/notice-of-owners-intention.tsx`
14. `src/app/(app)/profile/legal-doc/notice-to-quit.tsx`
15. `src/app/(app)/profile/legal-doc/property-inventory.tsx`
16. `src/app/(app)/profile/legal-doc/rent-receipt.tsx`
17. `src/app/(app)/profile/legal-doc/tenancy-agreement.tsx`
18. `src/app/(app)/profile/legal-doc/vault/index.tsx`
19. `src/app/(app)/profile/legal-doc/vault/[id].tsx`
20. `src/app/+not-found.tsx`

*Shared legal-doc layout/theme updated (powering all 7 generator wrappers + `[id].tsx`):* `src/components/portal/legal-doc/theme.ts`, `src/components/portal/legal-doc/LegalDocLayout.tsx`.

---

## 2. Design Improvements by Category

- **Category 1 (Profile, Account & Settings):**
  - Migrated all 8 screens and 4 shared header/tab components (`ProfileHeader`, `SettingsHeader`, `ReportHeader`, `ReportTabs`) to Architectural Calm light headers (`Surface.card`, `Surface.hairline`, dark-content `StatusBar`), `Surface.canvas` backgrounds, `Radii.*`, and `TouchTarget.min` (`44pt`) accessible controls.
  - Eliminated all raw hex color literals (**0 remaining**) and raised all sub-12px typography to `>= 12px`.
  - Updated Service Provider verification emblem from `R` to `T` and `"TapRent platform"` to `"TAPRENT platform"`.
- **Category 2 (Legal Documents & Utilities):**
  - Migrated `portal.tsx`, `legal-doc/[id].tsx`, `vault/index.tsx`, `vault/[id].tsx`, `+not-found.tsx`, and the shared `LegalDocTopBar` / `LEGAL_DOC_COLORS` (`theme.ts`, `LegalDocLayout.tsx`) used by all 7 dedicated generator screens to Architectural Calm light headers, dark `StatusBar`, `Surface.*`, `Radii.*`, `TouchTarget.min`, **0 raw hexes**, and `>= 12px` typography.

---

## 3. Preserved Authentication, Security, Document & Billing Contracts

- **Auth & Security Preserved:** `clearAppSessionAndCache`, `dispatch(logout())`, `useForgotPasswordMutation`, `useDeleteUserAccountMutation`, `saveAuthSession`, `updateStoredAuthUser`, `api.util.invalidateTags`, `ContactOtpStep`, `GovernmentIdStep`, `SelfieStep`, and Service Provider verification state guards remain completely intact.
- **Legal Document & Billing Contracts Preserved:**
  - Supported Cards **1, 2, 3, 4, 5, 6, 8** preserved; **Card 7** remains unavailable.
  - T-LD02 `useLegalDocBilling`, `LegalDocCreditBanner`, `LegalDocInsufficientCreditModal`, and `PaystackCheckoutModal` preserved verbatim.
  - Accepted tenancy agreement, guarantor form, rent receipt, property inventory, HTML preview, PDF export, and Vault contracts preserved verbatim.
  - Legal Practitioner remains Admin Dashboard-only (**30/30 PASS**).

---

## 4. Global TAPRENT Brand Audit Results

### Updated Customer-Facing Files
- **`app.json`:** `"name": "TAPRENT"` and `"faceIDPermission": "Allow TAPRENT to use Face ID."`.
- **UI Routes & Components (20 files):** `property/details.tsx`, `property/booking.tsx`, `(tabs)/index.tsx`, `wallet/index.tsx`, `wallet/add-bank.tsx`, `wallet/withdraw.tsx`, `wallet/topup.tsx`, `wallet/transaction-detail.tsx`, `(auth)/account-type.tsx`, `(auth)/welcome.tsx`, `verification/index.tsx`, `verification/service-provider.tsx`, `SettingsProfileCard.tsx`, `MatchAlertModal.tsx`, `TenancyAgreementFormView.tsx`, `TenancyOrManualSection.tsx`, `InventoryModeSection.tsx`, `InspectionDetailsSection.tsx`, `ChatReportModal.tsx`, `TopUpModal.tsx`, `WalletFrozenBanner.tsx`, `PaystackCheckoutModal.tsx` (status copy only), `InspectionPayoutNoticeCard.tsx`.

### Technically Necessary Exceptions Preserved (NOT Renamed)
- **`app.json` identifiers:** `"slug": "renta-mobile-app"`, `"owner": "rentas-nig-ltd"`, `"scheme": "rentamobileapp"`, `"bundleIdentifier": "com.renta.mobileapp"`, `"package": "com.renta.mobileapp"`.
- **Internal component/asset & data identifiers:** `RENTALOGO` (`@/assets/renta-log`), `tenant.rentaId` / canonical record IDs, repository folder name, and package identifiers.
- **Paystack callback domain matching (`PaystackCheckoutModal.tsx`):** `taprent.ng`, `taprent.app`, `renta.ng`, `renta.com.ng` hostnames preserved for payment callback compatibility.

---

## 5. Automated Verification Results

| Check | Result |
| :--- | :--- |
| `scripts/test_wave7_profile_account_settings.mjs` | **6/6 PASS** |
| `scripts/test_wave7_legal_docs_utilities.mjs` | **7/7 PASS** |
| `scripts/test_documents_api.mjs` | **15/15 PASS** |
| `scripts/test_t29_tenancy_agreement.mjs` | **15/15 PASS** |
| `scripts/test_property_inventory.mjs` | **18/18 PASS** |
| `scripts/test_t26_final_notice_to_vacate.mjs` | **25/25 PASS** |
| `scripts/test_t30_notices.mjs` | **44/44 PASS** |
| `scripts/test_legal_practitioner_removal.mjs` | **30/30 PASS** |
| `npx tsc --noEmit --incremental false` | **PASS (exit 0)** |
| `git diff --check -- src/` | **PASS (exit 0)** |
| Targeted ESLint (19 Wave 7 core files) | **0 errors in 18 files**; 2 pre-existing `react-hooks/set-state-in-effect` errors in untouched hydration `useEffect` lines 192 & 223 of `verification/service-provider.tsx`. |

### Expected Legacy-Brand & Pre-Existing Baseline Exceptions
- `test_wave4_checkpoint1_auth_onboarding.mjs`, `test_wave3_checkpoint3_wallet.mjs`, `test_client_r03.mjs` (`M-15.4`): legacy assertions explicitly expect pre-rebrand `"RENTA"` / `"Renta"` copy (now intentionally updated to **TAPRENT** per Section 4 authorization) and Wave 4/3 diff-scope guards.
- `test_rent_receipt.mjs` (`T18.16`: 15/16) & `test_t_ld02_billing_preflight.mjs` (13/14): pre-existing assertions from before T33 card availability updates.

### Remaining Blockers & Backend Dependencies
- **Card 7 (Legal Document Portal):** Remains unavailable pending backend support.
- **Deferred Legal Workflows:** Manual legal notices, unsupported signature upload, tenant editing of issued inventory, and state pay-as-you-go legal billing remain deferred.
- **Prior Wave Dependencies:** `GAP-07`, `SP-007`, `M-01B`, and `REM-03` remain backend-dependent/deferred.

---

## 6. Physical-Device QA & Git Safety Snapshot

- **Physical-Device QA:** **OWNER-CONFIRMED: PASS**
- **Final Decision:** **ACCEPTED — OWNER-CONFIRMED DEVICE QA PASSED — WAVE 7 CLOSED.**
- **Initial Branch / HEAD:** `dev-v2` / `2df0e85d786ee24ff569df576baaa9535845c920` (clean tree)
- **Final Branch / HEAD:** `dev-v2` / `2df0e85d786ee24ff569df576baaa9535845c920` (0 staged, 41 unstaged modified files including global brand audit, 3 untracked deliverables; zero Git mutations performed).

