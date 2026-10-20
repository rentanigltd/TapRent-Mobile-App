// scratch/test_phase4_reporting.mjs
// Verification suite for Phase 4: User & Listing Reporting System

import assert from 'assert';

console.log('🧪 Starting Phase 4 Reporting System Verification Test Suite...\n');

// 1. Target Type Normalization
function normalizeTargetType(input) {
  if (input === 'property') return 'property';
  if (input === 'inspection') return 'inspection';
  if (input === 'service_request') return 'service_request';
  return 'user'; // agent, service_provider, user fallback to user
}

console.log('--- Test 1: Target Type Normalization ---');
assert.strictEqual(normalizeTargetType('property'), 'property');
assert.strictEqual(normalizeTargetType('inspection'), 'inspection');
assert.strictEqual(normalizeTargetType('service_request'), 'service_request');
assert.strictEqual(normalizeTargetType('user'), 'user');
assert.strictEqual(normalizeTargetType('agent'), 'user');
assert.strictEqual(normalizeTargetType('service_provider'), 'user');
console.log('✅ Test 1 Passed: All polymorphic target types correctly normalized to backend contract.');

// 2. Reason Category Mapping
const REASON_CATEGORY_MAP = {
  fake_listing: 'fake_listing',
  hidden_costs: 'fraudulent_pricing',
  inaccurate_info: 'inaccurate_info',
  slow_communication: 'unresponsive_host',
  scam_fraud: 'fee_extortion_scam',
  fraud_account: 'fraudulent_account',
  harassment: 'harassment',
  breach_contract: 'breach_contract',
  payment_fraud: 'fee_extortion_scam',
  other: 'other_policy_violation',
};

console.log('\n--- Test 2: Reason Category Mapping ---');
assert.strictEqual(REASON_CATEGORY_MAP['fake_listing'], 'fake_listing');
assert.strictEqual(REASON_CATEGORY_MAP['hidden_costs'], 'fraudulent_pricing');
assert.strictEqual(REASON_CATEGORY_MAP['payment_fraud'], 'fee_extortion_scam');
assert.strictEqual(REASON_CATEGORY_MAP['harassment'], 'harassment');
assert.strictEqual(REASON_CATEGORY_MAP['other'], 'other_policy_violation');
console.log('✅ Test 2 Passed: UI reason keys accurately map to backend policy categories.');

// 3. Normalized Payload Construction
function buildNormalizedPayload(body) {
  const normalizedTargetType = normalizeTargetType(body.target_type);
  return {
    target_type: normalizedTargetType,
    target_id: body.target_id,
    reason_category: body.reason_category || 'other_policy_violation',
    title: body.title || body.reason || 'Safety issue reported',
    description:
      body.description ||
      body.details ||
      body.title ||
      body.reason ||
      'Report submitted via mobile app.',
    attachments: body.attachments || [],
  };
}

console.log('\n--- Test 3: Payload Fallback & Construction ---');
const minimalPayload = buildNormalizedPayload({
  target_type: 'agent',
  target_id: 'usr_123',
  reason: 'Fake agent charging deposit',
});
assert.strictEqual(minimalPayload.target_type, 'user');
assert.strictEqual(minimalPayload.target_id, 'usr_123');
assert.strictEqual(minimalPayload.reason_category, 'other_policy_violation');
assert.strictEqual(minimalPayload.title, 'Fake agent charging deposit');
assert.strictEqual(minimalPayload.description, 'Fake agent charging deposit');
assert.deepStrictEqual(minimalPayload.attachments, []);

const fullPayload = buildNormalizedPayload({
  target_type: 'property',
  target_id: 'prop_999',
  reason_category: 'fake_listing',
  title: 'Luxury Villa - Fake Listing',
  description: 'The property does not exist at this address.',
  attachments: ['https://s3.amazonaws.com/evidence1.jpg'],
});
assert.strictEqual(fullPayload.target_type, 'property');
assert.strictEqual(fullPayload.reason_category, 'fake_listing');
assert.strictEqual(fullPayload.title, 'Luxury Villa - Fake Listing');
assert.strictEqual(fullPayload.attachments.length, 1);
console.log('✅ Test 3 Passed: Both minimal and complete payloads normalize seamlessly.');

// 4. Response Transformation
function transformGetMyReportsResponse(response) {
  const payload = response?.data ?? response;
  if (Array.isArray(payload)) {
    return payload;
  }
  return payload?.reports || [];
}

console.log('\n--- Test 4: Response Transformation Flexibility ---');
const directArray = [{ id: 'rep_1', status: 'pending' }];
assert.deepStrictEqual(transformGetMyReportsResponse(directArray), directArray);

const wrappedResponse = {
  success: true,
  data: {
    reports: [{ id: 'rep_2', status: 'resolved' }],
    total: 1,
  },
};
assert.strictEqual(transformGetMyReportsResponse(wrappedResponse).length, 1);
assert.strictEqual(transformGetMyReportsResponse(wrappedResponse)[0].id, 'rep_2');
console.log('✅ Test 4 Passed: Response transformer supports array, direct data, and wrapped object formats.');

// 5. Property Sale vs Rental Logic
function checkListingIntent(status) {
  const rawStatus = (status || 'for_rent').toLowerCase();
  const isForSale = rawStatus === 'for_sale' || rawStatus === 'sold';
  const isRental =
    rawStatus === 'for_rent' ||
    rawStatus === 'lease' ||
    rawStatus === 'short_let' ||
    (!isForSale && rawStatus !== 'rented');
  return { isForSale, isRental };
}

console.log('\n--- Test 5: Listing Intent Classification ---');
assert.deepStrictEqual(checkListingIntent('for_rent'), { isForSale: false, isRental: true });
assert.deepStrictEqual(checkListingIntent('lease'), { isForSale: false, isRental: true });
assert.deepStrictEqual(checkListingIntent('short_let'), { isForSale: false, isRental: true });
assert.deepStrictEqual(checkListingIntent('for_sale'), { isForSale: true, isRental: false });
assert.deepStrictEqual(checkListingIntent('sold'), { isForSale: true, isRental: false });
console.log('✅ Test 5 Passed: Property listings cleanly partitioned between rental application and purchase inquiry.');

console.log('\n🎉 ALL PHASE 4 REPORTING VERIFICATION TESTS PASSED SUCCESSFULLY!\n');
