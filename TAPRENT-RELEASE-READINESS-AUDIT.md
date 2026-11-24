# TAPRENT — RELEASE-READINESS AUDIT

**Repository:** `/Users/macbook/devs/RENTA-MOBILE-APP`  
**Branch:** `dev-v2`  
**Audited Commit (HEAD):** `3cfaafe9b078074b0345e2425c5778bd87b45dd2`  
**Audit Mode:** Read-only code, configuration, and non-mutating verification audit  
**Design Implementation Status:** CLOSED (Waves 1–7 complete)  
**Implementation-Wave Physical-Device QA:** **OWNER-CONFIRMED: PASS**  
**Final Release Decision:** **CONDITIONAL GO**

---

## Executive Summary

Across Waves 1–7, all **60** application screen routes under `src/app/` (plus 5 structural layout/entry files) have been brought into the TAPRENT Architectural Calm design system while preserving existing backend contracts, role restrictions, payment safeguards, and legal document rules.

Non-mutating static and automated verification passes cleanly:
- TypeScript compilation (`npx tsc --noEmit --incremental false`): **PASS (exit 0)**.
- Patch/whitespace hygiene (`git diff --check`): **PASS (exit 0)**.
- All **13** active Wave 5–7 and domain regression suites executed in Phase 2G: **PASS (13/13 exit 0)**.
- **0 evidence-backed code-level release blockers** were identified.

The release decision is **CONDITIONAL GO** rather than unconditional GO because production launch still requires external release-engineering configuration and live environment sign-offs that cannot be proven from static repository inspection alone:
1. Production EAS Build environment variables (`EXPO_PUBLIC_BASE_URL`, `EXPO_PUBLIC_WS_URL`, `EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME`, `EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET`) and EAS Update `channel` / `submit.production` store submission settings.
2. Live backend, Paystack webhook/settlement/escrow, push-notification, and physical-device production-build verification.
3. App Store Connect and Google Play Store compliance/metadata sign-offs (including iOS privacy declarations, Android permissions review, and account deletion flow verification against production APIs).

---

## A. Route & Implementation Coverage

The Expo Router tree under `src/app/` contains **65** `.tsx` files:
- **5 structural files:** `src/app/_layout.tsx`, `src/app/index.tsx`, `src/app/(auth)/_layout.tsx`, `src/app/(app)/_layout.tsx`, `src/app/(app)/(tabs)/_layout.tsx`.
- **60 screen routes** — **100% covered** across Waves 1–7 with **0** unaccounted-for routes, **0** duplicate routes, and **0** Legal Practitioner mobile routes:

| Wave | Scope | Screen Route Count | Status |
| :--- | :--- | :---: | :--- |
| **Waves 1–3** | Core tabs (Home, Search, Messages, More), Property Details, Chat, Wallet, Payments, Inspections, Support, Referrals, Subscriptions | 16 | Accepted & Closed |
| **Wave 4** | Auth & Onboarding (`onboarding`, `login`, `register`, `forgot-password`, `reset-password`, `verify-otp`) | 6 | Accepted & Closed |
| **Wave 5** | Operational Hubs (Notifications, Notification Details, My Portal, Calendar, My Listings, Create/Edit Listing) | 6 | Implemented & Verified |
| **Wave 6** | Role Workflows & Public Directories (Tenant/Host/Inspection secondary screens, Service Provider/Jobs, Public Directories) | 12 | Implemented & Verified |
| **Wave 7** | Profile, Account & Settings (8) + Legal Documents & Utilities (12) | 20 | Implemented & Verified |
| **Total** | **All screen routes under `src/app/`** | **60** | **100% Covered** |

- Legal Practitioner removal guard (`scripts/test_legal_practitioner_removal.mjs`): **30/30 PASS** — no Admin-only or Legal Practitioner mobile routes exist.

---

## B. TAPRENT Brand Consistency

### 1. Customer-Facing UI (`src/app/` and `src/components/`)
- Wave 7's Global Brand Audit updated all customer-facing copy across `src/app/` and `src/components/` to **TAPRENT**, and `app.json` sets `"name": "TAPRENT"`.

### 2. Remaining Non-Blocking Customer-Facing `TapRent` Strings (`src/hooks/`, `src/utils/`, `src/constants/`)
A repository-wide read-only scan of `src/` (`grep -rn "TapRent" src/`) identified **19** total mixed-case `TapRent` matches: **14 customer-facing / runtime string occurrences across 9 files** outside `src/app/` and `src/components/` (non-blocking polish debt; not modified during this read-only audit), plus **5 non-customer-facing internal code comments** (`src/types/documents.ts:4`, `src/utils/roles.ts:2`, `src/utils/listingSlots.ts:735`, `src/utils/propertyInventoryForm.ts:85`, `src/components/billing/PaystackCheckoutModal.tsx:85`):
- `src/hooks/useChatDetails.ts` (3 occurrences: lines 1060, 1102, 1193 — Trust & Safety / rating modal copy)
- `src/hooks/useDirectories.ts` (1 occurrence: line 258 — `"Verified on TapRent"`)
- `src/hooks/useDirectoryScreen.ts` (2 occurrences: lines 167, 216 — default inquiry messages)
- `src/hooks/usePropertyDetails.ts` (1 occurrence: line 240 — property share message)
- `src/hooks/useReferrals.ts` (1 occurrence: line 52 — referral share message)
- `src/hooks/useSubscriptions.ts` (1 occurrence: line 266 — wallet/Paystack prompt)
- `src/utils/tenancyNormalizer.ts` (1 occurrence: line 813 — empty tenancy state message)
- `src/utils/documentVault.ts` (3 occurrences: lines 701, 766, 781 — PDF share title and `TapRent-*.pdf` export filenames)
- `src/constants/serviceProviderTaxonomy.ts` (1 occurrence: line 329 — trade category error message)

### 3. Permitted Technical & Compatibility Identifiers (Intentionally Preserved)
The following legacy identifiers are intentionally retained to avoid breaking store identity, deep links, persisted user sessions, or payment callbacks:
- `app.json`: `slug: "renta-mobile-app"`, `owner: "rentas-nig-ltd"`, `scheme: "rentamobileapp"`, `ios.bundleIdentifier: "com.renta.mobileapp"`, `android.package: "com.renta.mobileapp"`.
- `package.json`: `"name": "renta-mobile-app"`.
- SecureStore / storage keys: `renta_access_token`, `renta_refresh_token`, `renta_auth_user`, `@renta_auth_session`.
- Asset/API identifiers: `RENTALOGO` (`@/assets/renta-log`), `tenant.rentaId`.
- Payment callback allow-list in `PaystackCheckoutModal.tsx`: `taprent.ng`, `taprent.app`, `renta.ng`, `renta.com.ng`.
- Cloudinary default upload preset fallback: `'renta_upload'`.

---

## C. Expo & Release Configuration

Inspected `app.json`, `eas.json`, `package.json`, and `EXPO_PUBLIC_*` environment variable usage across `src/` (no secret values inspected or printed):

### Verified Configuration
- `app.json`:
  - App display name: `"TAPRENT"`, version: `"1.0.0"`, `runtimeVersion.policy: "appVersion"`.
  - Store identifiers: `ios.bundleIdentifier` and `android.package` both `"com.renta.mobileapp"`; URL scheme `"rentamobileapp"`.
  - EAS Project ID (`extra.eas.projectId`) and OTA `updates.url` are configured.
  - iOS permission usage strings (Camera, Photo Library, Face ID) are present in `ios.infoPlist`.
  - Android `permissions: []` relies on Expo config plugins for required runtime permissions.
- `eas.json`:
  - Profiles defined: `development`, `development-simulator`, `preview`, and `production` (`autoIncrement: true`, `cli.appVersionSource: "remote"`).

### Conditional Release Configuration Gaps (Require Owner Action Before Production Build)
1. **No `env` blocks in `eas.json`:** Production values for `EXPO_PUBLIC_BASE_URL`, `EXPO_PUBLIC_WS_URL`, `EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME`, and `EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET` are not declared in `eas.json` and must be verified in EAS Project Environment Variables / Secrets before triggering a production build.
2. **Localhost / legacy fallbacks if env vars are unset:**
   - `src/hooks/useChatWebSocket.ts` (line 31) falls back to `"http://localhost:8080/api/v1"` when `EXPO_PUBLIC_BASE_URL` is undefined.
   - `src/utils/cloudinary.ts` (lines 18–19) falls back to `'renta_upload'` when `EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET` is undefined.
3. **No EAS Update `channel` on build profiles:** `eas.json` profiles (`preview`, `production`) do not specify a `channel`, which is required if OTA updates via `eas update` will target production builds.
4. **Empty store submission config:** `eas.json` has `"submit": { "production": {} }` — Apple App Store Connect (`ascAppId`, `appleTeamId`) and Google Play service account credentials are not configured for automated `eas submit`.

---

## D. Auth, Security & Account Lifecycle

Static inspection of `src/utils/authStorage.ts`, `src/services/api.ts`, `src/features/auth/authSlice.ts`, `src/app/(app)/profile/switch-type.tsx`, and `src/app/(app)/profile/settings.tsx` confirms:
- **Secure Token Storage:** Access tokens, refresh tokens, and auth user payloads are persisted in `Expo SecureStore` using `AFTER_FIRST_UNLOCK` accessibility, with legacy `AsyncStorage` auth keys purged.
- **401 Refresh & Re-Auth:** `src/services/api.ts` implements `baseQueryWithReauth` to intercept `401` responses, call `/auth/refresh`, persist refreshed credentials to Redux and SecureStore, and retry the original request; on refresh failure, it clears session/cache and logs the user out cleanly.
- **Token Field Normalization:** `authSlice.ts` accepts both `refreshToken` and `refresh_token`.
- **Role Switching:** `switch-type.tsx` invalidates role-scoped RTK Query cache tags and persists the updated session.
- **Account Deletion:** `settings.tsx` exposes account deletion wired to `useDeleteUserAccountMutation`, followed by `clearAppSessionAndCache` and `logout` (required for Apple App Store Guideline 5.1.1(v) and Google Play account deletion policy — live backend deletion verification remains a pre-release sign-off item).

---

## E. Payments, Wallet & Financial Integrity

Static inspection and regression tests confirm all previously frozen financial safeguards remain intact:
- **Paystack Checkout & Verification:** `PaystackCheckoutModal.tsx` callback domains and verification flows are preserved.
- **Inspection Payments & Escrow:** Touchpoint 3 deep-link verification parameters, inspection fee calculations, `InspectionPayoutNoticeCard`, attendance confirmation, and escrow release flows in `calendar.tsx` and inspection screens remain untouched.
- **Wallet & Withdrawals:** Authoritative withdrawal fee/preview calculations, duplicate-submission guards, and NGN currency formatting remain intact.
- **Required Live Verification:** Static audit cannot verify live Paystack API keys, webhook delivery, settlement ledger accuracy, or escrow payout release; these require a live staging/production smoke test prior to public launch.

---

## F. Legal Documents & Known Backend/Product Dependencies

### Legal Document Availability
- Supported legal document generator cards **1, 2, 3, 4, 5, 6, and 8** are verified (`scripts/test_t33r01_legal_document_availability.mjs`: **15/15 PASS**; `scripts/test_document_vault_ui.mjs`: **24/24 PASS**).
- **Card 7** remains unavailable as designed.

### Explicitly Deferred / Backend-Blocked Scope (Not Release Blockers)
The following items are documented, intentionally deferred, or gated on backend capabilities outside mobile scope:
- **REM-03:** Fully deferred.
- **SP-007:** Public Service Provider directory backend support.
- **M-01B:** Custom property title support.
- **GAP-07:** Unregistered tenant invite links.
- **Legal Docs Card 7** and deferred manual legal notices, signature uploads, tenant editing of issued inventory, and state PAYG legal billing.
- **Wallet Group C** future features.

---

## G. Quality & Static Verification (Phase 2G)

All verification commands below were executed read-only against HEAD `3cfaafe9b078074b0345e2425c5778bd87b45dd2`:

| Check / Suite | Command | Result |
| :--- | :--- | :--- |
| TypeScript Check | `npx tsc --noEmit --incremental false` | **PASS (exit 0)** |
| Diff Whitespace Check | `git diff --check` | **PASS (exit 0)** |
| Wave 5.1 Notifications | `node scripts/test_wave5_checkpoint1_notifications.mjs` | **PASS (50/50)** |
| Wave 5.2A My Portal | `node scripts/test_wave5_checkpoint2a_porter.mjs` | **PASS (16/16)** |
| Wave 5.2B Calendar | `node scripts/test_wave5_checkpoint2b_calendar.mjs` | **PASS (8/8)** |
| Wave 5.3A My Listings | `node scripts/test_wave5_checkpoint3a_listings.mjs` | **PASS (8/8)** |
| Wave 5.3B Create/Edit Listing | `node scripts/test_wave5_checkpoint3b_create_listing.mjs` | **PASS (8/8)** |
| Wave 6 Role Workflows & Directories | `node scripts/test_wave6_role_workflows_directories.mjs` | **PASS (8/8)** |
| Wave 7 Profile, Account & Settings | `node scripts/test_wave7_profile_account_settings.mjs` | **PASS (6/6)** |
| Wave 7 Legal Docs & Utilities | `node scripts/test_wave7_legal_docs_utilities.mjs` | **PASS (7/7)** |
| Configure Slots | `node scripts/test_configure_slots.mjs` | **PASS (36/36)** |
| REM-04 Inspection Availability | `node scripts/test_rem04_inspection_availability.mjs` | **PASS (24/24)** |
| T33-R01 Legal Document Availability | `node scripts/test_t33r01_legal_document_availability.mjs` | **PASS (15/15)** |
| Document Vault UI | `node scripts/test_document_vault_ui.mjs` | **PASS (24/24)** |
| Legal Practitioner Removal | `node scripts/test_legal_practitioner_removal.mjs` | **PASS (30/30)** |

### Known Pre-Existing / Historical Test & Lint Exceptions (Documented in Wave 7 Report)
- **Expected legacy-brand / scope-guard mismatches (3 historical scripts):**
  - `test_wave4_checkpoint1_auth_onboarding.mjs` (49/52 — `W4C1-25` asserts legacy `"RENTA"`; `W4C1-51`/`W4C1-52` are Wave 4 git-diff scope guards).
  - `test_wave3_checkpoint3_wallet.mjs` (26/28 — **`W3C3-04`** is the expected Wave 7 legacy-brand assertion expecting `"RENTA"` / `"RENTA Transaction Receipt"` in rebranded Wallet files; **`W3C3-26`** is distinct — More-screen Wallet navigation `router.push('/(app)/wallet')` in `src/hooks/useMoreMenu.tsx` remains intact at lines 142 and 519, and `W3C3-26` fails solely on its secondary legacy `'RENTA Customer Support'` string assertion, which was pre-existing prior to Wave 7 because `useMoreMenu.tsx` was rebranded to `'TAPRENT Customer Support'` in earlier commit `6b56199` and was untouched in Wave 7 commit `3cfaafe9`).
  - `test_client_r03.mjs` (12/13 — `M-15.4` asserts legacy `"Renta Escrow"` / `"Renta's"` in `booking.tsx`).
- **Pre-existing baseline failures in untouched files:** `test_t_ld02_billing_preflight.mjs` (13/14), `test_rent_receipt.mjs` (15/16 — `T18.16`), `test_rem02_active_lease_porter.mjs` (`PAY-REM02-04`), `test_rem05_phase2b.mjs` (tests 27–28).
- **Pre-existing ESLint `react-hooks/set-state-in-effect` warnings/errors in untouched/frozen effects:**
  - `src/app/(app)/verification/service-provider.tsx` (lines 192, 223): verified via read-only `git diff --unified=0 3cfaafe9~1 3cfaafe9` and byte-for-byte comparison of parent lines 181–224 vs HEAD lines 189–232 (`exit 0`, exact match; only an 8-line import expansion at line 9 shifted line numbers). Both hydration `useEffect` blocks are demonstrably unchanged and pre-existing.
  - `src/app/(app)/profile/calendar.tsx` (line 262): frozen Touchpoint 3 deep-link verification effect.

---

## H. Release-Risk Classification

| Tier | Risk Level | Findings |
| :--- | :--- | :--- |
| **Tier 1** | **Release Blockers (Code)** | **None (0).** TypeScript compiles cleanly, all 60 screen routes are covered, auth/payment/legal guards pass, and 13/13 active non-mutating suites pass. |
| **Tier 2** | **Conditional Release Gates (External / Config / Live Sign-Off)** | 1. Verify production `EXPO_PUBLIC_BASE_URL`, `EXPO_PUBLIC_WS_URL`, and Cloudinary env vars in EAS Secrets/Environment Variables (prevents `localhost:8080` WebSocket fallback and `'renta_upload'` fallback).<br>2. Configure EAS Update `channel` (if using OTA updates) and `eas.json` `submit.production` store credentials.<br>3. Complete live backend, Paystack payment/webhook/escrow, push notification, and account-deletion end-to-end verification on a production/staging build.<br>4. Complete App Store Connect & Google Play Store metadata, privacy disclosures, and review sign-offs. |
| **Tier 3** | **Non-Blocking Polish Debt** | 1. **14** remaining customer-facing / runtime mixed-case `TapRent` string occurrences across **9** files in `src/hooks/`, `src/utils/`, and `src/constants/` (including `TapRent-*.pdf` export filenames and share messages; plus 5 non-customer-facing internal code comments = 19 total `TapRent` matches in `src/`).<br>2. 3 historical regression scripts still asserting legacy `"RENTA"`/`"Renta"` brand strings (`W4C1-25`, `W3C3-04`, `W3C3-26` secondary `'RENTA Customer Support'` check from prior commit `6b56199`, and `M-15.4`). |
| **Tier 4** | **Tracked Tech Debt & Deferred Scope** | 1. Demonstrably pre-existing `react-hooks/set-state-in-effect` lint findings in unchanged hydration effects of `service-provider.tsx` (L192, L223) and frozen `calendar.tsx` (L262).<br>2. Pre-existing baseline failures in untouched legacy scripts (`test_t_ld02_billing_preflight.mjs`, `test_rent_receipt.mjs`, `test_rem02_active_lease_porter.mjs`, `test_rem05_phase2b.mjs`).<br>3. Deferred/backend-blocked items (`REM-03`, `SP-007`, `M-01B`, `GAP-07`, Legal Doc Card 7, Wallet Group C). |

---

## I. Physical-Device QA & Separate Release Sign-Offs

- **Implementation-Wave Physical-Device QA:** **OWNER-CONFIRMED: PASS** across the completed Architectural Calm design waves.
- **Distinction from Production Release Sign-Offs:** Owner-confirmed implementation-wave QA validates the UI/UX redesign and interactive flows on device, but does **not** substitute for the separate production release sign-offs required before App Store / Google Play submission:
  - Production/staging backend API compatibility & WebSocket connectivity check.
  - Live Paystack checkout, callback deep-link, webhook, and escrow settlement verification.
  - Production build (`eas build --profile production`) smoke test on physical iOS and Android devices (verifying push notifications, SecureStore persistence across restarts, camera/photo permissions, and account deletion).
  - App Store Connect & Google Play Console compliance review.

---

## Final Release Decision

### **CONDITIONAL GO**

TAPRENT mobile application code on `dev-v2` (`3cfaafe9b078074b0345e2425c5778bd87b45dd2`) is **code-ready for release candidate builds** with **0 code-level blockers**. Final production store release is **conditional** on completing the external configuration and live verification gates below.

### Prioritized Owner Action List Before Production Release
1. **P0 — Verify Production EAS Environment Variables:** Confirm `EXPO_PUBLIC_BASE_URL`, `EXPO_PUBLIC_WS_URL`, `EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME`, and `EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET` are set for the `production` EAS environment (so runtime never hits `localhost:8080` or `'renta_upload'`).
2. **P0 — Execute Live Production/Staging Smoke Test:** Build a release candidate (`preview` or `production` profile) and verify live login/401 refresh, Paystack checkout + Touchpoint 3 verification + webhook settlement, real-time chat WebSocket, push notifications, document vault PDF export, and account deletion on physical iOS and Android devices.
3. **P1 — Configure EAS Release & Submission Metadata:** Add `channel` to `eas.json` build profiles (if using EAS Update) and populate `submit.production` / store console metadata and privacy disclosures.
4. **P2 — Post-RC / Next-Patch Polish (Optional before or after launch):** Normalize the remaining **14** customer-facing / runtime `TapRent` string occurrences across **9** files in `src/hooks/`, `src/utils/`, and `src/constants/` to `TAPRENT`, and update the 3 historical brand-assertion test scripts.

---

## Git Safety Snapshot

- **Initial Snapshot (before Phase 1):**
  - Branch: `dev-v2`
  - HEAD: `3cfaafe9b078074b0345e2425c5778bd87b45dd2`
  - Working tree: clean (**0 staged, 0 unstaged, 0 untracked**)
- **Final Snapshot (after final reconciliation):**
  - Branch: `dev-v2`
  - HEAD: `3cfaafe9b078074b0345e2425c5778bd87b45dd2`
  - Working tree (`git status --short`): **0 staged, 1 unstaged modified, 1 untracked**
    - ` M WAVE7-PROFILE-ACCOUNT-LEGAL-DOCS-IMPLEMENTATION-REPORT.md` (Phase 1 & final documentation reconciliation)
    - `?? TAPRENT-RELEASE-READINESS-AUDIT.md` (Phase 2 & final release-readiness audit)
- **Git Mutations Performed:** **NONE (0)**
- **Application Source, Tests, Assets, Configuration, Dependencies, and Lockfiles:** Untouched.

