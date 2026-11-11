import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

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
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
    fileName: fullPath,
  }).outputText;

  const moduleObj = { exports: {} };
  const customRequire = (specifier) => {
    if (specifier in extraMocks) {
      return extraMocks[specifier];
    }
    if (specifier === '@/utils/roles' || specifier === './roles') {
      return loadTsModule('src/utils/roles.ts', extraMocks);
    }
    throw new Error(`Unexpected import in transpiled test module (${relPath}): ${specifier}`);
  };

  const fn = new Function('exports', 'require', 'module', '__filename', '__dirname', transpiled);
  fn(moduleObj.exports, customRequire, moduleObj, fullPath, path.dirname(fullPath));
  return moduleObj.exports;
}

const rolesMod = loadTsModule('src/utils/roles.ts');

const mockCreateSlice = (config) => {
  const actionCreators = {};
  for (const key of Object.keys(config.reducers)) {
    actionCreators[key] = (payload) => ({ type: `${config.name}/${key}`, payload });
  }
  const reducer = (state = config.initialState, action) => {
    if (!action || typeof action.type !== 'string') return state;
    const prefix = `${config.name}/`;
    if (!action.type.startsWith(prefix)) return state;
    const caseName = action.type.slice(prefix.length);
    const handler = config.reducers[caseName];
    if (!handler) return state;
    const draft = structuredClone(state);
    handler(draft, action);
    return draft;
  };
  return {
    name: config.name,
    reducer,
    actions: actionCreators,
  };
};

const authSliceMod = loadTsModule('src/features/auth/authSlice.ts', {
  '@reduxjs/toolkit': { createSlice: mockCreateSlice },
  '@/utils/roles': rolesMod,
});

const authSelectorsMod = loadTsModule('src/features/auth/authSelectors.ts', {
  '@/utils/roles': rolesMod,
});

const accountTypeMockMod = loadTsModule('src/components/mock/onboarding/account-type.ts');
const urlsAndValidationMod = loadTsModule('src/services/documents/urlsAndValidation.ts');
const rentReceiptFormMod = loadTsModule('src/utils/rentReceiptForm.ts', {
  '@/services/documentsApi': urlsAndValidationMod,
  '@/services/documents/urlsAndValidation': urlsAndValidationMod,
});
const propertyInventoryFormMod = loadTsModule('src/utils/propertyInventoryForm.ts', {
  '@/services/documentsApi': urlsAndValidationMod,
  '@/services/documents/urlsAndValidation': urlsAndValidationMod,
  '@/utils/rentReceiptForm': rentReceiptFormMod,
  './rentReceiptForm': rentReceiptFormMod,
  'expo-file-system': { Directory: class {}, File: class {}, Paths: { document: '/tmp' } },
  'react-native': { Platform: { OS: 'ios' }, Share: { share: async () => ({}) } },
});

let passed = 0;
let failed = 0;

function runTest(id, name, fn) {
  try {
    fn();
    console.log(`✅ ${id} — ${name}`);
    passed += 1;
  } catch (err) {
    console.error(`❌ ${id} — ${name}`);
    console.error('  ', err.message || err);
    failed += 1;
  }
}

console.log('==========================================================');
console.log('  RENTA MOBILE — T21 Legal Practitioner Role Test Suite');
console.log('==========================================================\n');

// 1. Role model & normalization tests
runTest('T21.1', 'Legal Practitioner accepted by role type model', () => {
  assert.ok(rolesMod.BACKEND_ROLES.includes('legal_practitioner'));
  assert.ok(rolesMod.ACCOUNT_ROLES.includes('Legal Practitioner'));
  const userTs = readProjectFile('src/types/user.ts');
  const authApiTs = readProjectFile('src/types/authApi.ts');
  assert.match(userTs, /BackendRole/);
  assert.match(userTs, /AccountRole/);
  assert.match(authApiTs, /role:\s*BackendRole/);
});

runTest('T21.2', 'Existing roles remain valid', () => {
  const expectedBackendRoles = [
    'tenant',
    'landlord',
    'agent',
    'service_provider',
    'legal_practitioner',
  ];
  const expectedAccountRoles = [
    'Tenant',
    'Landlord',
    'Agent',
    'Service Provider',
    'Legal Practitioner',
  ];
  assert.deepEqual(rolesMod.BACKEND_ROLES, expectedBackendRoles);
  assert.deepEqual(rolesMod.ACCOUNT_ROLES, expectedAccountRoles);
  for (const role of expectedBackendRoles) {
    assert.equal(rolesMod.normalizeBackendRole(role), role);
  }
});

runTest('T21.3', 'Backend role normalization produces legal_practitioner', () => {
  assert.equal(rolesMod.normalizeBackendRole('legal_practitioner'), 'legal_practitioner');
  assert.equal(rolesMod.normalizeBackendRole('Legal Practitioner'), 'legal_practitioner');
  assert.equal(rolesMod.normalizeBackendRole('  LEGAL_PRACTITIONER  '), 'legal_practitioner');
  assert.equal(rolesMod.normalizeBackendRole('legal-practitioner'), 'legal_practitioner');
  assert.equal(rolesMod.accountRoleToBackendRole('Legal Practitioner'), 'legal_practitioner');
});

runTest('T21.4', 'Display labels map to Legal Practitioner', () => {
  assert.equal(rolesMod.backendRoleToAccountRole('legal_practitioner'), 'Legal Practitioner');
  assert.equal(rolesMod.backendRoleToAccountRole('Legal Practitioner'), 'Legal Practitioner');
  assert.equal(rolesMod.backendRoleToAccountRole('tenant'), 'Tenant');
  assert.equal(rolesMod.backendRoleToAccountRole('landlord'), 'Landlord');
  assert.equal(rolesMod.backendRoleToAccountRole('agent'), 'Agent');
  assert.equal(rolesMod.backendRoleToAccountRole('service_provider'), 'Service Provider');
});

runTest('T21.5', 'Unknown roles do not gain privileged access', () => {
  for (const unknownRole of ['admin', 'super_admin', 'lawyer', 'custom_role', '', null, undefined]) {
    assert.equal(rolesMod.normalizeBackendRole(unknownRole), null);
    assert.equal(rolesMod.isLegalPractitionerRole(unknownRole), false);
    assert.equal(rolesMod.isLandlordOrAgentRole(unknownRole), false);
    assert.equal(rolesMod.isServiceProviderRole(unknownRole), false);
    assert.equal(rolesMod.isSwitchableBackendRole(unknownRole), false);
  }
  const resolvedUnknown = rolesMod.resolveUserRoleInfo({
    role: 'admin',
    active_role: 'super_admin',
    accountType: 'Admin',
  });
  assert.equal(resolvedUnknown.isKnownRole, false);
  assert.equal(resolvedUnknown.backendRole, null);
  assert.equal(resolvedUnknown.isTenant, false);
  assert.equal(resolvedUnknown.isLandlord, false);
  assert.equal(resolvedUnknown.isAgent, false);
  assert.equal(resolvedUnknown.isServiceProvider, false);
  assert.equal(resolvedUnknown.isLegalPractitioner, false);
});

// 2. Authentication & session tests
runTest('T21.6', 'Legal Practitioner login response parsed correctly', () => {
  const loginEnvelopeUser = {
    id: 'usr-lp-001',
    full_name: 'Barrister Adaobi Nwosu',
    email: 'adaobi.nwosu@chambers.ng',
    phone_number: '+2348091112233',
    role: 'legal_practitioner',
    active_role: 'legal_practitioner',
    referral_code: 'LP2026',
  };

  const state = authSliceMod.default(
    undefined,
    authSliceMod.setAuthSuccess({
      token: 'jwt-lp-token',
      refreshToken: 'jwt-lp-refresh',
      user: loginEnvelopeUser,
    })
  );

  assert.equal(state.isAuthenticated, true);
  assert.equal(state.token, 'jwt-lp-token');
  assert.equal(state.user.id, 'usr-lp-001');
  assert.equal(state.user.name, 'Barrister Adaobi Nwosu');
  assert.equal(state.user.activeRole, 'legal_practitioner');
  assert.equal(state.user.accountType, 'Legal Practitioner');
});

runTest('T21.7', 'Redux authentication state preserves the role across profile updates and selectors', () => {
  let state = authSliceMod.default(
    undefined,
    authSliceMod.setAuthSuccess({
      token: 'jwt-lp-token',
      refreshToken: 'jwt-lp-refresh',
      user: {
        id: 'usr-lp-001',
        full_name: 'Barrister Adaobi Nwosu',
        email: 'adaobi.nwosu@chambers.ng',
        active_role: 'legal_practitioner',
      },
    })
  );

  state = authSliceMod.default(
    state,
    authSliceMod.updateUserProfile({
      phone: '+2348090001111',
      kycStatus: 'VERIFIED',
    })
  );

  const rootState = { auth: state };
  assert.equal(authSelectorsMod.selectAccountType(rootState), 'Legal Practitioner');
  assert.equal(authSelectorsMod.selectActiveBackendRole(rootState), 'legal_practitioner');
  assert.equal(authSelectorsMod.selectIsLegalPractitioner(rootState), true);
  assert.equal(state.user.activeRole, 'legal_practitioner');
  assert.equal(state.user.accountType, 'Legal Practitioner');
});

runTest('T21.8', 'Session restoration preserves the Legal Practitioner role', () => {
  // Simulate persisted session user loaded from SecureStore / AsyncStorage via getAuthSession()
  const persistedSessionUser = {
    id: 'usr-lp-restore-99',
    name: 'Chidi Okafor, Esq.',
    email: 'chidi@okaforlegal.ng',
    role: 'legal_practitioner',
    active_role: 'legal_practitioner',
  };

  const restoredState = authSliceMod.default(
    undefined,
    authSliceMod.setAuthSuccess({
      token: 'persisted-access-token',
      refreshToken: 'persisted-refresh-token',
      user: persistedSessionUser,
    })
  );

  const rootState = { auth: restoredState };
  assert.equal(restoredState.isAuthenticated, true);
  assert.equal(restoredState.isInitialized, true);
  assert.equal(authSelectorsMod.selectAccountType(rootState), 'Legal Practitioner');
  assert.equal(authSelectorsMod.selectActiveBackendRole(rootState), 'legal_practitioner');
  assert.equal(authSelectorsMod.selectIsLegalPractitioner(rootState), true);
});

runTest('T21.9', 'Logout clears the role and protected session data', () => {
  let state = authSliceMod.default(
    undefined,
    authSliceMod.setAuthSuccess({
      token: 'jwt-lp-token',
      refreshToken: 'jwt-lp-refresh',
      user: {
        id: 'usr-lp-001',
        full_name: 'Barrister Adaobi Nwosu',
        active_role: 'legal_practitioner',
      },
    })
  );

  state = authSliceMod.default(state, authSliceMod.logout());
  const rootState = { auth: state };

  assert.equal(state.isAuthenticated, false);
  assert.equal(state.token, null);
  assert.equal(state.refreshToken, null);
  assert.equal(state.user, null);
  assert.equal(authSelectorsMod.selectIsLegalPractitioner(rootState), false);

  const authStorageSource = readProjectFile('src/utils/authStorage.ts');
  assert.match(authStorageSource, /api\.util\.resetApiState\(\)/);
});

runTest('T21.10', 'Existing Tenant login remains functional', () => {
  const state = authSliceMod.default(
    undefined,
    authSliceMod.setAuthSuccess({
      token: 'tenant-tok',
      user: { id: 'u-tenant', full_name: 'Tunde Tenant', role: 'tenant' },
    })
  );
  const rootState = { auth: state };
  assert.equal(authSelectorsMod.selectAccountType(rootState), 'Tenant');
  assert.equal(authSelectorsMod.selectActiveBackendRole(rootState), 'tenant');
  assert.equal(authSelectorsMod.selectIsLegalPractitioner(rootState), false);
});

runTest('T21.11', 'Existing Landlord login remains functional', () => {
  const state = authSliceMod.default(
    undefined,
    authSliceMod.setAuthSuccess({
      token: 'landlord-tok',
      user: { id: 'u-landlord', full_name: 'Lekan Landlord', role: 'landlord' },
    })
  );
  const rootState = { auth: state };
  assert.equal(authSelectorsMod.selectAccountType(rootState), 'Landlord');
  assert.equal(authSelectorsMod.selectActiveBackendRole(rootState), 'landlord');
  assert.equal(authSelectorsMod.selectIsLegalPractitioner(rootState), false);
});

runTest('T21.12', 'Existing Agent login remains functional', () => {
  const state = authSliceMod.default(
    undefined,
    authSliceMod.setAuthSuccess({
      token: 'agent-tok',
      user: { id: 'u-agent', full_name: 'Amina Agent', role: 'agent' },
    })
  );
  const rootState = { auth: state };
  assert.equal(authSelectorsMod.selectAccountType(rootState), 'Agent');
  assert.equal(authSelectorsMod.selectActiveBackendRole(rootState), 'agent');
  assert.equal(authSelectorsMod.selectIsLegalPractitioner(rootState), false);
});

runTest('T21.13', 'Existing Service Provider login remains functional', () => {
  const state = authSliceMod.default(
    undefined,
    authSliceMod.setAuthSuccess({
      token: 'sp-tok',
      user: { id: 'u-sp', full_name: 'Segun Artisan', role: 'service_provider' },
    })
  );
  const rootState = { auth: state };
  assert.equal(authSelectorsMod.selectAccountType(rootState), 'Service Provider');
  assert.equal(authSelectorsMod.selectActiveBackendRole(rootState), 'service_provider');
  assert.equal(authSelectorsMod.selectIsLegalPractitioner(rootState), false);
});

// 3. Registration tests
runTest('T21.14', 'Legal Practitioner registration uses documented role value legal_practitioner', () => {
  const lpOption = accountTypeMockMod.ACCOUNT_TYPES.find(
    (item) => item.id === 'Legal Practitioner'
  );
  assert.ok(lpOption, 'ACCOUNT_TYPES must include Legal Practitioner');
  assert.equal(lpOption.label, 'Legal Practitioner');

  const backendRole = rolesMod.accountRoleToBackendRole(lpOption.id);
  assert.equal(backendRole, 'legal_practitioner');

  const useAccountTypeSource = readProjectFile('src/hooks/useAccountType.ts');
  assert.match(useAccountTypeSource, /accountRoleToBackendRole\(selectedType\)/);
  assert.match(useAccountTypeSource, /isSubmittingRef/);

  // Verify Postman contract alignment
  const postmanMain = readProjectFile('TapRent.postman_collection.json');
  assert.match(
    postmanMain,
    /tenant,\s*landlord,\s*service_provider,\s*agent,\s*legal_practitioner/
  );
});

runTest('T21.15', 'Unsupported registration roles are rejected and not falsely presented as functional', () => {
  assert.equal(rolesMod.accountRoleToBackendRole('Admin'), null);
  assert.equal(rolesMod.accountRoleToBackendRole('Property Manager'), null);
  assert.equal(rolesMod.accountRoleToBackendRole(''), null);

  const useAccountTypeSource = readProjectFile('src/hooks/useAccountType.ts');
  assert.match(useAccountTypeSource, /if\s*\(!backendRole\)/);
  assert.match(useAccountTypeSource, /Invalid Account Type/);
});

// 4. Navigation & access control tests
runTest('T21.16', 'Legal Practitioner navigation lands in valid Legal Practitioner workspace without redirecting to unrelated role', () => {
  const homeIndexSource = readProjectFile('src/app/(app)/(tabs)/index.tsx');
  const useHomeSource = readProjectFile('src/hooks/useHome.ts');
  const workspaceCardSource = readProjectFile(
    'src/components/home/LegalPractitionerWorkspaceCard.tsx'
  );
  const tabsLayoutSource = readProjectFile('src/app/(app)/(tabs)/_layout.tsx');

  assert.match(useHomeSource, /isLegalPractitionerRole\(accountType\)/);
  assert.match(homeIndexSource, /isLegalPractitioner\s*\?\s*\(\s*<LegalPractitionerWorkspaceCard/);
  assert.match(workspaceCardSource, /Legal Practitioner Workspace/);
  assert.match(workspaceCardSource, /\/\(app\)\/profile\/legal-doc\/vault/);
  assert.match(tabsLayoutSource, /hidePropertyFavourites\s*\?\s*null\s*:\s*undefined/);
});

runTest('T21.17', 'Legal Practitioner cannot access landlord-only or admin-only actions', () => {
  assert.equal(rolesMod.isLandlordOrAgentRole('Legal Practitioner'), false);
  assert.equal(rolesMod.isLandlordOrAgentRole('legal_practitioner'), false);
  assert.equal(rentReceiptFormMod.isEligibleForRentReceiptRole('Legal Practitioner'), false);
  assert.equal(
    propertyInventoryFormMod.isEligibleForPropertyInventoryRole('Legal Practitioner'),
    false
  );

  const portalSource = readProjectFile('src/app/(app)/profile/portal.tsx');
  assert.match(portalSource, /const canGenerateTemplates = isLandlordOrAgentRole\(accountType\)/);
  assert.match(portalSource, /if\s*\(!canGenerateTemplates\)/);

  const moreSource = readProjectFile('src/app/(app)/(tabs)/more.tsx');
  assert.match(moreSource, /accountType === "Legal Practitioner"/);
  assert.match(moreSource, /Legal Practitioner Workspace/);
});

runTest('T21.18', 'Existing role-aware routes continue working for Tenant, Landlord, Agent, Service Provider', () => {
  assert.equal(rolesMod.isTenantRole('Tenant'), true);
  assert.equal(rolesMod.isLandlordOrAgentRole('Landlord'), true);
  assert.equal(rolesMod.isLandlordOrAgentRole('Agent'), true);
  assert.equal(rolesMod.isServiceProviderRole('Service Provider'), true);

  assert.equal(rentReceiptFormMod.isEligibleForRentReceiptRole('Landlord'), true);
  assert.equal(rentReceiptFormMod.isEligibleForRentReceiptRole('Agent'), true);
  assert.equal(
    propertyInventoryFormMod.isEligibleForPropertyInventoryRole('Landlord'),
    true
  );
  assert.equal(propertyInventoryFormMod.isEligibleForPropertyInventoryRole('Agent'), true);
});

runTest('T21.19', 'Document Vault cross-account isolation remains intact for Legal Practitioner sessions', () => {
  const useDocumentVaultSource = readProjectFile('src/hooks/useDocumentVault.ts');
  const useDocumentDetailSource = readProjectFile('src/hooks/useDocumentDetail.ts');

  assert.match(useDocumentVaultSource, /accountSessionKey/);
  assert.match(useDocumentDetailSource, /accountSessionKey/);
});

// 5. Non-scope & regression tests
runTest('T21.20', 'Legal Practitioner role switching is not invented', () => {
  assert.equal(rolesMod.isSwitchableBackendRole('legal_practitioner'), false);
  assert.equal(rolesMod.isSwitchableBackendRole('Legal Practitioner'), false);
  assert.deepEqual(rolesMod.SWITCHABLE_BACKEND_ROLES, [
    'tenant',
    'landlord',
    'agent',
    'service_provider',
  ]);

  const switchTypeSource = readProjectFile('src/app/(app)/profile/switch-type.tsx');
  assert.doesNotMatch(switchTypeSource, /roleKey:\s*['"]legal_practitioner['"]/);
  assert.match(switchTypeSource, /if\s*\(isLegalPractitioner\)/);

  const moreSource = readProjectFile('src/app/(app)/(tabs)/more.tsx');
  assert.match(moreSource, /accountType !== "Legal Practitioner"/);
});

runTest('T21.21', 'T18, T19, and T20 workflows remain intact', () => {
  assert.ok(fs.existsSync(path.join(ROOT, 'src/app/(app)/profile/legal-doc/rent-receipt.tsx')));
  assert.ok(
    fs.existsSync(path.join(ROOT, 'src/app/(app)/profile/legal-doc/property-inventory.tsx'))
  );
  assert.ok(
    fs.existsSync(path.join(ROOT, 'src/app/(app)/profile/legal-doc/vault/index.tsx'))
  );
  assert.ok(fs.existsSync(path.join(ROOT, 'src/app/(app)/profile/legal-doc/vault/[id].tsx')));
});

runTest('T21.22', 'No fake legal practitioner review queue counts, approval stats, or NBA verification status appear', () => {
  const workspaceCardSource = readProjectFile(
    'src/components/home/LegalPractitionerWorkspaceCard.tsx'
  );
  const profInfoSource = readProjectFile('src/components/profile/ProfessionalInfoCard.tsx');

  // Ensure no fabricated numeric counts or fake NBA verification badges exist
  assert.doesNotMatch(workspaceCardSource, /NBA Verified|Bar Verified|Pending Reviews:\s*\d+/i);
  assert.doesNotMatch(profInfoSource, /NBA Verified|Bar Verified|SAN-\d+/i);
  assert.match(
    workspaceCardSource,
    /NBA Bar Number onboarding, firm credentials, digital stamp\/seal\s+configuration, and the Legal Review Queue will be enabled in\s+upcoming updates/
  );
});

console.log('\n----------------------------------------------------------');
console.log(`T21 Summary: ${passed} passed, ${failed} failed (Total: ${passed + failed})`);
console.log('----------------------------------------------------------');

if (failed > 0) {
  process.exit(1);
}

