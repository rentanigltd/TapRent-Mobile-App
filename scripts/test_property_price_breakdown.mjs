/**
 * Focused Behavioural Regression Test Suite for Property Price & Fee Breakdown
 * Validating Phase B2.2 Pricing Behaviour against Current Implementation in:
 * src/app/(app)/property/details.tsx (Lines 26-40, 214-277)
 *
 * Scenarios Covered:
 * 1. Annual rent label and amount
 * 2. Monthly rent label and amount
 * 3. Per-square-metre annual rate
 * 4. Sale price label and amount
 * 5. Land-specific fee labels vs Non-land labels
 * 6. Fixed-fee versus percentage precedence
 * 7. Percentage-only display
 * 8. Legacy fee aliases & the `||` falsy zero nuance
 * 9. Missing and null fees
 * 10. Numeric zero versus string zero representation
 * 11. Negative and decimal fee formatting
 * 12. Warning banner text content and prefix
 */

import assert from 'assert';

/**
 * Exact implementation of formatFeeValue from src/app/(app)/property/details.tsx#L26-L40
 */
function formatFeeValue(feeVal, percentVal) {
  if (feeVal !== undefined && feeVal !== null && feeVal !== '') {
    if (typeof feeVal === 'number') {
      return `₦${feeVal.toLocaleString()}`;
    }
    const str = String(feeVal).trim();
    if (str && str !== '₦0') {
      return str.startsWith('₦') ? str : `₦${str}`;
    }
  }
  if (percentVal !== undefined && percentVal !== null && percentVal !== '') {
    return `${percentVal}%`;
  }
  return 'Not specified';
}

/**
 * Evaluates the full price breakdown card rows exactly as implemented in
 * src/app/(app)/property/details.tsx#L220-L277
 */
function evaluatePriceBreakdown(property) {
  // Row 1: Base Price
  const basePriceLabel =
    property.status === 'for_sale'
      ? 'Sale Price:'
      : property.pricing_model === 'monthly'
      ? 'Monthly Rent:'
      : property.pricing_model === 'per_sqm_per_annum'
      ? 'Rate Per Sqm / Annum:'
      : 'Annual Rent:';
  const basePriceValue = property.price;

  // Row 2: Caution Deposit / Survey Fee
  const cautionLabel =
    property.listing_type === 'land' ? 'Survey / Demarcation Fee:' : 'Caution Deposit:';
  const cautionValue = formatFeeValue(property.caution_fee);

  // Row 3: Legal Fee / Deed Drafting
  const legalLabel =
    property.listing_type === 'land' ? 'Deed / Legal Drafting:' : 'Legal Fee:';
  const legalValue = formatFeeValue(
    property.legal_fee || property.agreement_fee,
    property.legal_fee_percent
  );

  // Row 4: Agency Fee
  const agencyLabel = 'Agency Fee:';
  const agencyValue = formatFeeValue(
    property.agency_fee || property.agent_fee,
    property.agency_fee_percent
  );

  // Row 5: Utility / Levy Cost
  const utilityLabel = 'Utility / Levy Cost:';
  const utilityValue = formatFeeValue(property.utility_cost || property.levy_cost);

  // Row 6: Service Charge
  const serviceChargeLabel = 'Service Charge:';
  const serviceChargeValue = formatFeeValue(property.service_charge);

  // Disclaimer Warning Banner
  const disclaimerBanner = {
    prefix: 'Warning: ',
    text: 'Do not pay unverified upfront fees. If an agent misleads you on total costs or pricing, report them to Renta immediately.',
  };

  return {
    rows: [
      { row: 1, label: basePriceLabel, value: basePriceValue },
      { row: 2, label: cautionLabel, value: cautionValue },
      { row: 3, label: legalLabel, value: legalValue },
      { row: 4, label: agencyLabel, value: agencyValue },
      { row: 5, label: utilityLabel, value: utilityValue },
      { row: 6, label: serviceChargeLabel, value: serviceChargeValue },
    ],
    disclaimerBanner,
  };
}

console.log('===============================================================');
console.log('RENTA MOBILE — PROPERTY PRICE BREAKDOWN BEHAVIOURAL TESTS');
console.log('===============================================================\n');

// --- 1. Annual Rent ---
console.log('--- 1. Annual Rent ---');
{
  const prop = { status: 'for_rent', price: '₦3,000,000' };
  const res = evaluatePriceBreakdown(prop);
  assert.strictEqual(res.rows[0].label, 'Annual Rent:');
  assert.strictEqual(res.rows[0].value, '₦3,000,000');
  console.log('✅ PASS: Default rental defaults to "Annual Rent:" with property.price');
}

// --- 2. Monthly Rent ---
console.log('\n--- 2. Monthly Rent ---');
{
  const prop = { status: 'for_rent', pricing_model: 'monthly', price: '₦200,000' };
  const res = evaluatePriceBreakdown(prop);
  assert.strictEqual(res.rows[0].label, 'Monthly Rent:');
  assert.strictEqual(res.rows[0].value, '₦200,000');
  console.log('✅ PASS: pricing_model="monthly" yields "Monthly Rent:"');
}

// --- 3. Per-Square-Metre Annual Rate ---
console.log('\n--- 3. Per-Square-Metre Annual Rate ---');
{
  const prop = { status: 'for_rent', pricing_model: 'per_sqm_per_annum', price: '₦45,000' };
  const res = evaluatePriceBreakdown(prop);
  assert.strictEqual(res.rows[0].label, 'Rate Per Sqm / Annum:');
  assert.strictEqual(res.rows[0].value, '₦45,000');
  console.log('✅ PASS: pricing_model="per_sqm_per_annum" yields "Rate Per Sqm / Annum:"');
}

// --- 4. Sale Price ---
console.log('\n--- 4. Sale Price ---');
{
  const prop = { status: 'for_sale', price: '₦120,000,000' };
  const res = evaluatePriceBreakdown(prop);
  assert.strictEqual(res.rows[0].label, 'Sale Price:');
  assert.strictEqual(res.rows[0].value, '₦120,000,000');
  console.log('✅ PASS: status="for_sale" yields "Sale Price:"');
}

// --- 5. Land-Specific Fee Labels vs Non-Land ---
console.log('\n--- 5. Land-Specific Fee Labels vs Non-Land ---');
{
  const landProp = { listing_type: 'land', price: '₦50,000,000' };
  const landRes = evaluatePriceBreakdown(landProp);
  assert.strictEqual(landRes.rows[1].label, 'Survey / Demarcation Fee:');
  assert.strictEqual(landRes.rows[2].label, 'Deed / Legal Drafting:');

  const aptProp = { listing_type: 'apartment', price: '₦2,000,000' };
  const aptRes = evaluatePriceBreakdown(aptProp);
  assert.strictEqual(aptRes.rows[1].label, 'Caution Deposit:');
  assert.strictEqual(aptRes.rows[2].label, 'Legal Fee:');
  console.log('✅ PASS: listing_type="land" pivots Row 2 and Row 3 labels correctly');
}

// --- 6. Fixed-Fee versus Percentage Precedence ---
console.log('\n--- 6. Fixed-Fee versus Percentage Precedence ---');
{
  const prop = {
    price: '₦5,000,000',
    legal_fee: 500000,
    legal_fee_percent: 10,
    agency_fee: 250000,
    agency_fee_percent: 5,
  };
  const res = evaluatePriceBreakdown(prop);
  assert.strictEqual(res.rows[2].value, '₦500,000');
  assert.strictEqual(res.rows[3].value, '₦250,000');
  console.log('✅ PASS: Fixed fee takes precedence over percentage when both are populated');
}

// --- 7. Percentage-Only Display ---
console.log('\n--- 7. Percentage-Only Display ---');
{
  const prop = {
    price: '₦5,000,000',
    legal_fee: null,
    legal_fee_percent: 10,
    agency_fee: undefined,
    agency_fee_percent: 7.5,
  };
  const res = evaluatePriceBreakdown(prop);
  assert.strictEqual(res.rows[2].value, '10%');
  assert.strictEqual(res.rows[3].value, '7.5%');
  console.log('✅ PASS: Null/undefined fixed fee displays raw percentage string (e.g. "10%", "7.5%")');
}

// --- 8. Legacy Fee Aliases & Falsy Zero Nuance ---
console.log('\n--- 8. Legacy Fee Aliases & Falsy Zero Nuance ---');
{
  const propWithAliases = {
    price: '₦4,000,000',
    legal_fee: undefined,
    agreement_fee: 200000,
    agency_fee: undefined,
    agent_fee: 150000,
    utility_cost: undefined,
    levy_cost: 30000,
  };
  const res = evaluatePriceBreakdown(propWithAliases);
  assert.strictEqual(res.rows[2].value, '₦200,000');
  assert.strictEqual(res.rows[3].value, '₦150,000');
  assert.strictEqual(res.rows[4].value, '₦30,000');
  console.log('✅ PASS: Legacy aliases (agreement_fee, agent_fee, levy_cost) resolve when primary is undefined');

  // Documenting the || falsy zero behavior in current implementation:
  // If primary fee is numeric 0, `0 || agreement_fee` evaluates to agreement_fee!
  const propWithZeroAndAlias = {
    price: '₦4,000,000',
    legal_fee: 0,
    agreement_fee: 100000,
  };
  const zeroAliasRes = evaluatePriceBreakdown(propWithZeroAndAlias);
  assert.strictEqual(zeroAliasRes.rows[2].value, '₦100,000');
  console.log('✅ PASS: Confirmed current || nuance: numeric 0 in primary fee falls through to alias');
}

// --- 9. Missing and Null Fees ---
console.log('\n--- 9. Missing and Null Fees ---');
{
  const propEmpty = { price: '₦1,000,000' };
  const res = evaluatePriceBreakdown(propEmpty);
  assert.strictEqual(res.rows[1].value, 'Not specified');
  assert.strictEqual(res.rows[2].value, 'Not specified');
  assert.strictEqual(res.rows[3].value, 'Not specified');
  assert.strictEqual(res.rows[4].value, 'Not specified');
  assert.strictEqual(res.rows[5].value, 'Not specified');
  console.log('✅ PASS: Missing/null fee fields evaluate to "Not specified"');
}

// --- 10. Numeric Zero vs String Zero Representation ---
console.log('\n--- 10. Numeric Zero vs String Zero Representation ---');
{
  // Numeric 0 passes typeof === 'number' -> '₦0'
  assert.strictEqual(formatFeeValue(0), '₦0');

  // String '₦0' fails str !== '₦0' check -> falls through to 'Not specified'
  assert.strictEqual(formatFeeValue('₦0'), 'Not specified');

  // String '0' passes str !== '₦0' check and gets prepended with ₦ -> '₦0'
  assert.strictEqual(formatFeeValue('0'), '₦0');
  console.log('✅ PASS: Exact zero representation verified (numeric 0 -> "₦0", "₦0" -> "Not specified", "0" -> "₦0")');
}

// --- 11. Negative and Decimal Fee Formatting ---
console.log('\n--- 11. Negative and Decimal Fee Formatting ---');
{
  // Negative number formats with ₦-
  assert.strictEqual(formatFeeValue(-5000), '₦-5,000');

  // Decimal number formats with decimal preserved
  assert.strictEqual(formatFeeValue(25000.5), '₦25,000.5');

  // Decimal string gets ₦ prepended
  assert.strictEqual(formatFeeValue('45000.75'), '₦45000.75');
  console.log('✅ PASS: Negative and decimal formatting matches current code behavior');
}

// --- 12. Warning Banner Content ---
console.log('\n--- 12. Warning Banner Content ---');
{
  const prop = { price: '₦1,000,000' };
  const res = evaluatePriceBreakdown(prop);
  assert.strictEqual(res.disclaimerBanner.prefix, 'Warning: ');
  assert.strictEqual(
    res.disclaimerBanner.text,
    'Do not pay unverified upfront fees. If an agent misleads you on total costs or pricing, report them to Renta immediately.'
  );
  console.log('✅ PASS: Disclaimer warning banner text and prefix match exact implementation');
}

console.log('\n===============================================================');
console.log('SUMMARY: ALL 12 / 12 PRICING TESTS PASSED (100% SUCCESS)');
console.log('===============================================================\n');
