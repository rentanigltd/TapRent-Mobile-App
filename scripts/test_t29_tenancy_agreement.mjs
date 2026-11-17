import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';

console.log('\n--- RENTA MOBILE T29 AUTOMATED REGRESSION SUITE ---\n');

let totalTests = 0;
let passedTests = 0;

function runTest(name, fn) {
  totalTests++;
  try {
    fn();
    passedTests++;
    console.log(`PASS [TEST-${String(totalTests).padStart(2, '0')}] ${name}`);
  } catch (err) {
    console.error(`FAIL [TEST-${String(totalTests).padStart(2, '0')}] ${name}`);
    console.error(err);
    process.exitCode = 1;
  }
}

// Read relevant files
const typesPath = path.resolve('src/types/documents.ts');
const typesSource = fs.readFileSync(typesPath, 'utf8');

const validationPath = path.resolve('src/services/documents/urlsAndValidation.ts');
const validationSource = fs.readFileSync(validationPath, 'utf8');

const apiPath = path.resolve('src/services/documentsApi.ts');
const apiSource = fs.readFileSync(apiPath, 'utf8');

const formUtilsPath = path.resolve('src/utils/tenancyAgreementForm.ts');
const formUtilsSource = fs.readFileSync(formUtilsPath, 'utf8');

const formViewPath = path.resolve('src/components/portal/tenancy-agreement/TenancyAgreementFormView.tsx');
const formViewSource = fs.readFileSync(formViewPath, 'utf8');

const successViewPath = path.resolve('src/components/portal/tenancy-agreement/TenancyAgreementSuccessView.tsx');
const successViewSource = fs.readFileSync(successViewPath, 'utf8');

const screenPath = path.resolve('src/app/(app)/profile/legal-doc/tenancy-agreement.tsx');
const screenSource = fs.readFileSync(screenPath, 'utf8');

const portalPath = path.resolve('src/app/(app)/profile/portal.tsx');
const portalSource = fs.readFileSync(portalPath, 'utf8');

const genericRoutePath = path.resolve('src/app/(app)/profile/legal-doc/[id].tsx');
const genericRouteSource = fs.readFileSync(genericRoutePath, 'utf8');

const legalDocsPath = path.resolve('src/components/portal/legalDocuments.ts');
const legalDocsSource = fs.readFileSync(legalDocsPath, 'utf8');

// TEST 01: Types definition for Tenancy Agreement
runTest('Tenancy agreement types and payload interfaces are defined', () => {
  assert.ok(typesSource.includes('export interface GenerateTenancyAgreementRequest'), 'GenerateTenancyAgreementRequest missing');
  assert.ok(typesSource.includes('export interface TenancyAgreementDocumentContent'), 'TenancyAgreementDocumentContent missing');
  assert.ok(typesSource.includes('export type TenancyAgreementGenerationResponse'), 'TenancyAgreementGenerationResponse missing');
  assert.ok(typesSource.includes('TenancyAgreementPetPolicy'), 'TenancyAgreementPetPolicy missing');
  assert.ok(typesSource.includes('LegalDocWitness'), 'LegalDocWitness missing');
});

// TEST 02: Validation prevents Mode A saved 400 error
runTest('validateTenancyAgreementPayload enforces property_address and tenant_name', () => {
  assert.ok(validationSource.includes('export function validateTenancyAgreementPayload'), 'validateTenancyAgreementPayload missing');
  assert.ok(validationSource.includes('Property address is required'), 'Property address validation missing');
  assert.ok(validationSource.includes('Tenant name is required'), 'Tenant name validation missing');
  assert.ok(validationSource.includes('Agreed rent must be a positive number'), 'Agreed rent validation missing');
  assert.ok(validationSource.includes('Commencement date is required'), 'Commencement date validation missing');
  assert.ok(validationSource.includes('Expiration date is required'), 'Expiration date validation missing');
});

// TEST 03: buildTenancyAgreementPayload reconciles Mode A auto-population
runTest('buildTenancyAgreementPayload includes top-level address & name even with tenancy_id', () => {
  assert.ok(formUtilsSource.includes('property_address: values.property_address.trim()'), 'Top-level property_address must be trimmed and included');
  assert.ok(formUtilsSource.includes('tenant_name: values.tenant_name.trim()'), 'Top-level tenant_name must be trimmed and included');
  assert.ok(formUtilsSource.includes('tenancy_id:'), 'tenancy_id must be passed in Mode A');
});

// TEST 04: RTK Query mutation configuration
runTest('generateTenancyAgreement mutation targets POST /documents/tenancy-agreement with tag invalidation', () => {
  assert.ok(apiSource.includes("url: '/documents/tenancy-agreement'"), 'API url mismatch');
  assert.ok(apiSource.includes("method: 'POST'"), 'API method mismatch');
  assert.ok(apiSource.includes('validateTenancyAgreementPayload(payload)'), 'Preflight payload validation missing in mutation');
  assert.ok(apiSource.includes("invalidatesTags: (result) =>\n        result ? [{ type: 'Documents', id: 'LIST' }, 'Documents', 'Billing'] : []"), 'Billing and Documents tag invalidation missing');
  assert.ok(apiSource.includes('useGenerateTenancyAgreementMutation'), 'useGenerateTenancyAgreementMutation export missing');
});

// TEST 05: Mode A and Mode B form switching
runTest('TenancyAgreementFormView provides Mode A (Active Tenancy) and Mode B (Manual Entry) tabs', () => {
  assert.ok(formViewSource.includes('Active Tenancy'), 'Mode A label missing');
  assert.ok(formViewSource.includes('Manual Entry'), 'Mode B label missing');
  assert.ok(formViewSource.includes('useGetLandlordTenantsQuery'), 'useGetLandlordTenantsQuery missing in form view');
  assert.ok(formViewSource.includes('handleSelectTenancy'), 'handleSelectTenancy missing');
});

// TEST 06: Auto-fill on tenancy selection in Mode A
runTest('Selecting an active tenancy populates rent, property, dates and tenant info', () => {
  assert.ok(formViewSource.includes('property_address: tenancy.property_address'), 'property_address auto-population missing');
  assert.ok(formViewSource.includes('tenant_name: tenancy.tenant_name'), 'tenant_name auto-population missing');
  assert.ok(formViewSource.includes('agreed_rent: tenancy.rent_amount'), 'rent_amount auto-population missing');
  assert.ok(formViewSource.includes('commencement_date: tenancy.start_date'), 'commencement_date auto-population missing');
  assert.ok(formViewSource.includes('expiration_date: tenancy.end_date'), 'expiration_date auto-population missing');
});

// TEST 07: Financial terms and rent payment account
runTest('Form supports itemized financial breakdown and designated bank account', () => {
  assert.ok(formViewSource.includes('caution_deposit'), 'caution_deposit missing');
  assert.ok(formViewSource.includes('service_charge'), 'service_charge missing');
  assert.ok(formViewSource.includes('agency_fee'), 'agency_fee missing');
  assert.ok(formViewSource.includes('legal_fee'), 'legal_fee missing');
  assert.ok(formViewSource.includes('bank_name'), 'bank_name missing');
  assert.ok(formViewSource.includes('account_name'), 'account_name missing');
  assert.ok(formViewSource.includes('account_number'), 'account_number missing');
});

// TEST 08: Occupants and Pet policy
runTest('Form supports approved occupants and pet policy covenants', () => {
  assert.ok(formViewSource.includes('approved_occupants'), 'approved_occupants missing');
  assert.ok(formViewSource.includes('with_written_consent'), 'with_written_consent option missing');
  assert.ok(formViewSource.includes('no_pets'), 'no_pets option missing');
  assert.ok(formViewSource.includes('allowed'), 'allowed option missing');
});

// TEST 09: Honest pending_legal_review status representation
runTest('Success view displays Pending Legal Review badge and honest status copy', () => {
  assert.ok(successViewSource.includes('Pending Legal Review'), 'Pending Legal Review badge missing in success view');
  assert.ok(successViewSource.includes('submitted for\n          legal practitioner review'), 'Legal practitioner review copy missing');
  assert.ok(!successViewSource.includes('Document legally executed'), 'Prohibited premature execution claim found');
  assert.ok(successViewSource.includes('View in Document Vault'), 'Vault link missing in success view');
});

// TEST 10: Legal review is Admin Dashboard only
runTest('No lawyer approval or signing actions exist in mobile client', () => {
  assert.ok(!formViewSource.includes('approveAsLawyer'), 'Prohibited lawyer approval action found in form view');
  assert.ok(!screenSource.includes('lawyerReview'), 'Prohibited lawyer review action found in screen');
});

// TEST 11: Dedicated screen routing
runTest('TenancyAgreementPage mounts TenancyAgreementFormView with LegalDocTopBar and keyboard avoidance', () => {
  assert.ok(screenSource.includes('<LegalDocTopBar'), 'LegalDocTopBar missing in screen');
  assert.ok(screenSource.includes('title="Residential Tenancy Agreement"'), 'Title mismatch in screen');
  assert.ok(screenSource.includes('<TenancyAgreementFormView'), 'TenancyAgreementFormView missing in screen');
  assert.ok(screenSource.includes('<KeyboardAvoidingView'), 'KeyboardAvoidingView missing in screen');
});

// TEST 12: Generic route [id].tsx redirects template 1
runTest('Generic [id].tsx redirects id 1 to tenancy-agreement', () => {
  assert.ok(genericRouteSource.includes("if (id === '1')"), 'Template 1 check missing in [id].tsx');
  assert.ok(genericRouteSource.includes('Redirect href="/(app)/profile/legal-doc/tenancy-agreement"'), 'Redirect to tenancy-agreement missing');
});

// TEST 13: Portal navigation and credit preflight check
runTest('Portal screen routes template 1 with credit preflight verification', () => {
  assert.ok(portalSource.includes("if (doc.id === '1')"), 'Template 1 branch missing in portal.tsx');
  assert.ok(portalSource.includes("checkCreditsBeforeProceed('1'"), 'Credit preflight check missing for template 1');
  assert.ok(portalSource.includes("router.push('/(app)/profile/legal-doc/tenancy-agreement')"), 'Routing to tenancy-agreement missing in portal.tsx');
});

// TEST 14: Availability classification in legalDocuments.ts
runTest('Template 1 is classified as supported in SUPPORTED_LEGAL_DOCUMENT_IDS and LEGAL_DOCUMENTS', () => {
  assert.ok(legalDocsSource.includes("SUPPORTED_LEGAL_DOCUMENT_IDS = ['1', '2', '5', '6']"), 'SUPPORTED_LEGAL_DOCUMENT_IDS must include 1');
  assert.ok(legalDocsSource.includes("id: '1'") && legalDocsSource.includes("availability: 'supported'"), 'Template 1 availability must be supported');
});

// TEST 15: Free documents invariant remains preserved
runTest('Free documents (Guarantor Form, Rent Receipt, Inventory) remain unblocked and free', () => {
  assert.ok(legalDocsSource.includes("FREE_LEGAL_DOCUMENT_IDS = ['2', '5', '6']"), 'FREE_LEGAL_DOCUMENT_IDS must remain 2, 5, 6');
  assert.ok(portalSource.includes("doc.id === '6'") && portalSource.includes('/guarantor-form'), 'Guarantor form must route freely');
  assert.ok(portalSource.includes("doc.id === '2'") && portalSource.includes('/rent-receipt'), 'Rent receipt must route freely');
  assert.ok(portalSource.includes("doc.id === '5'") && portalSource.includes('/property-inventory'), 'Property inventory must route freely');
});

console.log('\n========================================');
console.log(`TOTAL TESTS: ${totalTests}`);
console.log(`PASSED:      ${passedTests}`);
console.log(`FAILED:      ${totalTests - passedTests}`);
console.log('========================================\n');

