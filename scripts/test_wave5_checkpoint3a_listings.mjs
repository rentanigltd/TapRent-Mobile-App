/**
 * TAPRENT — Wave 5 Checkpoint 5.3A: My Listings Verification Script
 * Verifies Architectural Calm redesign, design token usage, typography floor,
 * pull-to-refresh binding, query error/retry states, offline Redux fallback,
 * and strict preservation of listing actions & slot management.
 */
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const listingsPath = path.join(root, 'src/app/(app)/property/listings.tsx');
const hookPath = path.join(root, 'src/hooks/useListings.ts');

const listingsSrc = fs.readFileSync(listingsPath, 'utf8');
const hookSrc = fs.readFileSync(hookPath, 'utf8');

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

console.log('\n=== TAPRENT — WAVE 5 CHECKPOINT 5.3A: MY LISTINGS VERIFICATION ===\n');

// W5C3A-01: Architectural Calm light header, Surface tokens, StatusBar dark
check(
  'W5C3A-01',
  'My Listings uses light Architectural Calm header, Surface.canvas/card/hairline, Radii, and StatusBar dark',
  listingsSrc.includes('<StatusBar style="dark" />') &&
    listingsSrc.includes('Surface.canvas') &&
    listingsSrc.includes('Surface.card') &&
    listingsSrc.includes('Surface.hairline') &&
    listingsSrc.includes('Radii.') &&
    listingsSrc.includes('TouchTarget.min') &&
    !listingsSrc.includes('backgroundColor: Palette.primary.darkGreen,\n    paddingHorizontal') &&
    !listingsSrc.includes('style="light"'),
);

// W5C3A-02: Zero raw hex literals in listings.tsx
const rawHexMatches = listingsSrc.match(/#[0-9a-fA-F]{3,8}\b/g) || [];
check(
  'W5C3A-02',
  `Zero raw hex color literals remain in listings.tsx (found ${rawHexMatches.length})`,
  rawHexMatches.length === 0,
);

// W5C3A-03: Badge and meta typography raised to >= 12px (no fontSize: 10 or 11)
const tinyFontMatches = listingsSrc.match(/fontSize:\s*(?:9|10|11)\b/g) || [];
check(
  'W5C3A-03',
  `All typography in listings.tsx is >= 12px (tiny font matches: ${tinyFontMatches.length})`,
  tinyFontMatches.length === 0,
);

// W5C3A-04: useListings exposes isFetching and isError while preserving offline Redux fallback
check(
  'W5C3A-04',
  'useListings exposes isFetching and isError and preserves offline Redux owner_id fallback',
  hookSrc.includes('isFetching') &&
    hookSrc.includes('isError') &&
    hookSrc.includes('reduxProperties.filter((p) => p.owner_id === userId)') &&
    hookSrc.includes('apiProperties !== undefined'),
);

// W5C3A-05: Pull-to-refresh bound to isFetching && !isLoading (not hardcoded false)
check(
  'W5C3A-05',
  'RefreshControl refreshing is bound to isFetching && !isLoading (not hardcoded false)',
  listingsSrc.includes('refreshing={isFetching && !isLoading}') &&
    !listingsSrc.includes('refreshing={false}'),
);

// W5C3A-06: Query error & stale-cache Retry states wired cleanly
check(
  'W5C3A-06',
  'EmptyState variant="error" and stale-cache error banner with Retry/refetch are wired',
  listingsSrc.includes('isError && visibleProperties.length === 0') &&
    listingsSrc.includes('variant="error"') &&
    listingsSrc.includes('staleErrorBanner') &&
    listingsSrc.includes('onAction={() => refetch()}'),
);

// W5C3A-07: Existing listing actions & BatchInspectionSlotModal strictly preserved
check(
  'W5C3A-07',
  'Edit, Slots (BatchInspectionSlotModal), Boost, Revalidate, and Delete actions are preserved',
  listingsSrc.includes('handleEditProperty') &&
    listingsSrc.includes('handleOpenSlotModal') &&
    listingsSrc.includes('handleBoostListing') &&
    listingsSrc.includes('handleRevalidateProperty') &&
    listingsSrc.includes('handleDeleteProperty') &&
    listingsSrc.includes('BatchInspectionSlotModal'),
);

// W5C3A-08: Selection checkboxes preserved without fabricating bulk backend actions
check(
  'W5C3A-08',
  'Select All / per-item checkboxes preserved without inventing bulk backend mutations',
  listingsSrc.includes('handleToggleSelectAll') &&
    listingsSrc.includes('handleToggleSelectOne') &&
    !listingsSrc.includes('bulkDelete') &&
    !listingsSrc.includes('bulkRevalidate'),
);

console.log('\n====================================================================');
console.log(`  Total: ${passed + failed}  Passed: ${passed}  Failed: ${failed}`);
console.log('====================================================================\n');

process.exit(failed > 0 ? 1 : 0);

