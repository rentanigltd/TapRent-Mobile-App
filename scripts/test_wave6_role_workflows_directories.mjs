/**
 * TAPRENT — Wave 6: Role Workflows & Public Directories Verification Script
 * Verifies Architectural Calm redesign, zero raw hexes, >= 12px typography,
 * TAPRENT branding, accessibility, and preserved backend/business contracts
 * across all 12 Wave 6 routes (3 categories x 4 routes) and supporting components.
 */
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

const cat1Routes = [
  'src/app/(app)/profile/add-tenant.tsx',
  'src/app/(app)/profile/tenant-invitations.tsx',
  'src/app/(app)/property/post-inspection.tsx',
  'src/app/(app)/tenant/match-alerts.tsx',
];
const cat1Support = [
  'src/components/profile/tenant-invitations/TenantInviteFormCard.tsx',
  'src/components/profile/tenant-invitations/TenantApplicationCard.tsx',
];

const cat2Routes = [
  'src/app/(app)/profile/jobs.tsx',
  'src/app/(app)/profile/post-job.tsx',
  'src/app/(app)/profile/service-request.tsx',
  'src/app/(app)/service-provider/job-details.tsx',
];
const cat2Support = [
  'src/components/jobs/details/JobDetailsHeader.tsx',
  'src/components/profile/service-request/ServiceRequestHeader.tsx',
  'src/components/profile/service-request/TradeSelectorCard.tsx',
  'src/components/profile/service-request/UrgencySelectorCard.tsx',
  'src/components/profile/service-request/RequestDetailsCard.tsx',
  'src/components/profile/service-request/IssuePhotosCard.tsx',
];

const cat3Routes = [
  'src/app/(app)/directory/index.tsx',
  'src/app/(app)/directory/agent/[id].tsx',
  'src/app/(app)/directory/landlord/[id].tsx',
  'src/app/(app)/directory/service-provider/[id].tsx',
];
const cat3Support = [
  'src/components/directory/DirectoryHeader.tsx',
  'src/components/directory/DirectorySearchBar.tsx',
  'src/components/directory/DirectoryTabs.tsx',
];

const allFiles = [
  ...cat1Routes,
  ...cat1Support,
  ...cat2Routes,
  ...cat2Support,
  ...cat3Routes,
  ...cat3Support,
];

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

console.log('\n=== TAPRENT — WAVE 6: ROLE WORKFLOWS & PUBLIC DIRECTORIES VERIFICATION ===\n');

// W6-01: All 12 routes use dark-content StatusBar & light Surface.card/canvas
const allRoutesDarkStatus = [...cat1Routes, ...cat2Routes, ...cat3Routes].every((rel) => {
  const s = read(rel);
  const hasDarkStatus =
    s.includes('<StatusBar style="dark" />') || s.includes('barStyle="dark-content"');
  return hasDarkStatus && s.includes('Surface.card') && s.includes('Surface.canvas');
});
check(
  'W6-01',
  'All 12 Wave 6 routes use dark StatusBar and Architectural Calm Surface.card / Surface.canvas',
  allRoutesDarkStatus,
);

// W6-02: Zero raw hex color literals across all 12 routes and updated supporting components
const hexViolations = allFiles
  .map((rel) => [rel, (read(rel).match(/#[0-9a-fA-F]{3,8}\b/g) || []).length])
  .filter(([, n]) => n > 0);
check(
  'W6-02',
  `Zero raw hex literals across all ${allFiles.length} Wave 6 files (violations: ${JSON.stringify(hexViolations)})`,
  hexViolations.length === 0,
);

// W6-03: All fontSize literals >= 12px across all 12 routes and updated supporting components
const tinyFontViolations = allFiles
  .map((rel) => [rel, (read(rel).match(/fontSize:\s*(?:[0-9]|10|11)(?:\.[0-9]+)?\b/g) || []).length])
  .filter(([, n]) => n > 0);
check(
  'W6-03',
  `All fontSize literals across all ${allFiles.length} Wave 6 files are >= 12px (violations: ${JSON.stringify(tinyFontViolations)})`,
  tinyFontViolations.length === 0,
);

// W6-04: Zero legacy mixed-case TapRent customer-facing strings in all 12 routes
const legacyBrandViolations = [...cat1Routes, ...cat2Routes, ...cat3Routes]
  .filter((rel) => read(rel).includes('TapRent'));
check(
  'W6-04',
  `Customer-facing branding standardized to TAPRENT across all 12 routes (remaining TapRent: ${JSON.stringify(legacyBrandViolations)})`,
  legacyBrandViolations.length === 0,
);

// W6-05: Category 1 protections (add-tenant GAP-07, tenant-invitations role guards, post-inspection 5-point log, match-alerts error/retry)
const addTenantSrc = read('src/app/(app)/profile/add-tenant.tsx');
const tenantInvSrc = read('src/app/(app)/profile/tenant-invitations.tsx');
const postInspSrc = read('src/app/(app)/property/post-inspection.tsx');
const matchAlertsSrc = read('src/app/(app)/tenant/match-alerts.tsx');
check(
  'W6-05',
  'Category 1 preserves assignOfflineTenant + GAP-07 notice, Tenant/Owner role guards, post-inspection mutations, and match-alerts error/Retry',
  addTenantSrc.includes('useAssignOfflineTenantMutation') &&
    addTenantSrc.includes('GAP-07') &&
    tenantInvSrc.includes('LandlordApplicationReviewModal') &&
    tenantInvSrc.includes('ManageApplicationModal') &&
    postInspSrc.includes('useConfirmTenantInspectionMutation') &&
    postInspSrc.includes('useCreateInspectionInventoryLogMutation') &&
    matchAlertsSrc.includes('isError && alertsList.length === 0') &&
    matchAlertsSrc.includes('MatchAlertModal'),
);

// W6-06: Category 2 protections (jobs REM-05/entitlements, post-job taxonomy, service-request hook, job-details paywall/proposal)
const jobsSrc = read('src/app/(app)/profile/jobs.tsx');
const postJobSrc = read('src/app/(app)/profile/post-job.tsx');
const serviceReqSrc = read('src/app/(app)/profile/service-request.tsx');
const jobDetailsSrc = read('src/app/(app)/service-provider/job-details.tsx');
check(
  'W6-06',
  'Category 2 preserves jobs lifecycle + JobPlugPassModal, post-job taxonomy, service-request hook, and job-details paywall/proposal flow',
  jobsSrc.includes('JobPlugPassModal') &&
    jobsSrc.includes('useGetEntitlementsQuery') &&
    postJobSrc.includes('resolveServiceProviderCategory') &&
    serviceReqSrc.includes('useServiceRequest') &&
    jobDetailsSrc.includes('JobPaywallBanner') &&
    jobDetailsSrc.includes('JobLockedCard'),
);

// W6-07: Category 3 protections (directory tabs/search, M-04 Not rated yet, M-10 recipientUserId, REV-04 ReviewList)
const dirIndexSrc = read('src/app/(app)/directory/index.tsx');
const agentSrc = read('src/app/(app)/directory/agent/[id].tsx');
const landlordSrc = read('src/app/(app)/directory/landlord/[id].tsx');
const spSrc = read('src/app/(app)/directory/service-provider/[id].tsx');
check(
  'W6-07',
  'Category 3 preserves DirectoryScreen contracts, M-04 Not rated yet, M-10 recipientUserId, and REV-04 ReviewList across all 3 profiles',
  dirIndexSrc.includes('useDirectoryScreen') &&
    agentSrc.includes('Not rated yet') &&
    agentSrc.includes('<ReviewList targetType="agent"') &&
    landlordSrc.includes('<ReviewList targetType="landlord"') &&
    spSrc.includes('Not rated yet') &&
    spSrc.includes('recipientUserId') &&
    spSrc.includes('<ReviewList targetType="service_provider"'),
);

// W6-08: Accessibility & TouchTarget.min adopted in light headers
const headersAccessible = [
  'src/app/(app)/profile/add-tenant.tsx',
  'src/app/(app)/profile/tenant-invitations.tsx',
  'src/app/(app)/property/post-inspection.tsx',
  'src/app/(app)/tenant/match-alerts.tsx',
  'src/app/(app)/profile/jobs.tsx',
  'src/app/(app)/profile/post-job.tsx',
  'src/components/jobs/details/JobDetailsHeader.tsx',
  'src/components/profile/service-request/ServiceRequestHeader.tsx',
  'src/components/directory/DirectoryHeader.tsx',
  'src/app/(app)/directory/agent/[id].tsx',
  'src/app/(app)/directory/landlord/[id].tsx',
  'src/app/(app)/directory/service-provider/[id].tsx',
].every((rel) => {
  const s = read(rel);
  return s.includes('TouchTarget.min') && s.includes('accessibilityLabel="Go back"');
});
check(
  'W6-08',
  'All 12 screen headers enforce TouchTarget.min and accessibilityLabel="Go back"',
  headersAccessible,
);

console.log('\n====================================================================');
console.log(`  Total: ${passed + failed}  Passed: ${passed}  Failed: ${failed}`);
console.log('====================================================================\n');

process.exit(failed > 0 ? 1 : 0);

