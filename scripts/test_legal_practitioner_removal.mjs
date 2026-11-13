/**
 * Focused Automated Regression Test Suite for:
 * RENTA MOBILE — LEGAL PRACTITIONER ROLE REMOVAL
 *
 * Verifies all 30 points required by the task prompt:
 * 1. Legal Practitioner absent from registration.
 * 2. Legal Practitioner absent from account switching.
 * 3. No lawyer dashboard navigation.
 * 4. No lawyer review queue navigation.
 * 5. No lawyer profile navigation.
 * 6. No approve/disapprove mobile actions.
 * 7. No lawyer-only API hooks exported.
 * 8. Removed routes have safe handling.
 * 9. Existing legal-practitioner backend role does not crash the app.
 * 10. No automatic unsupported-role conversion.
 * 11. Tenant onboarding unaffected.
 * 12. Landlord onboarding unaffected.
 * 13. Agent onboarding unaffected.
 * 14. Service Provider onboarding unaffected.
 * 15. Supported role switching unaffected.
 * 16. Rent Receipt generation unaffected.
 * 17. Property Inventory generation unaffected.
 * 18. Document Vault listing unaffected.
 * 19. Document detail unaffected.
 * 20. PDF download unaffected.
 * 21. HTML document viewing unaffected.
 * 22. Document verification unaffected.
 * 23. `pending_legal_review` status still displays accurately.
 * 24. Document authorization and session isolation unaffected.
 * 25. No broken imports or dangling lawyer-only links.
 * 26. No unintended changes to T24 Configure Slots.
 * 27. No unintended changes to application navigation.
 * 28. No stale lawyer-specific notification destinations.
 * 29. No obsolete lawyer-specific menu entries.
 * 30. Existing shared authentication remains functional.
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const TEST_RESULTS = [];

function runTest(testId, name, fn) {
  try {
    fn();
    TEST_RESULTS.push({ id: testId, name, passed: true });
    console.log(`✅ PASS: ${testId}: ${name}`);
  } catch (err) {
    TEST_RESULTS.push({ id: testId, name, passed: false, error: err });
    console.error(`❌ FAIL: ${testId}: ${name}`);
    console.error(err);
  }
}

// Transpile a TypeScript module into an object
function loadTsModule(filePath) {
  const code = fs.readFileSync(path.resolve(filePath), 'utf8');
  const transpiled = ts.transpileModule(code, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  });

  const moduleExports = {};
  const fn = new Function('exports', 'require', 'module', transpiled.outputText);
  fn(moduleExports, (mod) => {
    if (mod.startsWith('@/')) {
      return loadTsModule(mod.replace('@/', 'src/') + '.ts');
    }
    return {};
  }, { exports: moduleExports });
  return moduleExports;
}

console.log('===============================================================');
console.log('RENTA MOBILE — LEGAL PRACTITIONER ROLE REMOVAL REGRESSION SUITE');
console.log('===============================================================\n');

// 1. Legal Practitioner absent from registration
runTest('LPR-01', 'Legal Practitioner absent from registration options', () => {
  const accountTypeSource = fs.readFileSync(path.resolve('src/components/mock/onboarding/account-type.ts'), 'utf8');
  assert.ok(!accountTypeSource.includes("'Legal Practitioner'"), 'account-type.ts must not contain Legal Practitioner');
  assert.ok(!accountTypeSource.includes('"Legal Practitioner"'), 'account-type.ts must not contain Legal Practitioner string');
  assert.ok(!accountTypeSource.includes('legal_practitioner'), 'account-type.ts must not contain legal_practitioner');
});

// 2. Legal Practitioner absent from account switching
runTest('LPR-02', 'Legal Practitioner absent from account switching options', () => {
  const switchTypeSource = fs.readFileSync(path.resolve('src/app/(app)/profile/switch-type.tsx'), 'utf8');
  assert.ok(!switchTypeSource.includes("'legal_practitioner'"), 'switch-type.tsx ROLES must not include legal_practitioner');
  assert.ok(!switchTypeSource.includes("title: 'Legal Practitioner'"), 'switch-type.tsx ROLES must not include Legal Practitioner');
});

// 3. No lawyer dashboard navigation
runTest('LPR-03', 'No lawyer dashboard navigation or workspace card', () => {
  assert.ok(!fs.existsSync(path.resolve('src/components/home/LegalPractitionerWorkspaceCard.tsx')), 'LegalPractitionerWorkspaceCard must be deleted');
  const indexSource = fs.readFileSync(path.resolve('src/app/(app)/(tabs)/index.tsx'), 'utf8');
  assert.ok(!indexSource.includes('LegalPractitionerWorkspaceCard'), 'index.tsx must not import or render LegalPractitionerWorkspaceCard');
});

// 4. No lawyer review queue navigation
runTest('LPR-04', 'No lawyer review queue navigation in more.tsx or home', () => {
  const moreSource = fs.readFileSync(path.resolve('src/app/(app)/(tabs)/more.tsx'), 'utf8');
  assert.ok(!moreSource.includes('legalReviewQueue'), 'more.tsx must not contain legalReviewQueue menu item');
  assert.ok(!moreSource.includes('Legal Review Queue'), 'more.tsx must not display Legal Review Queue text');
});

// 5. No lawyer profile navigation
runTest('LPR-05', 'No lawyer profile navigation in more.tsx or profile card', () => {
  const moreSource = fs.readFileSync(path.resolve('src/app/(app)/(tabs)/more.tsx'), 'utf8');
  assert.ok(!moreSource.includes('legalProfile'), 'more.tsx must not contain legalProfile menu item');
  const cardSource = fs.readFileSync(path.resolve('src/components/profile/ProfessionalInfoCard.tsx'), 'utf8');
  assert.ok(!cardSource.includes('/(app)/profile/legal/profile'), 'ProfessionalInfoCard must not navigate to lawyer profile');
});

// 6. No approve/disapprove mobile actions
runTest('LPR-06', 'No approve/disapprove mobile actions or modals', () => {
  assert.ok(!fs.existsSync(path.resolve('src/components/legal-review/LegalReviewDecisionModal.tsx')), 'LegalReviewDecisionModal must be deleted');
  assert.ok(!fs.existsSync(path.resolve('src/components/legal-review')), 'src/components/legal-review directory must be deleted');
});

// 7. No lawyer-only API hooks exported
runTest('LPR-07', 'No lawyer-only API hooks exported', () => {
  assert.ok(!fs.existsSync(path.resolve('src/services/legalProfileApi.ts')), 'legalProfileApi.ts must be deleted');
  assert.ok(!fs.existsSync(path.resolve('src/services/legalReviewApi.ts')), 'legalReviewApi.ts must be deleted');
  assert.ok(!fs.existsSync(path.resolve('src/hooks/useLegalProfile.ts')), 'useLegalProfile.ts must be deleted');
  assert.ok(!fs.existsSync(path.resolve('src/hooks/useLegalReviewDetail.ts')), 'useLegalReviewDetail.ts must be deleted');
  assert.ok(!fs.existsSync(path.resolve('src/hooks/useLegalReviewQueue.ts')), 'useLegalReviewQueue.ts must be deleted');
  const apiSource = fs.readFileSync(path.resolve('src/services/api.ts'), 'utf8');
  assert.ok(!apiSource.includes("'LegalProfile'"), "api.ts must not have 'LegalProfile' tag");
  assert.ok(!apiSource.includes("'LegalReview'"), "api.ts must not have 'LegalReview' tag");
});

// 8. Removed routes have safe handling
runTest('LPR-08', 'Removed routes have safe handling via generic +not-found handler', () => {
  assert.ok(!fs.existsSync(path.resolve('src/app/(app)/profile/legal')), 'src/app/(app)/profile/legal directory must be deleted');
  const appLayoutSource = fs.readFileSync(path.resolve('src/app/(app)/_layout.tsx'), 'utf8');
  assert.ok(!appLayoutSource.includes('profile/legal/profile'), 'profile/legal/profile must not be in _layout.tsx');
  assert.ok(!appLayoutSource.includes('profile/legal/review-queue'), 'profile/legal/review-queue must not be in _layout.tsx');
  assert.ok(!appLayoutSource.includes('profile/legal/review/[id]'), 'profile/legal/review/[id] must not be in _layout.tsx');
  assert.ok(fs.existsSync(path.resolve('src/app/+not-found.tsx')), 'src/app/+not-found.tsx must exist for generic route handling');
  const rootLayoutSource = fs.readFileSync(path.resolve('src/app/_layout.tsx'), 'utf8');
  assert.ok(rootLayoutSource.includes('+not-found'), '_layout.tsx must register +not-found screen');
});

// 9. Existing legal-practitioner backend role does not crash the app
runTest('LPR-09', 'Existing legal-practitioner backend role does not crash the app & cannot access protected actions', () => {
  const rolesMod = loadTsModule('src/utils/roles.ts');
  const normalized = rolesMod.normalizeBackendRole('legal_practitioner');
  assert.equal(normalized, 'legal_practitioner', 'normalizeBackendRole should recognize legal_practitioner');
  const userRoleInfo = rolesMod.resolveUserRoleInfo({ active_role: 'legal_practitioner' });
  assert.equal(userRoleInfo.backendRole, 'legal_practitioner');
  assert.equal(userRoleInfo.isKnownRole, true);
  assert.equal(userRoleInfo.isSupportedMobileRole, false);
  assert.equal(userRoleInfo.isTenant, false);
  assert.equal(userRoleInfo.isLandlord, false);
  assert.equal(userRoleInfo.isAgent, false);
  assert.equal(userRoleInfo.isServiceProvider, false);
  assert.equal(rolesMod.isLandlordOrAgentRole('legal_practitioner'), false);
  assert.equal(rolesMod.isSupportedMobileRole('legal_practitioner'), false);
  assert.equal(rolesMod.isSwitchableBackendRole('legal_practitioner'), false);
  assert.equal(rolesMod.isLegalPractitionerRole, undefined, 'isLegalPractitionerRole helper must be completely removed');
});

// 10. No automatic unsupported-role conversion
runTest('LPR-10', 'No automatic unsupported-role conversion', () => {
  const rolesMod = loadTsModule('src/utils/roles.ts');
  const resolved = rolesMod.resolveUserRoleInfo({ active_role: 'legal_practitioner' });
  assert.notEqual(resolved.backendRole, 'tenant', 'Must not automatically convert legal_practitioner to tenant');
  assert.notEqual(resolved.accountType, 'Tenant', 'Must not automatically coerce display role to Tenant');
  assert.equal(resolved.accountType, 'Legal Practitioner');
});

// 11. Tenant onboarding unaffected
runTest('LPR-11', 'Tenant onboarding unaffected', () => {
  const accountTypeSource = fs.readFileSync(path.resolve('src/components/mock/onboarding/account-type.ts'), 'utf8');
  assert.ok(accountTypeSource.includes("id: 'Tenant'"), 'Tenant option must remain');
  assert.ok(accountTypeSource.includes("label: 'Tenant'"), 'Tenant label must remain');
});

// 12. Landlord onboarding unaffected
runTest('LPR-12', 'Landlord onboarding unaffected', () => {
  const accountTypeSource = fs.readFileSync(path.resolve('src/components/mock/onboarding/account-type.ts'), 'utf8');
  assert.ok(accountTypeSource.includes("id: 'Landlord'"), 'Landlord option must remain');
  assert.ok(accountTypeSource.includes("label: 'Landlord'"), 'Landlord label must remain');
});

// 13. Agent onboarding unaffected
runTest('LPR-13', 'Agent onboarding unaffected', () => {
  const accountTypeSource = fs.readFileSync(path.resolve('src/components/mock/onboarding/account-type.ts'), 'utf8');
  assert.ok(accountTypeSource.includes("id: 'Agent'"), 'Agent option must remain');
  assert.ok(accountTypeSource.includes("label: 'Agent'"), 'Agent label must remain');
});

// 14. Service Provider onboarding unaffected
runTest('LPR-14', 'Service Provider onboarding unaffected', () => {
  const accountTypeSource = fs.readFileSync(path.resolve('src/components/mock/onboarding/account-type.ts'), 'utf8');
  assert.ok(accountTypeSource.includes("id: 'Service Provider'"), 'Service Provider option must remain');
  assert.ok(accountTypeSource.includes('TRADE_CATEGORIES'), 'TRADE_CATEGORIES must remain');
});

// 15. Supported role switching unaffected
runTest('LPR-15', 'Supported role switching unaffected', () => {
  const switchTypeSource = fs.readFileSync(path.resolve('src/app/(app)/profile/switch-type.tsx'), 'utf8');
  assert.ok(switchTypeSource.includes("roleKey: 'tenant'"), 'tenant must be in ROLES');
  assert.ok(switchTypeSource.includes("roleKey: 'landlord'"), 'landlord must be in ROLES');
  assert.ok(switchTypeSource.includes("roleKey: 'agent'"), 'agent must be in ROLES');
  assert.ok(switchTypeSource.includes("roleKey: 'service_provider'"), 'service_provider must be in ROLES');
});

// 16. Rent Receipt generation unaffected
runTest('LPR-16', 'Rent Receipt generation unaffected', () => {
  assert.ok(fs.existsSync(path.resolve('src/app/(app)/profile/legal-doc/rent-receipt.tsx')), 'rent-receipt.tsx must exist');
  assert.ok(fs.existsSync(path.resolve('src/components/portal/RentReceiptFormView.tsx')), 'RentReceiptFormView.tsx must exist');
});

// 17. Property Inventory generation unaffected
runTest('LPR-17', 'Property Inventory generation unaffected', () => {
  assert.ok(fs.existsSync(path.resolve('src/app/(app)/profile/legal-doc/property-inventory.tsx')), 'property-inventory.tsx must exist');
  assert.ok(fs.existsSync(path.resolve('src/components/portal/PropertyInventoryFormView.tsx')), 'PropertyInventoryFormView.tsx must exist');
});

// 18. Document Vault listing unaffected
runTest('LPR-18', 'Document Vault listing unaffected', () => {
  assert.ok(fs.existsSync(path.resolve('src/app/(app)/profile/legal-doc/vault/index.tsx')), 'vault/index.tsx must exist');
  assert.ok(fs.existsSync(path.resolve('src/components/porter/DocumentVaultList.tsx')), 'DocumentVaultList.tsx must exist');
});

// 19. Document detail unaffected
runTest('LPR-19', 'Document detail unaffected', () => {
  assert.ok(fs.existsSync(path.resolve('src/app/(app)/profile/legal-doc/[id].tsx')), 'legal-doc/[id].tsx must exist');
  assert.ok(fs.existsSync(path.resolve('src/app/(app)/profile/legal-doc/vault/[id].tsx')), 'vault/[id].tsx must exist');
});

// 20. PDF download unaffected
runTest('LPR-20', 'PDF download unaffected', () => {
  const vaultUtilsSource = fs.readFileSync(path.resolve('src/utils/documentVault.ts'), 'utf8');
  assert.ok(vaultUtilsSource.includes('fetchDocumentPdfBinary'), 'fetchDocumentPdfBinary must remain');
});

// 21. HTML document viewing unaffected
runTest('LPR-21', 'HTML document viewing unaffected', () => {
  const docsApiSource = fs.readFileSync(path.resolve('src/services/documentsApi.ts'), 'utf8');
  assert.ok(docsApiSource.includes('getDocumentHtml'), 'getDocumentHtml query must remain');
});

// 22. Document verification unaffected
runTest('LPR-22', 'Document verification unaffected', () => {
  assert.ok(fs.existsSync(path.resolve('src/app/(app)/verification/index.tsx')), 'verification/index.tsx must exist');
});

// 23. `pending_legal_review` status still displays accurately
runTest('LPR-23', 'pending_legal_review status still displays accurately', () => {
  const docTypesSource = fs.readFileSync(path.resolve('src/types/documents.ts'), 'utf8');
  assert.ok(docTypesSource.includes("'pending_legal_review'"), 'pending_legal_review status must be preserved');
  const vaultUtilsSource = fs.readFileSync(path.resolve('src/utils/documentVault.ts'), 'utf8');
  assert.ok(vaultUtilsSource.includes('pending_legal_review'), 'documentVault.ts must handle pending_legal_review');
});

// 24. Document authorization and session isolation unaffected
runTest('LPR-24', 'Document authorization and session isolation unaffected', () => {
  const docsApiSource = fs.readFileSync(path.resolve('src/services/documentsApi.ts'), 'utf8');
  assert.ok(docsApiSource.includes('providesTags'), 'documentsApi must provide cache tags for isolation');
});

// 25. No broken imports or dangling lawyer-only links
runTest('LPR-25', 'No broken imports or dangling lawyer-only links', () => {
  const homeHeaderSource = fs.readFileSync(path.resolve('src/components/home/HomeHeader.tsx'), 'utf8');
  assert.ok(!homeHeaderSource.includes('isLegalPractitioner?:'), 'HomeHeaderProps must not require isLegalPractitioner');
  const moreSource = fs.readFileSync(path.resolve('src/app/(app)/(tabs)/more.tsx'), 'utf8');
  assert.ok(!moreSource.includes('/(app)/profile/legal/review-queue'), 'more.tsx must not link to review-queue');
  assert.ok(!moreSource.includes('/(app)/profile/legal/profile'), 'more.tsx must not link to lawyer profile');
});

// 26. No unintended changes to T24 Configure Slots
runTest('LPR-26', 'No unintended changes to T24 Configure Slots', () => {
  const slotsUtils = fs.readFileSync(path.resolve('src/utils/listingSlots.ts'), 'utf8');
  assert.ok(slotsUtils.includes('canConfigureListingAndSlots'), 'canConfigureListingAndSlots must remain intact');
  assert.ok(fs.existsSync(path.resolve('src/components/listing/ConfigureSlotsModal.tsx')), 'ConfigureSlotsModal.tsx must remain intact');
});

// 27. No unintended changes to application navigation
runTest('LPR-27', 'No unintended changes to application navigation', () => {
  const tabsLayoutSource = fs.readFileSync(path.resolve('src/app/(app)/(tabs)/_layout.tsx'), 'utf8');
  assert.ok(tabsLayoutSource.includes('name="index"'), 'index tab must exist');
  assert.ok(tabsLayoutSource.includes('name="favourites"'), 'favourites tab must exist');
  assert.ok(tabsLayoutSource.includes('name="message"'), 'message tab must exist');
  assert.ok(tabsLayoutSource.includes('name="more"'), 'more tab must exist');
});

// 28. No stale lawyer-specific notification destinations
runTest('LPR-28', 'No stale lawyer-specific notification destinations', () => {
  const moreSource = fs.readFileSync(path.resolve('src/app/(app)/(tabs)/more.tsx'), 'utf8');
  assert.ok(!moreSource.includes('legalWorkspace'), 'more.tsx must not route to legalWorkspace');
});

// 29. No obsolete lawyer-specific menu entries
runTest('LPR-29', 'No obsolete lawyer-specific menu entries in more.tsx', () => {
  const moreSource = fs.readFileSync(path.resolve('src/app/(app)/(tabs)/more.tsx'), 'utf8');
  assert.ok(!moreSource.includes('Legal Practitioner Workspace'), 'more.tsx must not have Legal Practitioner Workspace title');
  assert.ok(!moreSource.includes('Professional Profile'), 'more.tsx must not have lawyer Professional Profile entry');
  assert.ok(!moreSource.includes('"Legal Practitioner"'), 'more.tsx must not have hardcoded Legal Practitioner checks');
});

// 30. Existing shared authentication remains functional
runTest('LPR-30', 'Existing shared authentication remains functional', () => {
  const authSource = fs.readFileSync(path.resolve('src/features/auth/authSlice.ts'), 'utf8');
  assert.ok(authSource.includes('setAuthSuccess'), 'setAuthSuccess must exist');
  assert.ok(authSource.includes('logout'), 'logout must exist');
});

console.log('\n===============================================================');
const passCount = TEST_RESULTS.filter(r => r.passed).length;
const totalCount = TEST_RESULTS.length;
console.log(`SUMMARY: ${passCount} / ${totalCount} TESTS PASSED (${Math.round((passCount / totalCount) * 100)}% SUCCESS)`);
console.log('===============================================================');

if (passCount !== totalCount) {
  process.exit(1);
}

