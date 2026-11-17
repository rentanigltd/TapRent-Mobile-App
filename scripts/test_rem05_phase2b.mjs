import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

function readProjectFile(relPath) {
  return fs.readFileSync(path.join(projectRoot, relPath), 'utf8');
}

function loadTsModule(relPath, mocks = {}) {
  const absPath = path.join(projectRoot, relPath);
  const source = fs.readFileSync(absPath, 'utf8');
  const transpiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
      jsx: ts.JsxEmit.React,
    },
    fileName: absPath,
  }).outputText;

  const mod = { exports: {} };
  const dirname = path.dirname(absPath);

  const customRequire = (id) => {
    if (id in mocks) return mocks[id];
    if (id.startsWith('@/')) {
      const resolvedRel = path.join('src', id.slice(2));
      for (const ext of ['', '.ts', '.tsx', '/index.ts']) {
        if (fs.existsSync(path.join(projectRoot, resolvedRel + ext))) {
          return loadTsModule(resolvedRel + ext, mocks);
        }
      }
    }
    if (id.startsWith('.')) {
      const resolved = path.resolve(dirname, id);
      const relFromRoot = path.relative(projectRoot, resolved);
      for (const ext of ['', '.ts', '.tsx', '/index.ts']) {
        if (fs.existsSync(path.join(projectRoot, relFromRoot + ext))) {
          return loadTsModule(relFromRoot + ext, mocks);
        }
      }
    }
    throw new Error(`Unmocked import "${id}" in ${relPath}`);
  };

  const fn = new Function('require', 'module', 'exports', transpiled);
  fn(customRequire, mod, mod.exports);
  return mod.exports;
}

let passed = 0;
let failed = 0;
const failures = [];

async function runTest(name, fn) {
  try {
    await fn();
    passed += 1;
    console.log(`PASS: ${name}`);
  } catch (err) {
    failed += 1;
    failures.push({ name, error: err });
    console.error(`FAIL: ${name}\n  ${err?.stack || err}`);
  }
}

const spVerificationSrc = readProjectFile('src/app/(app)/verification/service-provider.tsx');
const useVerificationSrc = readProjectFile('src/hooks/useVerification.ts');
const useProfileSrc = readProjectFile('src/hooks/useProfile.ts');
const profCardSrc = readProjectFile('src/components/profile/ProfessionalInfoCard.tsx');
const profileIndexSrc = readProjectFile('src/app/(app)/profile/index.tsx');
const locationApiSrc = readProjectFile('src/services/locationApi.ts');
const postJobSrc = readProjectFile('src/app/(app)/profile/post-job.tsx');
const jobPostModalSrc = readProjectFile('src/components/jobs/JobPostModal.tsx');
const jobFilterModalSrc = readProjectFile('src/components/home/sp-feed/job-feed-filter-modal.tsx');
const useHomeSrc = readProjectFile('src/hooks/useHome.ts');
const moreSrc = readProjectFile('src/hooks/useMoreMenu.tsx') + readProjectFile('src/app/(app)/(tabs)/more.tsx');
const spTypesSrc = readProjectFile('src/types/service-provider.ts');

const locationApi = loadTsModule('src/services/locationApi.ts');
const taxonomy = loadTsModule('src/constants/serviceProviderTaxonomy.ts');

// ==========================================
// SP-004: Profile & Verification Completeness
// ==========================================
await runTest('1. SP verification ID_OPTIONS excludes unsupported Voter Card', () => {
  assert.equal(spVerificationSrc.includes('Voter Card'), false);
  assert.ok(spVerificationSrc.includes('National Identity Number (NIN)'));
  assert.ok(spVerificationSrc.includes('Bank Verification Number (BVN)'));
  assert.ok(spVerificationSrc.includes('Driver License'));
  assert.ok(spVerificationSrc.includes('International Passport'));
});

await runTest('2. useVerification PERSONAL_ID_OPTIONS excludes unsupported voter_card', () => {
  assert.equal(useVerificationSrc.includes('voter_card'), false);
  assert.equal(useVerificationSrc.includes("Voter's Card"), false);
  assert.ok(useVerificationSrc.includes("key: 'bvn'"));
  assert.ok(useVerificationSrc.includes("key: 'nin'"));
  assert.ok(useVerificationSrc.includes("key: 'international_passport'"));
  assert.ok(useVerificationSrc.includes("key: 'driver_license'"));
});

await runTest('3. SP verification collects separate personal governmentIdNumber in Step 1', () => {
  assert.ok(spVerificationSrc.includes('const [governmentIdNumber, setGovernmentIdNumber] = useState'));
  assert.ok(spVerificationSrc.includes('Government ID Number'));
  assert.ok(spVerificationSrc.includes('if (!governmentIdNumber.trim())'));
});

await runTest('4. SP verification submits governmentIdNumber (never businessIdNumber) as id_number to PATCH /user/profile', () => {
  assert.ok(spVerificationSrc.includes('id_number: governmentIdNumber.trim()'));
  assert.equal(spVerificationSrc.includes('id_number: businessIdNumber.trim()'), false);
});

await runTest('5. SP verification prefills governmentIdNumber and governmentIdType from generalData.kyc', () => {
  assert.ok(spVerificationSrc.includes('setGovernmentIdNumber(generalData.kyc.id_number)'));
  assert.ok(spVerificationSrc.includes('formatIdTypeLabel(generalData.kyc.id_type)'));
  assert.equal(spVerificationSrc.includes('setBusinessIdNumber(generalData.kyc.id_number)'), false);
});

await runTest('6. SP verification labels businessIdNumber as Business / CAC Registration Number (Optional)', () => {
  assert.ok(spVerificationSrc.includes('Business / CAC Registration Number (Optional)'));
});

await runTest('7. useProfile supports editing sub_categories, service_radius_km, and certifications', () => {
  assert.ok(useProfileSrc.includes('editSubCategories'));
  assert.ok(useProfileSrc.includes('editServiceRadiusKm'));
  assert.ok(useProfileSrc.includes('editCertifications'));
  assert.ok(useProfileSrc.includes('handlePickCertification'));
  assert.ok(useProfileSrc.includes('handleRemoveCertification'));
});

await runTest('8. useProfile preserves valid positive service_radius_km instead of resetting to 25', () => {
  assert.ok(useProfileSrc.includes('serviceProviderData.service_radius_km > 0'));
  assert.ok(useProfileSrc.includes('setEditServiceRadiusKm(serviceProviderData.service_radius_km)'));
  assert.ok(useProfileSrc.includes('service_radius_km: validRadiusKm'));
});

await runTest('9. useProfile sanitizes sub_categories via preserveValidSubCategories on save', () => {
  assert.ok(useProfileSrc.includes('sub_categories: preserveValidSubCategories(editSubCategories)'));
  assert.deepEqual(
    taxonomy.preserveValidSubCategories([' Pipe Fitting ', 'pipe fitting', '', 'Drainage']),
    ['Pipe Fitting', 'Drainage']
  );
});

await runTest('10. ProfessionalInfoCard renders editable sub_categories, service_radius_km, and certifications', () => {
  assert.ok(profCardSrc.includes('Specialties / Sub-Categories'));
  assert.ok(profCardSrc.includes('SERVICE_RADIUS_OPTIONS_KM = [10, 25, 50, 100]'));
  assert.ok(profCardSrc.includes('Trade Certifications'));
  assert.ok(profCardSrc.includes('Upload Certification'));
});

await runTest('11. ProfessionalInfoCard displays Service State & LGA without fabricating business_address', () => {
  assert.ok(profCardSrc.includes('Service State & LGA'));
  assert.equal(profCardSrc.includes('business_address'), false);
  assert.equal(spTypesSrc.includes('business_address'), false);
});

await runTest('12. profile/index.tsx passes Service Provider edit props to ProfessionalInfoCard', () => {
  assert.ok(profileIndexSrc.includes('editSubCategories={editSubCategories}'));
  assert.ok(profileIndexSrc.includes('editServiceRadiusKm={editServiceRadiusKm}'));
  assert.ok(profileIndexSrc.includes('editCertifications={editCertifications}'));
  assert.ok(profileIndexSrc.includes('serviceState={generalData?.kyc?.state}'));
  assert.ok(profileIndexSrc.includes('serviceLga={generalData?.kyc?.lga}'));
});

await runTest('13. ServiceProviderProfileData includes rejection_reason field', () => {
  assert.ok(spTypesSrc.includes('rejection_reason?: string | null'));
});

// ==========================================
// SP-005: Location & Coverage Consistency
// ==========================================
await runTest('14. locationApi no longer falls back to NIGERIA_LOCATIONS.Lagos', () => {
  assert.equal(locationApiSrc.includes('|| NIGERIA_LOCATIONS.Lagos'), false);
});

await runTest('15. locationApi resolves Abuja / Federal Capital Territory / FCT variants', () => {
  assert.equal(locationApi.resolveNigeriaStateName('Abuja'), 'FCT');
  assert.equal(locationApi.resolveNigeriaStateName('Federal Capital Territory'), 'FCT');
  assert.equal(locationApi.resolveNigeriaStateName('  f.c.t. '), 'FCT');
  assert.equal(locationApi.resolveNigeriaStateName('FCT Abuja'), 'FCT');
  const fctLgas = locationApi.getLgasByState('Abuja');
  assert.ok(fctLgas.includes('Bwari'));
  assert.ok(fctLgas.includes('Gwagwalada'));
});

await runTest('16. locationApi normalizes case, whitespace, and trailing State suffix', () => {
  assert.equal(locationApi.resolveNigeriaStateName('  rivers state '), 'Rivers');
  assert.equal(locationApi.resolveNigeriaStateName('CROSS   RIVER'), 'Cross River');
  assert.equal(locationApi.resolveNigeriaStateName('lagos state'), 'Lagos');
  assert.ok(locationApi.getLgasByState('rivers state').includes('Port Harcourt'));
});

await runTest('17. locationApi returns empty array for unknown or blank states', async () => {
  assert.equal(locationApi.resolveNigeriaStateName('Atlantis'), null);
  assert.deepEqual(locationApi.getLgasByState('Atlantis'), []);
  assert.deepEqual(locationApi.getLgasByState(''), []);
  const fetchedUnknown = await locationApi.fetchStateLgas('UnknownStateXYZ');
  assert.deepEqual(fetchedUnknown, []);
});

await runTest('18. locationApi Nasarawa LGA list has Akwanga instead of corrupted entry', () => {
  const nasarawa = locationApi.getLgasByState('Nasarawa');
  assert.ok(nasarawa.includes('Akwanga'));
  assert.equal(nasarawa.some((x) => x.includes('视觉')), false);
});

await runTest('19. fetchStateLgas returns state-specific LGAs when remote API fails', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => {
    throw new Error('Network offline');
  };
  try {
    const kanoLgas = await locationApi.fetchStateLgas('kano state');
    assert.ok(kanoLgas.includes('Dala'));
    assert.equal(kanoLgas.includes('Eti-Osa'), false);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

await runTest('20. post-job.tsx removes hardcoded Lagos/Lekki/Eti-Osa defaults', () => {
  assert.equal(postJobSrc.includes("initialJob?.state || 'Lagos'"), false);
  assert.equal(postJobSrc.includes("initialJob?.city || 'Lekki'"), false);
  assert.equal(postJobSrc.includes("initialJob?.lga || 'Eti-Osa'"), false);
});

await runTest('21. post-job.tsx uses useLocationPicker and LocationPicker for State and LGA', () => {
  assert.ok(postJobSrc.includes('useLocationPicker'));
  assert.ok(postJobSrc.includes('<LocationPicker'));
  assert.ok(postJobSrc.includes('onSelect={handleStateSelect}'));
  assert.ok(postJobSrc.includes('onSelect={setLga}'));
});

await runTest('22. post-job.tsx validates state and city before submit', () => {
  assert.ok(postJobSrc.includes('if (!state.trim())'));
  assert.ok(postJobSrc.includes('if (!city.trim())'));
});

await runTest('23. JobPostModal.tsx removes hardcoded Lagos/Lekki/Eti-Osa defaults', () => {
  assert.equal(jobPostModalSrc.includes("useState('Lagos')"), false);
  assert.equal(jobPostModalSrc.includes("useState('Lekki')"), false);
  assert.equal(jobPostModalSrc.includes("useState('Eti-Osa')"), false);
  assert.equal(jobPostModalSrc.includes("initialJob.state || 'Lagos'"), false);
});

await runTest('24. JobPostModal.tsx uses useLocationPicker and LocationPicker for State and LGA', () => {
  assert.ok(jobPostModalSrc.includes('useLocationPicker'));
  assert.ok(jobPostModalSrc.includes('<LocationPicker'));
  assert.ok(jobPostModalSrc.includes('onSelect={handleStateSelect}'));
  assert.ok(jobPostModalSrc.includes('onSelect={setLga}'));
});

await runTest('25. JobPostModal.tsx validates state and city before submit', () => {
  assert.ok(jobPostModalSrc.includes('if (!state.trim())'));
  assert.ok(jobPostModalSrc.includes('if (!city.trim())'));
});

await runTest('26. Job creation/filtering does not label any radius as Nationwide or fabricate coordinates', () => {
  assert.equal(profCardSrc.toLowerCase().includes('nationwide'), false);
  assert.equal(jobFilterModalSrc.toLowerCase().includes('nationwide'), false);
  assert.equal(postJobSrc.includes('latitude:'), false);
  assert.equal(jobPostModalSrc.includes('latitude:'), false);
});

// ==========================================
// SP-006: Service Provider Role Consistency
// ==========================================
await runTest('27. useHome resolves isServiceProvider before property/sponsored/favorites queries', () => {
  const isSpIdx = useHomeSrc.indexOf('const isServiceProvider =');
  const propIdx = useHomeSrc.indexOf('useGetPropertiesQuery(');
  const sponIdx = useHomeSrc.indexOf('useGetSponsoredPropertiesQuery(');
  const favIdx = useHomeSrc.indexOf('useGetFavoritesQuery(');
  assert.ok(isSpIdx > 0);
  assert.ok(isSpIdx < propIdx);
  assert.ok(isSpIdx < sponIdx);
  assert.ok(isSpIdx < favIdx);
});

await runTest('28. useHome skips property, sponsored, and favorites queries when isServiceProvider is true', () => {
  assert.ok(useHomeSrc.includes('useGetPropertiesQuery(propertyQueryParams, { skip: isServiceProvider })'));
  assert.ok(useHomeSrc.includes('useGetSponsoredPropertiesQuery(undefined, { skip: isServiceProvider })'));
  assert.ok(useHomeSrc.includes('useGetFavoritesQuery(undefined, { skip: !user || isServiceProvider })'));
});

await runTest('29. useHome handleRefresh skips property/sponsored/favorites refetch for Service Providers', () => {
  assert.ok(useHomeSrc.includes('if (isServiceProvider) {\n        await refetchProfile();'));
});

await runTest('30. more.tsx removes hardcoded Plumbing & Repairs and 30-day fallback', () => {
  assert.equal(moreSrc.includes('Plumbing & Repairs'), false);
  assert.equal(moreSrc.includes('user?.trialDaysLeft ?? 30'), false);
  assert.equal(moreSrc.includes('30-Day Free Trial:'), false);
});

await runTest('31. more.tsx queries useGetServiceProviderProfileQuery only when isServiceProvider', () => {
  assert.ok(moreSrc.includes('useGetServiceProviderProfileQuery(undefined, { skip: !isServiceProvider })'));
});

await runTest('32. more.tsx formats category via formatServiceProviderCategoryLabel with neutral loading/error fallbacks', () => {
  assert.ok(moreSrc.includes('formatServiceProviderCategoryLabel(rawTradeCategory)'));
  assert.ok(moreSrc.includes('"Loading trade..."'));
  assert.ok(moreSrc.includes('"Trade info unavailable"'));
  assert.ok(moreSrc.includes('"Trade setup incomplete"'));
});

await runTest('33. more.tsx renders genuine subscription, remaining trial, expired, and unclaimed states', () => {
  assert.ok(moreSrc.includes('spProfile?.is_subscribed'));
  assert.ok(moreSrc.includes('Active Subscription'));
  assert.ok(moreSrc.includes('spProfile?.trial_days_remaining'));
  assert.ok(moreSrc.includes('Expired'));
  assert.ok(moreSrc.includes('Free Trial Not Claimed'));
  assert.ok(moreSrc.includes('Trial status unavailable'));
});

console.log(`\nSummary: ${passed} passed, ${failed} failed`);
if (failed > 0) {
  process.exit(1);
}

