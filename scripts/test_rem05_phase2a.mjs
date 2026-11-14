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
      const resolvedAbs = path.resolve(dirname, id);
      const resolvedRel = path.relative(projectRoot, resolvedAbs);
      for (const ext of ['', '.ts', '.tsx', '/index.ts']) {
        if (fs.existsSync(path.join(projectRoot, resolvedRel + ext))) {
          return loadTsModule(resolvedRel + ext, mocks);
        }
      }
    }
    throw new Error(`Unmocked dependency "${id}" required from ${relPath}`);
  };

  const fn = new Function('exports', 'require', 'module', '__filename', '__dirname', transpiled);
  fn(mod.exports, customRequire, mod, absPath, dirname);
  return mod.exports;
}

const taxonomy = loadTsModule('src/constants/serviceProviderTaxonomy.ts');
const spStateMod = loadTsModule('src/utils/serviceProviderState.ts');
const jobFmt = loadTsModule('src/utils/jobFormatting.ts');
const onboardingAccountType = loadTsModule('src/components/mock/onboarding/account-type.ts');

let passed = 0;
let failed = 0;
const results = [];

function runTest(id, name, fn) {
  try {
    fn();
    passed++;
    results.push({ id, name, status: 'PASS' });
    console.log(`✅ [Test ${id}] PASS: ${name}`);
  } catch (err) {
    failed++;
    results.push({ id, name, status: 'FAIL', error: err?.message || String(err) });
    console.error(`❌ [Test ${id}] FAIL: ${name}\n   ${err?.stack || err}`);
  }
}

// ============================================================================
// SP-001 — Canonical Service Provider Category & Specialty Taxonomy (Tests 1-10)
// ============================================================================

runTest(1, 'All 10 canonical JobCategory IDs are recognized as supported', () => {
  const expected = [
    'plumbing',
    'electrical',
    'carpentry',
    'painting',
    'cleaning',
    'moving',
    'hvac',
    'roofing',
    'masonry',
    'appliance_repair',
  ];
  assert.deepEqual([...taxonomy.CANONICAL_JOB_CATEGORIES], expected);
  assert.equal(taxonomy.SERVICE_PROVIDER_CATEGORIES.length, 10);

  for (const id of expected) {
    assert.equal(taxonomy.isCanonicalJobCategory(id), true, `${id} must be canonical`);
    assert.equal(taxonomy.canSubmitCategoryToBackend(id), true);
    const res = taxonomy.resolveServiceProviderCategory(id);
    assert.equal(res.status, 'supported');
    assert.equal(res.category, id);
    assert.ok(res.label.length > 0);
  }
});

runTest(2, 'Unambiguous legacy labels normalize to canonical backend IDs', () => {
  const cases = [
    ['Plumbing & Water Systems', 'plumbing'],
    ['Plumber', 'plumbing'],
    ['Electrical & Power', 'electrical'],
    ['Electrician', 'electrical'],
    ['Carpentry & Woodwork', 'carpentry'],
    ['Carpenter', 'carpentry'],
    ['Painting & Decoration', 'painting'],
    ['Painting & Decorating', 'painting'],
    ['Painter', 'painting'],
    ['Cleaning & Housekeeping', 'cleaning'],
    ['Cleaning & Janitorial', 'cleaning'],
    ['House Cleaner', 'cleaning'],
    ['Moving & Haulage', 'moving'],
    ['Moving & Relocation', 'moving'],
    ['HVAC & AC Repair', 'hvac'],
    ['HVAC / AC Repair', 'hvac'],
    ['AC Technician', 'hvac'],
    ['Roofing & Ceiling', 'roofing'],
    ['Masonry & Bricklaying', 'masonry'],
    ['Bricklaying & Masonry', 'masonry'],
    ['Appliance Repair', 'appliance_repair'],
  ];

  for (const [raw, expectedId] of cases) {
    const res = taxonomy.resolveServiceProviderCategory(raw);
    assert.equal(res.status, 'supported', `Expected "${raw}" to be supported`);
    assert.equal(res.category, expectedId, `Expected "${raw}" -> "${expectedId}"`);
    assert.equal(taxonomy.normalizeServiceProviderCategory(raw), expectedId);
  }
});

runTest(3, 'Ambiguous or unsupported legacy values are not auto-mapped to unrelated categories', () => {
  const forbiddenMappings = [
    'Locksmith',
    'locksmith',
    'Pest Control',
    'pest_control',
    'Generator Technician',
    'generator_technician',
    'Generator Maintenance',
    'Interior Decorator',
    'interior_decorator',
    'Tiling & Flooring',
    'tiling',
    'Aluminium & Glass Work',
    'general_repairs',
    'General Repairs',
  ];

  for (const raw of forbiddenMappings) {
    const res = taxonomy.resolveServiceProviderCategory(raw);
    assert.notEqual(
      res.status,
      'supported',
      `"${raw}" must NOT be auto-mapped to a canonical category`
    );
    assert.equal(taxonomy.normalizeServiceProviderCategory(raw), null);
    assert.equal(taxonomy.canSubmitCategoryToBackend(raw), false);
  }

  const genRes = taxonomy.resolveServiceProviderCategory('general_repairs');
  assert.equal(genRes.status, 'ambiguous');
  assert.equal(genRes.originalValue, 'general_repairs');
});

runTest(4, 'Invalid/unsupported categories are blocked from backend submission', () => {
  for (const invalid of ['', '   ', null, undefined, 'general_repairs', 'locksmith', 'pest_control']) {
    assert.equal(taxonomy.canSubmitCategoryToBackend(invalid), false);
    const res = taxonomy.resolveServiceProviderCategory(invalid);
    assert.notEqual(res.status, 'supported');
  }

  // Verify onboarding TRADE_CATEGORIES only exposes the 10 canonical trade labels
  assert.equal(onboardingAccountType.TRADE_CATEGORIES.length, 10);
  for (const label of onboardingAccountType.TRADE_CATEGORIES) {
    assert.equal(taxonomy.canSubmitCategoryToBackend(label), true);
  }
});

runTest(5, 'general_repairs fallback is completely removed from profile save', () => {
  const useProfileSrc = readProjectFile('src/hooks/useProfile.ts');
  assert.equal(
    useProfileSrc.includes('"general_repairs"') || useProfileSrc.includes("'general_repairs'"),
    false,
    'useProfile.ts must not contain a fallback to general_repairs'
  );
  assert.ok(
    useProfileSrc.includes('resolveServiceProviderCategory'),
    'useProfile.ts must validate categories via resolveServiceProviderCategory'
  );
});

runTest(6, 'Verification submission converts trade selection to canonical ID instead of raw snake_case', () => {
  const verifySpSrc = readProjectFile('src/app/(app)/verification/service-provider.tsx');
  assert.equal(
    verifySpSrc.includes("tradeType.toLowerCase().replace(/\\s+/g, '_')"),
    false,
    'verification/service-provider.tsx must not use naive snake_case conversion'
  );
  assert.ok(
    verifySpSrc.includes('resolveServiceProviderCategory'),
    'verification/service-provider.tsx must resolve canonical category via resolveServiceProviderCategory'
  );
  assert.ok(
    verifySpSrc.includes('category: canonicalCategory'),
    'verification/service-provider.tsx must submit canonicalCategory in spPayload'
  );
});

runTest(7, 'Role-switch onboarding stores canonical category ID in Redux/storage and displays friendly label', () => {
  const switchTypeSrc = readProjectFile('src/app/(app)/profile/switch-type.tsx');
  assert.ok(
    switchTypeSrc.includes('dispatch(setTradeCategory(canonicalCategory))'),
    'switch-type.tsx must store canonicalCategory ID in Redux tradeCategory'
  );
  assert.ok(
    switchTypeSrc.includes('updateStoredAuthUser({ tradeCategory: canonicalCategory })'),
    'switch-type.tsx must persist canonicalCategory ID in SecureStore'
  );
  assert.equal(
    taxonomy.formatServiceProviderCategoryLabel('hvac'),
    'HVAC & AC Repair'
  );
  assert.equal(
    taxonomy.formatServiceProviderCategoryLabel('appliance_repair'),
    'Appliance Repair'
  );
});

runTest(8, 'Profile edit preserves locked primary category when saving business name or experience', () => {
  const useProfileSrc = readProjectFile('src/hooks/useProfile.ts');
  assert.ok(
    useProfileSrc.includes('const lockedBackendCategory = serviceProviderData?.category?.trim()'),
    'useProfile.ts must check locked backend category first'
  );
  assert.ok(
    useProfileSrc.includes('resolvedSpCategory = lockedResolution.category'),
    'useProfile.ts must preserve lockedResolution.category rather than overwriting with editCategory'
  );
});

runTest(9, 'Existing sub_categories are preserved during profile updates and verification', () => {
  const existing = ['Pipe fitting', 'Water heater installation', 'Drainage'];
  const preserved = taxonomy.preserveValidSubCategories(existing);
  assert.deepEqual(preserved, existing);

  // Deduplicates case-insensitively and trims whitespace
  const merged = taxonomy.preserveValidSubCategories(
    [' Pipe fitting ', 'Leak detection'],
    ['pipe fitting', 'Water heater']
  );
  assert.deepEqual(merged, ['Pipe fitting', 'Leak detection', 'Water heater']);

  const useProfileSrc = readProjectFile('src/hooks/useProfile.ts');
  const verifySpSrc = readProjectFile('src/app/(app)/verification/service-provider.tsx');
  assert.ok(
    useProfileSrc.includes('preserveValidSubCategories(serviceProviderData.sub_categories)') &&
      useProfileSrc.includes('preserveValidSubCategories(editSubCategories)'),
    'useProfile.ts must preserve sub_categories via preserveValidSubCategories'
  );
  assert.ok(
    verifySpSrc.includes('preserveValidSubCategories(spProfileData?.sub_categories)'),
    'verification/service-provider.tsx must preserve existing spProfileData.sub_categories'
  );
});

runTest(10, 'Unsupported stored category values are surfaced safely without destructive overwrite', () => {
  const res = taxonomy.resolveServiceProviderCategory('locksmith');
  assert.equal(res.status, 'unsupported');
  assert.equal(taxonomy.formatServiceProviderCategoryLabel('locksmith'), 'locksmith');

  const cardSrc = readProjectFile('src/components/profile/ProfessionalInfoCard.tsx');
  assert.ok(
    cardSrc.includes('isCategoryUnsupported'),
    'ProfessionalInfoCard.tsx must detect and surface unsupported stored categories'
  );
  assert.ok(
    cardSrc.includes('Unsupported legacy category'),
    'ProfessionalInfoCard.tsx must display a clear non-destructive warning for unsupported legacy categories'
  );
});

// ============================================================================
// SP-002 — Service Provider Onboarding Persistence & Repeated Verification (Tests 11-24)
// ============================================================================

runTest(11, 'Registration as Service Provider with valid token stores canonical tradeCategory without fabricating uncollected profile fields', () => {
  const useAccountTypeSrc = readProjectFile('src/hooks/useAccountType.ts');
  assert.ok(
    useAccountTypeSrc.includes('const tradeResolution = resolveServiceProviderCategory(selectedTrade)'),
    'useAccountType.ts must validate selectedTrade via resolveServiceProviderCategory'
  );
  assert.ok(
    useAccountTypeSrc.includes('resolvedTradeCategory = tradeResolution.category'),
    'useAccountType.ts must store canonical tradeResolution.category'
  );
  // Must NOT call PUT /service-provider/profile with fabricated business_name/years_of_experience during registration
  assert.equal(
    useAccountTypeSrc.includes('useUpdateServiceProviderProfileMutation'),
    false,
    'useAccountType.ts must not call PUT /service-provider/profile during registration without required onboarding fields'
  );
});

runTest(12, 'Registration response without token does not make unauthenticated profile calls', () => {
  const useAccountTypeSrc = readProjectFile('src/hooks/useAccountType.ts');
  assert.ok(
    useAccountTypeSrc.includes('if (response.success && response.data && token)'),
    'useAccountType.ts must guard authenticated session setup behind token presence'
  );
  assert.ok(
    useAccountTypeSrc.includes('else if (response.success && response.message)'),
    'useAccountType.ts must safely route to welcome screen when no token is returned'
  );
});

runTest(13, 'Logout followed by login hydrates existing Service Provider profile from backend', () => {
  // Even when local tradeCategory was wiped on logout, backend GET /service-provider/profile or personas.has_service_provider_profile resolves 'exists'
  const stateFromSpData = spStateMod.resolveServiceProviderProfileState({
    generalData: {
      id: 'usr-sp-1',
      active_role: 'service_provider',
      personas: {
        has_tenant_profile: false,
        has_landlord_profile: false,
        has_agent_profile: false,
        has_service_provider_profile: true,
      },
    },
    serviceProviderData: {
      id: 'sp-profile-1',
      user_id: 'usr-sp-1',
      business_name: 'Musa Plumbing Works',
      category: 'plumbing',
      approval_status: 'approved',
    },
    isLoadingUserProfile: false,
    isLoadingSpProfile: false,
  });
  assert.equal(stateFromSpData, 'exists');

  const switchTypeSrc = readProjectFile('src/app/(app)/profile/switch-type.tsx');
  const useProfileSrc = readProjectFile('src/hooks/useProfile.ts');
  assert.ok(
    switchTypeSrc.includes('dispatch(setTradeCategory(canonicalOrRaw))'),
    'switch-type.tsx must hydrate Redux tradeCategory from backend spProfileData.category'
  );
  assert.ok(
    useProfileSrc.includes('dispatch(setTradeCategory(canonicalCat))'),
    'useProfile.ts must hydrate Redux tradeCategory from backend serviceProviderData.category'
  );
});

runTest(14, 'Role switch to Service Provider does NOT open onboarding when backend profile exists', () => {
  const switchTypeSrc = readProjectFile('src/app/(app)/profile/switch-type.tsx');
  assert.equal(
    switchTypeSrc.includes("if (roleItem.id === 'Service Provider' && !user?.tradeCategory)"),
    false,
    'switch-type.tsx must NOT gate Service Provider role switching on local !user?.tradeCategory'
  );

  const profileState = spStateMod.resolveServiceProviderProfileState({
    generalData: {
      id: 'usr-sp-2',
      personas: {
        has_tenant_profile: true,
        has_landlord_profile: false,
        has_agent_profile: false,
        has_service_provider_profile: true,
      },
    },
    serviceProviderData: {
      id: 'sp-2',
      user_id: 'usr-sp-2',
      category: 'electrical',
    },
    isLoadingUserProfile: false,
    isLoadingSpProfile: false,
  });
  assert.equal(profileState, 'exists');
});

runTest(15, 'Role switch to Service Provider opens onboarding when backend profile is genuinely missing (404 / has_service_provider_profile === false)', () => {
  const missingBy404 = spStateMod.resolveServiceProviderProfileState({
    generalData: {
      id: 'usr-tenant-1',
      personas: {
        has_tenant_profile: true,
        has_landlord_profile: false,
        has_agent_profile: false,
        has_service_provider_profile: false,
      },
    },
    serviceProviderData: null,
    spProfileError: { status: 404, data: { error: 'Service provider profile not found' } },
    isLoadingUserProfile: false,
    isLoadingSpProfile: false,
  });
  assert.equal(missingBy404, 'missing');

  const switchTypeSrc = readProjectFile('src/app/(app)/profile/switch-type.tsx');
  assert.ok(
    switchTypeSrc.includes("if (spProfileState === 'missing')"),
    'switch-type.tsx must open onboarding modal when spProfileState === "missing"'
  );
});

runTest(16, 'Role switch/profile check error does NOT open onboarding as if profile were missing', () => {
  const networkErrState = spStateMod.resolveServiceProviderProfileState({
    generalData: null,
    userProfileError: { status: 'FETCH_ERROR', error: 'Network request failed' },
    serviceProviderData: null,
    spProfileError: { status: 'FETCH_ERROR', error: 'Network request failed' },
    isLoadingUserProfile: false,
    isLoadingSpProfile: false,
  });
  assert.equal(networkErrState, 'error');

  const server500State = spStateMod.resolveServiceProviderProfileState({
    generalData: { id: 'usr-1' },
    serviceProviderData: null,
    spProfileError: { status: 500, data: { message: 'Internal Server Error' } },
    isLoadingUserProfile: false,
    isLoadingSpProfile: false,
  });
  assert.equal(server500State, 'error');

  const switchTypeSrc = readProjectFile('src/app/(app)/profile/switch-type.tsx');
  assert.ok(
    switchTypeSrc.includes("if (spProfileState === 'error')"),
    'switch-type.tsx must handle spProfileState === "error" with Retry modal instead of opening onboarding'
  );
});

runTest(17, 'Onboarding submission failure keeps user in onboarding and shows error without marking complete', () => {
  const switchTypeSrc = readProjectFile('src/app/(app)/profile/switch-type.tsx');
  const updateCallIdx = switchTypeSrc.indexOf('await updateServiceProviderProfile(payload).unwrap()');
  const closeModalIdx = switchTypeSrc.indexOf('setShowSpOnboarding(false)', updateCallIdx);
  assert.ok(updateCallIdx > 0 && closeModalIdx > updateCallIdx, 'setShowSpOnboarding(false) must only run after updateServiceProviderProfile succeeds');
});

runTest(18, 'Logging out User A and logging into User B does not leak Service Provider state', () => {
  const authSliceSrc = readProjectFile('src/features/auth/authSlice.ts');
  assert.ok(
    authSliceSrc.includes('const isSameUser = Boolean(\n        state.user?.id && user.id && state.user.id === user.id\n      )'),
    'authSlice.ts must check isSameUser before carrying over any user fields'
  );
  assert.ok(
    authSliceSrc.includes('user.tradeCategory ??\n          (isSameUser ? state.user?.tradeCategory : undefined)'),
    'authSlice.ts must not leak tradeCategory when logging in as a different user'
  );

  const welcomeSrc = readProjectFile('src/app/(auth)/welcome.tsx');
  assert.ok(
    welcomeSrc.includes('dispatch(api.util.resetApiState())'),
    'welcome.tsx must reset RTK Query API cache on login to prevent cross-account cache leakage'
  );
});

runTest(19, 'Verification screen shows Not Started state and allows submission when unverified', () => {
  const state = spStateMod.resolveServiceProviderVerificationState({
    generalData: {
      id: 'usr-new',
      kyc: { verification_status: 'unverified' },
      personas: {
        has_tenant_profile: false,
        has_landlord_profile: false,
        has_agent_profile: false,
        has_service_provider_profile: false,
      },
    },
    serviceProviderData: null,
    spProfileError: { status: 404, data: { error: 'Service provider profile not found' } },
    isLoadingUserProfile: false,
    isLoadingSpProfile: false,
  });
  assert.equal(state, 'not_started');
});

runTest(20, 'Verification screen shows Pending Review state and blocks duplicate submission', () => {
  const state = spStateMod.resolveServiceProviderVerificationState({
    generalData: {
      id: 'usr-pending',
      kyc: { verification_status: 'pending' },
      personas: {
        has_tenant_profile: false,
        has_landlord_profile: false,
        has_agent_profile: false,
        has_service_provider_profile: true,
      },
    },
    serviceProviderData: {
      id: 'sp-pending',
      user_id: 'usr-pending',
      category: 'plumbing',
      approval_status: 'pending_approval',
    },
    isLoadingUserProfile: false,
    isLoadingSpProfile: false,
  });
  assert.equal(state, 'pending');

  const verifySpSrc = readProjectFile('src/app/(app)/verification/service-provider.tsx');
  assert.ok(
    verifySpSrc.includes("if (!isResubmitting && spVerificationState === 'pending' && hasSubmittedKycAndProfile)"),
    'verification/service-provider.tsx must render Pending Review screen instead of forcing duplicate submission'
  );
  assert.ok(
    verifySpSrc.includes('Verification Under Review'),
    'verification/service-provider.tsx must show Verification Under Review status'
  );
});

runTest(21, 'Verification screen shows Verified/Approved state and blocks unnecessary re-verification', () => {
  const state = spStateMod.resolveServiceProviderVerificationState({
    generalData: {
      id: 'usr-approved',
      kyc: { verification_status: 'verified' },
      personas: {
        has_tenant_profile: false,
        has_landlord_profile: false,
        has_agent_profile: false,
        has_service_provider_profile: true,
      },
    },
    serviceProviderData: {
      id: 'sp-approved',
      user_id: 'usr-approved',
      category: 'electrical',
      approval_status: 'approved',
    },
    isLoadingUserProfile: false,
    isLoadingSpProfile: false,
  });
  assert.equal(state, 'approved');

  const verifySpSrc = readProjectFile('src/app/(app)/verification/service-provider.tsx');
  assert.ok(
    verifySpSrc.includes("if (!isResubmitting && spVerificationState === 'approved')"),
    'verification/service-provider.tsx must render Service Provider Verified screen when approved'
  );
  assert.ok(
    verifySpSrc.includes('Service Provider Verified'),
    'verification/service-provider.tsx must display Service Provider Verified heading'
  );
});

runTest(22, 'Verification screen shows Rejected/Declined state with reason and allows resubmission', () => {
  const state = spStateMod.resolveServiceProviderVerificationState({
    generalData: {
      id: 'usr-rejected',
      kyc: {
        verification_status: 'rejected',
        rejection_reason: 'ID card photo was blurry',
      },
      personas: {
        has_tenant_profile: false,
        has_landlord_profile: false,
        has_agent_profile: false,
        has_service_provider_profile: true,
      },
    },
    serviceProviderData: {
      id: 'sp-rejected',
      user_id: 'usr-rejected',
      category: 'carpentry',
      approval_status: 'rejected',
    },
    isLoadingUserProfile: false,
    isLoadingSpProfile: false,
  });
  assert.equal(state, 'rejected');

  const verifySpSrc = readProjectFile('src/app/(app)/verification/service-provider.tsx');
  assert.ok(
    verifySpSrc.includes("if (!isResubmitting && spVerificationState === 'rejected')"),
    'verification/service-provider.tsx must render Verification Declined screen when rejected'
  );
  assert.ok(
    verifySpSrc.includes('generalData?.kyc?.rejection_reason'),
    'verification/service-provider.tsx must surface generalData.kyc.rejection_reason'
  );
  assert.ok(
    verifySpSrc.includes('setIsResubmitting(true)'),
    'verification/service-provider.tsx must allow user to tap Update & Resubmit'
  );
});

runTest(23, 'Verification/profile fetch error shows retryable error state, not onboarding', () => {
  const state = spStateMod.resolveServiceProviderVerificationState({
    generalData: null,
    userProfileError: { status: 'FETCH_ERROR', error: 'Offline' },
    serviceProviderData: null,
    spProfileError: { status: 'FETCH_ERROR', error: 'Offline' },
    isLoadingUserProfile: false,
    isLoadingSpProfile: false,
  });
  assert.equal(state, 'error');

  const verifySpSrc = readProjectFile('src/app/(app)/verification/service-provider.tsx');
  assert.ok(
    verifySpSrc.includes("if (spVerificationState === 'error')"),
    'verification/service-provider.tsx must render retryable error view when spVerificationState === "error"'
  );
  assert.ok(
    verifySpSrc.includes('Unable to Load Verification Status'),
    'verification/service-provider.tsx must display Unable to Load Verification Status'
  );
});

runTest(24, 'Unauthorized/forbidden profile responses are handled safely without bypassing permissions', () => {
  const unauthState = spStateMod.resolveServiceProviderProfileState({
    generalData: null,
    userProfileError: { status: 401, data: { error: 'Unauthorized' } },
    serviceProviderData: null,
    spProfileError: { status: 403, data: { error: 'Forbidden' } },
    isLoadingUserProfile: false,
    isLoadingSpProfile: false,
  });
  assert.equal(unauthState, 'unauthorized');

  const verState = spStateMod.resolveServiceProviderVerificationState({
    profileState: unauthState,
  });
  assert.equal(verState, 'error');
});

// ============================================================================
// SP-003 — Job Publishing, Timestamp & Response-Field Integrity (Tests 25-38)
// ============================================================================

runTest(25, 'Publish Now sends publish_immediately: true in post-job.tsx', () => {
  const postJobSrc = readProjectFile('src/app/(app)/profile/post-job.tsx');
  assert.ok(
    postJobSrc.includes('publish_immediately: publishImmediately'),
    'post-job.tsx must send publish_immediately: publishImmediately in createJob'
  );
  assert.ok(
    postJobSrc.includes('onPress={() => handleSubmit(true)}'),
    'Publish Job button must call handleSubmit(true)'
  );
});

runTest(26, 'Save Draft sends publish_immediately: false in post-job.tsx', () => {
  const postJobSrc = readProjectFile('src/app/(app)/profile/post-job.tsx');
  assert.ok(
    postJobSrc.includes('onPress={() => handleSubmit(false)}'),
    'Save Draft button must call handleSubmit(false)'
  );
  assert.ok(
    postJobSrc.includes('publish_immediately: publishImmediately'),
    'post-job.tsx must pass publishImmediately (false for draft) to publish_immediately'
  );
});

runTest(27, 'JobPostModal.tsx sends publish_immediately: true/false matching post-job.tsx', () => {
  const modalSrc = readProjectFile('src/components/jobs/JobPostModal.tsx');
  assert.ok(
    modalSrc.includes('publish_immediately: publishImmediately'),
    'JobPostModal.tsx must send publish_immediately: publishImmediately in createJob'
  );
  assert.ok(
    modalSrc.includes('onPress={() => handleSubmit(false)}'),
    'JobPostModal Save Draft button must call handleSubmit(false)'
  );
  assert.ok(
    modalSrc.includes('onPress={() => handleSubmit(true)}'),
    'JobPostModal Publish Job button must call handleSubmit(true)'
  );
});

runTest(28, 'Neither job creation flow relies on undocumented status field in POST /jobs', () => {
  const postJobSrc = readProjectFile('src/app/(app)/profile/post-job.tsx');
  const modalSrc = readProjectFile('src/components/jobs/JobPostModal.tsx');
  assert.equal(
    postJobSrc.includes("status: publishImmediately ? 'published' : 'draft'"),
    false,
    'post-job.tsx must not send status: published | draft in createJob/updateJob'
  );
  assert.equal(
    modalSrc.includes("status: publishImmediately ? 'published' : 'draft'"),
    false,
    'JobPostModal.tsx must not send status: published | draft in createJob/updateJob'
  );
});

runTest(29, 'Draft job publish flow uses POST /jobs/:id/publish and updates state properly', () => {
  const jobsApiSrc = readProjectFile('src/services/jobsApi.ts');
  assert.ok(
    jobsApiSrc.includes('url: `/jobs/${id}/publish`'),
    'jobsApi.ts must define POST /jobs/:id/publish'
  );
  const postJobSrc = readProjectFile('src/app/(app)/profile/post-job.tsx');
  const modalSrc = readProjectFile('src/components/jobs/JobPostModal.tsx');
  assert.ok(
    postJobSrc.includes('await publishJob(jobId).unwrap()'),
    'post-job.tsx must call publishJob(jobId) when publishing an edited draft'
  );
  assert.ok(
    modalSrc.includes('await publishJob(initialJob.id).unwrap()'),
    'JobPostModal.tsx must call publishJob(initialJob.id) when publishing an edited draft'
  );
});

runTest(30, 'Published job display prefers published_at over created_at', () => {
  const nowMs = Date.parse('2026-09-25T12:00:00Z');
  const job = {
    status: 'published',
    created_at: '2026-09-20T12:00:00Z', // 5d ago
    published_at: '2026-09-25T10:00:00Z', // 2h ago
  };
  assert.equal(jobFmt.resolveJobDisplayTimestamp(job), '2026-09-25T10:00:00Z');
  assert.equal(jobFmt.formatJobDisplayTime(job, { nowMs }), '2h ago');
});

runTest(31, 'Draft job display uses created_at when published_at is absent', () => {
  const nowMs = Date.parse('2026-09-25T12:00:00Z');
  const draftJob = {
    status: 'draft',
    created_at: '2026-09-24T12:00:00Z', // 1d ago
    published_at: null,
  };
  assert.equal(jobFmt.resolveJobDisplayTimestamp(draftJob), '2026-09-24T12:00:00Z');
  assert.equal(jobFmt.formatJobDisplayTime(draftJob, { nowMs }), '1d ago');
});

runTest(32, 'Timestamp formatter handles valid recent timestamps (<1m, minutes, hours, days)', () => {
  const nowMs = Date.parse('2026-09-25T12:00:00Z');
  assert.equal(jobFmt.formatJobTimestamp('2026-09-25T11:59:40Z', { nowMs }), 'Just now');
  assert.equal(jobFmt.formatJobTimestamp('2026-09-25T11:45:00Z', { nowMs }), '15m ago');
  assert.equal(jobFmt.formatJobTimestamp('2026-09-25T09:00:00Z', { nowMs }), '3h ago');
  assert.equal(jobFmt.formatJobTimestamp('2026-09-20T12:00:00Z', { nowMs }), '5d ago');
});

runTest(33, 'Timestamp formatter handles older timestamps (>30 days) with calendar date', () => {
  const nowMs = Date.parse('2026-09-25T12:00:00Z');
  const olderIso = '2026-07-15T12:00:00Z';
  const formatted = jobFmt.formatJobTimestamp(olderIso, { nowMs });
  assert.ok(
    formatted.includes('Jul') && formatted.includes('15') && formatted.includes('2026'),
    `Expected calendar date for >30d timestamp, got "${formatted}"`
  );
});

runTest(34, 'Timestamp formatter handles null, missing, invalid, and Go zero-date strings safely', () => {
  const invalidValues = [
    null,
    undefined,
    '',
    '   ',
    'not-a-date',
    '0001-01-01T00:00:00Z',
    '0001-01-01 00:00:00',
    '1970-01-01T00:00:00Z',
  ];
  for (const val of invalidValues) {
    assert.equal(jobFmt.isZeroOrInvalidTimestamp(val), true, `Expected "${val}" to be invalid`);
    const out = jobFmt.formatJobTimestamp(val);
    assert.equal(out, 'Date unavailable', `Expected "Date unavailable" for "${val}", got "${out}"`);
    assert.equal(out.includes('NaN'), false);
  }
});

runTest(35, 'Timestamp formatter handles future timestamps / clock skew without negative ages', () => {
  const nowMs = Date.parse('2026-09-25T12:00:00Z');
  // 2 minutes in the future (within 5-min clock skew tolerance) -> 'Just now'
  const skewIso = '2026-09-25T12:02:00Z';
  assert.equal(jobFmt.formatJobTimestamp(skewIso, { nowMs }), 'Just now');

  // 3 days in the future -> formatted calendar date, never "-3d ago"
  const farFutureIso = '2026-09-28T12:00:00Z';
  const futureOut = jobFmt.formatJobTimestamp(farFutureIso, { nowMs });
  assert.equal(futureOut.startsWith('-'), false, `Must never produce negative age: "${futureOut}"`);
  assert.ok(
    futureOut.includes('Sep') && futureOut.includes('28') && futureOut.includes('2026'),
    `Expected calendar date for future timestamp, got "${futureOut}"`
  );
});

runTest(36, 'Timestamp formatter handles timezone offsets consistently', () => {
  const nowMs = Date.parse('2026-09-25T12:00:00Z');
  // 2026-09-25T12:00:00+01:00 is 11:00:00Z -> exactly 1h ago
  const lagosTime = '2026-09-25T12:00:00+01:00';
  assert.equal(jobFmt.formatJobTimestamp(lagosTime, { nowMs }), '1h ago');
});

runTest(37, 'application_count is mapped and displayed on job views', () => {
  assert.equal(jobFmt.resolveJobApplicationCount({ application_count: 7 }), 7);
  assert.equal(jobFmt.resolveJobApplicationCount({ application_count: 0 }), 0);
  assert.equal(jobFmt.resolveJobApplicationCount({ applicant_count: 3 }), 3);
  assert.equal(jobFmt.resolveJobApplicationCount({}), null);
  assert.equal(jobFmt.formatJobApplicationCountLabel({ application_count: 1 }), '1 Applicant');
  assert.equal(jobFmt.formatJobApplicationCountLabel({ application_count: 4 }), '4 Applicants');

  const jobsScreenSrc = readProjectFile('src/app/(app)/profile/jobs.tsx');
  const feedSrc = readProjectFile('src/components/home/ServiceProviderJobFeed.tsx');
  assert.ok(
    jobsScreenSrc.includes('resolveJobApplicationCount(job)'),
    'jobs.tsx must use resolveJobApplicationCount(job)'
  );
  assert.ok(
    feedSrc.includes('resolveJobApplicationCount(job)'),
    'ServiceProviderJobFeed.tsx must use resolveJobApplicationCount(job)'
  );
});

runTest(38, 'owner_name / owner.full_name is mapped and displayed safely on job views', () => {
  assert.equal(
    jobFmt.resolveJobOwnerName({ owner_name: 'Chinedu Okafor' }),
    'Chinedu Okafor'
  );
  assert.equal(
    jobFmt.resolveJobOwnerName({
      owner_name: '',
      owner: { id: 'u1', full_name: 'Amina Bello' },
    }),
    'Amina Bello'
  );
  assert.equal(
    jobFmt.resolveJobOwnerName({}, 'Verified Client'),
    'Verified Client'
  );

  const feedSrc = readProjectFile('src/components/home/ServiceProviderJobFeed.tsx');
  const detailsHookSrc = readProjectFile('src/hooks/useJobDetails.ts');
  assert.ok(
    feedSrc.includes("resolveJobOwnerName(job, 'Verified Client')"),
    'ServiceProviderJobFeed.tsx must resolve owner name via resolveJobOwnerName'
  );
  assert.ok(
    detailsHookSrc.includes('resolveJobOwnerName(jobData, "Client")'),
    'useJobDetails.ts must resolve owner name via resolveJobOwnerName'
  );
});

console.log(`\n============================================================`);
console.log(`REM-05 Phase 2A Test Summary: ${passed} passed, ${failed} failed (Total: ${passed + failed})`);
console.log(`============================================================`);

if (failed > 0) {
  process.exit(1);
}

