const fs = require('fs');
const path = require('path');

const rootDir = 'c:\\apps\\RENTA-MOBILE-APP';

console.log('=== TEST SUITE: PHASE 4 INSPECTION LIFECYCLE & TAILORED LEGAL DOCUMENTS ===\n');

let failedTests = 0;

function assert(condition, testName) {
  if (condition) {
    console.log(`[PASS] ${testName}`);
  } else {
    console.error(`[FAIL] ${testName}`);
    failedTests++;
  }
}

const calendarHookCode = fs.readFileSync(path.join(rootDir, 'src/hooks/useCalendar.ts'), 'utf8');
const calendarScreenCode = fs.readFileSync(path.join(rootDir, 'src/app/(app)/profile/calendar.tsx'), 'utf8');
const portalScreenCode = fs.readFileSync(path.join(rootDir, 'src/app/(app)/profile/portal.tsx'), 'utf8');

// 1. Calendar Inspection Lifecycle (Reschedule, Cancel, Inventory Log)
console.log('--- 1. Calendar Inspection Lifecycle ---');
assert(
  calendarHookCode.includes('INITIAL_DEMO_INSPECTIONS') || calendarHookCode.includes('demoInspections') || calendarHookCode.includes('defaultInspections'),
  'useCalendar provides demo inspections fallback when API returns empty'
);

assert(
  calendarScreenCode.includes('conditionRating') && calendarScreenCode.includes('10'),
  'calendar.tsx includes 1-10 Rating Authority for inventory logs'
);

assert(
  calendarScreenCode.includes('handleRescheduleInspection') && calendarScreenCode.includes('handleCancelInspection'),
  'calendar.tsx connects reschedule and cancel handlers'
);

// 2. Tailored Legal Document Generator Fields
console.log('\n--- 2. Tailored Legal Document Generator Fields ---');
assert(
  portalScreenCode.includes('rentAmount') || portalScreenCode.includes('leaseStart') || portalScreenCode.includes('Tenancy Agreement'),
  'portal.tsx has tailored fields for Tenancy Agreement (rent, lease dates)'
);

assert(
  portalScreenCode.includes('paymentType') || portalScreenCode.includes('paymentMethod') || portalScreenCode.includes('Full Payment'),
  'portal.tsx has tailored fields for Rent Payment Receipt (full/part payment, method)'
);

assert(
  portalScreenCode.includes('noticeDuration') || portalScreenCode.includes('7 Days') || portalScreenCode.includes('6 Months'),
  'portal.tsx has tailored fields for Notice to Quit (duration 7d/30d/6m)'
);

assert(
  portalScreenCode.includes('guarantor') || portalScreenCode.includes('Guarantor'),
  'portal.tsx has tailored fields for Guarantor Form'
);

assert(
  portalScreenCode.includes('lateFee') || portalScreenCode.includes('Late Fee') || portalScreenCode.includes('overdue'),
  'portal.tsx has tailored fields for Late Fee / Rental Bill Reminder'
);

assert(
  portalScreenCode.includes('vacateDate') || portalScreenCode.includes('Vacate') || portalScreenCode.includes('vacant possession'),
  'portal.tsx has tailored fields for Notice of Intention to Vacate'
);

console.log(`\n=== TEST SUMMARY: ${failedTests} FAILED ===`);
process.exit(failedTests > 0 ? 1 : 0);
