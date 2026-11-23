import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve('.');
const read = (rel) => fs.readFileSync(path.resolve(ROOT, rel), 'utf8');

let passed = 0;
let failed = 0;

function check(id, title, fn) {
  try {
    fn();
    console.log(`  PASS  ${id}: ${title}`);
    passed++;
  } catch (err) {
    console.error(`  FAIL  ${id}: ${title}`);
    console.error(`        ${err.message}`);
    failed++;
  }
}

const premiumSrc = read('src/app/(app)/profile/premium.tsx');
const boostSrc = read('src/app/(app)/property/boost.tsx');
const summaryCardSrc = read('src/components/wallet/SubscriptionSummaryCard.tsx');
const entitlementCardSrc = read('src/components/wallet/EntitlementCard.tsx');
const planCardSrc = read('src/components/wallet/PlanCard.tsx');
const filterChipsSrc = read('src/components/wallet/CategoryFilterChips.tsx');
const boostPkgCardSrc = read('src/components/property/boost/BoostPackageCard.tsx');
const useSubsSrc = read('src/hooks/useSubscriptions.ts');
const useBoostSrc = read('src/hooks/useBoostListing.ts');

console.log('\n=== RENTA MOBILE — WAVE 3 CHECKPOINT 4: PREMIUM & BOOST VERIFICATION ===\n');

// ── Premium tests (1–10)
check('W3C4-01', 'Premium uses Architectural Calm light header, Surface tokens, and StatusBar dark', () => {
  assert.ok(premiumSrc.includes('Surface.card') && premiumSrc.includes('Surface.canvas'));
  assert.ok(premiumSrc.includes('Surface.hairline'));
  assert.ok(premiumSrc.includes('<StatusBar style="dark" />'));
  assert.ok(!premiumSrc.includes('Palette.primary.darkGreen'));
});

check('W3C4-02', 'Premium preserves back navigation, SafeAreaView top edge, and 44pt back target', () => {
  assert.ok(premiumSrc.includes("edges={['top']}"));
  assert.ok(premiumSrc.includes('onPress={() => router.back()}'));
  assert.ok(premiumSrc.includes('accessibilityLabel="Go back"'));
  assert.ok(premiumSrc.includes('minWidth: TouchTarget.min'));
});

check('W3C4-03', 'SubscriptionSummaryCard retains backend activeCount, totalServicesCount, and accountType', () => {
  assert.ok(summaryCardSrc.includes('activeCount') && summaryCardSrc.includes('totalServicesCount'));
  assert.ok(summaryCardSrc.includes('accountType'));
  assert.ok(summaryCardSrc.includes('Surface.card') && summaryCardSrc.includes('TouchTarget.min'));
});

check('W3C4-04', 'Period-end cancellation disclosure remains verbatim and accurate', () => {
  assert.ok(premiumSrc.includes('retain access until the end of your current period'));
  assert.ok(premiumSrc.includes('Cancelling does not guarantee a refund'));
  assert.ok(premiumSrc.includes('handleCancelSubscription(sub.id)'));
});

check('W3C4-05', 'Entitlement service codes map to human-readable labels instead of raw snake_case', () => {
  assert.ok(entitlementCardSrc.includes('formatEntitlementServiceLabel'));
  assert.ok(entitlementCardSrc.includes("prime_access:") && entitlementCardSrc.includes("match_alerts:"));
  assert.ok(!entitlementCardSrc.includes('{item.service_code}</Text>'), 'Must not render raw snake_case service_code directly');
});

check('W3C4-06', 'Unknown service codes resolve to safe fallback label without inventing capabilities', () => {
  assert.ok(entitlementCardSrc.includes("return 'Platform Service'"));
  assert.ok(entitlementCardSrc.includes("label: 'Platform Service'"));
});

check('W3C4-07', 'CategoryFilterChips preserves role filtering, selection state, and 44pt touch targets', () => {
  assert.ok(filterChipsSrc.includes('minHeight: TouchTarget.min'));
  assert.ok(filterChipsSrc.includes('accessibilityRole="tab"'));
  assert.ok(filterChipsSrc.includes('onSelectCategory(chip.code)'));
});

check('W3C4-08', 'PlanCard meets 44pt touch target, responsive price scaling, and checkout action', () => {
  assert.ok(planCardSrc.includes('TouchTarget.min'));
  assert.ok(planCardSrc.includes('adjustsFontSizeToFit'));
  assert.ok(planCardSrc.includes('onCheckout(plan)'));
});

check('W3C4-09', 'Premium distinguishes loading, empty, and error states for entitlements, subscriptions, and catalog', () => {
  assert.ok(premiumSrc.includes('isEntitlementsLoading'));
  assert.ok(premiumSrc.includes('isEntitlementsError && entitlements.length === 0'));
  assert.ok(premiumSrc.includes('isSubscriptionsError && subscriptions.length === 0'));
  assert.ok(premiumSrc.includes('isCatalogError && filteredPlans.length === 0'));
  assert.ok(premiumSrc.includes("from '@/components/ui/empty-state'"));
});

check('W3C4-10', 'Premium failed API requests expose functional Retry actions reusing RTK Query refetch', () => {
  assert.ok(premiumSrc.includes('refetchEntitlements()'));
  assert.ok(premiumSrc.includes('refetchSubscriptions()'));
  assert.ok(premiumSrc.includes('refetchCatalog()'));
});

// ── Boost tests (11–22)
check('W3C4-11', 'Boost uses Architectural Calm light header, Surface tokens, and StatusBar dark', () => {
  assert.ok(boostSrc.includes('Surface.card') && boostSrc.includes('Surface.canvas'));
  assert.ok(boostSrc.includes('Surface.hairline'));
  assert.ok(boostSrc.includes('<StatusBar style="dark" />'));
  assert.ok(!boostSrc.includes('Palette.primary.darkGreen'));
});

check('W3C4-12', 'Boost property selection picker remains functional', () => {
  assert.ok(boostSrc.includes('setIsPropertyPickerOpen(true)'));
  assert.ok(boostSrc.includes('setSelectedPropertyId(p.id)'));
});

check('W3C4-13', 'Boost clearly distinguishes selected vs unselected property state', () => {
  assert.ok(boostSrc.includes('propertySelectorBoxSelected'));
  assert.ok(boostSrc.includes('propertySelectorBoxUnselected'));
  assert.ok(boostSrc.includes('hasValidPropertySelection'));
});

check('W3C4-14', 'BoostPackageCard badge typography meets >= 11px readability floor (no 9px text)', () => {
  assert.ok(!boostPkgCardSrc.includes('fontSize: 9'), 'Must not use 9px badge font');
  assert.ok(boostPkgCardSrc.includes('fontSize: 11'));
});

check('W3C4-15', 'Boost package controls meet TouchTarget.min and radio accessibility semantics', () => {
  assert.ok(boostPkgCardSrc.includes('TouchTarget.min'));
  assert.ok(boostPkgCardSrc.includes('accessibilityRole="radio"'));
  assert.ok(boostPkgCardSrc.includes('accessibilityState={{ selected: isSelected }}'));
});

check('W3C4-16', 'Prime boost credits remain server-authoritative via resolvePrimeBoostCredits', () => {
  assert.ok(useBoostSrc.includes('resolvePrimeBoostCredits(entitlements)'));
  assert.ok(boostSrc.includes('primeCreditsRemaining'));
  assert.ok(boostSrc.includes('isPrimeCreditsExhausted'));
});

check('W3C4-17', 'Boost catalog errors render explicit error/retry state rather than empty state', () => {
  assert.ok(boostSrc.includes('isCatalogError && boostPackages.length === 0'));
  assert.ok(boostSrc.includes('Could Not Load Boost Packages'));
  assert.ok(boostSrc.includes('refetchCatalog()'));
});

check('W3C4-18', 'Boost property fetch errors render explicit error/retry state rather than empty state', () => {
  assert.ok(boostSrc.includes('isPropertiesError && myProperties.length === 0'));
  assert.ok(boostSrc.includes('Could Not Load Your Listings'));
  assert.ok(boostSrc.includes('refetchMyProperties()'));
});

check('W3C4-19', 'Boost pull-to-refresh uses existing RTK Query refetch functions', () => {
  assert.ok(boostSrc.includes('<RefreshControl'));
  assert.ok(boostSrc.includes('onRefresh={handleRefresh}'));
  assert.ok(useBoostSrc.includes('refetchMyProperties()'));
  assert.ok(useBoostSrc.includes('refetchCatalog()'));
  assert.ok(useBoostSrc.includes('refetchEntitlements()'));
  assert.ok(useBoostSrc.includes('refetchWallet()'));
});

check('W3C4-20', 'Boost handleRefresh does not initiate checkout or consume Prime credits', () => {
  const refreshBlock = useBoostSrc.slice(useBoostSrc.indexOf('const handleRefresh ='));
  const blockEnd = refreshBlock.indexOf('return {');
  const body = refreshBlock.slice(0, blockEnd);
  assert.ok(!body.includes('initiateBoostCheckout'), 'handleRefresh must never initiate checkout');
  assert.ok(!body.includes('boostPrimeListing'), 'handleRefresh must never consume Prime credits');
});

check('W3C4-21', 'Invalidated property selection after refresh explains state and disables checkout', () => {
  assert.ok(useBoostSrc.includes('const isSelectedPropertyInvalid = Boolean('));
  assert.ok(boostSrc.includes('isSelectedPropertyInvalid'));
  assert.ok(boostSrc.includes('disabled={!hasValidPropertySelection || isInitiatingCheckout}'));
});

check('W3C4-22', 'Valid property selections survive safe refreshes without being cleared', () => {
  const refreshBlock = useBoostSrc.slice(useBoostSrc.indexOf('const handleRefresh ='));
  const blockEnd = refreshBlock.indexOf('return {');
  const body = refreshBlock.slice(0, blockEnd);
  assert.ok(!body.includes('setSelectedPropertyId'), 'handleRefresh must not clear selectedPropertyId');
});

// ── Billing preservation (23–30)
check('W3C4-23', 'Existing Wallet/Paystack payment selection remains unchanged in useSubscriptions & useBoostListing', () => {
  assert.ok(useSubsSrc.includes("executeCheckout('wallet')") && useSubsSrc.includes("executeCheckout('paystack')"));
  assert.ok(useBoostSrc.includes('executeBoostCheckout("wallet")') && useBoostSrc.includes('executeBoostCheckout("paystack")'));
});

check('W3C4-24', 'Existing subscription checkout payload remains unchanged', () => {
  assert.ok(useSubsSrc.includes('payment_method: paymentMethod'));
  assert.ok(useSubsSrc.includes('plan_id: plan.id'));
});

check('W3C4-25', 'Existing boost checkout payload remains unchanged', () => {
  assert.ok(useBoostSrc.includes('property_id: selectedPropertyId'));
  assert.ok(useBoostSrc.includes('plan_id: activePkg.id'));
  assert.ok(useBoostSrc.includes('payment_method: paymentMethod'));
});

check('W3C4-26', 'Existing Prime credit rules remain unchanged', () => {
  assert.ok(useBoostSrc.includes('isPrimeCreditExhaustedError'));
  assert.ok(useBoostSrc.includes('boostPrimeListing(selectedPropertyId).unwrap()'));
});

check('W3C4-27', 'Existing period-end cancellation rules remain unchanged', () => {
  assert.ok(useSubsSrc.includes("title: 'Cancellation Failed'"));
  assert.ok(useSubsSrc.includes('cancelSubscription(payload).unwrap()'));
});

check('W3C4-28', 'Existing fallback pricing values (₦15,000 and ₦5,000) are preserved verbatim with RENTA branding', () => {
  assert.ok(useSubsSrc.includes('price: 15000') && useSubsSrc.includes('price_ngn: 15000'));
  assert.ok(useSubsSrc.includes('price: 5000') && useSubsSrc.includes('price_ngn: 5000'));
  assert.ok(useSubsSrc.includes('all RENTA features'));
  assert.ok(!useSubsSrc.includes('all TapRent features'));
});

check('W3C4-29', 'No premature payment-success UI is introduced and optional Wallet context is strictly read-only', () => {
  assert.ok(premiumSrc.includes('isWalletLoaded &&') && boostSrc.includes('isWalletLoaded &&'));
  assert.ok(!premiumSrc.includes('walletAvailableBalance -') && !boostSrc.includes('walletAvailableBalance -'));
});

check('W3C4-30', 'No unauthorized Group C features introduced in Premium or Boost', () => {
  const combined = premiumSrc + boostSrc + useSubsSrc + useBoostSrc;
  assert.ok(!/split[- ]payment/i.test(combined));
  assert.ok(!/promo[- ]code|coupon/i.test(combined));
});

// ── Cross-checkpoint regressions & exclusions (31–34)
check('W3C4-31', 'More navigation routes to Premium and Boost remain intact', () => {
  const moreHook = read('src/hooks/useMoreMenu.tsx');
  assert.ok(moreHook.includes("/(app)/profile/premium"));
  assert.ok(moreHook.includes("/(app)/property/boost"));
});

check('W3C4-32', 'Wallet header route to Premium remains intact', () => {
  const walletIndex = read('src/app/(app)/wallet/index.tsx');
  assert.ok(walletIndex.includes("router.push('/(app)/profile/premium')"));
});

check('W3C4-33', 'Messages tab remains untouched', () => {
  const diffFiles = execSync('git diff --name-only', { encoding: 'utf8' });
  assert.ok(!diffFiles.includes('src/app/(app)/(tabs)/message.tsx'));
  assert.ok(!diffFiles.includes('src/app/(app)/message/details.tsx'));
});

check('W3C4-34', 'Zero inspection payment source files were modified (strict exclusion)', () => {
  const diffFiles = execSync('git diff --name-only', { encoding: 'utf8' });
  assert.ok(!diffFiles.includes('usePropertyBooking.ts'), 'usePropertyBooking.ts must not be modified');
  assert.ok(!diffFiles.includes('useCalendar.ts'), 'useCalendar.ts must not be modified');
  assert.ok(!diffFiles.includes('PaystackCheckoutModal.tsx'), 'PaystackCheckoutModal.tsx must not be modified');
  assert.ok(!diffFiles.includes('inspectionApi.ts'), 'inspectionApi.ts must not be modified');
  assert.ok(!diffFiles.includes('booking.tsx'), 'booking.tsx must not be modified');
});

console.log('\n====================================================================');
console.log(`  Total: ${passed + failed}  Passed: ${passed}  Failed: ${failed}`);
console.log('====================================================================\n');

if (failed > 0) {
  process.exit(1);
}

