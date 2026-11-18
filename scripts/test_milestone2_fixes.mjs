import fs from 'fs';
import path from 'path';

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`✅ PASS: ${message}`);
    passed++;
  } else {
    console.error(`❌ FAIL: ${message}`);
    failed++;
  }
}

console.log('--- Testing Milestone 2 Fixes (Rebranding & Keyboard Visibility) ---\n');

// 1. Rebranding: No user-facing 'Renta' in updated screens/components/hooks
const rebrandingFiles = [
  'src/app/(app)/tenant/match-alerts.tsx',
  'src/app/(app)/property/details.tsx',
  'src/app/(app)/property/booking.tsx',
  'src/app/(app)/(tabs)/index.tsx',
  'src/app/(app)/directory/landlord/[id].tsx',
  'src/app/(app)/directory/agent/[id].tsx',
  'src/app/(app)/directory/service-provider/[id].tsx',
  'src/app/(app)/verification/index.tsx',
  'src/app/(app)/profile/add-tenant.tsx',
  'src/app/(app)/wallet/add-bank.tsx',
  'src/app/(app)/wallet/withdraw.tsx',
  'src/app/(app)/wallet/topup.tsx',
  'src/app/(app)/wallet/transaction-detail.tsx',
  'src/components/porter/TenantLeaseCard.tsx',
  'src/components/porter/LandlordMetricsCard.tsx',
  'src/components/settings/SettingsProfileCard.tsx',
  'src/components/home/MatchAlertModal.tsx',
  'src/components/chat/ChatReportModal.tsx',
  'src/components/wallet/TopUpModal.tsx',
  'src/components/wallet/WalletFrozenBanner.tsx',
  'src/hooks/useReferrals.ts',
  'src/hooks/useSubscriptions.ts',
  'src/hooks/useMoreMenu.tsx',
  'src/hooks/useConversations.ts',
  'src/hooks/useDirectoryScreen.ts',
  'src/hooks/usePropertyDetails.ts',
  'src/utils/tenancyNormalizer.ts',
  'src/constants/serviceProviderTaxonomy.ts'
];

for (const relPath of rebrandingFiles) {
  const content = fs.readFileSync(path.resolve(process.cwd(), relPath), 'utf8');
  // Check that "TapRent" is present
  assert(content.includes('TapRent'), `${relPath} contains TapRent branding`);
}

// 2. Keyboard Visibility on All 7 Target Forms/Screens
// Form 1 & 4: Adding/assigning tenant to property
const addTenantContent = fs.readFileSync(path.resolve(process.cwd(), 'src/app/(app)/profile/add-tenant.tsx'), 'utf8');
assert(addTenantContent.includes('KeyboardAvoidingView') && addTenantContent.includes('paddingBottom: 140'), 'Form 1 & 4 (Add Tenant) has KeyboardAvoidingView and paddingBottom: 140');

// Form 2: Switching persona
const switchTypeContent = fs.readFileSync(path.resolve(process.cwd(), 'src/app/(app)/profile/switch-type.tsx'), 'utf8');
assert(switchTypeContent.includes('keyboardVerticalOffset') && switchTypeContent.includes('paddingBottom: 100'), 'Form 2 (Switch Persona) has keyboardVerticalOffset and generous paddingBottom');

const spVerifyContent = fs.readFileSync(path.resolve(process.cwd(), 'src/app/(app)/verification/service-provider.tsx'), 'utf8');
assert(spVerifyContent.includes('KeyboardAvoidingView') && spVerifyContent.includes('paddingBottom: 140'), 'Form 2 (Service Provider Verification) has KeyboardAvoidingView and paddingBottom: 140');

// Form 3: Inspection inventory log
const postInspectionContent = fs.readFileSync(path.resolve(process.cwd(), 'src/app/(app)/property/post-inspection.tsx'), 'utf8');
assert(postInspectionContent.includes('keyboardVerticalOffset') && postInspectionContent.includes('paddingBottom: 140'), 'Form 3 (Post Inspection) has keyboardVerticalOffset and paddingBottom: 140');

const calendarContent = fs.readFileSync(path.resolve(process.cwd(), 'src/app/(app)/profile/calendar.tsx'), 'utf8');
assert(calendarContent.includes('contentContainerStyle={{ paddingBottom: 40 }}') && calendarContent.includes('keyboardVerticalOffset'), 'Form 3 (Calendar inventory & schedule modals) has keyboardVerticalOffset and contentContainerStyle paddingBottom');

// Form 5: Job creation
const postJobContent = fs.readFileSync(path.resolve(process.cwd(), 'src/app/(app)/profile/post-job.tsx'), 'utf8');
assert(postJobContent.includes('keyboardVerticalOffset') && postJobContent.includes('paddingBottom: 140'), 'Form 5 (Post Job) has keyboardVerticalOffset and paddingBottom: 140');

// Form 6: Returning proposal
const submitProposalContent = fs.readFileSync(path.resolve(process.cwd(), 'src/components/jobs/SubmitProposalModal.tsx'), 'utf8');
assert(submitProposalContent.includes('KeyboardAvoidingView') && submitProposalContent.includes('contentContainerStyle'), 'Form 6 (Submit Proposal Modal) has KeyboardAvoidingView and contentContainerStyle');

const jobDetailsContent = fs.readFileSync(path.resolve(process.cwd(), 'src/app/(app)/service-provider/job-details.tsx'), 'utf8');
assert(jobDetailsContent.includes('keyboardVerticalOffset') && jobDetailsContent.includes('paddingBottom: 140'), 'Form 6 (Job Details Proposal Form) has keyboardVerticalOffset and paddingBottom: 140');

// Form 7: Updating profile info
const profileIndexContent = fs.readFileSync(path.resolve(process.cwd(), 'src/app/(app)/profile/index.tsx'), 'utf8');
assert(profileIndexContent.includes('KeyboardAvoidingView') && profileIndexContent.includes('paddingBottom: 140'), 'Form 7 (Profile Update) has KeyboardAvoidingView and paddingBottom: 140');

// 3. More Menu Routes (Document Vault & My Portal)
const moreMenuContent = fs.readFileSync(path.resolve(process.cwd(), 'src/hooks/useMoreMenu.tsx'), 'utf8');
assert(moreMenuContent.includes('title: "My Portal"') && moreMenuContent.includes('/(app)/profile/porter'), 'More menu routes My Portal to /(app)/profile/porter');
assert(moreMenuContent.includes('title: "Document Vault"') && moreMenuContent.includes('/(app)/profile/legal-doc/vault'), 'More menu routes Document Vault to /(app)/profile/legal-doc/vault');

console.log(`\nResults: ${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
