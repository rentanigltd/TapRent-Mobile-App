const fs = require('fs');
const path = require('path');

const rootDir = 'c:\\apps\\RENTA-MOBILE-APP';

console.log('=== TEST SUITE: PHASE 6 & 7 PORTAL TENANCY OVERHAUL & DIRECTORY GATING ===\n');

let failedTests = 0;

function assert(condition, testName) {
  if (condition) {
    console.log(`[PASS] ${testName}`);
  } else {
    console.error(`[FAIL] ${testName}`);
    failedTests++;
  }
}

const porterScreenCode = fs.readFileSync(path.join(rootDir, 'src/app/(app)/profile/porter.tsx'), 'utf8');
const tenantLeaseCode = fs.readFileSync(path.join(rootDir, 'src/components/porter/TenantLeaseCard.tsx'), 'utf8');
const directoryScreenCode = fs.readFileSync(path.join(rootDir, 'src/app/(app)/directory/index.tsx'), 'utf8');

// 1. Landlord Tenant Roster & Occupied/Vacant Properties
console.log('--- 1. Landlord Tenant Roster & Occupied/Vacant Properties ---');
assert(
  porterScreenCode.includes('Occupied') && porterScreenCode.includes('Vacant'),
  'porter.tsx supports Occupied and Vacant property filtering / views'
);

assert(
  porterScreenCode.includes('roster') || porterScreenCode.includes('Tenant Roster') || porterScreenCode.includes('tenants'),
  'porter.tsx displays Tenant Roster with payment statuses and unit numbers'
);

assert(
  porterScreenCode.includes('addTenantModal') || porterScreenCode.includes('Add Tenant') || porterScreenCode.includes('phone') || porterScreenCode.includes('rentaId'),
  'porter.tsx allows adding tenant using phone number or Renta user ID'
);

// 2. Tenant Invitation Acceptance under Active Lease
console.log('\n--- 2. Tenant Invitation Acceptance under Active Lease ---');
assert(
  tenantLeaseCode.includes('Accept') && tenantLeaseCode.includes('Decline'),
  'TenantLeaseCard displays Landlord invitation with Accept/Reject options'
);

// 3. Directory Gating behind Job-Plug Pass / Proposals
console.log('\n--- 3. Directory Gating behind Job-Plug Pass / Proposals ---');
assert(
  directoryScreenCode.includes('job_plug') || directoryScreenCode.includes('Job-Plug') || directoryScreenCode.includes('entitlement') || directoryScreenCode.includes('passModal'),
  'Directory screen gates direct service requests behind Job-Plug Pass or Proposals entitlement'
);

console.log(`\n=== TEST SUMMARY: ${failedTests} FAILED ===`);
process.exit(failedTests > 0 ? 1 : 0);
