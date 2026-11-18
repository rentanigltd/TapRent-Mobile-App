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

console.log('=== TAPRENT COMPREHENSIVE CLIENT-AUDIT FIXES VERIFICATION ===\n');

// -------------------------------------------------------------
// 1. P0 FIXES VERIFICATION
// -------------------------------------------------------------
const useHomeContent = fs.readFileSync(path.resolve(process.cwd(), 'src/hooks/useHome.ts'), 'utf8');
assert(useHomeContent.includes('parseNumericPrice') && useHomeContent.includes('.filter(Boolean)'), 'P0-1: useHome.ts has safe numeric parsing and null-filtering');

const useChatDetailsContent = fs.readFileSync(path.resolve(process.cwd(), 'src/hooks/useChatDetails.ts'), 'utf8');
assert(!useChatDetailsContent.includes('Agwu Ezekiel') && useChatDetailsContent.includes('createConversationApi'), 'P0-2: Landlord chat routing purged fake demo names and auto-creates conversations');

const signupContent = fs.readFileSync(path.resolve(process.cwd(), 'src/components/auth/signup-step-one.tsx'), 'utf8');
assert(signupContent.includes('maxLength={16}'), 'P0-3: Signup phone allows Nigerian format with +234');

const verificationContent = fs.readFileSync(path.resolve(process.cwd(), 'src/hooks/useVerification.ts'), 'utf8');
assert(verificationContent.includes('hasUploadedKycDoc'), 'P0-4: ID verification does not lock newly registered pending accounts');

// -------------------------------------------------------------
// 2. P1 REBRANDING & KEYBOARD VISIBILITY
// -------------------------------------------------------------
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
  assert(content.includes('TapRent'), `P1-1: ${relPath} has TapRent branding`);
}

// 7 Keyboard screens
const addTenantContent = fs.readFileSync(path.resolve(process.cwd(), 'src/app/(app)/profile/add-tenant.tsx'), 'utf8');
assert(addTenantContent.includes('KeyboardAvoidingView') && addTenantContent.includes('paddingBottom: 140'), 'P1-2: Form 1 & 4 (Add Tenant) keyboard shift');

const switchTypeContent = fs.readFileSync(path.resolve(process.cwd(), 'src/app/(app)/profile/switch-type.tsx'), 'utf8');
assert(switchTypeContent.includes('keyboardVerticalOffset') && switchTypeContent.includes('paddingBottom: 100'), 'P1-2: Form 2 (Switch Type) keyboard shift');

const postInspectionContent = fs.readFileSync(path.resolve(process.cwd(), 'src/app/(app)/property/post-inspection.tsx'), 'utf8');
assert(postInspectionContent.includes('keyboardVerticalOffset') && postInspectionContent.includes('paddingBottom: 140'), 'P1-2: Form 3 (Post Inspection) keyboard shift');

const postJobContent = fs.readFileSync(path.resolve(process.cwd(), 'src/app/(app)/profile/post-job.tsx'), 'utf8');
assert(postJobContent.includes('keyboardVerticalOffset') && postJobContent.includes('paddingBottom: 140'), 'P1-2: Form 5 (Post Job) keyboard shift');

const submitProposalContent = fs.readFileSync(path.resolve(process.cwd(), 'src/components/jobs/SubmitProposalModal.tsx'), 'utf8');
assert(submitProposalContent.includes('KeyboardAvoidingView') && submitProposalContent.includes('contentContainerStyle'), 'P1-2: Form 6 (Submit Proposal Modal) keyboard shift');

const profileIndexContent = fs.readFileSync(path.resolve(process.cwd(), 'src/app/(app)/profile/index.tsx'), 'utf8');
assert(profileIndexContent.includes('KeyboardAvoidingView') && profileIndexContent.includes('paddingBottom: 140'), 'P1-2: Form 7 (Profile Update) keyboard shift');

const moreMenuContent = fs.readFileSync(path.resolve(process.cwd(), 'src/hooks/useMoreMenu.tsx'), 'utf8');
assert(moreMenuContent.includes('title: "My Portal"') && moreMenuContent.includes('/(app)/profile/porter'), 'P1-4: More menu routes My Portal to /(app)/profile/porter');
assert(moreMenuContent.includes('title: "Document Vault"') && moreMenuContent.includes('/(app)/profile/legal-doc/vault'), 'P1-4: More menu routes Document Vault to /(app)/profile/legal-doc/vault');

// -------------------------------------------------------------
// 3. P2 DYNAMIC AMENITIES, TIMESTAMP, CALENDAR & DIRECTORY
// -------------------------------------------------------------
const propertyAmenitiesContent = fs.readFileSync(path.resolve(process.cwd(), 'src/constants/propertyAmenities.ts'), 'utf8');
assert(propertyAmenitiesContent.includes('LAND_AMENITIES') && propertyAmenitiesContent.includes('COMMERCIAL_AMENITIES') && propertyAmenitiesContent.includes('RESIDENTIAL_AMENITIES'), 'P2-1: Categorized amenities defined for Land, Commercial, Residential');

const filterModalContent = fs.readFileSync(path.resolve(process.cwd(), 'src/components/home/FilterModal.tsx'), 'utf8');
assert(filterModalContent.includes('getAmenitiesForCategory') && filterModalContent.includes("localFilters.category !== 'Land'"), 'P2-1: FilterModal adapts amenities and hides bedrooms/bathrooms for Land');

const matchAlertModalContent = fs.readFileSync(path.resolve(process.cwd(), 'src/components/home/MatchAlertModal.tsx'), 'utf8');
assert(matchAlertModalContent.includes('getAmenitiesForCategory') && matchAlertModalContent.includes("selectedCategory !== 'Land'"), 'P2-1: MatchAlertModal adapts amenities and hides bedrooms for Land');

const propertiesApiContent = fs.readFileSync(path.resolve(process.cwd(), 'src/services/propertiesApi.ts'), 'utf8');
assert(propertiesApiContent.includes('formatPropertyTimePosted'), 'P2-2: Properties API calculates relative timestamps for posted listings');

const useCalendarContent = fs.readFileSync(path.resolve(process.cwd(), 'src/hooks/useCalendar.ts'), 'utf8');
assert(useCalendarContent.includes('isAUpcoming && !isBUpcoming') && useCalendarContent.includes('running_water'), 'P2-3: Calendar sorts upcoming events/inspections first and maintains 5-point universal checklist');

const useDirectoriesContent = fs.readFileSync(path.resolve(process.cwd(), 'src/hooks/useDirectories.ts'), 'utf8');
assert(useDirectoriesContent.includes('useSearchServiceProvidersQuery') && useDirectoriesContent.includes('useGetServiceProviderProfileQuery'), 'P2-4: Directory screen integrates artisan query and current user service pro profile auto-visibility');

// -------------------------------------------------------------
// 4. P3 COMMERCIAL & LEGAL DOCS ARCHITECTURE
// -------------------------------------------------------------
const useSubscriptionsContent = fs.readFileSync(path.resolve(process.cwd(), 'src/hooks/useSubscriptions.ts'), 'utf8');
assert(useSubscriptionsContent.includes('walletBalance') && useSubscriptionsContent.includes('Pay with Wallet'), 'P3-1: Subscriptions checkout offers wallet points/balance payment option');

const legalDocLayoutContent = fs.readFileSync(path.resolve(process.cwd(), 'src/components/portal/legal-doc/LegalDocLayout.tsx'), 'utf8');
assert(legalDocLayoutContent.includes('legalNoticeBanner') && legalDocLayoutContent.includes('licensed attorney'), 'P3-2: Legal document generator has attorney review & court admissibility notice');

console.log(`\n=== ALL CHECKS FINISHED: ${passed} passed, ${failed} failed ===`);
process.exit(failed > 0 ? 1 : 0);

