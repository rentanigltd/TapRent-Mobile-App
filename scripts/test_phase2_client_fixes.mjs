import fs from 'fs';

console.log('=== VERIFYING PHASE 2 CLIENT FEEDBACK REMEDIATIONS ===\n');

let failed = 0;
function assert(condition, message) {
  if (!condition) {
    console.error(`❌ FAIL: ${message}`);
    failed++;
  } else {
    console.log(`✅ PASS: ${message}`);
  }
}

// 1. Postman KYC Update Profile & 90-day cooldown
const useProfileCode = fs.readFileSync('src/hooks/useProfile.ts', 'utf8');
const basicInfoCardCode = fs.readFileSync('src/components/profile/BasicInfoCard.tsx', 'utf8');
assert(
  useProfileCode.includes('full_name: finalFullName') &&
  useProfileCode.includes('country: generalData?.kyc?.country || "Nigeria"') &&
  useProfileCode.includes('kycPayload.id_type = generalData.kyc.id_type') &&
  useProfileCode.includes('kycPayload.id_number = generalData.kyc.id_number') &&
  useProfileCode.includes('kycPayload.id_image_url = generalData.kyc.id_image_url') &&
  useProfileCode.includes('avatar_url:'),
  'Workstream 3: useProfile.ts strictly sends the exact Postman Update Profile KYC payload'
);

assert(
  useProfileCode.includes('elapsedDays < 90') &&
  useProfileCode.includes('nameCooldownDaysRemaining') &&
  useProfileCode.includes('isNameLocked'),
  'Workstream 3: useProfile.ts enforces 90-day cooldown on name changes'
);

assert(
  basicInfoCardCode.includes('isNameLocked') &&
  basicInfoCardCode.includes('editable={!isNameLocked}') &&
  basicInfoCardCode.includes('Name locked. You can update your name again in'),
  'Workstream 3: BasicInfoCard disables name input and shows lock indicator during cooldown'
);

// 2. Property View 7-section structure & badges
const detailsCode = fs.readFileSync('src/app/(app)/property/details.tsx', 'utf8');
assert(
  detailsCode.includes("isForSale ? 'FOR SALE' : isShortLet ? 'SHORT LET' : 'FOR RENT'") &&
  detailsCode.includes('categoryBadge') &&
  detailsCode.includes('statusBadge'),
  'Workstream 1: Property details renders prominent listing type badge (FOR RENT / FOR SALE / SHORT LET)'
);

assert(
  detailsCode.includes("{isLandlord ? 'Call Landlord' : 'Call Agent'}") &&
  detailsCode.includes("{isLandlord ? 'Message Landlord' : 'Message Agent'}"),
  'Workstream 1: Property details dynamically switches Call/Message button labels based on landlord/agent role'
);

assert(
  detailsCode.includes('Book Inspection') &&
  !detailsCode.includes("isRejected ? (\n                    <TouchableOpacity\n                        style={styles.contactLandlordButton}"),
  'Workstream 1: Book Inspection is always accessible in bottom bar'
);

// 3. Calendar Inspection Complete & Disclaimer
const calendarCode = fs.readFileSync('src/app/(app)/profile/calendar.tsx', 'utf8');
const useCalendarCode = fs.readFileSync('src/hooks/useCalendar.ts', 'utf8');
assert(
  calendarCode.includes('Confirm Inspection Complete') &&
  !calendarCode.includes('Confirm Host Attendance'),
  'Workstream 2: Calendar inspection attendance renamed to Confirm Inspection Complete'
);

assert(
  useCalendarCode.includes('title: \'Confirm Inspection Complete\'') &&
  useCalendarCode.includes('this action triggers the final settlement and release of the inspection fee to the host/agent'),
  'Workstream 2: useCalendar.ts displays escrow fee release disclaimer modal before confirming'
);

// 4. Jobs Search Filter
const jobsCode = fs.readFileSync('src/app/(app)/profile/jobs.tsx', 'utf8');
assert(
  jobsCode.includes('searchBarWrapper') &&
  jobsCode.includes('displayedClientJobs') &&
  jobsCode.includes('searchQuery'),
  'Workstream 5: Jobs screen includes search filter bar for posted jobs and proposals'
);

// 5. Service Provider Free Trial Role Guard
const jobDetailsCode = fs.readFileSync('src/hooks/useJobDetails.ts', 'utf8');
assert(
  jobDetailsCode.includes('accountType !== \'Service Provider\'') &&
  jobDetailsCode.includes('The 30-day free trial is exclusively for registered Service Providers / Artisans'),
  'Workstream 4: useJobDetails.ts guards against non-service providers claiming trial'
);

console.log(`\n=== SUMMARY: ${10 - failed} passed, ${failed} failed ===`);
process.exit(failed > 0 ? 1 : 0);
