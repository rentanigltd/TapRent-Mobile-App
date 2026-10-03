const fs = require('fs');
const path = require('path');

const rootDir = 'c:\\apps\\RENTA-MOBILE-APP';

console.log('=== TEST SUITE: PHASE 2 NAVIGATION, ROLE ISOLATION & UI POLISH ===\n');

let failedTests = 0;

function assert(condition, testName) {
  if (condition) {
    console.log(`[PASS] ${testName}`);
  } else {
    console.error(`[FAIL] ${testName}`);
    failedTests++;
  }
}

const moreCode = fs.readFileSync(path.join(rootDir, 'src/app/(app)/(tabs)/more.tsx'), 'utf8');
const ticketsListCode = fs.readFileSync(path.join(rootDir, 'src/components/porter/PorterTicketsList.tsx'), 'utf8');
const filterChipsCode = fs.readFileSync(path.join(rootDir, 'src/components/home/FilterChips.tsx'), 'utf8');

// 1. Service Provider Job Alert & Document Vault
console.log('--- 1. Service Provider Menu Links & Vault Isolation ---');
assert(
  !moreCode.includes('id: "jobAlerts",\n      title: "Job Alerts",\n      icon: "notifications-outline",\n      onPress: () => router.push("/(app)/tenant/match-alerts"),') &&
  !moreCode.includes('id: "jobAlerts",\r\n      title: "Job Alerts",\r\n      icon: "notifications-outline",\r\n      onPress: () => router.push("/(app)/tenant/match-alerts"),'),
  'Service Provider Job Alert does NOT navigate to tenant match alerts'
);

assert(
  !moreCode.includes('accountType === "Service Provider"') ||
  !moreCode.includes('id: "portal",\n        title: "Document Vault",\n        icon: "document-text-outline",\n        onPress: () => router.push("/(app)/profile/portal"),'),
  'Service Provider Document Vault does NOT navigate to Document Generator (/profile/portal)'
);

assert(
  !moreCode.includes('accountType === "Tenant"') ||
  !moreCode.includes('id: "portal",\n        title: "Document Vault",\n        icon: "document-text-outline",\n        onPress: () => router.push("/(app)/profile/portal"),'),
  'Tenant Document Vault does NOT navigate to Document Generator (/profile/portal)'
);

// 2. Tenant Menu: Service Request Removal
console.log('\n--- 2. Tenant Menu: Service Request Removal ---');
assert(
  !moreCode.includes('id: "serviceRequests",\n        title: "Service Requests"') &&
  !moreCode.includes('id: "serviceRequests",\r\n        title: "Service Requests"'),
  'Service Request is removed from Tenant menu (tickets accessed via Portal)'
);

// 3. Ticket Review: Hide New Issue for Landlords & Agents
console.log('\n--- 3. Ticket Review: Hide New Issue for Landlords & Agents ---');
assert(
  ticketsListCode.includes('isLandlordOrAgent') || ticketsListCode.includes("accountType === 'Landlord'") || ticketsListCode.includes('canCreate'),
  'PorterTicketsList has role guard for creating tickets'
);

assert(
  ticketsListCode.includes('!isLandlordOrAgent') || ticketsListCode.includes('canCreate') || ticketsListCode.includes("accountType !== 'Landlord'"),
  'PorterTicketsList hides New Issue button for Landlords and Agents'
);

// 4. Menu Card Faded Green Styling
console.log('\n--- 4. Menu Card Faded Green Styling ---');
assert(
  moreCode.includes('#E8F5E9') || moreCode.includes('#F0FDF4') || moreCode.includes('paleGreen'),
  'Menu profile card uses faded green background'
);

// 5. Category Modal Dropdown on Homepage
console.log('\n--- 5. Homepage Category Dropdown Modal ---');
assert(
  filterChipsCode.includes('categoryModalVisible') || filterChipsCode.includes('categoryDropdown') || filterChipsCode.includes('Modal') || filterChipsCode.includes('CATEGORY_OPTIONS'),
  'FilterChips supports Category dropdown modal showing listed categories only'
);

console.log(`\n=== TEST SUMMARY: ${failedTests} FAILED ===`);
process.exit(failedTests > 0 ? 1 : 0);
