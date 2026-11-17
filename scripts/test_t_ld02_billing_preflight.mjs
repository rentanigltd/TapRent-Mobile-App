import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';

console.log('\n--- RENTA MOBILE T-LD02 AUTOMATED REGRESSION SUITE ---\n');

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
const legalDocDefsPath = path.resolve('src/components/portal/legalDocuments.ts');
const legalDocDefsSource = fs.readFileSync(legalDocDefsPath, 'utf8');

const hookPath = path.resolve('src/hooks/useLegalDocBilling.ts');
const hookSource = fs.readFileSync(hookPath, 'utf8');

const bannerPath = path.resolve('src/components/portal/legal-doc/LegalDocCreditBanner.tsx');
const bannerSource = fs.readFileSync(bannerPath, 'utf8');

const modalPath = path.resolve('src/components/portal/legal-doc/LegalDocInsufficientCreditModal.tsx');
const modalSource = fs.readFileSync(modalPath, 'utf8');

const portalPath = path.resolve('src/app/(app)/profile/portal.tsx');
const portalSource = fs.readFileSync(portalPath, 'utf8');

// TEST 01: Paid vs Free document constants
runTest('Paid and Free legal document constants and helpers are properly defined', () => {
  assert.ok(legalDocDefsSource.includes('PAID_LEGAL_DOCUMENT_IDS'), 'PAID_LEGAL_DOCUMENT_IDS missing');
  assert.ok(legalDocDefsSource.includes('FREE_LEGAL_DOCUMENT_IDS'), 'FREE_LEGAL_DOCUMENT_IDS missing');
  assert.ok(legalDocDefsSource.includes('export function isPaidLegalDocument'), 'isPaidLegalDocument function missing');
  assert.ok(legalDocDefsSource.includes('export function isFreeLegalDocument'), 'isFreeLegalDocument function missing');
  
  // Verify IDs
  assert.ok(legalDocDefsSource.includes("'1'") && legalDocDefsSource.includes("'3'") && legalDocDefsSource.includes("'4'") && legalDocDefsSource.includes("'8'"), 'Paid IDs must contain 1, 3, 4, 8');
  assert.ok(legalDocDefsSource.includes("'2'") && legalDocDefsSource.includes("'5'") && legalDocDefsSource.includes("'6'"), 'Free IDs must contain 2, 5, 6');
});

// TEST 02: Free Guarantor Form (template 6) is completely free and exempt from billing
runTest('Template 6 (Guarantor Form) routes freely without credit gating', () => {
  const handlerStart = portalSource.indexOf('const handleOpenDocPage');
  const handlerEnd = portalSource.indexOf('return (', handlerStart);
  const handlerBody = portalSource.slice(handlerStart, handlerEnd);

  const doc6Index = handlerBody.indexOf("doc.id === '6'");
  const checkCreditsIndex = handlerBody.indexOf('checkCreditsBeforeProceed');
  assert.ok(doc6Index !== -1, "Guarantor form doc.id === '6' handler missing in handleOpenDocPage");
  assert.ok(checkCreditsIndex !== -1, 'checkCreditsBeforeProceed call missing in handleOpenDocPage');
  assert.ok(doc6Index < checkCreditsIndex, 'Guarantor form must be routed before credit check');
});

// TEST 03: Free Rent Receipt (template 2) and Property Inventory (template 5) exempt from billing
runTest('Templates 2 and 5 route freely without credit gating', () => {
  const handlerStart = portalSource.indexOf('const handleOpenDocPage');
  const handlerEnd = portalSource.indexOf('return (', handlerStart);
  const handlerBody = portalSource.slice(handlerStart, handlerEnd);

  const doc2Index = handlerBody.indexOf("doc.id === '2'");
  const doc5Index = handlerBody.indexOf("doc.id === '5'");
  const checkCreditsIndex = handlerBody.indexOf('checkCreditsBeforeProceed');
  assert.ok(doc2Index !== -1 && doc2Index < checkCreditsIndex, 'Template 2 must route before credit check');
  assert.ok(doc5Index !== -1 && doc5Index < checkCreditsIndex, 'Template 5 must route before credit check');
});

// TEST 04: Hook targets canonical backend service code 'legal_docs'
runTest("useLegalDocBilling targets canonical service code 'legal_docs'", () => {
  assert.ok(hookSource.includes("LEGAL_DOCS_SERVICE_CODE = 'legal_docs'"), "Service code must be 'legal_docs'");
  assert.ok(hookSource.includes('useGetServiceAccessQuery(LEGAL_DOCS_SERVICE_CODE)'), 'Service access query must target legal_docs');
});

// TEST 05: Dynamic pricing catalog (no hardcoded prices)
runTest('No hardcoded price amounts exist in hook or portal UI components', () => {
  // Check hook, banner, and modal for absence of hardcoded fallback amounts like 3500 or 10000
  assert.ok(!hookSource.includes('3500'), 'Hardcoded price 3500 found in hook');
  assert.ok(!hookSource.includes('10000'), 'Hardcoded price 10000 found in hook');
  assert.ok(!bannerSource.includes('3500'), 'Hardcoded price 3500 found in banner');
  assert.ok(!modalSource.includes('3500'), 'Hardcoded price 3500 found in modal');
  assert.ok(hookSource.includes('useGetCatalogQuery(userState)'), 'Catalog query must be used with optional user state');
});

// TEST 06: Preflight check logic in useLegalDocBilling
runTest('checkCreditsBeforeProceed allows free docs and verifies units balance for paid docs', () => {
  assert.ok(hookSource.includes('checkCreditsBeforeProceed'), 'checkCreditsBeforeProceed function missing');
  assert.ok(hookSource.includes('!isPaidLegalDocument(docId)'), 'Free doc bypass check missing');
  assert.ok(hookSource.includes('canGeneratePaidDoc'), 'canGeneratePaidDoc verification missing');
  assert.ok(hookSource.includes('unitsBalance >= 1 || isUnlimitedActive'), 'Credit check formula missing');
});

// TEST 07: Paystack callback URL and payload
runTest('Checkout uses canonical callback URL and expected payload parameters', () => {
  assert.ok(hookSource.includes("LEGAL_DOCS_CALLBACK_URL = 'https://app.renta.ng/billing/callback'"), 'Callback URL mismatch');
  assert.ok(hookSource.includes('plan_id: plan.id'), 'plan_id parameter missing from checkout payload');
  assert.ok(hookSource.includes('redirect_url: LEGAL_DOCS_CALLBACK_URL'), 'redirect_url missing from checkout payload');
});

// TEST 08: Entitlement verification callback
runTest('verifyEntitlement refetches access and verifies credit balance increase or active pass', () => {
  assert.ok(hookSource.includes('verifyEntitlement'), 'verifyEntitlement callback missing');
  assert.ok(hookSource.includes('refetchAccess'), 'refetchAccess missing from verifyEntitlement');
  assert.ok(hookSource.includes('newBalance > unitsBalance || newHasAccess'), 'Balance update verification formula missing');
});

// TEST 09: Double-charge and duplicate tap protection
runTest('Checkout initiation guards against duplicate in-flight requests', () => {
  assert.ok(hookSource.includes('isInitiatingCheckout || isCheckoutModalVisible'), 'In-flight guard missing in hook');
  assert.ok(modalSource.includes('disabled={!activePlan || isInitiatingCheckout}'), 'Submit button disabled guard missing in modal');
});

// TEST 10: LegalDocCreditBanner integration in portal.tsx
runTest('LegalDocCreditBanner is mounted with proper accessibility and Buy Credits trigger', () => {
  assert.ok(portalSource.includes('<LegalDocCreditBanner'), 'LegalDocCreditBanner missing from portal.tsx');
  assert.ok(portalSource.includes('unitsBalance={unitsBalance}'), 'unitsBalance prop missing');
  assert.ok(portalSource.includes('onBuyCredits={openInsufficientCreditModal}'), 'onBuyCredits wiring missing');
});

// TEST 11: LegalDocInsufficientCreditModal integration in portal.tsx
runTest('LegalDocInsufficientCreditModal is mounted with plans and handlers', () => {
  assert.ok(portalSource.includes('<LegalDocInsufficientCreditModal'), 'LegalDocInsufficientCreditModal missing from portal.tsx');
  assert.ok(portalSource.includes('visible={isInsufficientCreditModalVisible}'), 'visible prop missing');
  assert.ok(portalSource.includes('onConfirmPurchase={handleInitiateCheckout}'), 'onConfirmPurchase wiring missing');
  assert.ok(portalSource.includes('onClose={closeInsufficientCreditModal}'), 'onClose wiring missing');
});

// TEST 12: PaystackCheckoutModal integration in portal.tsx
runTest('PaystackCheckoutModal is mounted with webview, backoff polling and callback handlers', () => {
  assert.ok(portalSource.includes('<PaystackCheckoutModal'), 'PaystackCheckoutModal missing from portal.tsx');
  assert.ok(portalSource.includes('checkoutUrl={checkoutUrl}'), 'checkoutUrl prop missing');
  assert.ok(portalSource.includes('onVerifyEntitlement={verifyEntitlement}'), 'onVerifyEntitlement prop missing');
  assert.ok(portalSource.includes('onSuccess={handleCheckoutSuccess}'), 'onSuccess prop missing');
  assert.ok(portalSource.includes('onCancel={handleCheckoutCancel}'), 'onCancel prop missing');
});

// TEST 13: Refresh control support
runTest('Portal screen supports pull-to-refresh for legal document billing state', () => {
  assert.ok(portalSource.includes('refreshControl='), 'refreshControl prop missing from ScrollView');
  assert.ok(portalSource.includes('onRefresh={handleRefresh}'), 'onRefresh handler missing');
});

// TEST 14: Legal Practitioner mobile exclusion invariant
runTest('Legal review and stamping remain Admin Dashboard only with no LP mobile routes', () => {
  assert.ok(!portalSource.includes('LegalPractitionerReview'), 'Prohibited LP review workflow found in portal');
  assert.ok(!portalSource.includes('approveDocument'), 'Prohibited approveDocument mutation found in portal');
  assert.ok(!hookSource.includes('practitioner'), 'Prohibited practitioner logic found in hook');
});

console.log('\n========================================');
console.log(`TOTAL TESTS: ${totalTests}`);
console.log(`PASSED:      ${passedTests}`);
console.log(`FAILED:      ${totalTests - passedTests}`);
console.log('========================================\n');
