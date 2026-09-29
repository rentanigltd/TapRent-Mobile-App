const fs = require('fs');
const path = require('path');

const rootDir = 'c:\\apps\\RENTA-MOBILE-APP';
const postmanFile = path.join(rootDir, 'Renta.postman_collection (2).json');
const postman = JSON.parse(fs.readFileSync(postmanFile, 'utf8'));

console.log('--- AUDITING SERVICE PROVIDER ENDPOINTS IN POSTMAN ---');
const spGroup = postman.item.find(i => i.name === 'JOB/SERVICE PROVIDERS');
const artisanProfileFolder = spGroup.item.find(i => i.name.includes('Service Provider Profile'));

const endpoints = [];
artisanProfileFolder.item.forEach(req => {
  endpoints.push({
    name: req.name,
    method: req.request.method,
    url: req.request.url.raw
  });
});
console.log('Found Service Provider Profile Endpoints in Postman:', JSON.stringify(endpoints, null, 2));

console.log('\n--- VERIFYING SERVICE PROVIDER API SERVICE (src/services/serviceProviderApi.ts) ---');
const spApiCode = fs.readFileSync(path.join(rootDir, 'src/services/serviceProviderApi.ts'), 'utf8');
const hasGet = spApiCode.includes("'/service-provider/profile'") && spApiCode.includes('getServiceProviderProfile:');
const hasPut = spApiCode.includes("'/service-provider/profile'") && spApiCode.includes('updateServiceProviderProfile:');
const hasClaim = spApiCode.includes("'/service-provider/trial/claim'") && spApiCode.includes('claimFreeTrial:');

console.log('getServiceProviderProfile:', hasGet ? 'PASS' : 'FAIL');
console.log('updateServiceProviderProfile:', hasPut ? 'PASS' : 'FAIL');
console.log('claimFreeTrial:', hasClaim ? 'PASS' : 'FAIL');

console.log('\n--- VERIFYING SERVICE PROVIDER TYPES (src/types/service-provider.ts) ---');
const spTypesCode = fs.readFileSync(path.join(rootDir, 'src/types/service-provider.ts'), 'utf8');
const requiredFields = [
  'business_name',
  'category',
  'sub_categories',
  'years_of_experience',
  'certifications',
  'service_radius_km',
  'trial_days_remaining',
  'rating',
  'completed_jobs_count'
];
requiredFields.forEach(f => {
  console.log(`Field "${f}":`, spTypesCode.includes(f) ? 'PASS' : 'FAIL');
});
const hasObsoleteHourlyRate = spTypesCode.includes('hourly_rate');
const hasObsoleteTradeCategory = spTypesCode.includes('trade_category');
console.log('Obsolete "hourly_rate" removed:', !hasObsoleteHourlyRate ? 'PASS' : 'FAIL');
console.log('Obsolete "trade_category" removed:', !hasObsoleteTradeCategory ? 'PASS' : 'FAIL');

console.log('\n--- VERIFYING HOOK CONSUMPTION (src/hooks/useProfile.ts) ---');
const hookCode = fs.readFileSync(path.join(rootDir, 'src/hooks/useProfile.ts'), 'utf8');
const hookHasGetQuery = hookCode.includes('useGetServiceProviderProfileQuery');
const hookHasPutMutation = hookCode.includes('useUpdateServiceProviderProfileMutation');
const hookHasSaveLogic = hookCode.includes('updateServiceProviderProfile(spPayload)');
console.log('Hook queries GET /service-provider/profile:', hookHasGetQuery ? 'PASS' : 'FAIL');
console.log('Hook mutates PUT /service-provider/profile:', (hookHasPutMutation && hookHasSaveLogic) ? 'PASS' : 'FAIL');

console.log('\n--- VERIFYING UI PROFILE SCREEN (src/components/profile/ProfessionalInfoCard.tsx) ---');
const cardCode = fs.readFileSync(path.join(rootDir, 'src/components/profile/ProfessionalInfoCard.tsx'), 'utf8');
const dummyStrings = ['Mardek', '12 years', '4 hours', '8-6pm daily', '10 deals', '4 active plans', '₦3,500.00 - ₦20,000.00'];
let anyDummy = false;
dummyStrings.forEach(s => {
  if (cardCode.includes(s)) {
    console.log(`Found dummy string "${s}": FAIL`);
    anyDummy = true;
  }
});
if (!anyDummy) console.log('All dummy fallback strings removed: PASS');

console.log('\n--- VERIFYING VERIFICATION FLOW (src/app/(app)/verification/service-provider.tsx) ---');
const verifCode = fs.readFileSync(path.join(rootDir, 'src/app/(app)/verification/service-provider.tsx'), 'utf8');
const hasSetTimeout = verifCode.includes('setTimeout');
const verifHasKycMutation = verifCode.includes('useUpdateGeneralKycMutation') && verifCode.includes('updateGeneralKyc(');
const verifHasSpMutation = verifCode.includes('useUpdateServiceProviderProfileMutation') && verifCode.includes('updateServiceProviderProfile(');

console.log('Fake setTimeout removed:', !hasSetTimeout ? 'PASS' : 'FAIL');
console.log('Invokes updateGeneralKyc (PATCH /user/profile):', verifHasKycMutation ? 'PASS' : 'FAIL');
console.log('Invokes updateServiceProviderProfile (PUT /service-provider/profile):', verifHasSpMutation ? 'PASS' : 'FAIL');
