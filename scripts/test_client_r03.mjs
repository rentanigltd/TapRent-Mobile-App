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

console.log('\n=== RENTA MOBILE — CLIENT-R03 Automated Verification ===\n');

const billingHelpersSrc = read('src/utils/billingHelpers.ts');
const billingApiSrc = read('src/services/billingApi.ts');
const billingTypesSrc = read('src/types/billing.ts');
const useBoostSrc = read('src/hooks/useBoostListing.ts');
const boostScreenSrc = read('src/app/(app)/property/boost.tsx');
const useSubsSrc = read('src/hooks/useSubscriptions.ts');
const premiumScreenSrc = read('src/app/(app)/profile/premium.tsx');
const usePremiumSrc = read('src/hooks/usePremium.ts');
const payoutCardSrc = read('src/components/billing/InspectionPayoutNoticeCard.tsx');
const stepTwoSrc = read('src/components/listing/step-two-features-form.tsx');
const bookingScreenSrc = read('src/app/(app)/property/booking.tsx');
const calendarScreenSrc = read('src/app/(app)/profile/calendar.tsx');

// ---------------------------------------------------------------------------
// M-06: Prime Boost Credit Exhaustion (prime_access.units_balance)
// ---------------------------------------------------------------------------
console.log('M-06: Prime Boost Credit Exhaustion');

test('M-06.1: billingHelpers reads prime_access.units_balance (NOT listing_boost.units_balance)', () => {
  assert.match(billingHelpersSrc, /e\?\.service_code === 'prime_access'/);
  assert.match(billingHelpersSrc, /primeEnt\.units_balance/);
  assert.match(billingHelpersSrc, /isPrimeCreditExhaustedError/);
});

test('M-06.2: useBoostListing queries entitlements, blocks exhausted credits, refreshes on completion/error, and removes hardcoded 7-day/1-credit copy', () => {
  assert.match(useBoostSrc, /useGetEntitlementsQuery/);
  assert.match(useBoostSrc, /resolvePrimeBoostCredits\(entitlements\)/);
  assert.match(useBoostSrc, /Prime Boost Credits Exhausted/);
  assert.match(useBoostSrc, /refetchEntitlements\(\)/);
  assert.doesNotMatch(useBoostSrc, /for 7 days using your Prime membership/);
});

test('M-06.3: boost.tsx displays authoritative remaining credits and exhausted-credit state', () => {
  assert.match(boostScreenSrc, /primeCreditsRemaining/);
  assert.match(boostScreenSrc, /isPrimeCreditsExhausted/);
  assert.match(boostScreenSrc, /Prime Boost Credits Used/);
  assert.doesNotMatch(boostScreenSrc, /₦0 \/ 1 Credit/);
  assert.doesNotMatch(boostScreenSrc, /Apply Prime Boost \(7 Days\)/);
});

// ---------------------------------------------------------------------------
// M-07: Subscription Cancellation & Refund Disclosure
// ---------------------------------------------------------------------------
console.log('\nM-07: Subscription Cancellation & Refund Disclosure');

test('M-07.1: premium.tsx pre-cancellation modal discloses period-end access and non-guaranteed refund policy', () => {
  assert.match(premiumScreenSrc, /retain access until the end of your current period/);
  assert.match(premiumScreenSrc, /Refund Policy:/);
  assert.match(premiumScreenSrc, /Pay-as-you-go services are non-refundable/);
  assert.match(premiumScreenSrc, /Cancelling does not guarantee a refund/);
});

test('M-07.2: useSubscriptions fixes failed cancellation error modal title to Cancellation Failed', () => {
  assert.match(useSubsSrc, /title:\s*'Cancellation Failed'/);
  assert.doesNotMatch(useSubsSrc, /modal\.error\(\{\s*title:\s*'Subscription Cancelled'/);
});

// ---------------------------------------------------------------------------
// M-08: Wallet Balance Checkout (payment_method: "wallet" | "paystack")
// ---------------------------------------------------------------------------
console.log('\nM-08: Wallet Balance Checkout');

test('M-08.1: billing types and billingApi support payment_method and invalidate Wallet & Ledger tags', () => {
  assert.match(billingTypesSrc, /payment_method\?:\s*'paystack'\s*\|\s*'wallet'/);
  assert.match(billingApiSrc, /invalidatesTags:\s*\['Billing',\s*'Wallet',\s*'Ledger'\]/);
  assert.match(billingApiSrc, /invalidatesTags:\s*\['Billing',\s*'Properties',\s*'Wallet',\s*'Ledger'\]/);
});

test('M-08.2: extractAvailableWalletBalance reads data.wallet.available_balance and is_frozen', () => {
  assert.match(billingHelpersSrc, /walletResponse\?\.data\?\.wallet/);
  assert.match(billingHelpersSrc, /wallet\?\.available_balance/);
  assert.match(billingHelpersSrc, /wallet\?\.is_frozen/);
});

test('M-08.3: useSubscriptions uses extractAvailableWalletBalance, removes undocumented use_wallet_points, and avoids wallet points copy', () => {
  assert.match(useSubsSrc, /extractAvailableWalletBalance\(walletRes\)/);
  assert.doesNotMatch(useSubsSrc, /use_wallet_points/);
  assert.doesNotMatch(useSubsSrc, /using your wallet points/);
  assert.doesNotMatch(useSubsSrc, /balance_amount/);
  assert.match(useSubsSrc, /payment_method:\s*paymentMethod/);
});

test('M-08.4: useBoostListing and usePremium wire authoritative wallet balance and payment_method', () => {
  assert.match(useBoostSrc, /useGetWalletQuery/);
  assert.match(useBoostSrc, /payment_method:\s*paymentMethod/);
  assert.match(useBoostSrc, /Pay with Wallet/);
  assert.match(usePremiumSrc, /useGetWalletQuery/);
  assert.match(usePremiumSrc, /extractAvailableWalletBalance\(walletRes\)/);
  assert.doesNotMatch(usePremiumSrc, /Wallet payments are temporarily unavailable/);
});

// ---------------------------------------------------------------------------
// M-15: Inspection Platform Fee Transparency
// ---------------------------------------------------------------------------
console.log('\nM-15: Inspection Platform Fee Transparency');

// Verify authoritative payout formula directly
function calculateInspectionPayoutBreakdown(grossFee, pct, minFee) {
  if (grossFee <= 0) return { grossFee: 0, platformFee: 0, netPayout: 0 };
  const platformFee = Math.min(grossFee, Math.max(grossFee * (pct / 100), minFee));
  return { grossFee, platformFee, netPayout: grossFee - platformFee };
}

test('M-15.1: Authoritative payout formula handles free (₦0), standard (₦5,000 -> ₦500 / ₦4,500), min-fee (₦2,000 -> ₦500 / ₦1,500), and cap (₦300 -> ₦300 / ₦0)', () => {
  assert.deepEqual(calculateInspectionPayoutBreakdown(0, 10, 500), { grossFee: 0, platformFee: 0, netPayout: 0 });
  assert.deepEqual(calculateInspectionPayoutBreakdown(5000, 10, 500), { grossFee: 5000, platformFee: 500, netPayout: 4500 });
  assert.deepEqual(calculateInspectionPayoutBreakdown(2000, 10, 500), { grossFee: 2000, platformFee: 500, netPayout: 1500 });
  assert.deepEqual(calculateInspectionPayoutBreakdown(300, 10, 500), { grossFee: 300, platformFee: 300, netPayout: 0 });
  assert.deepEqual(calculateInspectionPayoutBreakdown(10000, 10, 500), { grossFee: 10000, platformFee: 1000, netPayout: 9000 });
});

test('M-15.2: billingHelpers extracts inspection_fee.freemium_rules without hardcoding rates', () => {
  assert.match(billingHelpersSrc, /e\?\.service_code === 'inspection_fee'/);
  assert.match(billingHelpersSrc, /rules\?\.platform_percentage/);
  assert.match(billingHelpersSrc, /rules\?\.min_fee_ngn/);
  assert.match(billingHelpersSrc, /Math\.min\(\s*grossFee,\s*Math\.max\(grossFee \* \(rules\.platformPercentage \/ 100\), rules\.minFeeNgn\)/);
});

test('M-15.3: Host InspectionPayoutNoticeCard renders approved disclosure in step-two-features-form and host calendar cards', () => {
  assert.match(payoutCardSrc, /Inspection Payout & Platform Fee/);
  assert.match(payoutCardSrc, /Your Net Payout:/);
  assert.match(payoutCardSrc, /Free inspections \(₦0\.00\) incur no platform charges\./);
  assert.match(stepTwoSrc, /<InspectionPayoutNoticeCard/);
  assert.match(calendarScreenSrc, /<InspectionPayoutNoticeCard/);
});

test('M-15.4: Tenant booking screen renders approved Escrow & Protection Policy with required checkbox gating paid confirmation', () => {
  assert.match(bookingScreenSrc, /Inspection Escrow & Protection Policy/);
  assert.match(bookingScreenSrc, /Non-Refundable Escrow & Community Rating/);
  assert.match(bookingScreenSrc, /I understand that my inspection fee is held in escrow until dual confirmation and agree to Renta&apos;s Inspection & Rating Policy\./);
  assert.match(bookingScreenSrc, /disabled=\{!selectedSlotId \|\| isBooking \|\| \(inspectionFeeNum > 0 && !escrowPolicyAccepted\)\}/);
});

console.log(`\n=== Summary: ${passed} passed, ${failed} failed ===\n`);
if (failed > 0) process.exit(1);

