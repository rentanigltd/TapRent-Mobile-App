const fs = require('fs');
const path = require('path');

const rootDir = 'c:\\apps\\RENTA-MOBILE-APP';

console.log('=== TEST SUITE: PHASE 3 FORMS ERGONOMICS, KEYBOARD AVOIDANCE & VERIFICATION ===\n');

let failedTests = 0;

function assert(condition, testName) {
  if (condition) {
    console.log(`[PASS] ${testName}`);
  } else {
    console.error(`[FAIL] ${testName}`);
    failedTests++;
  }
}

const matchAlertModalCode = fs.readFileSync(path.join(rootDir, 'src/components/home/MatchAlertModal.tsx'), 'utf8');
const serviceRequestCode = fs.readFileSync(path.join(rootDir, 'src/app/(app)/profile/service-request.tsx'), 'utf8');
const portalCode = fs.readFileSync(path.join(rootDir, 'src/app/(app)/profile/portal.tsx'), 'utf8');
const bookingCode = fs.readFileSync(path.join(rootDir, 'src/app/(app)/property/booking.tsx'), 'utf8');
const govIdStepCode = fs.readFileSync(path.join(rootDir, 'src/components/verification/government-id-step.tsx'), 'utf8');
const useVerificationCode = fs.readFileSync(path.join(rootDir, 'src/hooks/useVerification.ts'), 'utf8');

// 1. KeyboardAvoidingView in Modals & Forms
console.log('--- 1. KeyboardAvoidingView in Modals & Forms ---');
assert(
  matchAlertModalCode.includes('KeyboardAvoidingView'),
  'MatchAlertModal includes KeyboardAvoidingView'
);

assert(
  serviceRequestCode.includes('KeyboardAvoidingView'),
  'service-request.tsx includes KeyboardAvoidingView'
);

assert(
  portalCode.includes('KeyboardAvoidingView'),
  'portal.tsx includes KeyboardAvoidingView'
);

// 2. 4 Accepted Personal IDs
console.log('\n--- 2. Four Accepted Personal IDs ---');
const govIdCombined = govIdStepCode + useVerificationCode;
assert(
  govIdCombined.includes("NIN Card/Slip") || govIdCombined.includes("NIN"),
  'Verification options include NIN Card/Slip'
);
assert(
  govIdCombined.includes("International Passport"),
  'Verification options include International Passport'
);
assert(
  govIdCombined.includes("Driver's License") || govIdCombined.includes("Drivers License"),
  "Verification options include Driver's License"
);
assert(
  govIdCombined.includes("Voter's Card") || govIdCombined.includes("Voters Card"),
  "Verification options include Voter's Card"
);

// 3. Inspection Safety Terms Button & Modal
console.log('\n--- 3. Inspection Safety Terms Button & Modal ---');
assert(
  bookingCode.includes('safetyModal') || bookingCode.includes('showSafety') || bookingCode.includes('safetyAlert') || bookingCode.includes('handleSafetyPress') || bookingCode.includes('onPressSafety'),
  'Booking screen has clickable safety caution handler / modal'
);

console.log(`\n=== TEST SUMMARY: ${failedTests} FAILED ===`);
process.exit(failedTests > 0 ? 1 : 0);
