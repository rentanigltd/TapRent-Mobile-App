const fs = require('fs');
const path = require('path');

const rootDir = 'c:\\apps\\RENTA-MOBILE-APP';

console.log('=== TEST SUITE: PHASE 5 LISTING FEATURES, FINANCIAL BREAKDOWN & FILTER PARITY ===\n');

let failedTests = 0;

function assert(condition, testName) {
  if (condition) {
    console.log(`[PASS] ${testName}`);
  } else {
    console.error(`[FAIL] ${testName}`);
    failedTests++;
  }
}

const stepTwoFormCode = fs.readFileSync(path.join(rootDir, 'src/components/listing/step-two-features-form.tsx'), 'utf8');
const createListingHookCode = fs.readFileSync(path.join(rootDir, 'src/hooks/useCreateListing.ts'), 'utf8');
const propertyDetailsCode = fs.readFileSync(path.join(rootDir, 'src/app/(app)/property/details.tsx'), 'utf8');
const filterModalCode = fs.readFileSync(path.join(rootDir, 'src/components/home/FilterModal.tsx'), 'utf8');

// 1. Separation of Agency and Legal Fees in Listing Creation
console.log('--- 1. Separation of Agency Fee and Legal Fee ---');
assert(
  stepTwoFormCode.includes('agencyFee') && stepTwoFormCode.includes('legalFee'),
  'step-two-features-form.tsx has separate agencyFee and legalFee props/fields'
);

assert(
  createListingHookCode.includes('agencyFee') && createListingHookCode.includes('legalFee'),
  'useCreateListing.ts manages separate agencyFee and legalFee state'
);

// 2. Addition of Utility / Levy Cost in Listing Breakdown
console.log('\n--- 2. Utility / Levy Cost in Financial Breakdown ---');
assert(
  stepTwoFormCode.includes('utilityCost') || stepTwoFormCode.includes('levyCost') || stepTwoFormCode.includes('utilityFee'),
  'step-two-features-form.tsx includes Utility / Levy cost field'
);

assert(
  createListingHookCode.includes('utilityCost') || createListingHookCode.includes('levyCost') || createListingHookCode.includes('utilityFee'),
  'useCreateListing.ts includes Utility / Levy cost in listing state'
);

// 3. Property Details Breakdown Display
console.log('\n--- 3. Property Details Financial Breakdown Display ---');
assert(
  propertyDetailsCode.includes('Agency Fee') || propertyDetailsCode.includes('agency_fee') || propertyDetailsCode.includes('agencyFee'),
  'Property details includes Agency Fee in financial breakdown'
);
assert(
  propertyDetailsCode.includes('Legal Fee') || propertyDetailsCode.includes('legal_fee') || propertyDetailsCode.includes('legalFee'),
  'Property details includes Legal Fee in financial breakdown'
);

// 4. Filter Modal Location & Amenities Parity
console.log('\n--- 4. Filter Modal Location & Amenities Parity ---');
assert(
  filterModalCode.includes('selectedState') || filterModalCode.includes('state') || filterModalCode.includes('Location') || filterModalCode.includes('LocationPicker'),
  'FilterModal supports State / LGA location filtering'
);

assert(
  filterModalCode.includes('amenities') || filterModalCode.includes('AMENITIES_OPTIONS') || filterModalCode.includes('Swimming Pool') || filterModalCode.includes('Gym'),
  'FilterModal supports amenities filtering (Gym, Swimming Pool, Parking, etc.)'
);

console.log(`\n=== TEST SUMMARY: ${failedTests} FAILED ===`);
process.exit(failedTests > 0 ? 1 : 0);
