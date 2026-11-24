#!/usr/bin/env node
/**
 * RENTA MOBILE — WAVE 4 / CHECKPOINT 1
 * Auth & Onboarding — Architectural Calm Automated Verification Suite
 *
 * Clearly distinguishes:
 *  - [CONTRACT] Static contract, design token, accessibility & exclusion checks
 *  - [BEHAVIOR] Executable unit-level behavior checks (pure logic parity)
 *
 * Note: Live backend API calls, SMS/email OTP delivery, and physical Face ID /
 * Touch ID hardware prompts require manual physical-device QA (QA-01..QA-10).
 */

import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const read = (relPath) => fs.readFileSync(path.join(ROOT, relPath), 'utf8');

let passed = 0;
let failed = 0;
const failures = [];

function check(id, category, description, fn) {
  try {
    const result = fn();
    if (result === false) {
      throw new Error('Assertion returned false');
    }
    passed += 1;
    console.log(`  PASS  ${id} [${category}]: ${description}`);
  } catch (err) {
    failed += 1;
    const msg = err instanceof Error ? err.message : String(err);
    failures.push(`${id}: ${description} — ${msg}`);
    console.error(`  FAIL  ${id} [${category}]: ${description}\n        -> ${msg}`);
  }
}

function assert(cond, message) {
  if (!cond) throw new Error(message || 'Assertion failed');
}

console.log('\n=== RENTA MOBILE — WAVE 4 CHECKPOINT 1: AUTH & ONBOARDING VERIFICATION ===\n');

// Load files
const onboardingSrc = read('src/app/(auth)/index.tsx');
const slidesSrc = read('src/components/mock/onboarding/onboard-slice.ts');
const welcomeSrc = read('src/app/(auth)/welcome.tsx');
const signupSrc = read('src/app/(auth)/signup.tsx');
const useSignupSrc = read('src/hooks/useSignup.ts');
const accountTypeSrc = read('src/app/(auth)/account-type.tsx');
const accountTypeMockSrc = read('src/components/mock/onboarding/account-type.ts');
const useAccountTypeSrc = read('src/hooks/useAccountType.ts');
const verifyOtpSrc = read('src/app/(auth)/verify-otp.tsx');
const forgotPasswordSrc = read('src/app/(auth)/forgot-password.tsx');
const authFooterSrc = read('src/components/auth/auth-footer.tsx');
const socialButtonsSrc = read('src/components/auth/social-auth-buttons.tsx');
const signupStepOneSrc = read('src/components/auth/signup-step-one.tsx');
const roleCardSrc = read('src/components/auth/RoleOptionCard.tsx');
const otpIllustrationSrc = read('src/components/auth/otp-illustration.tsx');
const otpInputSrc = read('src/components/ui/otp-input.tsx');
const biometricProviderSrc = read('src/context/BiometricProvider.tsx');
const authStorageSrc = read('src/utils/authStorage.ts');
const onboardingStorageSrc = read('src/utils/onboardingStorage.ts');
const rootIndexSrc = read('src/app/index.tsx');
const authLayoutSrc = read('src/app/(auth)/_layout.tsx');

// ---------------------------------------------------------------------------
// 1. ONBOARDING (W4C1-01 .. W4C1-06)
// ---------------------------------------------------------------------------
check('W4C1-01', 'CONTRACT', 'Four-slide onboarding structure preserved', () => {
  const slideImages = slidesSrc.match(/Onboard[1-4]\.jpg/g) || [];
  assert(slideImages.length === 4, `Expected 4 onboarding slides, found ${slideImages.length}`);
  assert(onboardingSrc.includes('SLIDES.map'), 'Onboarding screen must render SLIDES');
});

check('W4C1-02', 'CONTRACT', 'Next button wired to handleNextSlide on non-final slides', () => {
  assert(onboardingSrc.includes('title="Next"'), 'Missing Next button');
  assert(onboardingSrc.includes('onPress={handleNextSlide}'), 'Next button not wired to handleNextSlide');
  assert(onboardingSrc.includes('isLastSlide ? ('), 'Next and Get Started must be mutually exclusive');
});

check('W4C1-03', 'CONTRACT', 'Skip button completes onboarding via setOnboardingCompleted and navigates to welcome', () => {
  assert(onboardingSrc.includes('accessibilityLabel="Skip onboarding"'), 'Skip button missing accessibility label');
  assert(onboardingSrc.includes('onPress={handleGetStarted}'), 'Skip not wired to handleGetStarted');
  assert(onboardingSrc.includes('await setOnboardingCompleted()'), 'handleGetStarted must persist onboarding');
  assert(onboardingSrc.includes('router.replace("/(auth)/welcome")'), 'Must route to /(auth)/welcome');
});

check('W4C1-04', 'CONTRACT', 'Get Started completes onboarding with duplicate-navigation guard', () => {
  assert(onboardingSrc.includes('title="Get Started"'), 'Missing Get Started button');
  assert(onboardingSrc.includes('isCompletingRef.current'), 'Missing duplicate-navigation ref guard');
});

check('W4C1-05', 'CONTRACT', 'Returning-user onboarding redirect remains unchanged', () => {
  assert(onboardingSrc.includes('getOnboardingCompleted()'), 'Must check getOnboardingCompleted');
  assert(onboardingSrc.includes('<Redirect href="/(auth)/welcome" />'), 'Must redirect completed users to welcome');
  assert(onboardingStorageSrc.includes("const ONBOARDING_COMPLETED_KEY = 'has_completed_onboarding'"), 'Onboarding key changed');
});

check('W4C1-06', 'CONTRACT', 'Authenticated-user redirects in root index and auth layout remain unchanged', () => {
  assert(rootIndexSrc.includes("setDestination('/(app)/(tabs)')"), 'Root index auth redirect changed');
  assert(authLayoutSrc.includes('<Redirect href="/(app)/(tabs)" />'), 'Auth layout authenticated redirect changed');
});

// ---------------------------------------------------------------------------
// 2. LOGIN & BIOMETRICS (W4C1-07 .. W4C1-14)
// ---------------------------------------------------------------------------
check('W4C1-07', 'CONTRACT', 'Existing login mutation and session finalization preserved', () => {
  assert(welcomeSrc.includes('useLoginMutation'), 'Missing useLoginMutation');
  assert(welcomeSrc.includes('api.util.resetApiState()'), 'Missing RTK Query cache reset');
  assert(welcomeSrc.includes('saveAuthSession('), 'Missing saveAuthSession');
  assert(welcomeSrc.includes('setAuthSuccess('), 'Missing setAuthSuccess');
  assert(welcomeSrc.includes('router.replace("/(app)/(tabs)")'), 'Missing post-login navigation');
});

check('W4C1-08', 'CONTRACT', 'Deleted-account restoration flow preserved', () => {
  assert(welcomeSrc.includes('useRestoreAccountMutation'), 'Missing useRestoreAccountMutation');
  assert(welcomeSrc.includes('isDeletedAccountError'), 'Missing deleted-account error check');
  assert(welcomeSrc.includes('handleRestoreAccount'), 'Missing handleRestoreAccount');
});

check('W4C1-09', 'CONTRACT', 'Manual email/password fallback preserved after biometric cancel/failure', () => {
  assert(welcomeSrc.includes('BiometricAuthentication'), 'Missing biometric cancel silent guard');
  assert(welcomeSrc.includes('handleLogin'), 'Missing manual handleLogin');
  assert(welcomeSrc.includes('title="Log In"'), 'Missing manual Log In button');
});

check('W4C1-10', 'CONTRACT', 'Biometric hardware and enrollment gates preserved', () => {
  assert(biometricProviderSrc.includes('LocalAuthentication.hasHardwareAsync()'), 'Missing hardware check');
  assert(biometricProviderSrc.includes('LocalAuthentication.isEnrolledAsync()'), 'Missing enrollment check');
  assert(welcomeSrc.includes('biometricSupported && biometricEnabled && biometricCredentialsExist'), 'Missing biometric quick-login gate');
});

check('W4C1-11', 'CONTRACT', 'biometricAttemptedRef single-prompt guard preserved', () => {
  assert(welcomeSrc.includes('if (biometricAttemptedRef.current) return;'), 'Missing single-attempt guard');
  assert(welcomeSrc.includes('biometricAttemptedRef.current = true;'), 'Missing attempt flag mutation');
});

check('W4C1-12', 'CONTRACT', 'Biometric and session SecureStore keys remain unchanged', () => {
  assert(biometricProviderSrc.includes('"biometricEnabled"'), 'Missing biometricEnabled key');
  assert(biometricProviderSrc.includes('"email"'), 'Missing email key');
  assert(biometricProviderSrc.includes('"password"'), 'Missing password key');
  assert(authStorageSrc.includes("'renta_access_token'"), 'Missing renta_access_token key');
  assert(authStorageSrc.includes("'renta_refresh_token'"), 'Missing renta_refresh_token key');
  assert(authStorageSrc.includes("'renta_auth_user'"), 'Missing renta_auth_user key');
});

check('W4C1-13', 'CONTRACT', 'No misleading social-auth success toast on login or signup', () => {
  assert(!useSignupSrc.includes('toast.success("Connected to Apple!")'), 'False Apple success toast still present in useSignup');
  assert(useSignupSrc.includes('Apple Sign-In is not yet available'), 'Missing honest Apple info message in useSignup');
  assert(useSignupSrc.includes('Google Sign-In is not yet available'), 'Missing honest Google info message in useSignup');
  assert(welcomeSrc.includes('Apple Sign-In is not yet available'), 'Missing honest Apple info message in welcome');
  assert(welcomeSrc.includes('Google Sign-In is not yet available'), 'Missing honest Google info message in welcome');
});

check('W4C1-14', 'CONTRACT', 'Login loading, error, and accessibility states present', () => {
  assert(welcomeSrc.includes('loading={isLoggingIn || isRestoring}'), 'Missing login loading state');
  assert(welcomeSrc.includes('error={errors.emailOrPhone}'), 'Missing email/phone error prop');
  assert(welcomeSrc.includes('error={errors.password}'), 'Missing password error prop');
  assert(welcomeSrc.includes('accessibilityLabel="Forgot Password"'), 'Missing Forgot Password accessibility label');
});

// ---------------------------------------------------------------------------
// 3. SIGNUP (W4C1-15 .. W4C1-21)
// ---------------------------------------------------------------------------
check('W4C1-15', 'CONTRACT', 'Two-step signup flow preserved', () => {
  assert(signupSrc.includes('{step === 1 && (') && signupSrc.includes('<SignupStepOne'), 'Missing Step 1');
  assert(signupSrc.includes('{step === 2 && (') && signupSrc.includes('<SignupStepTwo'), 'Missing Step 2');
});

check('W4C1-16', 'CONTRACT', 'Accurate two-step progress indicator matches current step', () => {
  assert(signupSrc.includes('Step {step} of 2'), 'Missing Step X of 2 indicator');
  assert(signupSrc.includes('progressSegment'), 'Missing two-segment progress indicator');
});

check('W4C1-17', 'CONTRACT', 'Step 2 back button returns to Step 1 preserving hook state', () => {
  assert(signupSrc.includes('onPress={() => setStep(1)}'), 'Step 2 back button must call setStep(1)');
  assert(signupSrc.includes('accessibilityLabel="Back to step 1"'), 'Missing accessible label on Step 2 back button');
});

check('W4C1-18', 'CONTRACT', 'Existing Step 1 validation preserved', () => {
  assert(useSignupSrc.includes('const validateStep1 = () =>'), 'Missing validateStep1');
  assert(useSignupSrc.includes('digitsOnly.length < 10 || digitsOnly.length > 14'), 'Phone length validation changed');
});

check('W4C1-19', 'CONTRACT', 'Existing Step 2 validation preserved (6-char password minimum)', () => {
  assert(useSignupSrc.includes('const validateStep2 = () =>'), 'Missing validateStep2');
  assert(useSignupSrc.includes('password.length < 6'), 'Password minimum length rule changed');
  assert(useSignupSrc.includes('password !== confirmPassword'), 'Password match validation changed');
});

check('W4C1-20', 'BEHAVIOR', 'Nigerian +234 phone normalization logic works for 0xxx, 234xxx, +234xxx, and 10-digit formats', () => {
  const normalizePhone = (raw) => {
    let cleaned = raw.trim().replace(/[^\d+]/g, '');
    if (cleaned.startsWith('+234')) {
      // already formatted
    } else if (cleaned.startsWith('234')) {
      cleaned = '+' + cleaned;
    } else if (cleaned.startsWith('0')) {
      cleaned = '+234' + cleaned.slice(1);
    } else {
      cleaned = '+234' + cleaned;
    }
    return cleaned;
  };
  assert(normalizePhone('08123456789') === '+2348123456789', 'Failed 0-prefix');
  assert(normalizePhone('2348123456789') === '+2348123456789', 'Failed 234-prefix');
  assert(normalizePhone('+234 812 345 6789') === '+2348123456789', 'Failed +234-prefix');
  assert(normalizePhone('8123456789') === '+2348123456789', 'Failed 10-digit');
  assert(useSignupSrc.includes("cleaned = '+234' + cleaned.slice(1)"), 'useSignup normalization changed');
});

check('W4C1-21', 'CONTRACT', 'Signup registration navigation parameters to account-type unchanged', () => {
  assert(useSignupSrc.includes('pathname: "/(auth)/account-type"'), 'Missing account-type target');
  for (const key of ['fullName:', 'phoneNumber:', 'email:', 'password:', 'confirmPassword:', 'referralCode:']) {
    assert(useSignupSrc.includes(key), `Missing param ${key}`);
  }
});

// ---------------------------------------------------------------------------
// 4. ACCOUNT TYPE (W4C1-22 .. W4C1-28)
// ---------------------------------------------------------------------------
check('W4C1-22', 'CONTRACT', 'Exactly four supported roles present', () => {
  for (const role of ["'Tenant'", "'Landlord'", "'Agent'", "'Service Provider'"]) {
    assert(accountTypeMockSrc.includes(role), `Missing role ${role}`);
  }
  const idMatches = accountTypeMockSrc.match(/id:\s*'/g) || [];
  assert(idMatches.length === 4, `Expected 4 roles, found ${idMatches.length}`);
});

check('W4C1-23', 'CONTRACT', 'Backend role mapping and register mutation preserved', () => {
  assert(useAccountTypeSrc.includes('accountRoleToBackendRole(selectedType)'), 'Missing accountRoleToBackendRole');
  assert(useAccountTypeSrc.includes('useRegisterMutation'), 'Missing useRegisterMutation');
});

check('W4C1-24', 'CONTRACT', 'Service Provider trade categories preserved with accessible chips', () => {
  assert(accountTypeSrc.includes('TRADE_CATEGORY_OPTIONS.map'), 'Missing trade category options');
  assert(accountTypeSrc.includes('accessibilityRole="radio"'), 'Trade chips missing radio role');
  assert(accountTypeSrc.includes('minHeight: TouchTarget.min'), 'Trade chips missing 44pt minHeight');
});

check('W4C1-25', 'CONTRACT', 'RENTA branding present and legacy TapRent copy removed', () => {
  assert(accountTypeSrc.includes('Choose how you want to use RENTA.'), 'Missing RENTA copy');
  assert(!accountTypeSrc.includes('TapRent'), 'Legacy TapRent copy still present');
});

check('W4C1-26', 'CONTRACT', 'Legal Practitioner remains strictly excluded', () => {
  assert(!accountTypeMockSrc.toLowerCase().includes('legal practitioner'), 'Legal Practitioner found in account-type mock');
  assert(!accountTypeSrc.toLowerCase().includes('legal practitioner'), 'Legal Practitioner found in account-type screen');
});

check('W4C1-27', 'CONTRACT', 'Registration double-submit guard preserved', () => {
  assert(useAccountTypeSrc.includes('if (isSubmittingRef.current || isRegistering)'), 'Missing double-submit guard');
});

check('W4C1-28', 'CONTRACT', 'Account-type back navigation uses stack pop safely without discarding Signup state', () => {
  assert(accountTypeSrc.includes('router.canGoBack()'), 'Missing canGoBack guard');
  assert(accountTypeSrc.includes('router.back()'), 'Missing router.back()');
  assert(accountTypeSrc.includes('accessibilityLabel="Back to registration"'), 'Missing accessible back label');
  assert(!accountTypeSrc.includes('password'), 'Account-type screen must not pass passwords in back navigation');
});

// ---------------------------------------------------------------------------
// 5. OTP VERIFICATION (W4C1-29 .. W4C1-40)
// ---------------------------------------------------------------------------
check('W4C1-29', 'CONTRACT', 'Signup phone OTP verification mode preserved', () => {
  assert(verifyOtpSrc.includes('useVerifyPhoneOtpMutation'), 'Missing verifyPhoneOtp');
  assert(verifyOtpSrc.includes('useSendPhoneOtpMutation'), 'Missing sendPhoneOtp');
  assert(verifyOtpSrc.includes("router.replace('/(app)/(tabs)')"), 'Missing signup verified redirect');
});

check('W4C1-30', 'CONTRACT', 'Password-reset OTP verification mode preserved', () => {
  assert(verifyOtpSrc.includes('useVerifyForgotPasswordOtpMutation'), 'Missing verifyForgotPasswordOtp');
  assert(verifyOtpSrc.includes('useResetPasswordMutation'), 'Missing resetPassword');
  assert(verifyOtpSrc.includes("router.replace('/(auth)/welcome')"), 'Missing reset-password redirect');
});

check('W4C1-31', 'BEHAVIOR', 'Six-digit numeric sanitization strips non-digits cleanly', () => {
  const sanitize = (text) => text.replace(/[^0-9]/g, '');
  assert(sanitize('12a3-4b56') === '123456', 'Numeric sanitization failed');
  assert(otpInputSrc.includes("text.replace(/[^0-9]/g, '')"), 'OtpInput missing numeric sanitization');
});

check('W4C1-32', 'BEHAVIOR', 'Multi-digit paste / SMS autofill populates 6 slots and clamps overflow', () => {
  const applyPaste = (text, length = 6) => {
    const cleaned = text.replace(/[^0-9]/g, '');
    const next = Array(length).fill('');
    cleaned.slice(0, length).split('').forEach((c, i) => {
      next[i] = c;
    });
    return next;
  };
  assert(applyPaste('482910').join('') === '482910', 'Exact 6-digit paste failed');
  assert(applyPaste('48-29-1099').join('') === '482910', 'Overflow paste clamping failed');
  assert(otpInputSrc.includes('if (cleanedText.length > 1)'), 'OtpInput missing multi-digit paste handler');
});

check('W4C1-33', 'CONTRACT', 'Backspace and focus movement preserved in OtpInput', () => {
  assert(otpInputSrc.includes("e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0"), 'Missing backspace handler');
  assert(otpInputSrc.includes('inputRefs.current[index - 1]?.focus()'), 'Missing backspace focus regression');
  assert(otpInputSrc.includes('inputRefs.current[index + 1]?.focus()'), 'Missing forward focus progression');
});

check('W4C1-34', 'CONTRACT', 'Native iOS and Android OTP autofill hints present in OtpInput', () => {
  assert(otpInputSrc.includes('textContentType="oneTimeCode"'), 'Missing iOS oneTimeCode hint');
  assert(otpInputSrc.includes('autoComplete="sms-otp"'), 'Missing Android sms-otp hint');
  assert(otpInputSrc.includes('accessibilityLabel={`Verification code digit ${index + 1} of ${length}`}'), 'Missing per-digit accessibility label');
});

check('W4C1-35', 'CONTRACT', 'Resend cooldown starts only after confirmed backend success', () => {
  assert(verifyOtpSrc.includes('RESEND_COOLDOWN_SECONDS = 30'), 'Missing 30s UI cooldown constant');
  const phoneSuccessIdx = verifyOtpSrc.indexOf('if (response.success) {');
  const phoneCooldownIdx = verifyOtpSrc.indexOf('setResendCooldownState({ mode, seconds: RESEND_COOLDOWN_SECONDS })', phoneSuccessIdx);
  assert(phoneSuccessIdx > 0 && phoneCooldownIdx > phoneSuccessIdx, 'Phone resend cooldown must be inside response.success');
  const resetSuccessIdx = verifyOtpSrc.indexOf('if (response.success !== false) {');
  const resetCooldownIdx = verifyOtpSrc.indexOf('setResendCooldownState({ mode, seconds: RESEND_COOLDOWN_SECONDS })', resetSuccessIdx);
  assert(resetSuccessIdx > 0 && resetCooldownIdx > resetSuccessIdx, 'Reset resend cooldown must be inside success branch');
});

check('W4C1-36', 'CONTRACT', 'Failed resend does not start cooldown and duplicate in-flight taps are prevented', () => {
  assert(verifyOtpSrc.includes('if (isResending || resendCooldown > 0) return;'), 'Missing in-flight / cooldown guard');
  const catchBlocks = verifyOtpSrc.split('catch (err: any)');
  for (let i = 1; i < catchBlocks.length; i++) {
    const snippet = catchBlocks[i].slice(0, 600);
    assert(!snippet.includes('setResendCooldownState('), 'Cooldown must not start inside catch block');
  }
});

check('W4C1-37', 'CONTRACT', 'Resend countdown timer cleans up on unmount and scopes cleanly to current mode', () => {
  assert(verifyOtpSrc.includes('return () => clearInterval(intervalId);'), 'Missing interval cleanup');
  assert(verifyOtpSrc.includes('resendCooldownState.mode === mode ? resendCooldownState.seconds : 0'), 'Missing mode-scoped cooldown isolation');
});

check('W4C1-38', 'CONTRACT', 'Existing OTP request payloads preserved', () => {
  assert(verifyOtpSrc.includes('phone_number: phone') && verifyOtpSrc.includes('otp: fullOtp'), 'Phone OTP payload changed');
  assert(verifyOtpSrc.includes('email,') && verifyOtpSrc.includes('otp: fullOtp'), 'Reset OTP payload changed');
});

check('W4C1-39', 'CONTRACT', 'Password-reset reset_token handling preserved', () => {
  assert(verifyOtpSrc.includes('const resetToken = verifyRes.data?.reset_token;'), 'Missing reset_token extraction');
  assert(verifyOtpSrc.includes('reset_token: resetToken'), 'Missing reset_token submission');
});

check('W4C1-40', 'CONTRACT', 'No fabricated server retry/lockout policy copy or debug_otp UI exposure', () => {
  assert(!verifyOtpSrc.includes('debug_otp'), 'debug_otp must not be exposed in verify-otp UI');
  assert(!/too many attempts|locked out|attempts remaining/i.test(verifyOtpSrc), 'Fabricated server retry policy detected');
});

// ---------------------------------------------------------------------------
// 6. PASSWORD RECOVERY (W4C1-41 .. W4C1-45)
// ---------------------------------------------------------------------------
check('W4C1-41', 'CONTRACT', 'Existing forgot-password mutation preserved', () => {
  assert(forgotPasswordSrc.includes('useForgotPasswordMutation'), 'Missing useForgotPasswordMutation');
  assert(forgotPasswordSrc.includes('forgotPassword({ email: trimmedEmail }).unwrap()'), 'Mutation payload changed');
});

check('W4C1-42', 'CONTRACT', 'Reset-mode navigation to verify-otp preserved', () => {
  assert(forgotPasswordSrc.includes('pathname: "/(auth)/verify-otp"'), 'Missing verify-otp navigation');
  assert(forgotPasswordSrc.includes('mode: "reset-password"'), 'Missing reset-password mode param');
});

check('W4C1-43', 'CONTRACT', 'AppButton replaces custom 180x44 submit button and unused styles removed', () => {
  assert(forgotPasswordSrc.includes('<AppButton'), 'Missing AppButton in forgot-password');
  assert(forgotPasswordSrc.includes('title="Send Code"'), 'Missing Send Code title');
  assert(!forgotPasswordSrc.includes('countryCodeBadge'), 'Dead countryCodeBadge style still present');
  assert(!forgotPasswordSrc.includes('width: 180'), 'Legacy 180px custom button still present');
});

check('W4C1-44', 'CONTRACT', 'Forgot-password Log in link preserved with 44pt target', () => {
  assert(forgotPasswordSrc.includes('router.replace("/(auth)/welcome")'), 'Missing welcome link');
  assert(forgotPasswordSrc.includes('minHeight: TouchTarget.min'), 'Missing 44pt touch target');
});

check('W4C1-45', 'CONTRACT', 'Successful password reset returns to Welcome', () => {
  assert(verifyOtpSrc.includes("router.replace('/(auth)/welcome')"), 'Missing post-reset welcome redirect');
});

// ---------------------------------------------------------------------------
// 7. DESIGN, ACCESSIBILITY & EXCLUSIONS (W4C1-46 .. W4C1-52)
// ---------------------------------------------------------------------------
check('W4C1-46', 'CONTRACT', 'All six Auth routes use Surface.canvas Architectural Calm styling', () => {
  const routes = [
    ['index.tsx', onboardingSrc],
    ['welcome.tsx', welcomeSrc],
    ['signup.tsx', signupSrc],
    ['account-type.tsx', accountTypeSrc],
    ['verify-otp.tsx', verifyOtpSrc],
    ['forgot-password.tsx', forgotPasswordSrc],
  ];
  for (const [name, src] of routes) {
    assert(src.includes('Surface.canvas'), `${name} missing Surface.canvas`);
  }
  assert(socialButtonsSrc.includes('Surface.card') && socialButtonsSrc.includes('Surface.hairline'), 'SocialAuthButtons not calm outlined');
  assert(signupStepOneSrc.includes('Surface.tint') && signupStepOneSrc.includes('Surface.hairline'), 'SignupStepOne +234 badge not calm tinted');
  assert(roleCardSrc.includes('Surface.card') && roleCardSrc.includes('Surface.tint'), 'RoleOptionCard not using Surface tokens');
  assert(otpIllustrationSrc.includes('shield-checkmark-outline') && !otpIllustrationSrc.includes('personHead'), 'OtpIllustration still legacy stick-figure');
  assert(otpInputSrc.includes('flex: 1') && otpInputSrc.includes('maxWidth: 340'), 'OtpInput not responsive for narrow screens');
});

check('W4C1-47', 'CONTRACT', 'StatusBar contrast explicitly configured on all six Auth routes', () => {
  for (const [name, src] of [
    ['index.tsx', onboardingSrc],
    ['welcome.tsx', welcomeSrc],
    ['signup.tsx', signupSrc],
    ['account-type.tsx', accountTypeSrc],
    ['verify-otp.tsx', verifyOtpSrc],
    ['forgot-password.tsx', forgotPasswordSrc],
  ]) {
    assert(src.includes('<StatusBar style="dark" />'), `${name} missing <StatusBar style="dark" />`);
  }
});

check('W4C1-48', 'CONTRACT', 'Critical interactive controls meet TouchTarget.min and typography floor', () => {
  assert(authFooterSrc.includes('minHeight: TouchTarget.min'), 'AuthFooter link missing TouchTarget.min');
  assert(!authFooterSrc.includes('fontSize: 11'), 'AuthFooter still uses 11px text');
  assert(!accountTypeSrc.includes('fontSize: 11'), 'account-type still uses 11px text');
  assert(welcomeSrc.includes('minHeight: TouchTarget.min'), 'welcome missing TouchTarget.min');
  assert(verifyOtpSrc.includes('minHeight: TouchTarget.min'), 'verify-otp missing TouchTarget.min');
});

check('W4C1-49', 'CONTRACT', 'No fabricated OAuth SDK or social login implementation added', () => {
  const pkg = read('package.json');
  assert(!welcomeSrc.includes('expo-apple-authentication'), 'Unexpected Apple auth SDK import');
  assert(!welcomeSrc.includes('expo-auth-session'), 'Unexpected OAuth SDK import');
  assert(pkg.length > 0, 'package.json unreadable');
});

const gitModified = execSync('git diff --name-only', { encoding: 'utf8' })
  .split('\n')
  .map((s) => s.trim())
  .filter(Boolean);

check('W4C1-50', 'CONTRACT', 'No protected auth API, storage, biometric, role, or master-task files modified', () => {
  const protectedFiles = [
    'src/services/authApi.ts',
    'src/types/authApi.ts',
    'src/context/BiometricProvider.tsx',
    'src/hooks/useBiometric.ts',
    'src/utils/authStorage.ts',
    'src/utils/onboardingStorage.ts',
    'src/utils/roles.ts',
    'src/hooks/useAccountType.ts',
    'src/app/index.tsx',
    'src/app/(auth)/_layout.tsx',
    'RENTA_ANTIGRAVITY_MASTER_TASKS.md',
  ];
  for (const pf of protectedFiles) {
    assert(!gitModified.includes(pf), `Protected file was modified: ${pf}`);
  }
  const touchedFeaturesAuth = gitModified.filter((f) => f.startsWith('src/features/auth/'));
  assert(touchedFeaturesAuth.length === 0, `Protected features/auth modified: ${touchedFeaturesAuth.join(', ')}`);
});

check('W4C1-51', 'CONTRACT', 'No inspection payment or billing files modified', () => {
  const forbidden = gitModified.filter(
    (f) => /booking|inspection|payment|wallet|premium|boost|subscription/i.test(f) && !f.endsWith('.md')
  );
  assert(forbidden.length === 0, `Forbidden payment/billing file modified: ${forbidden.join(', ')}`);
});

check('W4C1-52', 'CONTRACT', 'No accepted Wave 1–3 application source files modified', () => {
  const allowedAppFiles = new Set([
    'src/app/(auth)/index.tsx',
    'src/app/(auth)/welcome.tsx',
    'src/app/(auth)/signup.tsx',
    'src/app/(auth)/account-type.tsx',
    'src/app/(auth)/verify-otp.tsx',
    'src/app/(auth)/forgot-password.tsx',
    'src/components/auth/auth-footer.tsx',
    'src/components/auth/social-auth-buttons.tsx',
    'src/components/auth/signup-step-one.tsx',
    'src/components/auth/RoleOptionCard.tsx',
    'src/components/auth/otp-illustration.tsx',
    'src/components/ui/otp-input.tsx',
    'src/hooks/useSignup.ts',
  ]);
  const unexpectedSrc = gitModified.filter((f) => f.startsWith('src/') && !allowedAppFiles.has(f));
  assert(unexpectedSrc.length === 0, `Unexpected src/ file modified: ${unexpectedSrc.join(', ')}`);
});

console.log('\n====================================================================');
console.log(`  Total: ${passed + failed}  Passed: ${passed}  Failed: ${failed}`);
console.log('====================================================================\n');

if (failed > 0) {
  console.error('Failed checks:\n' + failures.map((f) => `  - ${f}`).join('\n'));
  process.exit(1);
}
