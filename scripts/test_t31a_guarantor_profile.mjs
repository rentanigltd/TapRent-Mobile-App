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

async function runTest(name, fn) {
  try {
    await fn();
    passed += 1;
    console.log(`PASS: ${name}`);
  } catch (err) {
    failed += 1;
    console.error(`FAIL: ${name}\n  ${err?.stack || err}`);
  }
}

const guarantorForm = loadTsModule('src/utils/guarantorForm.ts');
const tenantApiSrc = readProjectFile('src/services/tenantApi.ts');
const useProfileSrc = readProjectFile('src/hooks/useProfile.ts');
const profileIndexSrc = readProjectFile('src/app/(app)/profile/index.tsx');
const guarantorCardSrc = readProjectFile('src/components/profile/TenantGuarantorCard.tsx');
const reviewModalSrc = readProjectFile('src/components/profile/tenant-invitations/LandlordApplicationReviewModal.tsx');
const appNormalizerSrc = readProjectFile('src/utils/applicationNormalizer.ts');
const switchTypeSrc = readProjectFile('src/app/(app)/profile/switch-type.tsx');
const legalDocPlaceholderSrc = readProjectFile('src/app/(app)/profile/legal-doc/[id].tsx');

// ==========================================
// Contract Tests (1-6)
// ==========================================
await runTest('1. Update mutation uses documented PUT /tenant/profile endpoint', () => {
  assert.ok(tenantApiSrc.includes("url: '/tenant/profile'"));
  assert.ok(tenantApiSrc.includes("method: 'PUT'"));
  assert.ok(tenantApiSrc.includes("invalidatesTags: ['Tenant', 'User']"));
});

await runTest('2. Request payload uses guarantor_info key', () => {
  const payload = guarantorForm.buildTenantProfileUpdateWithGuarantor({
    existingProfile: {
      id: 't-1',
      user_id: 'u-1',
      full_name: 'Ada Tenant',
      email: 'ada@example.com',
      phone_number: '08012345678',
      role: 'tenant',
      employment_status: 'employed',
      monthly_income_range: '200000',
    },
    guarantor: {
      name: 'Bola Guarantor',
      relationship: 'Sibling',
      phone_number: '08098765432',
      email: 'bola@example.com',
      address: '10 Test Street',
      employer: 'Test Corp',
    },
  });
  assert.ok(payload.guarantor_info);
});

await runTest('3. Only the 6 documented nested guarantor_info fields are submitted', () => {
  const payload = guarantorForm.buildTenantProfileUpdateWithGuarantor({
    existingProfile: {
      id: 't-1',
      user_id: 'u-1',
      full_name: 'Ada Tenant',
      email: 'ada@example.com',
      phone_number: '08012345678',
      role: 'tenant',
      employment_status: 'employed',
      monthly_income_range: '200000',
    },
    guarantor: {
      name: '  Bola Guarantor ',
      relationship: ' Sibling ',
      phone_number: ' 08098765432 ',
      email: ' bola@example.com ',
      address: ' 10 Test Street ',
      employer: ' Test Corp ',
      extra_field: 'should-not-exist',
    },
  });
  assert.deepEqual(Object.keys(payload.guarantor_info).sort(), [
    'address',
    'email',
    'employer',
    'name',
    'phone_number',
    'relationship',
  ]);
  assert.equal(payload.guarantor_info.name, 'Bola Guarantor');
  assert.equal(payload.guarantor_info.extra_field, undefined);
});

await runTest('4. Validation checks name, phone_number, and optional email format without invented rules', () => {
  const missing = guarantorForm.validateGuarantorForm({
    name: '   ',
    relationship: '',
    phone_number: '123',
    email: 'not-an-email',
    address: '',
    employer: '',
  });
  assert.equal(missing.isValid, false);
  assert.ok(missing.errors.name);
  assert.ok(missing.errors.phone_number);
  assert.ok(missing.errors.email);

  const validMinimal = guarantorForm.validateGuarantorForm({
    name: 'Bola Guarantor',
    relationship: '',
    phone_number: '+234 809 876 5432',
    email: '',
    address: '',
    employer: '',
  });
  assert.equal(validMinimal.isValid, true);
  assert.deepEqual(validMinimal.errors, {});
});

await runTest('5. No invented guarantor endpoints are called', () => {
  assert.equal(tenantApiSrc.includes('guarantor-form'), false);
  assert.equal(tenantApiSrc.includes('guarantor/invite'), false);
  assert.equal(tenantApiSrc.includes('guarantor/verify'), false);
  assert.equal(useProfileSrc.includes('guarantor-form'), false);
});

await runTest('6. Uses existing authenticated RTK Query tenantApi layer', () => {
  assert.ok(useProfileSrc.includes("from \"@/services/tenantApi\""));
  assert.ok(useProfileSrc.includes('useUpdateTenantProfileMutation'));
});

// ==========================================
// Data-Integrity Tests (7-14)
// ==========================================
await runTest('7. Existing Tenant profile data (employment, income, credit_score) is preserved', () => {
  const payload = guarantorForm.buildTenantProfileUpdateWithGuarantor({
    existingProfile: {
      id: 't-1',
      user_id: 'u-1',
      full_name: 'Ada Tenant',
      email: 'ada@example.com',
      phone_number: '08012345678',
      role: 'tenant',
      employment_status: 'civil servant',
      monthly_income_range: '150000',
      credit_score: 88,
    },
    guarantor: {
      name: 'Bola Guarantor',
      relationship: 'Parent',
      phone_number: '08098765432',
      email: '',
      address: '',
      employer: '',
    },
  });
  assert.equal(payload.employment_status, 'civil servant');
  assert.equal(payload.monthly_income_range, '150000');
  assert.equal(payload.credit_score, 88);
});

await runTest('8. Emergency contact data remains separate and unchanged', () => {
  const payload = guarantorForm.buildTenantProfileUpdateWithGuarantor({
    existingProfile: {
      id: 't-1',
      user_id: 'u-1',
      full_name: 'Ada Tenant',
      email: 'ada@example.com',
      phone_number: '08012345678',
      role: 'tenant',
      employment_status: 'employed',
      monthly_income_range: '200000',
      emergency_contact: {
        name: 'Chidi Emergency',
        relationship: 'Brother',
        phone_number: '08011112222',
        email: 'chidi@example.com',
      },
    },
    guarantor: {
      name: 'Bola Guarantor',
      relationship: 'Parent',
      phone_number: '08098765432',
      email: 'bola@example.com',
      address: '10 Test Street',
      employer: 'Test Corp',
    },
  });
  assert.deepEqual(payload.emergency_contact, {
    name: 'Chidi Emergency',
    relationship: 'Brother',
    phone_number: '08011112222',
    email: 'chidi@example.com',
  });
  assert.notEqual(payload.emergency_contact.name, payload.guarantor_info.name);
});

await runTest('9. Editing one guarantor field preserves other saved fields via createGuarantorFormState', () => {
  const initial = guarantorForm.createGuarantorFormState({
    name: 'Bola Guarantor',
    relationship: 'Parent',
    phone_number: '08098765432',
    email: 'bola@example.com',
    address: '10 Test Street',
    employer: 'Test Corp',
  });
  const edited = { ...initial, employer: 'Updated Corp' };
  const validation = guarantorForm.validateGuarantorForm(edited);
  assert.equal(validation.isValid, true);
  assert.equal(validation.sanitized.name, 'Bola Guarantor');
  assert.equal(validation.sanitized.address, '10 Test Street');
  assert.equal(validation.sanitized.employer, 'Updated Corp');
});

await runTest('10. Absent guarantor_info object is handled safely without placeholder data', () => {
  assert.equal(guarantorForm.hasGuarantorInfo(undefined), false);
  assert.equal(guarantorForm.hasGuarantorInfo(null), false);
  assert.deepEqual(guarantorForm.createGuarantorFormState(null), {
    name: '',
    relationship: '',
    phone_number: '',
    email: '',
    address: '',
    employer: '',
  });
});

await runTest('11. Clearing/removal behavior is not invented in TenantGuarantorCard', () => {
  assert.equal(guarantorCardSrc.toLowerCase().includes('remove guarantor'), false);
  assert.equal(guarantorCardSrc.toLowerCase().includes('delete guarantor'), false);
});

await runTest('12. Backend-normalized values refresh via refetchTenantProfile and tag invalidation', () => {
  assert.ok(useProfileSrc.includes('await updateTenantProfile(payload).unwrap();'));
  assert.ok(useProfileSrc.includes('await refetchTenantProfile();'));
});

await runTest('13. Failed updates preserve form input and expose errorMessage', () => {
  assert.ok(guarantorCardSrc.includes('if (result.ok) {\n      setIsEditingGuarantor(false);\n    } else if (result.errorMessage) {\n      setSubmitError(result.errorMessage);\n    }'));
});

await runTest('14. Success toast is shown only after backend confirmation', () => {
  const unwrapIdx = useProfileSrc.indexOf('await updateTenantProfile(payload).unwrap();');
  const toastIdx = useProfileSrc.indexOf('toast.success("Guarantor information saved.");');
  assert.ok(unwrapIdx > 0 && toastIdx > unwrapIdx);
});

// ==========================================
// UI Tests (15-22)
// ==========================================
await runTest('15. Tenant can access the optional Guarantor Information section on ProfileScreen', () => {
  assert.ok(profileIndexSrc.includes('{isTenant && ('));
  assert.ok(profileIndexSrc.includes('<TenantGuarantorCard'));
  assert.ok(guarantorCardSrc.includes('Guarantor Information'));
});

await runTest('16. Existing values prefill cleanly in TenantGuarantorCard', () => {
  assert.ok(guarantorCardSrc.includes('createGuarantorFormState(tenantData?.guarantor_info)'));
});

await runTest('17. New values can be entered via all 6 documented inputs', () => {
  assert.ok(guarantorCardSrc.includes("handleFieldChange('name'"));
  assert.ok(guarantorCardSrc.includes("handleFieldChange('relationship'"));
  assert.ok(guarantorCardSrc.includes("handleFieldChange('phone_number'"));
  assert.ok(guarantorCardSrc.includes("handleFieldChange('email'"));
  assert.ok(guarantorCardSrc.includes("handleFieldChange('address'"));
  assert.ok(guarantorCardSrc.includes("handleFieldChange('employer'"));
});

await runTest('18. Inline validation errors are rendered for invalid fields', () => {
  assert.ok(guarantorCardSrc.includes('fieldErrors.name'));
  assert.ok(guarantorCardSrc.includes('fieldErrors.phone_number'));
  assert.ok(guarantorCardSrc.includes('fieldErrors.email'));
});

await runTest('19. Loading state prevents duplicate submission', () => {
  assert.ok(guarantorCardSrc.includes('if (isSaving) return;'));
  assert.ok(guarantorCardSrc.includes('disabled={isSaving}'));
});

await runTest('20. Section is optional and does not block unrelated Tenant functionality', () => {
  assert.ok(guarantorCardSrc.includes('Adding guarantor details is optional.'));
});

await runTest('21. UI does not imply guarantor consent, signature, or verification', () => {
  assert.equal(guarantorCardSrc.includes('Verified Guarantor'), false);
  assert.equal(guarantorCardSrc.includes('Approved Guarantor'), false);
  assert.equal(guarantorCardSrc.includes('Consent Completed'), false);
  assert.equal(guarantorCardSrc.includes('Guarantee Active'), false);
});

await runTest('22. Guarantor and emergency contact fields remain distinct', () => {
  assert.equal(useProfileSrc.includes('emergency_contact: guarantor'), false);
  assert.equal(guarantorCardSrc.includes('emergency_contact'), false);
});

// ==========================================
// Role & Regression Tests (23-30)
// ==========================================
await runTest('23. Landlord/Agent application review still displays read-only guarantor information', () => {
  assert.ok(reviewModalSrc.includes('normalizedApp.applicant.guarantorInfo'));
  assert.ok(reviewModalSrc.includes('Guarantor Details'));
});

await runTest('24. Application normalizer still normalizes applicant.guarantor_info', () => {
  assert.ok(appNormalizerSrc.includes('normalizeGuarantorInfo'));
  assert.ok(appNormalizerSrc.includes('applicantRaw.guarantor_info'));
});

await runTest('25. Tenant guarantor section is role-gated to Tenant only (not Service Provider)', () => {
  assert.equal(guarantorForm.isEligibleForGuarantorProfileRole('Tenant'), true);
  assert.equal(guarantorForm.isEligibleForGuarantorProfileRole('Service Provider'), false);
  assert.equal(guarantorForm.isEligibleForGuarantorProfileRole('Landlord'), false);
  assert.equal(guarantorForm.isEligibleForGuarantorProfileRole('Agent'), false);
  assert.ok(profileIndexSrc.includes('{isTenant && ('));
});

await runTest('26. Tenant profile query is skipped for non-Tenant roles in useProfile', () => {
  assert.ok(useProfileSrc.includes('useGetTenantProfileQuery(undefined, {\n    skip: !isTenant,\n  })'));
});

await runTest('27. No Legal Practitioner mobile functionality is introduced', () => {
  assert.equal(guarantorCardSrc.toLowerCase().includes('legal practitioner'), false);
  assert.equal(useProfileSrc.toLowerCase().includes('legal practitioner'), false);
});

await runTest('28. Existing legal-doc Tenant Guarantor Form placeholder remains unchanged', () => {
  assert.ok(legalDocPlaceholderSrc.includes("Document generation unavailable"));
});

await runTest('29. No console logging of personal guarantor payloads', () => {
  assert.equal(guarantorCardSrc.includes('console.log'), false);
  assert.equal(guarantorForm && fs.readFileSync(path.join(projectRoot, 'src/utils/guarantorForm.ts'), 'utf8').includes('console.log'), false);
});

await runTest('30. Existing Tenant onboarding in switch-type.tsx remains intact', () => {
  assert.ok(switchTypeSrc.includes('handleConfirmTenantProfile'));
  assert.ok(switchTypeSrc.includes('await updateTenantProfile(payload).unwrap();'));
});

console.log(`\nSummary: ${passed} passed, ${failed} failed`);
if (failed > 0) {
  process.exit(1);
}

