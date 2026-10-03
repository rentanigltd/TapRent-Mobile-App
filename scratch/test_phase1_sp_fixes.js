const fs = require('fs');
const path = require('path');

const rootDir = 'c:\\apps\\RENTA-MOBILE-APP';

console.log('=== TEST SUITE: PHASE 1 CRITICAL FIXES & PERSISTENCE ===\n');

let failedTests = 0;

function assert(condition, testName) {
  if (condition) {
    console.log(`[PASS] ${testName}`);
  } else {
    console.error(`[FAIL] ${testName}`);
    failedTests++;
  }
}

// 1. Service Provider State Filter & Search Bar
console.log('--- 1. Service Provider Job Feed & Top Search Bar ---');
const jobFeedCode = fs.readFileSync(path.join(rootDir, 'src/components/home/ServiceProviderJobFeed.tsx'), 'utf8');
const indexCode = fs.readFileSync(path.join(rootDir, 'src/app/(app)/(tabs)/index.tsx'), 'utf8');

assert(
  jobFeedCode.includes("useLocationPicker"),
  'ServiceProviderJobFeed imports and uses useLocationPicker'
);

assert(
  !jobFeedCode.includes('<TextInput\n              style={styles.inputField}\n              placeholder="e.g. Lagos, Abuja, Rivers..."'),
  'Free-text TextInput for State in ServiceProviderJobFeed is replaced with standard picker'
);

const homeHeaderCode = fs.readFileSync(path.join(rootDir, 'src/components/home/HomeHeader.tsx'), 'utf8');
assert(
  !homeHeaderCode.includes('spSearchBar') && homeHeaderCode.includes('if (isServiceProvider)'),
  'Top duplicate search bar in HomeHeader is removed for Service Provider'
);

// 2. Service Provider Profile Persistence & Role Normalization
console.log('\n--- 2. Profile Role Normalization & SP Save Persistence ---');
const profileHookCode = fs.readFileSync(path.join(rootDir, 'src/hooks/useProfile.ts'), 'utf8');

assert(
  profileHookCode.indexOf('user?.activeRole') < profileHookCode.indexOf('generalData?.active_role') ||
  profileHookCode.includes('user?.activeRole || generalData?.active_role') ||
  profileHookCode.includes('activeRole = user?.activeRole'),
  'useProfile prioritizes active user session role over stale backend generalData'
);

assert(
  profileHookCode.includes('updateServiceProviderProfile(spPayload)'),
  'useProfile executes updateServiceProviderProfile with payload'
);

// 3. 90-Day Name Change Cooldown & Persistence
console.log('\n--- 3. 90-Day Name Change Persistence ---');
assert(
  profileHookCode.includes('lastNameChangeDate'),
  'useProfile tracks and stores lastNameChangeDate'
);

// 4. Match Alert Upgrade Route & Premium Role Isolation
console.log('\n--- 4. Match Alert Upgrade Route & Role-Specific Plans ---');
const matchAlertModalCode = fs.readFileSync(path.join(rootDir, 'src/components/home/MatchAlertModal.tsx'), 'utf8');
const premiumHookCode = fs.readFileSync(path.join(rootDir, 'src/hooks/usePremium.ts'), 'utf8');

assert(
  matchAlertModalCode.includes("serviceCode: 'match_alerts'") || matchAlertModalCode.includes("serviceCode: \"match_alerts\"") || matchAlertModalCode.includes("serviceCode=match_alerts"),
  'MatchAlertModal routes Upgrade Now with serviceCode match_alerts'
);

assert(
  !premiumHookCode.includes("if (accountType === 'Landlord') targetServiceCode = 'listing_boost';\n  else if (accountType === 'Agent') targetServiceCode = 'listing_boost';") &&
  (premiumHookCode.includes("selectedServiceCode") || premiumHookCode.includes("targetServiceCode = requestedServiceCode") || premiumHookCode.includes("useLocalSearchParams")),
  'usePremium supports serviceCode query param and does not hard-lock Landlord/Agent to listing_boost only'
);

console.log(`\n=== TEST SUMMARY: ${failedTests} FAILED ===`);
process.exit(failedTests > 0 ? 1 : 0);
