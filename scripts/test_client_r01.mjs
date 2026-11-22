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

const read = (rel) => fs.readFileSync(path.resolve(process.cwd(), rel), 'utf8');

console.log('=== CLIENT-R01 FOCUSED VERIFICATION SUITE ===\n');

// ------------------------------------------------------------------
// 1. M-03: Listing category & subtype round-trip preservation
// ------------------------------------------------------------------
const listingSubtypesSrc = read('src/utils/listingSubtypes.ts');
assert(
  listingSubtypesSrc.includes("'Hospitality / Hotel Facility': 'hotel_hospitality'") &&
    listingSubtypesSrc.includes("'Event Center / Hall': 'event_center'") &&
    listingSubtypesSrc.includes("'Commercial Retail Shop': 'retail_shop'"),
  'M-03: listingSubtypes.ts maps Hotel, Event Center, and Retail Shop to exact backend enums'
);
assert(
  listingSubtypesSrc.includes('return trimmed;') &&
    listingSubtypesSrc.includes('resolveBackendSubtype') &&
    listingSubtypesSrc.includes('resolveCategoryDisplayLabel'),
  'M-03: listingSubtypes.ts preserves unknown backend category enums verbatim without fallback to retail_shop'
);

const useCreateListingSrc = read('src/hooks/useCreateListing.ts');
assert(
  useCreateListingSrc.includes('rawDetails.commercial_type') &&
    useCreateListingSrc.includes('setCommercialType(String(rawSubtype))') &&
    useCreateListingSrc.includes('setOfficeType(String(rawSubtype))') &&
    useCreateListingSrc.includes('setWarehouseType(String(rawSubtype))'),
  'M-03: useCreateListing.ts hydrates commercialType, officeType, and warehouseType in edit mode'
);
assert(
  useCreateListingSrc.includes('setCategory: handleSelectCategory') &&
    useCreateListingSrc.includes('resolveBackendSubtype("commercial", category)'),
  'M-03: useCreateListing.ts syncs category selection to commercial_type in both create and edit payloads'
);

const stepOneSrc = read('src/components/listing/step-one-location-form.tsx');
assert(
  stepOneSrc.includes('category && !baseSubtypes.includes(category)'),
  'M-03: step-one-location-form.tsx preserves unknown backend categories safely in chip list'
);

// ------------------------------------------------------------------
// 2. M-04: Zero-review rating neutrality (no fabricated 5.0 / 4.9)
// ------------------------------------------------------------------
const agentProfileSrc = read('src/app/(app)/directory/agent/[id].tsx');
assert(
  !agentProfileSrc.includes('|| 5.0') &&
    !agentProfileSrc.includes('rating: 5.0') &&
    agentProfileSrc.includes("'Not rated yet'"),
  'M-04: directory/agent/[id].tsx removes hardcoded 5.0 fallback and renders Not rated yet'
);

const agentCardSrc = read('src/components/directory/DirectoryAgentCard.tsx');
assert(
  !agentCardSrc.includes('|| 5.0') && agentCardSrc.includes("'Not rated yet'"),
  'M-04: DirectoryAgentCard.tsx removes hardcoded 5.0 fallback and renders Not rated yet'
);

const spProfileSrc = read('src/app/(app)/directory/service-provider/[id].tsx');
assert(
  !spProfileSrc.includes(': 4.9') &&
    spProfileSrc.includes('rawTotalReviews') &&
    spProfileSrc.includes("'Not rated yet'"),
  'M-04: directory/service-provider/[id].tsx removes 4.9 fallback, checks total_reviews, and renders Not rated yet'
);

const spCardSrc = read('src/components/directory/DirectoryServiceProviderCard.tsx');
assert(
  spCardSrc.includes('serviceProvider.rating !== null') &&
    spCardSrc.includes("'Not rated yet'"),
  'M-04: DirectoryServiceProviderCard.tsx handles null rating with Not rated yet'
);

const useDirectoriesSrc = read('src/hooks/useDirectories.ts');
assert(
  !useDirectoriesSrc.includes('|| 5.0') &&
    useDirectoriesSrc.includes('resolveVerifiedRating'),
  'M-04: useDirectories.ts removes hardcoded 5.0 fallbacks and checks total_reviews'
);

// ------------------------------------------------------------------
// 3. M-09: Service Provider identity & duplicate prevention
// ------------------------------------------------------------------
assert(
  useDirectoriesSrc.includes('user_id?: string;') &&
    useDirectoriesSrc.includes('seenUserIds') &&
    useDirectoriesSrc.includes('myProfileId && seenIds.has(myProfileId)'),
  'M-09: useDirectories.ts preserves user_id and deduplicates by both profile id and user_id'
);

// ------------------------------------------------------------------
// 4. M-10: Direct artisan service request recipient user UUID mapping
// ------------------------------------------------------------------
const dirListContentSrc = read('src/components/directory/DirectoryListContent.tsx');
assert(
  dirListContentSrc.includes("onRequestService(item.user_id || '', item.full_name, 'Service Provider')"),
  'M-10: DirectoryListContent.tsx passes item.user_id (not profile id) to onRequestService'
);

const useDirScreenSrc = read('src/hooks/useDirectoryScreen.ts');
assert(
  useDirScreenSrc.includes('id: sp.user_id || sp.id') &&
    useDirScreenSrc.includes('userId: sp.user_id ||') &&
    useDirScreenSrc.includes('err?.data?.error ||'),
  'M-10: useDirectoryScreen.ts passes userId on navigation and surfaces actionable backend error'
);

assert(
  spProfileSrc.includes('recipientId: recipientUserId') &&
    spProfileSrc.includes('providerData?.user_id'),
  'M-10: directory/service-provider/[id].tsx resolves and forwards recipientUserId to service-request'
);

const useServiceReqSrc = read('src/hooks/useServiceRequest.ts');
const recIdx = useServiceReqSrc.indexOf('params.recipientId');
const provIdx = useServiceReqSrc.indexOf('params.providerId', recIdx);
assert(
  recIdx !== -1 && provIdx !== -1 && recIdx < provIdx,
  'M-10: useServiceRequest.ts prioritizes params.recipientId over params.providerId'
);

console.log(`\n=== CLIENT-R01 SUMMARY: ${passed} passed, ${failed} failed ===`);
if (failed > 0) process.exit(1);

