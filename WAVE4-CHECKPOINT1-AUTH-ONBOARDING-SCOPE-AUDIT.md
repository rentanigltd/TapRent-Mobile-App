# RENTA MOBILE — WAVE 4 / CHECKPOINT 1
## Auth & Onboarding — Architectural Calm Scope Audit

**Repository:** `/Users/macbook/devs/RENTA-MOBILE-APP`  
**Milestone:** Wave 4 — Checkpoint 1 (Auth & Onboarding)  
**Mode:** READ-ONLY AUDIT AND IMPLEMENTATION PLANNING  
**Implementation Authorization:** NOT GRANTED  
**Previous Milestone:** Wave 3 (Checkpoints 1–4) ACCEPTED & CLOSED  
**Design Reference:** `PRODUCT_DESIGN_AUDIT.md` (Architectural Calm) & accepted Waves 1–3 patterns  

---

## 1. Executive Summary

This read-only audit evaluates the six authentication and onboarding routes under `src/app/(auth)/` and their shared supporting components, hooks, context providers, storage helpers, and RTK Query API contracts.

**Key Findings:**

1. **Solid Functional & Security Foundation:** Core authentication logic — login (`POST /auth/login`), deleted-account restoration (`POST /auth/restore-account`), registration (`POST /auth/register`), dual-mode OTP verification (`POST /auth/phone/verify-otp`, `POST /auth/phone/send-otp`, `POST /auth/forgot-password/verify-otp`, `POST /auth/reset-password`), password recovery (`POST /auth/forgot-password`), `Expo SecureStore` session persistence (`authStorage.ts`), biometric credential vaulting (`BiometricProvider.tsx`), and strict 4-role taxonomy (`Tenant`, `Landlord`, `Agent`, `Service Provider`) — is already implemented and type-checks cleanly (`tsc --noEmit` exit `0`; `test_legal_practitioner_removal.mjs` `30/30` pass).
2. **Pre-Wave-1 Visual & Accessibility Drift:** None of the six Auth screens adopt the Architectural Calm surface tokens (`Surface.canvas`, `Surface.card`, `Surface.hairline`, `Radii`, `TouchTarget.min`), none set `<StatusBar style="dark" />`, and several screens/components hardcode raw hex values (`#1A1A1A`, `#666666`, `#EEF3ED`, `#CCCCCC`, `#D1D5DB`, `#E2E8F0`, `#CBD5E1`). Multiple interactive targets (back arrows, `Forgot Password?`, `Resend Code`, `Log in` links, trade category chips) fall below the `44pt` (`TouchTarget.min`) floor and lack `accessibilityRole` / `accessibilityLabel` / `accessibilityState`.
3. **Brand Copy Drift:** `src/app/(auth)/account-type.tsx:42` still displays legacy **"TapRent"** copy (`"Choose how you want to use TapRent."`) instead of **RENTA**, as flagged in `PRODUCT_DESIGN_AUDIT.md` Section 3.6.
4. **High-Impact UX Friction (No Backend Changes Required):**
   - **Onboarding (`index.tsx`):** `handleNextSlide` and `handlePrevSlide` are defined (`L93–109`) but never wired to UI controls; slides `0..2` offer no **Skip** or **Next** button, forcing users to manually swipe all 4 slides before `"Get Started"` appears.
   - **Signup (`signup.tsx`):** Two-step registration has no visible step indicator (`Step 1 of 2` / `Step 2 of 2`), and Step 2's back arrow is undersized without an accessible label.
   - **Account Type (`account-type.tsx`):** No back navigation to return to `signup.tsx` if a user notices a typo before submitting; trade chips use `11px` text and `6px` vertical padding (`< 44pt`).
   - **OTP Verification (`verify-otp.tsx`):** No visible client-side resend cooldown indicator (even though backend `expires_in_seconds` is typed in `SendPhoneOtpResponseData` / `ForgotPasswordResponseData`), undersized `Resend Code` and back targets, and non-responsive fixed `46px` OTP boxes in `OtpInput` on narrow screens (`320–360px`).
   - **Password Recovery (`forgot-password.tsx`):** Hand-rolls a fixed `180×44` `TouchableOpacity` submit button instead of `AppButton`, and carries dead unused `countryCodeBadge` styles.
   - **Social Auth Placeholder Honesty (`welcome.tsx`, `useSignup.ts`):** Apple and Google buttons currently trigger placeholder toasts (`"Connected to Apple!"`, `"Connecting to Google..."`) with no OAuth backend wired. Group A/B must NOT fabricate OAuth flows; any social button treatment must remain honest and non-misleading.

This audit proposes a bounded **Group A (Architectural Calm UI & Accessibility)** and **Group B (Existing-Backend UX Polish)** plan while preserving every auth API contract, biometric invariant, OTP rule, session storage key, and role permission verbatim.

---

## 2. Initial Git Snapshot

Recorded via read-only Git commands prior to file inspection:

| Field | Value |
|---|---|
| **Branch** | `dev-v2` |
| **Full HEAD SHA** | `d03e2030c07ea846fb80b0d337df9318ba5f543b` |
| **Staged Changes** | None |
| **Unstaged Changes** | `M WAVE3-CHECKPOINT4-PREMIUM-BOOST-IMPLEMENTATION-REPORT.md` (pre-existing) |
| **Untracked Files** | None (before creating this audit report) |

---

## 3. Six-Screen Inventory

| # | Route File | Lines | Role / Purpose | Supporting Modules | API Mutations / Storage Used |
|---|---|---|---|---|---|
| 1 | `src/app/(auth)/index.tsx` | 357 | 4-slide onboarding carousel & first-run gate | `src/components/mock/onboarding/onboard-slice.ts`, `src/utils/onboardingStorage.ts` | `getOnboardingCompleted()`, `setOnboardingCompleted()` |
| 2 | `src/app/(auth)/welcome.tsx` | 588 | Email/password login, biometric auto-login & toggle, deleted-account restoration | `AppInput`, `AppButton`, `SocialAuthButtons`, `AuthFooter`, `useBiometric`, `BiometricProvider`, `authStorage.ts` | `useLoginMutation`, `useRestoreAccountMutation`, `saveAuthSession`, `setOnboardingCompleted`, `api.util.resetApiState()`, `setAuthSuccess` |
| 3 | `src/app/(auth)/signup.tsx` | 172 | 2-step registration form (Step 1: Full Name + Phone; Step 2: Email + Referral + Password) | `useSignup`, `SignupStepOne`, `SignupStepTwo`, `SocialAuthButtons`, `AuthFooter`, `AppButton` | Local state + validation; pushes params to `/(auth)/account-type` |
| 4 | `src/app/(auth)/account-type.tsx` | 229 | Role selection (`Tenant`, `Landlord`, `Agent`, `Service Provider`) + Service Provider trade chip selector + final registration submit | `useAccountType`, `RoleOptionCard`, `src/components/mock/onboarding/account-type.ts`, `src/constants/serviceProviderTaxonomy.ts`, `src/utils/roles.ts`, `AppButton` | `useRegisterMutation`, `saveAuthSession`, `setOnboardingCompleted`, `setAuthSuccess` |
| 5 | `src/app/(auth)/verify-otp.tsx` | 473 | Dual-mode 6-digit OTP verification (`signup` phone OTP; `reset-password` email OTP + new password form) | `OtpInput`, `OtpIllustration`, `AppInput`, `AppButton`, `authStorage.ts` | `useVerifyPhoneOtpMutation`, `useSendPhoneOtpMutation`, `useVerifyForgotPasswordOtpMutation`, `useResetPasswordMutation`, `useForgotPasswordMutation`, `saveAuthSession`, `setAuthSuccess` |
| 6 | `src/app/(auth)/forgot-password.tsx` | 257 | Email entry to request password-reset OTP | `AppInput` (bypasses `AppButton` with custom `TouchableOpacity`) | `useForgotPasswordMutation` → routes to `/(auth)/verify-otp` (`mode: 'reset-password'`) |

**Shared Auth Primitives & Layout Audited:**
- `src/app/index.tsx` (88 lines) — Root bootstrap redirector (Redux auth → `getAuthSession()` → `getOnboardingCompleted()` → `/(app)/(tabs)` | `/(auth)/welcome` | `/(auth)`).
- `src/app/(auth)/_layout.tsx` (23 lines) — Auth stack navigator; redirects authenticated users (`isInitialized && isAuthenticated`) to `/(app)/(tabs)`.
- `src/components/auth/auth-footer.tsx` (89 lines), `signup-step-one.tsx` (83 lines), `signup-step-two.tsx` (75 lines), `social-auth-buttons.tsx` (87 lines), `RoleOptionCard.tsx` (82 lines), `otp-illustration.tsx` (131 lines), `src/components/ui/otp-input.tsx` (140 lines).
- `src/components/ui/app-input.tsx` (181 lines) and `src/components/ui/app-button.tsx` (118 lines) — Already updated to Architectural Calm tokens in Wave 1.

---

## 4. Existing Design Inconsistencies

| Category | Specific Findings (File & Line Evidence) | Architectural Calm Standard |
|---|---|---|
| **Surface & Canvas Tokens** | All 6 screens hardcode `backgroundColor: Palette.neutrals.white` (`index.tsx:242`, `welcome.tsx:504`, `signup.tsx:107`, `account-type.tsx:106`, `verify-otp.tsx:396`, `forgot-password.tsx:167`). None import `Surface`, `Radii`, or `TouchTarget`. | Use `Surface.canvas` / `Surface.card` + `Surface.hairline` borders + `Radii.*` tokens for visual continuity with Waves 1–3. |
| **StatusBar Consistency** | Zero of the 6 Auth screens render `<StatusBar style="dark" />` (and `index.tsx` has full-bleed dark/image top halves). | Render explicit `<StatusBar style="dark" />` on light-canvas auth forms (and appropriate contrast on onboarding media). |
| **Hardcoded Hex Colors** | `index.tsx` (`#1A1A1A`, `#666666`, `#FFFFFF`, `#CCCCCC`), `welcome.tsx` (`#EEF3ED`, `#E5E7EB`, `#FFFFFF`), `social-auth-buttons.tsx` (`#D1D5DB`, `#FFFFFF`), `otp-input.tsx` (`#D1D5DB`, `#FAFAFA`, `#F3F9F5`, `#FEF2F2`), `otp-illustration.tsx` (`#E2E8F0`, `#CBD5E1`, `#FFFFFF`). | Replace raw hexes with `Palette.*` and `Surface.*` tokens. |
| **Brand Naming Drift** | `account-type.tsx:42`: `"Choose how you want to use TapRent."` | Standardise all user-facing brand copy to **RENTA**. |
| **Heavy Dark-Green Visual Blocks** | `welcome.tsx:521–529` (70px solid `darkGreen` circular logo badge), `social-auth-buttons.tsx:52–61` (two full-width solid `darkGreen` buttons competing directly with the primary `"Sign In"` / `"Continue"` CTA), `signup-step-one.tsx:67–77` (solid `darkGreen` `+234` block inside `AppInput`), `otp-illustration.tsx:96–130` (custom geometric stick-figure built from `View` boxes). | Reserve solid `Palette.primary.darkGreen` for the single primary CTA per screen. Use calm `Surface.card` + `Surface.hairline` secondary styling for social buttons, subtle `Surface.tint` for `+234` prefix badge, and a clean icon-emblem container for OTP verification. |
| **Button Consistency** | `forgot-password.tsx:138–149` hand-rolls a `width: 180, height: 44` `TouchableOpacity` instead of `AppButton`. `account-type.tsx:205–213` overrides `AppButton` with fixed `height: 48` and custom `borderRadius`. `index.tsx:203–210` uses a raw `Pressable` without `accessibilityRole`. | Use `AppButton` consistently across Auth CTAs with `minHeight: 48` and `Radii.md`. |
| **Touch Targets (`< 44pt`) & Accessibility** | Undersized targets lacking `TouchTarget.min` (`44pt`) and `accessibilityRole`/`accessibilityLabel`: `welcome.tsx:314–318` (`Forgot Password?`), `welcome.tsx:336–352` (biometric icon button), `signup.tsx:58–66` (Step 2 back arrow), `account-type.tsx:76–90` (`tradeChip`, `paddingVertical: 6`, `fontSize: 11`), `verify-otp.tsx:300–306` (back arrow) & `341–352` (`Resend Code`), `forgot-password.tsx:97–107` (back arrow) & `156–158` (`Log in`), `auth-footer.tsx:43–45` (`Sign up`/`Log in` link), `RoleOptionCard.tsx:22–26` (missing `accessibilityRole="radio"` & `accessibilityState={{ selected }}`). | Enforce `minWidth: TouchTarget.min` / `minHeight: TouchTarget.min` (or adequate `hitSlop`) and explicit `accessibilityRole`, `accessibilityLabel`, and `accessibilityState` on every interactive control. |
| **Typography Floor** | `account-type.tsx:196` (`tradeChipText`: `fontSize: 11`), `auth-footer.tsx:83` (`termsText`: `fontSize: 11`). | Maintain readable `>= 12px` body/chip typography floor per `PRODUCT_DESIGN_AUDIT.md`. |
| **Dead Code / Unused Controls** | `index.tsx:93–109` defines unused `handleNextSlide` and `handlePrevSlide`; `forgot-password.tsx:212–223` defines unused `countryCodeBadge` and `countryCodeText`. | Wire Skip/Next cleanly in `index.tsx` and remove dead styles in `forgot-password.tsx`. |

---

## 5. Auth & Navigation State-Flow Map

```text
App Launch: src/app/index.tsx
 ├─ Redux isAuthenticated === true ──────────────────────────► /(app)/(tabs)
 ├─ getAuthSession() has token ─► dispatch(setAuthSuccess) ──► /(app)/(tabs)
 └─ No session ─► dispatch(setInitialized(true))
     ├─ getOnboardingCompleted() === true ───────────────────► /(auth)/welcome
     └─ getOnboardingCompleted() === false ──────────────────► /(auth) [index.tsx]

Auth Stack Guard: src/app/(auth)/_layout.tsx
 └─ If (isInitialized && isAuthenticated) ───────────────────► Redirect /(app)/(tabs)

1. Onboarding: /(auth)/index.tsx
   ├─ If getOnboardingCompleted() === true ──────────────────► Redirect /(auth)/welcome
   └─ "Get Started" (or proposed "Skip")
       └─ setOnboardingCompleted() ──────────────────────────► router.replace('/(auth)/welcome')

2. Login & Biometrics: /(auth)/welcome.tsx
   ├─ Biometric auto-attempt (useEffect when supported && enabled && credentialsExist && !biometricAttemptedRef.current)
   │   └─ biometricLogin() ─► POST /auth/login ─► saveAuthSession + setOnboardingCompleted + resetApiState + setAuthSuccess ─► /(app)/(tabs)
   ├─ Manual Login ("Sign In")
   │   ├─ POST /auth/login ─► success ─► (optional saveCredentials if biometric enabled) ─► saveAuthSession + setOnboardingCompleted + resetApiState + setAuthSuccess ─► /(app)/(tabs)
   │   └─ Error matches deleted/deactivated/scheduled for deletion ─► modal.confirm("Restore Deleted Account?")
   │       └─ POST /auth/restore-account ─► saveAuthSession + setOnboardingCompleted + resetApiState + setAuthSuccess ─► /(app)/(tabs)
   ├─ "Forgot Password?" ────────────────────────────────────► router.push('/(auth)/forgot-password')
   └─ AuthFooter "Sign up" ──────────────────────────────────► router.push('/(auth)/signup')

3. Registration: /(auth)/signup.tsx (useSignup)
   ├─ Step 1: fullName + phoneNumber (10–14 digits) ─► validateStep1() ─► setStep(2)
   ├─ Step 2: email + optional referralCode + password (>= 6 chars) + confirmPassword
   │   └─ validateStep2() ─► normalize Nigerian phone (+234...) ─► router.push('/(auth)/account-type', params)
   └─ AuthFooter "Log in" ───────────────────────────────────► router.push('/(auth)/welcome')

4. Account Role Selection: /(auth)/account-type.tsx (useAccountType)
   ├─ Select role: Tenant | Landlord | Agent | Service Provider (+ tradeCategory if Service Provider)
   └─ "Continue" ─► accountRoleToBackendRole() ─► POST /auth/register
       ├─ response.success && token ─► saveAuthSession + setOnboardingCompleted + setAuthSuccess ─► router.replace('/(app)/(tabs)')
       └─ response.success && message (no token) ────────────► router.replace('/(auth)/welcome')

5. Password Recovery: /(auth)/forgot-password.tsx
   └─ Enter email ─► POST /auth/forgot-password
       └─ router.push('/(auth)/verify-otp', { mode: 'reset-password', email })

6. Dual-Mode OTP Verification: /(auth)/verify-otp.tsx
   ├─ mode === 'signup' (params: phone, token, refreshToken, userData)
   │   ├─ POST /auth/phone/verify-otp ({ phone_number, otp })
   │   │   └─ saveAuthSession + setAuthSuccess ──────────────► router.replace('/(app)/(tabs)')
   │   └─ Resend ─► POST /auth/phone/send-otp ({ phone_number })
   └─ mode === 'reset-password' (params: email)
       ├─ Stage 1 (OTP): POST /auth/forgot-password/verify-otp ({ email, otp }) ─► setResetToken(token) + setOtpVerified(true)
       ├─ Resend ─► POST /auth/forgot-password ({ email })
       └─ Stage 2 (New Password): POST /auth/reset-password ({ reset_token, password }) ─► router.replace('/(auth)/welcome')
```

---

## 6. Backend Contract Preservation Requirements

All RTK Query endpoints in `src/services/authApi.ts` and TypeScript interfaces in `src/types/authApi.ts` **MUST remain 100% unchanged**:

| Endpoint | Method | Exact Request Payload | Critical Response Fields Preserved |
|---|---|---|---|
| `/auth/login` | `POST` | `{ email, password }` | `data.access_token`, `data.refresh_token`, `data.user` (`id`, `full_name`, `email`, `phone_number`, `role`, `referral_code`, `avatar_url`, `profile`) |
| `/auth/restore-account` | `POST` | `{ email, password }` | Same as `LoginResponseData` (`access_token`, `refresh_token`, `user`) |
| `/auth/register` | `POST` | `{ password, confirm_password, full_name, phone_number, email, role, referral_code? }` | `data.access_token \|\| data.token`, `data.refresh_token`, `data.user` |
| `/auth/phone/verify-otp` | `POST` | `{ phone_number, otp }` | `success`, `data.is_phone_verified`, `message`, `error` |
| `/auth/phone/send-otp` | `POST` | `{ phone_number }` | `success`, `data.expires_in_seconds?`, `data.debug_otp?` |
| `/auth/forgot-password` | `POST` | `{ email }` | `success`, `data.email`, `data.expires_in_seconds?`, `data.debug_otp?` |
| `/auth/forgot-password/verify-otp` | `POST` | `{ email, otp }` | `success`, `data.reset_token`, `data.expires_in_seconds?` |
| `/auth/reset-password` | `POST` | `{ reset_token, password }` | `success`, `message`, `error` |

**Non-Negotiable Contract Rules:**
- **No fabricated endpoints or fields:** Do not invent new backend fields, password complexity rules beyond existing client validation (`password.length < 6` on signup and reset), OTP retry/lockout limits, or social OAuth endpoints.
- **Role taxonomy preserved:** Exactly 4 supported roles (`Tenant` → `tenant`, `Landlord` → `landlord`, `Agent` → `agent`, `Service Provider` → `service_provider`) via `accountRoleToBackendRole` / `normalizeBackendRole`. `Legal Practitioner` remains strictly excluded (`test_legal_practitioner_removal.mjs` must stay `30/30`).
- **Phone normalization preserved:** Nigerian `+234` normalization in `useSignup.ts:79–88` must remain intact.
- **Session & cache hygiene preserved:** `api.util.resetApiState()` on login/restore, `saveAuthSession` to `Expo SecureStore` (`renta_access_token`, `renta_refresh_token`, `renta_auth_user`), and `setOnboardingCompleted` (`has_completed_onboarding`) must remain untouched.

---

## 7. Biometric and OTP Safeguards

### Biometric Safeguards (`BiometricProvider.tsx` & `welcome.tsx`)
1. **Hardware & Enrollment Gate:** `LocalAuthentication.hasHardwareAsync()` and `LocalAuthentication.isEnrolledAsync()` gate `supported`. Biometric UI must only render when `supported === true`.
2. **Single Auto-Prompt Guard:** `biometricAttemptedRef.current` prevents infinite Face ID / Touch ID loops when returning to `welcome.tsx` or cancelling a prompt. **Must not be removed or reset on re-render.**
3. **SecureStore Key Preservation:** Keys `"biometricEnabled"`, `"email"`, `"password"` in `BiometricProvider.tsx` must not be renamed (renaming would silently wipe existing users' saved biometric credentials).
4. **Credential Sync on Manual Login:** When `enabled === true` and manual login succeeds, `saveCredentials(email, password)` updates stored credentials (`welcome.tsx:167–170`). When toggling biometrics off, `toggleEnabled(false)` deletes all three SecureStore keys.
5. **Fallback Safety:** If `biometricLogin()` throws (`"BiometricAuthentication failed"`, `"Kindly Login with credentials"`), the user remains safely on `welcome.tsx` with manual email/password entry immediately available.

### OTP Safeguards (`verify-otp.tsx` & `otp-input.tsx`)
1. **Dual-Mode Parity:** Both `mode === 'signup'` (phone OTP) and `mode === 'reset-password'` (email OTP → `reset_token` → new password) must remain fully functional.
2. **6-Digit SMS Autofill & Paste:** `OtpInput` handles multi-digit paste/SMS autofill (`cleanedText.length > 1`), numeric-only sanitization (`/[^0-9]/g`), and backspace focus regression (`handleKeyPress`). Adding `textContentType="oneTimeCode"` (iOS) and `autoComplete="sms-otp"` (Android) on the first/active input must preserve existing `onChangeText` behavior.
3. **Resend Safety:** Any client-side UI cooldown timer (e.g., disabling the Resend button briefly after a successful resend using a UI-only countdown) must **never** claim a server-enforced lockout policy, must clear properly on unmount, and must still allow resend if the previous resend request failed.
4. **Debug OTP Handling:** Do not expose or hardcode fake OTPs; preserve existing toast behavior without leaking secrets in production UI.
5. **Double-Submit Protection:** Preserve `isSubmittingRef` in `useAccountType.ts` and `isLoading` guards across login, forgot-password, verify-otp, and reset-password actions.

---

## 8. Proposed Group A & Group B Implementation Scope

### Group A — Architectural Calm UI & Accessibility (Frontend-Only)

1. **Unified Calm Canvas & Status Bar:**
   - Apply `Surface.canvas` / `Surface.card`, `Surface.hairline`, `Radii`, and `<StatusBar style="dark" />` across all 6 Auth routes (`index`, `welcome`, `signup`, `account-type`, `verify-otp`, `forgot-password`).
   - Replace all hardcoded hexes (`#1A1A1A`, `#666666`, `#EEF3ED`, `#D1D5DB`, `#FAFAFA`, `#E2E8F0`, `#CBD5E1`) with `Palette.*` and `Surface.*` tokens.
2. **Brand Consistency (`TapRent` → `RENTA`):**
   - Update `account-type.tsx:42` from `"Choose how you want to use TapRent."` to `"Choose how you want to use RENTA."`.
   - Standardise auth header branding (calm subtle brand badge on `welcome.tsx` instead of heavy 70px solid dark-green circle).
3. **Visual Hierarchy & Component Alignment:**
   - **`SocialAuthButtons`:** Restyle Apple/Google buttons as calm secondary outlined cards (`Surface.card` + `Surface.hairline` border + `Palette.neutrals.ink` text/icon) so they do not compete with the single `darkGreen` primary CTA. Keep existing press handlers honest (no fabricated OAuth; clear non-misleading feedback if tapped — note `useSignup.ts:106` currently falsely toasts `"Connected to Apple!"`, which should be corrected to honest non-success feedback matching `welcome.tsx`).
   - **`SignupStepOne`:** Restyle `+234` phone prefix badge from heavy solid `darkGreen` to subtle `Surface.tint` with `Palette.primary.darkGreen` text and hairline divider.
   - **`forgot-password.tsx`:** Replace hand-rolled `180×44` `TouchableOpacity` with full-width `AppButton`; remove unused `countryCodeBadge`/`countryCodeText` styles.
   - **`account-type.tsx` & `RoleOptionCard`:** Align cards with `Surface.card` + `Surface.hairline` (selected: `Surface.tint` + `Palette.primary.darkGreen` border), remove heavy drop shadows, align `AppButton` without height/color overrides, and upgrade trade chips to `>= 12px` typography and `minHeight: 44` (`TouchTarget.min`).
   - **`verify-otp.tsx`, `OtpInput`, & `OtpIllustration`:** Replace the hand-assembled geometric stick-figure in `OtpIllustration` with a calm architectural security icon emblem (`Surface.tint` + `Surface.hairline` + `Ionicons`), update `OtpInput` to Architectural Calm tokens with responsive box sizing for narrow screens (`320–360px`), and use `Palette.neutrals.ink` / `Palette.neutrals.ash` typography hierarchy.
4. **Accessibility & Touch Targets:**
   - Enforce `minWidth: TouchTarget.min` / `minHeight: TouchTarget.min` (or equivalent `hitSlop`) on all back buttons, `Forgot Password?`, biometric toggle, `Resend Code`, `AuthFooter` action link, `forgot-password` `"Log in"` link, and trade category chips.
   - Add `accessibilityRole`, `accessibilityLabel`, and `accessibilityState` (`selected`, `disabled`, `busy`) to `RoleOptionCard`, trade chips, onboarding Skip/Next/Get Started controls, biometric button, and `OtpInput` digit fields.

### Group B — Existing-Backend UX Improvements (No Backend Changes)

1. **Onboarding Navigation (`(auth)/index.tsx`):**
   - Wire a visible **Skip** button (top-right, `minHeight: 44`) on slides `0..N-2` that calls `handleGetStarted` (`setOnboardingCompleted()` → `router.replace('/(auth)/welcome')`).
   - Wire the existing `handleNextSlide` function to a **Next** `AppButton` on slides `0..N-2`, transitioning cleanly to **Get Started** on the final slide.
2. **Signup Step Clarity (`(auth)/signup.tsx`):**
   - Add a calm, compact step progress indicator (`Step 1 of 2` / `Step 2 of 2`) with a subtle 2-segment progress bar so users know registration length upfront.
   - Ensure Step 2 has a clear `44pt` back button returning to Step 1 while preserving all entered Step 1 fields.
3. **Account Type Back Navigation (`(auth)/account-type.tsx`):**
   - Add a standard `44pt` back button (`router.back()`) in the top bar so users can return to `signup.tsx` if they need to edit their email/phone before calling `POST /auth/register`.
4. **OTP Verification Ergonomics (`(auth)/verify-otp.tsx` & `otp-input.tsx`):**
   - Add `textContentType="oneTimeCode"` and `autoComplete="sms-otp"` hints to `OtpInput` for native iOS/Android autofill without changing validation logic.
   - Add a UI-only resend cooldown countdown (e.g., 30s after a successful resend request) with clear disabled state and accessible label, without fabricating server lockout claims.
   - Display the destination target clearly (`phone` in `signup` mode, `email` in `reset-password` mode) in calm secondary text with a fallback label if param is absent.
5. **Honest Social Auth Placeholder Feedback (`useSignup.ts`):**
   - Fix `handleAppleSignIn` in `useSignup.ts:105–107` which currently fires `toast.success("Connected to Apple!")` (false success) despite no Apple OAuth integration existing; align it with honest informational feedback (e.g., `toast.info("Apple Sign-In is not yet available. Please sign up with your details below.")`) — same for Google Sign-In in `useSignup.ts` and `welcome.tsx`.
6. **Keyboard & Small-Screen Polish:**
   - Ensure `KeyboardAvoidingView` + `ScrollView` (`keyboardShouldPersistTaps="handled"`) works cleanly across `welcome`, `signup`, `account-type`, `verify-otp`, and `forgot-password` on small iOS/Android viewports (`360px` width).

---

## 9. File-Level Proposed Changes

*No files have been modified during this audit. The table below lists the exact bounded file scope proposed for Owner approval:*

| File Path | Group | Proposed Changes |
|---|---|---|
| `src/app/(auth)/index.tsx` | A + B | Add `<StatusBar />`, calm pagination & typography tokens, wire `Skip` and `Next` (`handleNextSlide`) + `Get Started` with `AppButton`/accessible `44pt` targets. |
| `src/app/(auth)/welcome.tsx` | A + B | Apply `Surface.canvas`/`Surface.card` + `<StatusBar style="dark" />`, calm header logo treatment, `44pt` accessible targets for `Forgot Password?` and biometric button, honest social-auth info toast, preserve all login/restore/biometric logic verbatim. |
| `src/app/(auth)/signup.tsx` | A + B | Apply `Surface.canvas` + `<StatusBar style="dark" />`, add `Step 1 of 2` / `Step 2 of 2` indicator, `44pt` accessible back button on Step 2. |
| `src/app/(auth)/account-type.tsx` | A + B | Replace `"TapRent"` with `"RENTA"`, apply `Surface.canvas` + `<StatusBar style="dark" />`, add `44pt` back button (`router.back()`), upgrade trade chips to `>= 12px` & `44pt` accessible radio targets, remove `AppButton` overrides. |
| `src/app/(auth)/verify-otp.tsx` | A + B | Apply `Surface.canvas` + `<StatusBar style="dark" />`, `44pt` back & `Resend Code` targets, UI-only resend cooldown countdown, calm typography tokens, preserve dual-mode (`signup` & `reset-password`) contract verbatim. |
| `src/app/(auth)/forgot-password.tsx` | A + B | Apply `Surface.canvas` + `<StatusBar style="dark" />`, replace custom `180×44` button with full-width `AppButton`, `44pt` back & `"Log in"` links, remove dead `countryCodeBadge` styles. |
| `src/components/auth/auth-footer.tsx` | A | Use `Palette`/`Surface` tokens, `>= 12px` terms text, `44pt` accessible action link (`accessibilityRole="button"`). |
| `src/components/auth/social-auth-buttons.tsx` | A | Calm secondary outlined button styling (`Surface.card`, `Surface.hairline`, `Palette.neutrals.ink`), `accessibilityRole="button"`, `minHeight: 48`. |
| `src/components/auth/signup-step-one.tsx` | A | Calm `Surface.tint` `+234` prefix badge with hairline separator instead of heavy solid `darkGreen` block. |
| `src/components/auth/RoleOptionCard.tsx` | A | Calm `Surface.card`/`Surface.tint` styling, `Radii.lg`, `accessibilityRole="radio"`, `accessibilityState={{ selected }}`. |
| `src/components/auth/otp-illustration.tsx` | A | Replace hand-built geometric stick-figure with a clean, Architectural Calm icon emblem (`Surface.tint` + `Surface.hairline` + `Ionicons`). |
| `src/components/ui/otp-input.tsx` | A + B | Architectural Calm tokens (`Surface.card`, `Surface.inputBorder`, `Surface.inputFocus`, `Radii.md`), responsive box width for narrow viewports, `textContentType="oneTimeCode"`, `autoComplete="sms-otp"`, per-box `accessibilityLabel`. |
| `src/hooks/useSignup.ts` | B | Fix false-success `toast.success("Connected to Apple!")` to honest informational toast; preserve all validation, `+234` normalization, and routing params verbatim. |
| `scripts/test_wave4_checkpoint1_auth_onboarding.mjs` | Verification | New automated static/contract verification script covering all 6 Auth screens, RENTA branding, accessibility, biometric/OTP/role contract preservation, and strict exclusions. |

**Untouched Files (Explicitly Preserved):**
- `src/services/authApi.ts`, `src/types/authApi.ts`, `src/features/auth/*`
- `src/context/BiometricProvider.tsx`, `src/hooks/useBiometric.ts`
- `src/utils/authStorage.ts`, `src/utils/onboardingStorage.ts`, `src/utils/roles.ts`
- `src/hooks/useAccountType.ts`, `src/app/index.tsx`, `src/app/(auth)/_layout.tsx`
- All Wave 1–3 screens, Wallet, Premium/Boost, Inspection Payment, and `RENTA_ANTIGRAVITY_MASTER_TASKS.md`.

---

## 10. Existing Test Coverage and Gaps

### Non-Mutating Baseline Run Results

| Check | Result | Notes |
|---|---|---|
| `npx tsc --noEmit --incremental false` | **PASS** (exit `0`) | Zero TypeScript errors across the workspace. |
| `node scripts/test_legal_practitioner_removal.mjs` | **PASS** (`30 / 30`) | Confirms `account-type.tsx`, `ACCOUNT_TYPES`, `useAccountType.ts`, and shared auth preserve the 4-role taxonomy cleanly. |
| `node scripts/test_wave3_checkpoint4_premium_boost.mjs` | `33 / 34` | 33 functional checks pass; 1 failure is due to pre-existing unstaged edits in `WAVE3-CHECKPOINT4-PREMIUM-BOOST-IMPLEMENTATION-REPORT.md` (untouched by this audit). |

### Test Coverage Gaps in Auth & Onboarding
A full scan of `scripts/` (37 test scripts) confirms **zero dedicated Auth & Onboarding verification scripts** currently exist:
- No automated check for onboarding Skip/Next/Get Started & `setOnboardingCompleted`.
- No automated check for `welcome.tsx` biometric auto-login guard (`biometricAttemptedRef`), deleted-account restoration modal, or `api.util.resetApiState()`.
- No automated check for `signup.tsx` 2-step flow, `+234` normalization, or honest social-auth feedback.
- No automated check for `account-type.tsx` RENTA copy (no `"TapRent"`), 4-role cards, or trade chips.
- No automated check for `verify-otp.tsx` dual-mode (`signup` + `reset-password`) contract preservation, `OtpInput` autofill hints, or resend cooldown.
- No automated check for `forgot-password.tsx` `AppButton` usage and `/(auth)/verify-otp` handoff.

**Recommendation:** Add `scripts/test_wave4_checkpoint1_auth_onboarding.mjs` during implementation to close these gaps, and continue running `test_legal_practitioner_removal.mjs` alongside it.

---

## 11. Physical-Device QA Recommendations

Before accepting Wave 4 Checkpoint 1 implementation on physical iOS and Android devices, verify:

1. **Fresh Install / Onboarding Flow:**
   - Verify slides `1 → 4` swipe smoothly, **Next** advances slide-by-slide, **Skip** immediately routes to `/(auth)/welcome`, and force-restarting the app skips onboarding (`has_completed_onboarding === 'true'`).
2. **Login, Biometrics & Account Restoration (`welcome.tsx`):**
   - Test manual email/password login (valid + invalid credentials + offline error).
   - Enable Face ID / Touch ID / Fingerprint, log out, return to `welcome.tsx`, verify single biometric prompt (and cancelling it does **not** re-prompt in a loop).
   - Verify manual fallback works immediately after cancelling biometrics.
   - If a soft-deleted test account is available, verify `"Restore Deleted Account?"` modal still triggers and restores into `/(app)/(tabs)`.
3. **Registration & Role Selection (`signup.tsx` → `account-type.tsx`):**
   - Verify Step 1 validation (empty name, invalid phone) → Step 2 indicator & back arrow → Step 2 validation (email, password `< 6`, mismatch) → `account-type.tsx`.
   - Verify `account-type.tsx` displays **RENTA** (no `"TapRent"`), back button returns to `signup.tsx`, and selecting **Service Provider** expands trade chips that are easily tappable (`44pt`) and submit cleanly.
   - Verify successful registration persists session and lands in `/(app)/(tabs)` with the correct role tabs.
4. **Password Recovery & Dual-Mode OTP (`forgot-password.tsx` → `verify-otp.tsx`):**
   - Request reset OTP via `forgot-password.tsx` → verify `verify-otp.tsx` opens in `reset-password` mode with the submitted email displayed.
   - Test 6-digit manual entry, backspace focus reversal, and paste/SMS autofill on both 360px Android and iPhone SE/standard widths.
   - Test **Resend Code** cooldown countdown and verify Stage 2 (New Password + Confirm Password) completes `POST /auth/reset-password` and returns to `/(auth)/welcome`.
   - If signup phone OTP path is exercised, verify `signup` mode completes `POST /auth/phone/verify-otp` and routes to `/(app)/(tabs)`.
5. **Keyboard & Accessibility:**
   - Confirm no submit button or footer link is obscured when the soft keyboard is open on small screens, and status bar icons remain dark and legible on every Auth screen.

---

## 12. Known Risks and Dependencies

| Risk / Dependency | Severity | Mitigation |
|---|---|---|
| **Social Auth (Apple / Google) Not Backend-Integrated** | Medium | Currently placeholder toasts in `welcome.tsx` and `useSignup.ts` (including a misleading `toast.success("Connected to Apple!")`). Fix false-success toast to honest info message; do **not** fabricate OAuth SDK flows in this checkpoint. |
| **Biometric SecureStore Key Continuity** | High | Do not modify `BiometricProvider.tsx` SecureStore keys (`biometricEnabled`, `email`, `password`) or `biometricAttemptedRef` semantics. |
| **OTP Dual-Mode Regression** | High | `verify-otp.tsx` handles both `signup` and `reset-password` in one component; keep all mutation hooks, payloads, and branching state (`otpVerified`, `resetToken`) untouched while refactoring layout/styles. |
| **Narrow-Screen OTP Box Overflow** | Medium | 6 × `46px` boxes + 5 × `8px` gaps = `316px`, leaving minimal margin on `320px` screens. Make box width gently responsive (`flex: 1, maxWidth: 48, minWidth: 40`) inside a bounded row. |
| **Pre-existing Unstaged File in Workspace** | Low | `WAVE3-CHECKPOINT4-PREMIUM-BOOST-IMPLEMENTATION-REPORT.md` has pre-existing unstaged changes; keep strictly untouched. |

---

## 13. Explicit Exclusions

The following are **OUT OF SCOPE** for Wave 4 Checkpoint 1 and must **NOT** be modified or introduced:

1. **Backend / API Contract Changes:** No new endpoints, no payload/response schema changes in `authApi.ts` or `types/authApi.ts`, no fabricated password/OTP security policies.
2. **Social OAuth Implementation:** No Apple Sign-In / Google OAuth SDK integration or backend token exchange (deferred to a dedicated backend-backed feature).
3. **Biometric Architecture Rewrite:** No changes to `BiometricProvider.tsx`, SecureStore keys, or `LocalAuthentication` flow.
4. **Role & Permission Changes:** No re-introduction of `Legal Practitioner`, no role-switching logic changes, no changes to `src/utils/roles.ts`.
5. **Inspection Payment & Escrow Flows:** Strictly untouched.
6. **Waves 1–3 Accepted Screens:** No edits to Home, Property Details, Messages/Inbox, More, Wallet, Premium, or Boost.
7. **Master Task Tracker & Git History:** No edits to `RENTA_ANTIGRAVITY_MASTER_TASKS.md`; zero Git mutations.

---

## 14. Final Git Snapshot

Verified via read-only Git commands immediately after writing this audit report:

| Field | Value |
|---|---|
| **Branch** | `dev-v2` |
| **Full HEAD SHA** | `d03e2030c07ea846fb80b0d337df9318ba5f543b` |
| **Staged Changes** | None |
| **Unstaged Changes** | `M WAVE3-CHECKPOINT4-PREMIUM-BOOST-IMPLEMENTATION-REPORT.md` (pre-existing, untouched) |
| **Untracked Files** | `?? WAVE4-CHECKPOINT1-AUTH-ONBOARDING-SCOPE-AUDIT.md` (this report only) |
| **Application / Test / Master-Task Modifications** | **ZERO** |

---

## 15. Owner Authorization Gate

Implementation of Wave 4 Checkpoint 1 is **NOT AUTHORIZED** until the owner reviews this audit and explicitly approves one of the following:

- **Option 1 (Recommended):** Approve **Group A + Group B** bounded to the files in Section 9 (plus automated verification script `scripts/test_wave4_checkpoint1_auth_onboarding.mjs`).
- **Option 2:** Approve **Group A only** (pure Architectural Calm visual/token/accessibility alignment + `TapRent` → `RENTA` copy fix, deferring Group B onboarding Skip/Next, step indicator, account-type back button, and OTP resend cooldown).
- **Option 3:** Request adjustments to scope, copy, or social-button handling (e.g., whether to keep outlined placeholder social buttons with honest info toast or hide them until OAuth backend exists) before implementation begins.

---

`WAVE 4 CHECKPOINT 1 — AUDIT COMPLETE / IMPLEMENTATION APPROVAL PENDING`

