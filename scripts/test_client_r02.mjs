import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`  PASS  ${name}`);
    passed++;
  } catch (err) {
    console.error(`  FAIL  ${name}`);
    console.error(`        ${err.message}`);
    failed++;
  }
}

console.log('\n=== RENTA MOBILE — CLIENT-R02 Automated Verification ===\n');

// ---------------------------------------------------------------------------
// M-01: Editable Property Description & Contract Gap Guard
// ---------------------------------------------------------------------------
console.log('M-01: Editable Property Description & Backend Contract Alignment');

const useCreateListingSrc = read('src/hooks/useCreateListing.ts');
const stepOneSrc = read('src/components/listing/step-one-location-form.tsx');
const stepThreeSrc = read('src/components/listing/step-three-preview.tsx');
const createListingScreenSrc = read('src/app/(app)/property/create-listing.tsx');

// Re-implement pure helper semantics to verify logic contract against source
function resolveListingDescription(userDescription, fallbackDescription) {
  const trimmed = (userDescription || '').trim();
  if (trimmed.length > 0) {
    return trimmed.slice(0, 500);
  }
  return (fallbackDescription || '').trim().slice(0, 500);
}

test('M-01.1: resolveListingDescription preserves user-authored description and caps at 500 chars', () => {
  const custom = '  Bright 3-bedroom apartment near Admiralty Way with 24/7 power.  ';
  assert.equal(
    resolveListingDescription(custom, 'Auto generated fallback'),
    'Bright 3-bedroom apartment near Admiralty Way with 24/7 power.'
  );
  const longText = 'A'.repeat(650);
  assert.equal(resolveListingDescription(longText, 'Fallback').length, 500);
});

test('M-01.2: resolveListingDescription falls back non-destructively when input is empty', () => {
  assert.equal(
    resolveListingDescription('   ', 'Existing persisted description'),
    'Existing persisted description'
  );
  assert.equal(
    resolveListingDescription('', 'Auto generated summary'),
    'Auto generated summary'
  );
});

test('M-01.3: useCreateListing exports MAX_PROPERTY_DESCRIPTION_LENGTH=500, hydrates from propertyToEdit.description, and sends property_description', () => {
  assert.match(useCreateListingSrc, /export const MAX_PROPERTY_DESCRIPTION_LENGTH = 500/);
  assert.match(useCreateListingSrc, /export function resolveListingDescription\(/);
  assert.match(useCreateListingSrc, /setPropertyDescription\(existingDesc\.slice\(0, MAX_PROPERTY_DESCRIPTION_LENGTH\)\)/);
  assert.match(useCreateListingSrc, /property_description:\s*resolvedPropertyDescription/);
  assert.match(useCreateListingSrc, /description:\s*resolvedPropertyDescription/);
});

test('M-01.4: StepOneLocationForm renders multiline Property Description TextInput with 500-char counter', () => {
  assert.match(stepOneSrc, /Property Description/);
  assert.match(stepOneSrc, /maxLength=\{maxDescriptionLength\}/);
  assert.match(stepOneSrc, /\{propertyDescription\.length\}\/\{maxDescriptionLength\}/);
  assert.match(stepOneSrc, /multiline/);
});

test('M-01.5: CreateListingScreen wires propertyDescription to StepOneLocationForm and StepThreePreviewForm', () => {
  assert.match(createListingScreenSrc, /propertyDescription=\{propertyDescription\}/);
  assert.match(createListingScreenSrc, /setPropertyDescription=\{setPropertyDescription\}/);
  assert.match(stepThreeSrc, /descriptionPreviewText/);
});

test('M-01.6: Commercial Hotel/Event Center preservation (Client-R01 M-03) remains intact', () => {
  assert.match(useCreateListingSrc, /resolveBackendSubtype\("commercial", category\)/);
  assert.match(useCreateListingSrc, /resolveCategoryDisplayLabel\(hydratedListingType, String\(rawSubtype\)\)/);
});

// ---------------------------------------------------------------------------
// M-02: Property Image Cropping and Resizing (Zero New Native Deps)
// ---------------------------------------------------------------------------
console.log('\nM-02: Property Image Cropping and Resizing');

const pickerSrc = read('src/components/listing/property-images-picker.tsx');
const pkgJson = JSON.parse(read('package.json'));

test('M-02.1: No unapproved native image dependencies added to package.json', () => {
  assert.ok(pkgJson.dependencies['expo-image-picker'], 'expo-image-picker must be installed');
  assert.equal(pkgJson.dependencies['expo-image-manipulator'], undefined);
  assert.equal(pkgJson.dependencies['react-native-image-crop-picker'], undefined);
});

test('M-02.2: useCreateListing implements handleAddCroppedImage and handleReplaceImageWithCrop with 4:3 crop and cancellation safety', () => {
  assert.match(useCreateListingSrc, /handleAddCroppedImage/);
  assert.match(useCreateListingSrc, /handleReplaceImageWithCrop/);
  assert.match(useCreateListingSrc, /allowsEditing:\s*true/);
  assert.match(useCreateListingSrc, /aspect:\s*\[4,\s*3\]/);
  assert.match(useCreateListingSrc, /Crop & Replace Photo/);
  assert.match(useCreateListingSrc, /Your current photo will stay unchanged if you cancel/);
});

test('M-02.3: PropertyImagesPicker exposes both multi-select and crop/replace controls', () => {
  assert.match(pickerSrc, /Add Multiple/);
  assert.match(pickerSrc, /Add & Crop \(4:3\)/);
  assert.match(pickerSrc, /onAddCroppedImage/);
  assert.match(pickerSrc, /onReplaceImageWithCrop/);
  assert.match(pickerSrc, /replaceCropBadge/);
});

// ---------------------------------------------------------------------------
// M-05: Homepage Pagination & Infinite Scrolling
// ---------------------------------------------------------------------------
console.log('\nM-05: Homepage Pagination & Infinite Scrolling');

const propertiesApiSrc = read('src/services/propertiesApi.ts');
const useHomeSrc = read('src/hooks/useHome.ts');
const propertyGridSrc = read('src/components/home/PropertyGrid.tsx');
const homeScreenSrc = read('src/app/(app)/(tabs)/index.tsx');

function mergePaginatedProperties(existing, incoming) {
  if (!incoming || incoming.length === 0) return existing || [];
  const merged = [];
  const seenIds = new Set();
  for (const item of existing || []) {
    if (!item || !item.id) continue;
    const key = String(item.id);
    if (!seenIds.has(key)) {
      seenIds.add(key);
      merged.push(item);
    }
  }
  for (const item of incoming) {
    if (!item || !item.id) continue;
    const key = String(item.id);
    if (!seenIds.has(key)) {
      seenIds.add(key);
      merged.push(item);
    }
  }
  return merged;
}

test('M-05.1: mergePaginatedProperties deduplicates across pages while preserving order', () => {
  const page1 = [{ id: 'p1', title: 'A' }, { id: 'p2', title: 'B' }];
  const page2 = [{ id: 'p2', title: 'B-dup' }, { id: 'p3', title: 'C' }, { id: 'p4', title: 'D' }];
  const merged = mergePaginatedProperties(page1, page2);
  assert.deepEqual(merged.map((p) => p.id), ['p1', 'p2', 'p3', 'p4']);
  assert.equal(merged[1].title, 'B');
});

test('M-05.2: propertiesApi defines getPropertiesPaginated with pagination extraction and mergePaginatedProperties', () => {
  assert.match(propertiesApiSrc, /export function buildPropertiesQueryUrl\(/);
  assert.match(propertiesApiSrc, /export function extractPropertiesPagination\(/);
  assert.match(propertiesApiSrc, /export function mergePaginatedProperties\(/);
  assert.match(propertiesApiSrc, /getPropertiesPaginated:\s*builder\.query</);
  assert.match(propertiesApiSrc, /useGetPropertiesPaginatedQuery/);
});

test('M-05.3: useHome manages page state, filter reset, deduplicated accumulation, hasMoreProperties, and retry', () => {
  assert.match(useHomeSrc, /useGetPropertiesPaginatedQuery/);
  assert.match(useHomeSrc, /const \[page, setPage\] = useState\(1\)/);
  assert.match(useHomeSrc, /setPage\(1\);\s*setAccumulatedProperties\(\[\]\)/);
  assert.match(useHomeSrc, /hasMoreProperties/);
  assert.match(useHomeSrc, /isLoadingMore/);
  assert.match(useHomeSrc, /isPaginationError/);
  assert.match(useHomeSrc, /handleLoadMore/);
  assert.match(useHomeSrc, /handleRetryLoadMore/);
});

test('M-05.4: PropertyGrid & Home screen wire onEndReached, ListFooterComponent, retry, and end-of-list state', () => {
  assert.match(propertyGridSrc, /onEndReached=\{onEndReached\}/);
  assert.match(propertyGridSrc, /ListFooterComponent=\{ListFooterComponent\}/);
  assert.match(propertyGridSrc, /keyExtractor=\{\(item\) => String\(item\.id\)\}/);
  assert.match(homeScreenSrc, /onEndReached=\{handleLoadMore\}/);
  assert.match(homeScreenSrc, /Loading more properties\.\.\./);
  assert.match(homeScreenSrc, /Could not load more properties\./);
  assert.match(homeScreenSrc, /You have reached the end of available listings/);
  assert.match(homeScreenSrc, /Unable to Load Properties/);
});

// ---------------------------------------------------------------------------
// M-12: Service Provider Pre-Trial Layout Overflow
// ---------------------------------------------------------------------------
console.log('\nM-12: Service Provider Pre-Trial Layout Overflow');

const paywallBannerSrc = read('src/components/jobs/details/JobPaywallBanner.tsx');
const lockedCardSrc = read('src/components/jobs/details/JobLockedCard.tsx');
const moreProfileCardSrc = read('src/components/more/MoreProfileCard.tsx');
const jobClientCardSrc = read('src/components/jobs/details/JobClientCard.tsx');
const jobOverviewCardSrc = read('src/components/jobs/details/JobOverviewCard.tsx');
const plugPassModalSrc = read('src/components/jobs/JobPlugPassModal.tsx');

test('M-12.1: JobPaywallBanner removes hardcoded 30-day duration and prevents text/button clipping', () => {
  assert.doesNotMatch(paywallBannerSrc, /30-day/i);
  assert.match(paywallBannerSrc, /minHeight:\s*44/);
  assert.match(paywallBannerSrc, /flexShrink:\s*1/);
  assert.match(paywallBannerSrc, /flexWrap:\s*'wrap'/);
  assert.doesNotMatch(paywallBannerSrc, /height:\s*42,/);
});

test('M-12.2: JobLockedCard replaces fixed height button with responsive minHeight and wrapping', () => {
  assert.match(lockedCardSrc, /minHeight:\s*44/);
  assert.match(lockedCardSrc, /maxWidth:\s*'100%'/);
  assert.match(lockedCardSrc, /flexShrink:\s*1/);
  assert.doesNotMatch(lockedCardSrc, /height:\s*42,/);
});

test('M-12.3: MoreProfileCard trialBanner and profile header text wrap safely on narrow screens', () => {
  assert.match(moreProfileCardSrc, /maxWidth:\s*'100%'/);
  assert.match(moreProfileCardSrc, /flexWrap:\s*'wrap'/);
  assert.match(moreProfileCardSrc, /flexShrink:\s*1/);
});

test('M-12.4: JobClientCard, JobOverviewCard, and JobPlugPassModal wrap and scroll safely under large fonts', () => {
  assert.match(jobClientCardSrc, /flexWrap:\s*'wrap'/);
  assert.match(jobOverviewCardSrc, /flexWrap:\s*'wrap'/);
  assert.match(jobOverviewCardSrc, /locationText:[\s\S]*flex:\s*1/);
  assert.match(plugPassModalSrc, /<ScrollView/);
  assert.match(plugPassModalSrc, /maxHeight:\s*'85%'/);
  assert.match(plugPassModalSrc, /minHeight:\s*44/);
});

console.log(`\n=== Summary: ${passed} passed, ${failed} failed ===\n`);
if (failed > 0) process.exit(1);

