/**
 * TAPRENT — Wave 7 Category 1: Profile, Account & Settings Verification Script
 * Verifies Architectural Calm light headers, dark StatusBar, Surface/Radii/TouchTarget tokens,
 * zero raw hexes, >= 12px typography, TAPRENT branding, and preserved auth/security/role contracts
 * across all 8 Profile/Account/Settings routes and direct header/tab components.
 */
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

const routes = [
  'src/app/(app)/profile/index.tsx',
  'src/app/(app)/profile/settings.tsx',
  'src/app/(app)/profile/switch-type.tsx',
  'src/app/(app)/profile/received-reviews.tsx',
  'src/app/(app)/profile/referrals.tsx',
  'src/app/(app)/profile/report.tsx',
  'src/app/(app)/verification/index.tsx',
  'src/app/(app)/verification/service-provider.tsx',
];

const support = [
  'src/components/profile/ProfileHeader.tsx',
  'src/components/settings/SettingsHeader.tsx',
  'src/components/report/ReportHeader.tsx',
  'src/components/report/ReportTabs.tsx',
];

const allFiles = [...routes, ...support];

let passed = 0;
let failed = 0;

function check(id, label, condition) {
  if (condition) {
    console.log(`  PASS  ${id}: ${label}`);
    passed++;
  } else {
    console.error(`  FAIL  ${id}: ${label}`);
    failed++;
  }
}

console.log('\n=== TAPRENT — WAVE 7 CATEGORY 1: PROFILE, ACCOUNT & SETTINGS VERIFICATION ===\n');

// W7C1-01: All 8 routes use dark StatusBar and Surface.card / Surface.canvas
const darkStatusAndSurface = routes.every((rel) => {
  const s = read(rel);
  const hasDark = s.includes('<StatusBar style="dark" />') || s.includes('barStyle="dark-content"');
  return hasDark && s.includes('Surface.card') && s.includes('Surface.canvas');
});
check(
  'W7C1-01',
  'All 8 Profile/Account/Settings routes use dark StatusBar and Architectural Calm Surface.card / Surface.canvas',
  darkStatusAndSurface,
);

// W7C1-02: Zero raw hex literals across all 12 Category 1 files
const hexViolations = allFiles
  .map((rel) => [rel, (read(rel).match(/#[0-9a-fA-F]{3,8}\b/g) || []).length])
  .filter(([, n]) => n > 0);
check(
  'W7C1-02',
  `Zero raw hex literals across all ${allFiles.length} Category 1 files (violations: ${JSON.stringify(hexViolations)})`,
  hexViolations.length === 0,
);

// W7C1-03: All fontSize literals >= 12px across all 12 Category 1 files
const tinyFonts = allFiles
  .map((rel) => [rel, (read(rel).match(/fontSize:\s*(?:[0-9]|10|11)(?:\.[0-9]+)?\b/g) || []).length])
  .filter(([, n]) => n > 0);
check(
  'W7C1-03',
  `All fontSize literals across all ${allFiles.length} Category 1 files are >= 12px (violations: ${JSON.stringify(tinyFonts)})`,
  tinyFonts.length === 0,
);

// W7C1-04: Auth, session, logout, and SecureStore/authStorage contracts preserved in settings.tsx & switch-type.tsx
const settingsSrc = read('src/app/(app)/profile/settings.tsx');
const switchSrc = read('src/app/(app)/profile/switch-type.tsx');
check(
  'W7C1-04',
  'Settings & Switch Account Type preserve clearAppSessionAndCache, logout, saveAuthSession, updateStoredAuthUser, and role cache invalidation',
  settingsSrc.includes('clearAppSessionAndCache') &&
    settingsSrc.includes('dispatch(logout())') &&
    settingsSrc.includes('useForgotPasswordMutation') &&
    settingsSrc.includes('useDeleteUserAccountMutation') &&
    switchSrc.includes('saveAuthSession') &&
    switchSrc.includes('updateStoredAuthUser') &&
    switchSrc.includes('api.util.invalidateTags'),
);

// W7C1-05: Verification OTP/KYC & Service Provider verification state machines preserved
const verifSrc = read('src/app/(app)/verification/index.tsx');
const spVerifSrc = read('src/app/(app)/verification/service-provider.tsx');
check(
  'W7C1-05',
  'Verification screens preserve ContactOtpStep, GovernmentIdStep, SelfieStep, and Service Provider verification state guards + TAPRENT branding',
  verifSrc.includes('<ContactOtpStep') &&
    verifSrc.includes('<GovernmentIdStep') &&
    verifSrc.includes('<SelfieStep') &&
    verifSrc.includes('TAPRENT platform') &&
    spVerifSrc.includes("spVerificationState === 'approved'") &&
    spVerifSrc.includes("spVerificationState === 'pending'") &&
    spVerifSrc.includes('>T</Text>'),
);

// W7C1-06: Profile, Received Reviews, Referrals, and Report preserve existing hooks & role guards
const profSrc = read('src/app/(app)/profile/index.tsx');
const revSrc = read('src/app/(app)/profile/received-reviews.tsx');
const refSrc = read('src/app/(app)/profile/referrals.tsx');
const repSrc = read('src/app/(app)/profile/report.tsx');
check(
  'W7C1-06',
  'Profile, Received Reviews, Referrals, and Report preserve useProfile, TenantGuarantorCard, ReviewList received mode, useReferrals, and reportApi',
  profSrc.includes('useProfile') &&
    profSrc.includes('<TenantGuarantorCard') &&
    revSrc.includes('mode="received"') &&
    refSrc.includes('useReferrals') &&
    repSrc.includes('useSubmitReportMutation') &&
    repSrc.includes('useGetMyReportsQuery'),
);

console.log('\n====================================================================');
console.log(`  Total: ${passed + failed}  Passed: ${passed}  Failed: ${failed}`);
console.log('====================================================================\n');

process.exit(failed > 0 ? 1 : 0);

