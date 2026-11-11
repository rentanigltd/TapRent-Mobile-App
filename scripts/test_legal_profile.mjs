/**
 * Focused Automated Integration & Regression Test Suite for T22:
 * Real Legal Practitioner Profile Onboarding (GET /legal/profile, PUT /legal/profile)
 *
 * Covers all 28 T22 acceptance criteria against:
 * - src/types/legalProfile.ts
 * - src/services/legalProfileApi.ts
 * - src/services/api.ts
 * - src/utils/legalProfileForm.ts
 * - src/utils/roles.ts
 * - src/hooks/useLegalProfile.ts
 * - src/components/profile/LegalProfileFormView.tsx
 * - src/components/profile/LegalProfileSubcomponents.tsx
 * - src/components/profile/ProfessionalInfoCard.tsx
 * - src/components/home/LegalPractitionerWorkspaceCard.tsx
 * - src/app/(app)/profile/legal/profile.tsx
 * - src/app/(app)/(tabs)/more.tsx
 * - src/hooks/useProfile.ts
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import ts from 'typescript';
import { configureStore, createSlice } from '@reduxjs/toolkit';
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function readProjectFile(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function loadTsModule(relPath, extraMocks = {}) {
  const fullPath = path.join(ROOT, relPath);
  const source = fs.readFileSync(fullPath, 'utf8');
  const transpiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
    fileName: fullPath,
  }).outputText;

  const moduleObj = { exports: {} };
  const customRequire = (specifier) => {
    if (specifier in extraMocks) {
      return extraMocks[specifier];
    }
    throw new Error(`Unexpected import in transpiled module (${relPath}): ${specifier}`);
  };

  const fn = new vm.Script(
    `(function(exports, require, module, process, fetch, Headers) { ${transpiled} })`
  ).runInThisContext();
  fn(moduleObj.exports, customRequire, moduleObj, process, globalThis.fetch, Headers);
  return moduleObj.exports;
}

const rolesMod = loadTsModule('src/utils/roles.ts');
const legalProfileFormMod = loadTsModule('src/utils/legalProfileForm.ts', {
  '@/utils/roles': rolesMod,
  '@/types/legalProfile': {},
});

const activeHarnesses = [];

function makeJsonResponse(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

function createT22Harness({
  fetchMock,
  sessionToken = 'test-lawyer-jwt',
  userId = 'usr_lp_01',
  role = 'legal_practitioner',
} = {}) {
  const effectiveFetch =
    fetchMock ||
    (async () => makeJsonResponse(404, { success: false, error: 'Legal practitioner profile not found' }));

  const testApi = createApi({
    reducerPath: 'api',
    baseQuery: fetchBaseQuery({
      baseUrl: 'https://api.renta.test/api/v1',
      fetchFn: effectiveFetch,
      prepareHeaders: (headers, { getState }) => {
        const token = getState()?.auth?.token;
        if (token) {
          headers.set('authorization', `Bearer ${token}`);
        }
        return headers;
      },
    }),
    tagTypes: ['User', 'LegalProfile', 'Documents'],
    endpoints: () => ({}),
  });

  const authSlice = createSlice({
    name: 'auth',
    initialState: {
      isAuthenticated: Boolean(sessionToken),
      token: sessionToken,
      user: sessionToken
        ? {
            id: userId,
            name: 'A. Practitioner Esq.',
            activeRole: role,
            accountType: rolesMod.backendRoleToAccountRole(role) || 'Tenant',
          }
        : null,
    },
    reducers: {
      switchSession: (state, action) => {
        state.isAuthenticated = Boolean(action.payload?.token);
        state.token = action.payload?.token ?? null;
        state.user = action.payload?.user ?? null;
      },
      logout: (state) => {
        state.isAuthenticated = false;
        state.token = null;
        state.user = null;
      },
    },
  });

  const legalProfileApi = loadTsModule('src/services/legalProfileApi.ts', {
    '@/services/api': { api: testApi },
    '@/types/authApi': {},
    '@/types/legalProfile': {},
  });

  const store = configureStore({
    reducer: {
      auth: authSlice.reducer,
      [testApi.reducerPath]: testApi.reducer,
    },
    middleware: (getDefault) => getDefault().concat(testApi.middleware),
  });

  const harness = {
    store,
    api: testApi,
    authActions: authSlice.actions,
    endpoints: legalProfileApi.legalProfileApi.endpoints,
  };
  activeHarnesses.push(harness);
  return harness;
}

const SAMPLE_PROFILE_RESPONSE = {
  id: 'lp_prof_001',
  user_id: 'usr_lp_01',
  full_name: 'Chinedu Obi, Esq.',
  law_firm: 'Obi & Partners Legal Practitioners',
  bar_number: 'SCN/048192',
  jurisdiction_state: 'Lagos',
  office_address: 'Plot 15 Marina Street, Lagos Island, Lagos',
  phone_number: '+2348031234567',
  signature_url: 'https://res.cloudinary.com/demo/image/upload/v1/signatures/sample.png',
  stamp_seal_url: 'https://res.cloudinary.com/demo/image/upload/v1/stamps/sample_seal.png',
  is_verified: false,
  created_at: '2026-11-06T13:19:00.268004+01:00',
  updated_at: '2026-11-06T13:19:00.268004+01:00',
};

let passed = 0;
let failed = 0;

async function runTest(id, name, fn) {
  try {
    await fn();
    console.log(`✅ ${id} — ${name}`);
    passed += 1;
  } catch (err) {
    console.error(`❌ ${id} — ${name}`);
    console.error('  ', err?.stack || err?.message || err);
    failed += 1;
  }
}

console.log('===============================================================');
console.log('  RENTA MOBILE — T22 Legal Practitioner Profile Test Suite');
console.log('===============================================================\n');

// 1. GET /legal/profile uses the documented path
await runTest('T22.1', 'GET /legal/profile uses the documented path', async () => {
  const requests = [];
  const harness = createT22Harness({
    fetchMock: async (input) => {
      const req = input instanceof Request ? input : new Request(input);
      requests.push({ url: req.url, method: req.method });
      return makeJsonResponse(200, {
        success: true,
        message: 'Legal practitioner profile retrieved successfully',
        data: SAMPLE_PROFILE_RESPONSE,
      });
    },
  });

  const res = await harness.store.dispatch(harness.endpoints.getLegalProfile.initiate());
  assert.equal(requests.length, 1);
  assert.equal(new URL(requests[0].url).pathname, '/api/v1/legal/profile');
  assert.equal(requests[0].method, 'GET');
  assert.equal(res.data?.success, true);
});

// 2. PUT /legal/profile uses the documented path and method
await runTest('T22.2', 'PUT /legal/profile uses the documented path and method', async () => {
  const requests = [];
  const harness = createT22Harness({
    fetchMock: async (input) => {
      const req = input instanceof Request ? input : new Request(input);
      const bodyText = await req.clone().text();
      requests.push({ url: req.url, method: req.method, body: JSON.parse(bodyText) });
      return makeJsonResponse(200, {
        success: true,
        message: 'Legal practitioner profile updated successfully',
        data: SAMPLE_PROFILE_RESPONSE,
      });
    },
  });

  const payload = {
    bar_number: 'SCN/048192',
    jurisdiction_state: 'Lagos',
    office_address: 'Plot 15 Marina Street, Lagos Island, Lagos',
  };

  await harness.store.dispatch(harness.endpoints.updateLegalProfile.initiate(payload));
  assert.equal(requests.length, 1);
  assert.equal(new URL(requests[0].url).pathname, '/api/v1/legal/profile');
  assert.equal(requests[0].method, 'PUT');
  assert.deepEqual(requests[0].body, payload);
});

// 3. Both endpoints use existing Bearer authentication
await runTest('T22.3', 'Both endpoints attach Bearer authorization header', async () => {
  const authHeaders = [];
  const harness = createT22Harness({
    sessionToken: 'lawyer-secret-jwt-999',
    fetchMock: async (input) => {
      const req = input instanceof Request ? input : new Request(input);
      authHeaders.push(req.headers.get('authorization'));
      return makeJsonResponse(200, {
        success: true,
        message: 'OK',
        data: SAMPLE_PROFILE_RESPONSE,
      });
    },
  });

  await harness.store.dispatch(harness.endpoints.getLegalProfile.initiate());
  await harness.store.dispatch(
    harness.endpoints.updateLegalProfile.initiate({
      bar_number: 'SCN/048192',
      jurisdiction_state: 'Lagos',
      office_address: 'Plot 15 Marina Street',
    })
  );

  assert.ok(authHeaders.length >= 2);
  for (const headerVal of authHeaders) {
    assert.equal(headerVal, 'Bearer lawyer-secret-jwt-999');
  }
});

// 4. Request and response envelopes are mapped correctly
await runTest('T22.4', 'Request and response envelopes match documented wire schema', () => {
  const mappedForm = legalProfileFormMod.mapLegalProfileToFormValues(SAMPLE_PROFILE_RESPONSE);
  assert.equal(mappedForm.full_name, 'Chinedu Obi, Esq.');
  assert.equal(mappedForm.law_firm, 'Obi & Partners Legal Practitioners');
  assert.equal(mappedForm.bar_number, 'SCN/048192');
  assert.equal(mappedForm.jurisdiction_state, 'Lagos');
  assert.equal(mappedForm.office_address, 'Plot 15 Marina Street, Lagos Island, Lagos');
  assert.equal(mappedForm.phone_number, '+2348031234567');
  assert.equal(mappedForm.signature_url, SAMPLE_PROFILE_RESPONSE.signature_url);
  assert.equal(mappedForm.stamp_seal_url, SAMPLE_PROFILE_RESPONSE.stamp_seal_url);

  const wirePayload = legalProfileFormMod.buildUpdateLegalProfilePayload(mappedForm, SAMPLE_PROFILE_RESPONSE);
  assert.deepEqual(Object.keys(wirePayload).sort(), [
    'bar_number',
    'full_name',
    'jurisdiction_state',
    'law_firm',
    'office_address',
    'phone_number',
    'signature_url',
    'stamp_seal_url',
  ]);
});

// 5. Required professional fields are validated
await runTest('T22.5', 'Required professional fields are validated', () => {
  const emptyValues = legalProfileFormMod.createEmptyLegalProfileFormValues();
  const result = legalProfileFormMod.validateLegalProfileForm(emptyValues);
  assert.equal(result.isValid, false);
  assert.ok(result.errors.bar_number);
  assert.ok(result.errors.jurisdiction_state);
  assert.ok(result.errors.office_address);
});

// 6. Optional fields are handled according to the contract
await runTest('T22.6', 'Optional fields can be omitted during initial creation without blocking save', () => {
  const minimalValues = {
    full_name: '',
    law_firm: '',
    bar_number: 'SCN/112233',
    jurisdiction_state: 'Abuja',
    office_address: 'Suite 4, Central Business District, Abuja',
    phone_number: '',
    signature_url: '',
    stamp_seal_url: '',
  };

  const validation = legalProfileFormMod.validateLegalProfileForm(minimalValues);
  assert.equal(validation.isValid, true);
  assert.deepEqual(validation.errors, {});

  const payload = legalProfileFormMod.buildUpdateLegalProfilePayload(minimalValues, null);
  assert.deepEqual(payload, {
    bar_number: 'SCN/112233',
    jurisdiction_state: 'Abuja',
    office_address: 'Suite 4, Central Business District, Abuja',
  });
});

// 7. Whitespace-only required values are rejected
await runTest('T22.7', 'Whitespace-only required values are rejected', () => {
  const whitespaceValues = {
    full_name: '   ',
    law_firm: '   ',
    bar_number: '   \t  ',
    jurisdiction_state: '   ',
    office_address: '    ',
    phone_number: '   ',
    signature_url: '',
    stamp_seal_url: '',
  };

  const validation = legalProfileFormMod.validateLegalProfileForm(whitespaceValues);
  assert.equal(validation.isValid, false);
  assert.ok(validation.errors.bar_number);
  assert.ok(validation.errors.jurisdiction_state);
  assert.ok(validation.errors.office_address);
});

// 8. Valid bar numbers retain meaningful formatting
await runTest('T22.8', 'Valid bar numbers preserve slashes, hyphens, and casing across formats', () => {
  const formats = ['SCN/048192', 'NBA-LAG-2019-4410', 'EN/1234/88', 'FCT/BAR/0091A'];
  for (const barNo of formats) {
    const values = {
      ...legalProfileFormMod.createEmptyLegalProfileFormValues(),
      bar_number: `  ${barNo}  `,
      jurisdiction_state: 'Rivers',
      office_address: '10 Aba Road, Port Harcourt',
    };
    const validation = legalProfileFormMod.validateLegalProfileForm(values);
    assert.equal(validation.isValid, true, `Expected ${barNo} to be accepted`);
    const payload = legalProfileFormMod.buildUpdateLegalProfilePayload(values);
    assert.equal(payload.bar_number, barNo);
  }
});

// 9. Independent practitioners are not incorrectly forced to supply a law firm if optional
await runTest('T22.9', 'Independent practitioners are not forced to enter law_firm', () => {
  const values = {
    full_name: 'Barrister Ngozi Eze',
    law_firm: '',
    bar_number: 'SCN/099111',
    jurisdiction_state: 'Enugu',
    office_address: '22 Independence Layout, Enugu',
    phone_number: '+2348051112233',
    signature_url: '',
    stamp_seal_url: '',
  };

  const validation = legalProfileFormMod.validateLegalProfileForm(values);
  assert.equal(validation.isValid, true);
  assert.equal(validation.errors.law_firm, undefined);
});

// 10. Existing profile data prepopulates the form
await runTest('T22.10', 'Existing profile data prepopulates form values accurately', () => {
  const formValues = legalProfileFormMod.mapLegalProfileToFormValues(SAMPLE_PROFILE_RESPONSE);
  assert.equal(formValues.bar_number, SAMPLE_PROFILE_RESPONSE.bar_number);
  assert.equal(formValues.law_firm, SAMPLE_PROFILE_RESPONSE.law_firm);
  assert.equal(formValues.jurisdiction_state, SAMPLE_PROFILE_RESPONSE.jurisdiction_state);
  assert.equal(formValues.office_address, SAMPLE_PROFILE_RESPONSE.office_address);
  assert.equal(formValues.signature_url, SAMPLE_PROFILE_RESPONSE.signature_url);
  assert.equal(formValues.stamp_seal_url, SAMPLE_PROFILE_RESPONSE.stamp_seal_url);
});

// 11. Profile updates preserve unchanged values
await runTest('T22.11', 'Editing one field preserves existing untouched optional fields', () => {
  const hydrated = legalProfileFormMod.mapLegalProfileToFormValues(SAMPLE_PROFILE_RESPONSE);
  const edited = {
    ...hydrated,
    office_address: 'Plot 20 Adeola Odeku, Victoria Island, Lagos',
  };
  const payload = legalProfileFormMod.buildUpdateLegalProfilePayload(edited, SAMPLE_PROFILE_RESPONSE);
  assert.equal(payload.office_address, 'Plot 20 Adeola Odeku, Victoria Island, Lagos');
  assert.equal(payload.bar_number, SAMPLE_PROFILE_RESPONSE.bar_number);
  assert.equal(payload.law_firm, SAMPLE_PROFILE_RESPONSE.law_firm);
  assert.equal(payload.signature_url, SAMPLE_PROFILE_RESPONSE.signature_url);
  assert.equal(payload.stamp_seal_url, SAMPLE_PROFILE_RESPONSE.stamp_seal_url);
});

// 12. Clearing optional fields follows documented PUT semantics
await runTest('T22.12', 'Clearing previously saved optional fields sends explicit empty strings on PUT', () => {
  const hydrated = legalProfileFormMod.mapLegalProfileToFormValues(SAMPLE_PROFILE_RESPONSE);
  const cleared = {
    ...hydrated,
    law_firm: '',
    signature_url: '',
    stamp_seal_url: '',
  };
  const payload = legalProfileFormMod.buildUpdateLegalProfilePayload(cleared, SAMPLE_PROFILE_RESPONSE);
  assert.equal(payload.law_firm, '');
  assert.equal(payload.signature_url, '');
  assert.equal(payload.stamp_seal_url, '');
});

// 13. Backend validation errors are displayed
await runTest('T22.13', 'Backend 400/422 validation errors are extracted cleanly', () => {
  const backendErr = {
    status: 400,
    data: { success: false, error: 'bar_number is required and cannot be blank' },
  };
  const msg = legalProfileFormMod.extractLegalProfileErrorMessage(backendErr);
  assert.equal(msg, 'bar_number is required and cannot be blank');
});

// 14. Failed saves preserve entered values
await runTest('T22.14', 'useLegalProfile preserves user-entered form values when PUT fails', () => {
  const hookSource = readProjectFile('src/hooks/useLegalProfile.ts');
  // In the catch block, values are NOT reset — only submitError and lastSavedMessage are updated
  const catchSection = hookSource.slice(hookSource.indexOf('} catch (err: unknown) {'));
  assert.match(catchSection, /submitError:\s*errorMessage/);
  assert.doesNotMatch(catchSection, /mapLegalProfileToFormValues/);
  assert.match(hookSource, /lastSavedMessage:\s*null/);
});

// 15. Duplicate save taps produce only one request
await runTest('T22.15', 'Duplicate save taps are blocked synchronously via isSubmittingRef', () => {
  const hookSource = readProjectFile('src/hooks/useLegalProfile.ts');
  assert.match(hookSource, /const isSubmittingRef = useRef<boolean>\(false\)/);
  assert.match(hookSource, /if\s*\(isSubmittingRef\.current\s*\|\|\s*isMutationSaving\)\s*\{\s*return false;/);
  assert.match(hookSource, /isSubmittingRef\.current = true/);
  assert.match(hookSource, /finally\s*\{\s*isSubmittingRef\.current = false;\s*\}/);
});

// 16. Successful PUT refreshes or invalidates GET cache
await runTest('T22.16', 'Successful PUT /legal/profile invalidates LegalProfile tag and refetches GET cache', async () => {
  let getCount = 0;
  let putCalled = false;
  const harness = createT22Harness({
    fetchMock: async (input) => {
      const req = input instanceof Request ? input : new Request(input);
      if (req.method === 'GET') {
        getCount += 1;
        return makeJsonResponse(200, {
          success: true,
          message: 'OK',
          data: {
            ...SAMPLE_PROFILE_RESPONSE,
            law_firm: putCalled ? 'Updated Chambers LLP' : SAMPLE_PROFILE_RESPONSE.law_firm,
          },
        });
      }
      if (req.method === 'PUT') {
        putCalled = true;
        return makeJsonResponse(200, {
          success: true,
          message: 'Updated',
          data: { ...SAMPLE_PROFILE_RESPONSE, law_firm: 'Updated Chambers LLP' },
        });
      }
      return makeJsonResponse(404, { success: false, error: 'Not found' });
    },
  });

  // Subscribe so RTK Query tracks active cache tag invalidation
  const sub = harness.store.dispatch(harness.endpoints.getLegalProfile.initiate());
  await sub;
  assert.equal(getCount, 1);

  await harness.store.dispatch(
    harness.endpoints.updateLegalProfile.initiate({
      bar_number: 'SCN/048192',
      jurisdiction_state: 'Lagos',
      office_address: 'Plot 15 Marina Street',
      law_firm: 'Updated Chambers LLP',
    })
  );

  // Allow microtask refetch triggered by invalidatesTags: ['LegalProfile', 'User']
  await new Promise((resolve) => setTimeout(resolve, 25));
  assert.equal(getCount, 2);
  sub.unsubscribe();
});

// 17. Loading and retry states behave correctly
await runTest('T22.17', 'Legal profile screen renders loading, hard-error, and retry states', () => {
  const screenSource = readProjectFile('src/app/(app)/profile/legal/profile.tsx');
  assert.match(screenSource, /isInitialLoading/);
  assert.match(screenSource, /Loading Professional Profile\.\.\./);
  assert.match(screenSource, /isHardQueryError/);
  assert.match(screenSource, /actionLabel="Retry"/);
  assert.match(screenSource, /onActionPress=\{retryLoadProfile\}/);
});

// 18. First-time onboarding handles documented empty-profile responses
await runTest('T22.18', 'Documented 404 "Legal practitioner profile not found" triggers onboarding while other 404s do not', () => {
  assert.equal(
    legalProfileFormMod.isDocumentedUncreatedLegalProfileError({
      status: 404,
      data: { success: false, error: 'Legal practitioner profile not found' },
    }),
    true
  );

  // Arbitrary 404 (e.g. HTML 404 or endpoint mismatch) must NOT falsely enter onboarding
  assert.equal(
    legalProfileFormMod.isDocumentedUncreatedLegalProfileError({
      status: 404,
      data: { success: false, error: 'Route /v1/wrong-path not found' },
    }),
    false
  );
  assert.equal(
    legalProfileFormMod.isDocumentedUncreatedLegalProfileError({
      status: 500,
      data: { error: 'Legal practitioner profile not found' },
    }),
    false
  );
});

// 19. 401 and 403 are handled correctly
await runTest('T22.19', '401 expired session and 403 verification/permission errors are handled clearly', () => {
  const err401 = { status: 401 };
  assert.equal(
    legalProfileFormMod.extractLegalProfileErrorMessage(err401),
    'Your session has expired. Please sign in again.'
  );

  const err403Verification = {
    status: 403,
    data: {
      success: false,
      error:
        'Account verification required: please verify your email address or phone number to access this feature',
    },
  };
  assert.equal(legalProfileFormMod.isAccountVerificationRequiredError(err403Verification), true);
  assert.match(
    legalProfileFormMod.extractLegalProfileErrorMessage(err403Verification),
    /Account verification required/
  );
});

// 20. Non-Legal Practitioner roles cannot query or update the profile
await runTest('T22.20', 'Non-Legal Practitioner roles are blocked from querying or saving legal profile', () => {
  for (const nonLpRole of ['tenant', 'landlord', 'agent', 'service_provider', 'admin', '']) {
    assert.equal(legalProfileFormMod.isEligibleForLegalProfileRole(nonLpRole), false);
  }
  assert.equal(legalProfileFormMod.isEligibleForLegalProfileRole('legal_practitioner'), true);
  assert.equal(legalProfileFormMod.isEligibleForLegalProfileRole('Legal Practitioner'), true);

  const hookSource = readProjectFile('src/hooks/useLegalProfile.ts');
  assert.match(hookSource, /skip:\s*!canQueryLegalProfile/);
  assert.match(hookSource, /if\s*\(!canQueryLegalProfile\s*\|\|\s*!isLegalPractitioner\)\s*\{\s*return false;/);

  const screenSource = readProjectFile('src/app/(app)/profile/legal/profile.tsx');
  assert.match(screenSource, /!isLegalPractitioner\s*\?\s*\(\s*<LegalProfileStateView[^>]*Access Restricted/s);
});

// 21. Logout and account switching isolate cached profile data
await runTest('T22.21', 'Logout and account switching clear and isolate LegalProfile RTK Query cache', async () => {
  const harness = createT22Harness({
    sessionToken: 'lawyer-a-token',
    userId: 'usr_lp_a',
    fetchMock: async () =>
      makeJsonResponse(200, {
        success: true,
        message: 'OK',
        data: { ...SAMPLE_PROFILE_RESPONSE, user_id: 'usr_lp_a', bar_number: 'SCN/AAA111' },
      }),
  });

  await harness.store.dispatch(harness.endpoints.getLegalProfile.initiate());
  const cachedBefore = harness.endpoints.getLegalProfile.select()(harness.store.getState());
  assert.equal(cachedBefore.data?.data?.bar_number, 'SCN/AAA111');

  // Simulate clearAppSessionAndCache resetting RTK Query API state on logout
  harness.store.dispatch(harness.authActions.logout());
  harness.store.dispatch(harness.api.util.resetApiState());

  const cachedAfter = harness.endpoints.getLegalProfile.select()(harness.store.getState());
  assert.equal(cachedAfter.data, undefined);

  const authStorageSource = readProjectFile('src/utils/authStorage.ts');
  assert.match(authStorageSource, /api\.util\.resetApiState\(\)/);
});

// 22. In-flight old-session responses cannot overwrite the new session
await runTest('T22.22', 'In-flight response from Session A is discarded if Session B becomes active', () => {
  const hookSource = readProjectFile('src/hooks/useLegalProfile.ts');
  assert.match(hookSource, /activeSessionKeyRef\.current !== requestSessionKey/);
  assert.match(hookSource, /rawProfileData\.user_id !== user\.id/);
  assert.match(hookSource, /if\s*\(scopedState\.sessionKey !== accountSessionKey\)/);
});

// 23. Signature and seal fields do not trigger undocumented uploads
await runTest('T22.23', 'Signature and seal fields only accept remote HTTP/HTTPS URLs and reject local device paths without uploads', () => {
  const localPathValues = {
    bar_number: 'SCN/048192',
    jurisdiction_state: 'Lagos',
    office_address: 'Plot 15 Marina Street',
    full_name: '',
    law_firm: '',
    phone_number: '',
    signature_url: 'file:///var/mobile/Containers/Data/signature.png',
    stamp_seal_url: 'content://media/external/images/seal.png',
  };

  const validation = legalProfileFormMod.validateLegalProfileForm(localPathValues);
  assert.equal(validation.isValid, false);
  assert.match(validation.errors.signature_url, /Local device file paths are not supported/);
  assert.match(validation.errors.stamp_seal_url, /Local device file paths are not supported/);

  const validRemoteValues = {
    ...localPathValues,
    signature_url: 'https://res.cloudinary.com/demo/image/upload/v1/sig.png',
    stamp_seal_url: 'https://res.cloudinary.com/demo/image/upload/v1/seal.png',
  };
  assert.equal(legalProfileFormMod.validateLegalProfileForm(validRemoteValues).isValid, true);

  // Confirm legal profile modules do not import cloudinary uploaders or ImagePicker
  const hookSource = readProjectFile('src/hooks/useLegalProfile.ts');
  const formViewSource = readProjectFile('src/components/profile/LegalProfileFormView.tsx');
  assert.doesNotMatch(
    hookSource,
    /uploadImageToCloudinary|pickAndUploadImage|@\/utils\/cloudinary|expo-image-picker/
  );
  assert.doesNotMatch(
    formViewSource,
    /uploadImageToCloudinary|pickAndUploadImage|@\/utils\/cloudinary|expo-image-picker/
  );
});

// 24. Saving a profile does not falsely imply NBA verification
await runTest('T22.24', 'Saving a profile without backend is_verified=true shows neutral saved status, never NBA verified', () => {
  const unverifiedSaved = legalProfileFormMod.deriveLegalProfileStatusSummary({
    ...SAMPLE_PROFILE_RESPONSE,
    is_verified: false,
  });
  assert.equal(unverifiedSaved.isProfileSaved, true);
  assert.equal(unverifiedSaved.isRequiredInfoComplete, true);
  assert.equal(unverifiedSaved.isCredentialsVerified, false);
  assert.equal(unverifiedSaved.statusLabel, 'Professional Profile Saved');
  assert.doesNotMatch(unverifiedSaved.statusLabel, /NBA Verified/i);

  const verifiedByBackend = legalProfileFormMod.deriveLegalProfileStatusSummary({
    ...SAMPLE_PROFILE_RESPONSE,
    is_verified: true,
  });
  assert.equal(verifiedByBackend.isCredentialsVerified, true);
  assert.equal(verifiedByBackend.statusLabel, 'Credentials Verified');
});

// 25. T21 Legal Practitioner Workspace navigation remains functional
await runTest('T22.25', 'T21 Legal Practitioner Workspace links to /(app)/profile/legal/profile and /(app)/profile/legal/review-queue', () => {
  const workspaceSource = readProjectFile('src/components/home/LegalPractitionerWorkspaceCard.tsx');
  assert.match(workspaceSource, /\/\(app\)\/profile\/legal\/profile/);
  assert.match(workspaceSource, /\/\(app\)\/profile\/legal\/review-queue/);
  assert.match(workspaceSource, /\/\(app\)\/profile\/legal-doc\/vault/);
  assert.doesNotMatch(workspaceSource, /Pending Reviews:\s*\d+/i);

  const moreSource = readProjectFile('src/app/(app)/(tabs)/more.tsx');
  assert.match(moreSource, /\/\(app\)\/profile\/legal\/profile/);
  assert.match(moreSource, /\/\(app\)\/profile\/legal\/review-queue/);
});

// 26. T20 Document Vault remains functional
await runTest('T22.26', 'T20 Document Vault routes remain intact', () => {
  assert.ok(fs.existsSync(path.join(ROOT, 'src/app/(app)/profile/legal-doc/vault/index.tsx')));
  assert.ok(fs.existsSync(path.join(ROOT, 'src/app/(app)/profile/legal-doc/vault/[id].tsx')));
  assert.ok(fs.existsSync(path.join(ROOT, 'src/hooks/useDocumentVault.ts')));
  assert.ok(fs.existsSync(path.join(ROOT, 'src/hooks/useDocumentDetail.ts')));
});

// 27. T18/T19 document generation remains restricted to authorized roles
await runTest('T22.27', 'T18/T19 document generation templates remain restricted to Landlord and Agent roles', () => {
  const portalSource = readProjectFile('src/app/(app)/profile/portal.tsx');
  assert.match(portalSource, /isLandlordOrAgentRole\(accountType\)/);
  assert.match(portalSource, /Access Restricted/);
});

// 28. Existing Tenant, Landlord, Agent and Service Provider flows remain intact
await runTest('T22.28', 'Existing role helpers and profile flows remain intact for Tenant, Landlord, Agent, Service Provider', () => {
  assert.equal(rolesMod.isTenantRole('Tenant'), true);
  assert.equal(rolesMod.isLandlordOrAgentRole('Landlord'), true);
  assert.equal(rolesMod.isLandlordOrAgentRole('Agent'), true);
  assert.equal(rolesMod.isServiceProviderRole('Service Provider'), true);

  const profInfoSource = readProjectFile('src/components/profile/ProfessionalInfoCard.tsx');
  assert.match(profInfoSource, /isAgent/);
  assert.match(profInfoSource, /isServiceProvider/);
  assert.match(profInfoSource, /isLegalPractitioner/);
});

for (const h of activeHarnesses) {
  h.api?.util?.resetApiState?.();
}

console.log('\n---------------------------------------------------------------');
console.log(`T22 Summary: ${passed} passed, ${failed} failed (Total: ${passed + failed})`);
console.log('---------------------------------------------------------------');

if (failed > 0) {
  process.exit(1);
}

