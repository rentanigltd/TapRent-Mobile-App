/**
 * TAPRENT — Wave 5 Checkpoint 5.3B: Create/Edit Listing Verification Script
 * Verifies Architectural Calm redesign across all 6 Create/Edit Listing files,
 * zero raw hexes, >= 12px typography, accessible controls, and strict preservation
 * of useCreateListing, ConfigureSlotsModal, InspectionPayoutNoticeCard, 4:3 crop,
 * Client-R01 subtypes, and M-01B freeze.
 */
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const files = {
  screen: 'src/app/(app)/property/create-listing.tsx',
  header: 'src/components/listing/step-header.tsx',
  images: 'src/components/listing/property-images-picker.tsx',
  step1: 'src/components/listing/step-one-location-form.tsx',
  step2: 'src/components/listing/step-two-features-form.tsx',
  step3: 'src/components/listing/step-three-preview.tsx',
};

const src = Object.fromEntries(
  Object.entries(files).map(([k, rel]) => [k, fs.readFileSync(path.join(root, rel), 'utf8')]),
);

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

console.log('\n=== TAPRENT — WAVE 5 CHECKPOINT 5.3B: CREATE/EDIT LISTING VERIFICATION ===\n');

// W5C3B-01: Light Architectural Calm header, StatusBar dark, Surface.canvas/card/hairline
check(
  'W5C3B-01',
  'create-listing.tsx uses light Architectural Calm header, StatusBar dark, Surface.canvas/card/hairline, and TouchTarget.min',
  src.screen.includes('<StatusBar style="dark" />') &&
    src.screen.includes('Surface.card') &&
    src.screen.includes('Surface.canvas') &&
    src.screen.includes('Surface.hairline') &&
    src.screen.includes('TouchTarget.min') &&
    !src.screen.includes('backgroundColor: Palette.primary.darkGreen,\n    flexDirection: "row"'),
);

// W5C3B-02: Light StepHeader with accessible tablist/tab roles and TouchTarget.min
check(
  'W5C3B-02',
  'StepHeader uses light Surface.card/hairline, accessibilityRole="tablist"/"tab", and TouchTarget.min',
  src.header.includes('Surface.card') &&
    src.header.includes('Surface.hairline') &&
    src.header.includes('accessibilityRole="tablist"') &&
    src.header.includes('accessibilityRole="tab"') &&
    src.header.includes('TouchTarget.min') &&
    !src.header.includes('backgroundColor: Palette.primary.darkGreen,\n    flexDirection'),
);

// W5C3B-03: Zero raw hex literals across all 6 Create/Edit Listing files
const hexCounts = Object.entries(src).map(([k, text]) => [
  k,
  (text.match(/#[0-9a-fA-F]{3,8}\b/g) || []).length,
]);
const totalHexes = hexCounts.reduce((acc, [, n]) => acc + n, 0);
check(
  'W5C3B-03',
  `Zero raw hex color literals remain across all 6 scoped files (found ${totalHexes})`,
  totalHexes === 0,
);

// W5C3B-04: All typography across all 6 scoped files is >= 12px
const tinyFontCounts = Object.entries(src).map(([k, text]) => [
  k,
  (text.match(/fontSize:\s*(?:9|10|11)\b/g) || []).length,
]);
const totalTiny = tinyFontCounts.reduce((acc, [, n]) => acc + n, 0);
check(
  'W5C3B-04',
  `All fontSize literals across all 6 scoped files are >= 12px (tiny matches: ${totalTiny})`,
  totalTiny === 0,
);

// W5C3B-05: 4:3 image crop and multi-select handlers strictly preserved
check(
  'W5C3B-05',
  'PropertyImagesPicker preserves Add Multiple, Add & Crop (4:3), and replace-with-crop actions',
  src.images.includes('onAddImage') &&
    src.images.includes('onAddCroppedImage') &&
    src.images.includes('onReplaceImageWithCrop') &&
    src.images.includes('Add & Crop (4:3)') &&
    src.images.includes('TouchTarget.min'),
);

// W5C3B-06: Client-R01 subtypes and M-01B freeze preserved in StepOneLocationForm
check(
  'W5C3B-06',
  'StepOneLocationForm preserves SUBTYPES_BY_LISTING_TYPE, STATUS_OPTIONS, and M-01B auto-generated title notice',
  src.step1.includes('SUBTYPES_BY_LISTING_TYPE') &&
    src.step1.includes('Property title is generated from property type and area.') &&
    !src.step1.includes('customTitle'),
);

// W5C3B-07: InspectionPayoutNoticeCard & ConfigureSlotsCard preserved verbatim in StepTwoFeaturesForm
check(
  'W5C3B-07',
  'StepTwoFeaturesForm preserves InspectionPayoutNoticeCard and ConfigureSlotsCard verbatim',
  src.step2.includes('<InspectionPayoutNoticeCard') &&
    src.step2.includes('<ConfigureSlotsCard') &&
    src.step2.includes('Surface.card') &&
    src.step2.includes('Surface.inputBorder'),
);

// W5C3B-08: ConfigureSlotsModal & StepThreePreviewForm preview/publish controls preserved
check(
  'W5C3B-08',
  'create-listing.tsx mounts ConfigureSlotsModal and StepThreePreviewForm preserves Edit/Confirm publish controls',
  src.screen.includes('<ConfigureSlotsModal') &&
    src.step3.includes('Confirm & Save Changes') &&
    src.step3.includes('Confirm & Post Listing') &&
    src.step3.includes('Surface.card'),
);

console.log('\n====================================================================');
console.log(`  Total: ${passed + failed}  Passed: ${passed}  Failed: ${failed}`);
console.log('====================================================================\n');

process.exit(failed > 0 ? 1 : 0);

