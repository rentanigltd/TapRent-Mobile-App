import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function readFile(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

const tenantTypesSrc = readFile('src/types/tenant.ts');
const landlordTypesSrc = readFile('src/types/landlord.ts');
const tenantApiSrc = readFile('src/services/tenantApi.ts');
const landlordApiSrc = readFile('src/services/landlordApi.ts');
const normalizerSrc = readFile('src/utils/applicationNormalizer.ts');
const manageModalSrc = readFile('src/components/property/details/ManageApplicationModal.tsx');
const reviewModalSrc = readFile(
  'src/components/profile/tenant-invitations/LandlordApplicationReviewModal.tsx'
);
const cardSrc = readFile('src/components/profile/tenant-invitations/TenantApplicationCard.tsx');
const hookSrc = readFile('src/hooks/useTenantInvitations.ts');
const screenSrc = readFile('src/app/(app)/profile/tenant-invitations.tsx');
const detailsScreenSrc = readFile('src/app/(app)/property/details.tsx');
const switchTypeSrc = readFile('src/app/(app)/profile/switch-type.tsx');

function loadNormalizerRuntime() {
  const pureTs = normalizerSrc.replace(/import\s+[\s\S]*?from\s+['"][^'"]+['"];?/g, '');
  const js = ts.transpileModule(pureTs, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;

  const exportsObj = {};
  const moduleObj = { exports: exportsObj };
  const fn = new Function('exports', 'module', js);
  fn(exportsObj, moduleObj);
  return moduleObj.exports;
}

const norm = loadNormalizerRuntime();

const results = [];
function runTest(id, name, fn) {
  try {
    fn();
    results.push({ id, name, passed: true });
    console.log(`✅ ${id}: ${name}`);
  } catch (err) {
    results.push({ id, name, passed: false, error: err });
    console.error(`❌ ${id}: ${name}`);
    console.error('   ', err.message || err);
  }
}

// ============================================================================
// PART 1: TENANT APPLICATION DETAIL TESTS (TEN-T25-01 .. TEN-T25-12)
// ============================================================================

runTest('TEN-T25-01', 'Valid application ID loads the correct detail via GET /tenant/applications/:id', () => {
  assert.match(tenantApiSrc, /getTenantApplicationById:\s*builder\.query/);
  assert.match(tenantApiSrc, /\/tenant\/applications\/\$\{application_id\}/);
  assert.match(manageModalSrc, /useGetTenantApplicationByIdQuery\(resolvedApplicationId/);

  const raw = {
    id: '01a17836-fb5c-7cde-af36-7358f41fbd84',
    property_id: '1df73a43-ed3d-4d69-9101-db22379eb15d',
    property_title: 'WHS-2026-1df73a',
    property_address: 'Lagos, Ikeja',
    landlord_id: '01a080bd-0a82-7e5b-8f4f-2391e31cdcfa',
    status: 'pending',
    proposed_move_in_date: '2027-08-21',
    lease_duration_months: 6,
    offered_rent: 34000,
    notes: 'I am willing to accept the terms as long as i can bring my cat!',
    created_at: '2026-10-26T13:37:11.645878+01:00',
    updated_at: '2026-10-26T13:37:11.645878+01:00',
  };

  const detail = norm.normalizeTenantApplication(raw);
  assert.ok(detail);
  assert.equal(detail.id, '01a17836-fb5c-7cde-af36-7358f41fbd84');
  assert.equal(detail.propertyId, '1df73a43-ed3d-4d69-9101-db22379eb15d');
  assert.equal(detail.propertyTitle, 'WHS-2026-1df73a');
  assert.equal(detail.propertyAddress, 'Lagos, Ikeja');
});

runTest('TEN-T25-02', 'Submitted offer is displayed accurately and never replaced by asking rent', () => {
  const detailWithOffer = norm.normalizeTenantApplication(
    {
      id: 'app-offer-9k',
      property_id: 'prop-10k',
      property_title: '2 Bedroom Flat',
      status: 'pending',
      offered_rent: 9000,
      created_at: '2026-11-13T10:00:00Z',
      updated_at: '2026-11-13T10:00:00Z',
    },
    { id: 'prop-10k', title: '2 Bedroom Flat', price: 10000 }
  );

  assert.equal(detailWithOffer.offeredRentAmount, 9000);
  assert.equal(detailWithOffer.offeredRentDisplay, '₦9,000');
  assert.equal(detailWithOffer.listedRentAmount, 10000);
  assert.equal(detailWithOffer.listedRentDisplay, '₦10,000');

  const detailWithoutOffer = norm.normalizeTenantApplication(
    {
      id: 'app-no-offer',
      property_id: 'prop-10k',
      status: 'pending',
      created_at: '2026-11-13T10:00:00Z',
      updated_at: '2026-11-13T10:00:00Z',
    },
    { id: 'prop-10k', price: 10000 }
  );

  assert.equal(detailWithoutOffer.offeredRentAmount, null);
  assert.equal(detailWithoutOffer.offeredRentDisplay, 'No offer amount provided');
  assert.notEqual(detailWithoutOffer.offeredRentDisplay, '₦10,000');
});

runTest('TEN-T25-03', 'Proposed duration and move-in date are displayed accurately', () => {
  const detail = norm.normalizeTenantApplication({
    id: 'app-terms',
    property_id: 'prop-1',
    status: 'pending',
    proposed_move_in_date: '2027-08-21',
    lease_duration_months: 12,
    created_at: '2026-11-13T10:00:00Z',
    updated_at: '2026-11-13T10:00:00Z',
  });

  assert.equal(detail.proposedMoveInDate, '2027-08-21');
  assert.match(detail.proposedMoveInDisplay, /2027/);
  assert.equal(detail.leaseDurationMonths, 12);
  assert.equal(detail.leaseDurationDisplay, '12 Months');
});

runTest('TEN-T25-04', 'Optional notes and decision notes are handled properly', () => {
  const withNotes = norm.normalizeTenantApplication({
    id: 'app-notes-1',
    property_id: 'prop-1',
    status: 'rejected',
    notes: 'Moving in with a small pet cat.',
    rejection_reason: 'Offered rent is below minimum.',
    reviewed_at: '2026-11-13T15:00:00Z',
    created_at: '2026-11-13T10:00:00Z',
    updated_at: '2026-11-13T15:00:00Z',
  });

  assert.equal(withNotes.notes, 'Moving in with a small pet cat.');
  assert.equal(withNotes.rejectionReason, 'Offered rent is below minimum.');
  assert.ok(withNotes.reviewedAtDisplay);

  const withoutNotes = norm.normalizeTenantApplication({
    id: 'app-notes-2',
    property_id: 'prop-1',
    status: 'pending',
    notes: '   ',
    created_at: '2026-11-13T10:00:00Z',
    updated_at: '2026-11-13T10:00:00Z',
  });
  assert.equal(withoutNotes.notes, null);
  assert.match(manageModalSrc, /No additional notes provided/);
});

runTest('TEN-T25-05', 'Missing optional data does not crash or fabricate values', () => {
  assert.equal(norm.normalizeTenantApplication(null), null);
  assert.equal(norm.normalizeTenantApplication({}), null);

  const minimal = norm.normalizeTenantApplication({
    id: 'app-minimal',
    property_id: 'prop-minimal',
    status: 'pending',
    created_at: '',
    updated_at: '',
  });

  assert.ok(minimal);
  assert.equal(minimal.id, 'app-minimal');
  assert.equal(minimal.propertyTitle, 'Rental Listing');
  assert.equal(minimal.propertyAddress, null);
  assert.equal(minimal.propertyImage, null);
  assert.equal(minimal.offeredRentAmount, null);
  assert.equal(minimal.listedRentAmount, null);
  assert.equal(minimal.leaseDurationMonths, null);
  assert.equal(minimal.leaseDurationDisplay, 'Not specified');
  assert.equal(minimal.proposedMoveInDisplay, 'Not specified');
});

runTest('TEN-T25-06', 'Pending, accepted, rejected, withdrawn, and cancelled statuses display correctly', () => {
  const pending = norm.normalizeApplicationStatus('pending');
  assert.equal(pending.status, 'pending');
  assert.equal(pending.statusLabel, 'Pending Review');
  assert.equal(pending.isPending, true);

  const accepted = norm.normalizeApplicationStatus('accepted');
  assert.equal(accepted.status, 'accepted');
  assert.equal(accepted.statusLabel, 'Application Accepted');
  assert.equal(accepted.isAccepted, true);

  const rejected = norm.normalizeApplicationStatus('rejected');
  assert.equal(rejected.status, 'rejected');
  assert.equal(rejected.statusLabel, 'Application Declined');
  assert.equal(rejected.isRejected, true);

  const withdrawn = norm.normalizeApplicationStatus('withdrawn');
  assert.equal(withdrawn.status, 'withdrawn');
  assert.equal(withdrawn.statusLabel, 'Withdrawn');
  assert.equal(withdrawn.isWithdrawn, true);

  const cancelled = norm.normalizeApplicationStatus('cancelled');
  assert.equal(cancelled.status, 'cancelled');
  assert.equal(cancelled.statusLabel, 'Cancelled');
  assert.equal(cancelled.isWithdrawn, true);
});

runTest('TEN-T25-07', 'Loading state is rendered while fetching detail and prevents premature empty view', () => {
  assert.match(
    manageModalSrc,
    /isInitialLoading\s*=\s*Boolean\(resolvedApplicationId\)\s*&&\s*isAuthorizedTenantViewer\s*&&\s*!hasApiFailure\s*&&\s*\(isLoadingDetail\s*\|\|\s*\(isFetchingDetail\s*&&\s*!fetchedApplication\)\)/
  );
  assert.match(manageModalSrc, /Loading Application Details/);
});

runTest('TEN-T25-08', 'Network error is classified and presented safely without fabricating application data', () => {
  const netErr = norm.classifyApplicationError({
    status: 'FETCH_ERROR',
    error: 'TypeError: Network request failed',
  });
  assert.equal(netErr.kind, 'network');
  assert.equal(netErr.canRetry, true);
  assert.match(netErr.title, /Network Connection Error/);
});

runTest('TEN-T25-09', '403 Forbidden response is handled safely and blocks fallback data exposure', () => {
  const forbiddenErr = norm.classifyApplicationError({
    status: 403,
    data: { success: false, error: 'You are not authorized to view this application' },
  });
  assert.equal(forbiddenErr.kind, 'forbidden');
  assert.equal(forbiddenErr.status, 403);
  assert.equal(forbiddenErr.canRetry, false);
  assert.match(manageModalSrc, /if\s*\(classifiedError\s*\|\|\s*isInitialLoading\)\s*return\s*null/);
});

runTest('TEN-T25-10', '404 Not Found response is handled safely', () => {
  const notFoundErr = norm.classifyApplicationError({
    status: 404,
    data: { success: false, error: 'Tenancy application not found' },
  });
  assert.equal(notFoundErr.kind, 'not_found');
  assert.equal(notFoundErr.status, 404);
  assert.equal(notFoundErr.canRetry, false);
  assert.equal(notFoundErr.message, 'Tenancy application not found');
});

runTest('TEN-T25-11', 'Retry behavior is available for network/server errors and invokes refetchDetail', () => {
  const serverErr = norm.classifyApplicationError({
    status: 500,
    data: { error: 'Internal server error' },
  });
  assert.equal(serverErr.kind, 'server');
  assert.equal(serverErr.canRetry, true);
  assert.match(manageModalSrc, /classifiedError\.canRetry/);
  assert.match(manageModalSrc, /await\s+refetchDetail\(\)/);
});

runTest('TEN-T25-12', 'Stale application data does not leak across application IDs', () => {
  assert.match(manageModalSrc, /if\s*\(candidate\.id\s*!==\s*resolvedApplicationId\)\s*return\s*null/);
  assert.match(manageModalSrc, /if\s*\(application\.id\s*!==\s*resolvedApplicationId\)\s*return\s*null/);

  const propMismatch = norm.normalizeTenantApplication(
    {
      id: 'app-1',
      property_id: 'prop-actual',
      property_title: 'Actual Property',
      status: 'pending',
      created_at: '2026-11-13T10:00:00Z',
      updated_at: '2026-11-13T10:00:00Z',
    },
    {
      id: 'prop-stale-other',
      title: 'Stale Other Property',
      price: 999999,
    }
  );
  assert.equal(propMismatch.propertyTitle, 'Actual Property');
  assert.equal(propMismatch.listedRentAmount, null);
});

// ============================================================================
// PART 2: LANDLORD / AGENT REVIEW TESTS (LND-T25-01 .. LND-T25-15)
// ============================================================================

runTest('LND-T25-01', 'Application card opens detail review modal before any decision (no direct approve/decline mutation on card)', () => {
  assert.match(cardSrc, /Review Offer & Decide/);
  assert.doesNotMatch(cardSrc, /Approve Lease/);
  assert.match(
    hookSrc,
    /const\s+handleUpdateStatus\s*=\s*useCallback\(\s*\(id:\s*string,\s*_newStatus\?:\s*'Approved'\s*\|\s*'Declined'\)\s*=>\s*\{\s*handleOpenApplicationReview\(id\);/
  );
});

runTest('LND-T25-02', 'Detail hook uses the exact application ID with GET /landlord/applications/:application_id', () => {
  assert.match(landlordApiSrc, /getApplicationDetails:\s*builder\.query/);
  assert.match(landlordApiSrc, /\/landlord\/applications\/\$\{application_id\}/);
  assert.match(reviewModalSrc, /useGetApplicationDetailsQuery\(cleanApplicationId/);
  assert.match(reviewModalSrc, /if\s*\(raw\.id\s*!==\s*cleanApplicationId\)\s*return\s*null/);
});

runTest('LND-T25-03', 'Listed ₦10,000 and offered ₦9,000 remain distinct with unmistakable comparison', () => {
  const comparison = norm.buildRentComparisonSummary(10000, 9000);
  assert.equal(comparison.listedRentAmount, 10000);
  assert.equal(comparison.offeredRentAmount, 9000);
  assert.equal(comparison.askingRentDisplay, '₦10,000');
  assert.equal(comparison.offeredRentDisplay, '₦9,000');
  assert.equal(comparison.differenceAmount, -1000);
  assert.equal(comparison.comparisonStatus, 'below_asking');
  assert.equal(comparison.comparisonLabel, '₦1,000 below asking rent');

  assert.match(reviewModalSrc, /Property asking rent/);
  assert.match(reviewModalSrc, /Applicant&apos;s offer/);
});

runTest('LND-T25-04', 'Missing offered rent is NEVER replaced by asking rent (₦10,000 never substitutes for absent offer)', () => {
  const noOffer = norm.buildRentComparisonSummary(10000, undefined);
  assert.equal(noOffer.listedRentAmount, 10000);
  assert.equal(noOffer.offeredRentAmount, null);
  assert.equal(noOffer.askingRentDisplay, '₦10,000');
  assert.equal(noOffer.offeredRentDisplay, 'No offer amount provided');
  assert.equal(noOffer.comparisonStatus, 'offer_not_provided');

  const noAsking = norm.buildRentComparisonSummary(null, 9000);
  assert.equal(noAsking.listedRentAmount, null);
  assert.equal(noAsking.offeredRentAmount, 9000);
  assert.equal(noAsking.askingRentDisplay, 'Asking rent unavailable');
  assert.equal(noAsking.offeredRentDisplay, '₦9,000');
  assert.equal(noAsking.comparisonStatus, 'asking_unavailable');
});

runTest('LND-T25-05', 'Proposed duration and move-in date are normalized for both documented and legacy field names', () => {
  const documented = norm.normalizeLandlordApplication({
    id: 'lnd-app-1',
    property_id: 'prop-1',
    tenant_id: 'ten-1',
    status: 'pending',
    proposed_move_in_date: '2027-08-21',
    lease_duration_months: 6,
    offered_rent: 34000,
    created_at: '2026-09-13T18:14:38Z',
    updated_at: '2026-09-13T18:14:38Z',
  });
  assert.equal(documented.proposedMoveInDate, '2027-08-21');
  assert.equal(documented.leaseDurationMonths, 6);
  assert.equal(documented.leaseDurationDisplay, '6 Months');

  const legacy = norm.normalizeLandlordApplication({
    id: 'lnd-app-2',
    property_id: 'prop-1',
    tenant_id: 'ten-1',
    status: 'pending',
    move_in_date: '2027-10-01',
    lease_term_months: 12,
    additional_notes: 'Legacy note',
    created_at: '2026-09-13T18:14:38Z',
    updated_at: '2026-09-13T18:14:38Z',
  });
  assert.equal(legacy.proposedMoveInDate, '2027-10-01');
  assert.equal(legacy.leaseDurationMonths, 12);
  assert.equal(legacy.notes, 'Legacy note');
});

runTest('LND-T25-06', 'Applicant notes are shown and missing notes degrade gracefully', () => {
  const appWithNotes = norm.normalizeLandlordApplication({
    id: 'lnd-notes-1',
    property_id: 'prop-1',
    tenant_id: 'ten-1',
    status: 'pending',
    notes: 'I am willing to accept the terms as long as i can bring my cat!',
    created_at: '2026-09-13T18:14:38Z',
    updated_at: '2026-09-13T18:14:38Z',
  });
  assert.equal(
    appWithNotes.notes,
    'I am willing to accept the terms as long as i can bring my cat!'
  );
  assert.match(reviewModalSrc, /No additional notes submitted by applicant/);
});

runTest('LND-T25-07', 'Authorized applicant information (profile, KYC, emergency contact, guarantor) is normalized and displayed', () => {
  const postmanDetail = {
    id: '01a09bc3-8bd7-779f-8b66-c0227bcdaa06',
    property_id: 'fc8c11c7-edff-458a-8998-537d1680f217',
    property_title: 'LND-2026-fc8c11',
    tenant_id: '01a08d38-b0c7-744e-a4ca-62f2ad5aa40d',
    landlord_id: '01a080bd-0a82-7e5b-8f4f-2391e31cdcfa',
    status: 'pending',
    proposed_move_in_date: '2027-08-21',
    lease_duration_months: 6,
    offered_rent: 34000,
    notes: 'I am willing to accept the terms as long as i can bring my cat!',
    applicant: {
      user_id: '01a08d38-b0c7-744e-a4ca-62f2ad5aa40d',
      full_name: 'Miss Isabel Reinger',
      email: 'Antwon.Hand14@gmail.com',
      phone_number: '0811547550',
      employment_status: 'Business mogul',
      monthly_income_range: '10000',
      credit_score: 90,
      verification_status: 'verified',
      emergency_contact: {
        email: 'Adrian4@hotmail.com',
        name: 'Herman Satterfield',
        phone_number: '905-237-3127',
        relationship: 'sibling',
      },
      guarantor_info: {
        address: '4769 Mante Locks',
        email: 'Shayna.Renner@gmail.com',
        employer: 'Sterling Corp',
        name: 'Chief Obi',
        phone_number: '08011223344',
        relationship: 'Employer',
      },
    },
    created_at: '2026-09-13T18:14:38Z',
    updated_at: '2026-09-13T18:14:38Z',
  };

  const normalized = norm.normalizeLandlordApplication(postmanDetail, {
    id: 'fc8c11c7-edff-458a-8998-537d1680f217',
    price: 40000,
  });

  assert.equal(normalized.applicant.fullName, 'Miss Isabel Reinger');
  assert.equal(normalized.applicant.email, 'Antwon.Hand14@gmail.com');
  assert.equal(normalized.applicant.phoneNumber, '0811547550');
  assert.equal(normalized.applicant.employmentStatus, 'Business mogul');
  assert.equal(normalized.applicant.monthlyIncomeRange, '10000');
  assert.equal(normalized.applicant.creditScore, 90);
  assert.equal(normalized.applicant.isVerified, true);
  assert.equal(normalized.applicant.emergencyContact.name, 'Herman Satterfield');
  assert.equal(normalized.applicant.guarantorInfo.name, 'Chief Obi');
});

runTest('LND-T25-08', 'Accept and Decline actions are available ONLY for actionable (pending) statuses', () => {
  const pending = norm.normalizeLandlordApplication({
    id: 'app-p',
    property_id: 'p1',
    tenant_id: 't1',
    status: 'pending',
    created_at: '',
    updated_at: '',
  });
  assert.equal(pending.isActionable, true);

  for (const decidedStatus of ['accepted', 'rejected', 'withdrawn', 'cancelled']) {
    const decided = norm.normalizeLandlordApplication({
      id: `app-${decidedStatus}`,
      property_id: 'p1',
      tenant_id: 't1',
      status: decidedStatus,
      created_at: '',
      updated_at: '',
    });
    assert.equal(decided.isActionable, false, `Status ${decidedStatus} must not be actionable`);
  }
  assert.match(reviewModalSrc, /normalizedApp\.isActionable\s*\?/);
});

runTest('LND-T25-09', 'Double-tap protection prevents concurrent Accept/Decline mutations', () => {
  assert.match(reviewModalSrc, /if\s*\(!normalizedApp\s*\|\|\s*!normalizedApp\.isActionable\s*\|\|\s*busy\)\s*return/);
  assert.match(hookSrc, /if\s*\(isAccepting\s*\|\|\s*isRejecting\)\s*\{/);
  assert.match(reviewModalSrc, /disabled=\{busy\}/);
});

runTest('LND-T25-10', 'Successful accept invalidates Landlord/Tenant/Properties caches and does not claim rent payment', () => {
  assert.match(
    landlordApiSrc,
    /acceptApplication:[\s\S]*?invalidatesTags:\s*\(_res,\s*_err,\s*id\)\s*=>\s*\[\s*'Landlord',\s*\{\s*type:\s*'Landlord',\s*id\s*\},\s*'Tenant',\s*'Properties'/
  );
  assert.match(hookSrc, /not proof of rent payment/);
  assert.match(reviewModalSrc, /It is not proof that rent has been paid/);
});

runTest('LND-T25-11', 'Successful decline invalidates Landlord/Tenant caches and refreshes review data', () => {
  assert.match(
    landlordApiSrc,
    /rejectApplication:[\s\S]*?invalidatesTags:\s*\(_res,\s*_err,\s*\{\s*application_id\s*\}\)\s*=>\s*\[\s*'Landlord',\s*\{\s*type:\s*'Landlord',\s*id:\s*application_id\s*\},\s*'Tenant'/
  );
  assert.match(reviewModalSrc, /await\s+refetchDetail\(\)/);
  assert.match(hookSrc, /refetchLandlordApps\(\)/);
});

runTest('LND-T25-12', 'Failed mutation does not optimistically claim success and surfaces error message', () => {
  assert.match(
    reviewModalSrc,
    /if\s*\(result\.success\)\s*\{[\s\S]*?\}\s*else\s*\{\s*setMutationError/
  );
  assert.match(hookSrc, /return\s*\{\s*success:\s*false,\s*message:\s*classified\.message\s*\}/);
});

runTest('LND-T25-13', 'Unauthorized Agent (403 response) receives safe error handling on both list and detail views', () => {
  const err403 = norm.classifyApplicationError({
    status: 403,
    data: { error: 'Agent is not authorized for this property' },
  });
  assert.equal(err403.kind, 'forbidden');
  assert.equal(err403.canRetry, false);
  assert.match(screenSrc, /errorInfo\.kind\s*===\s*'forbidden'/);
  assert.match(reviewModalSrc, /classifiedError\.kind\s*===\s*'forbidden'/);
});

runTest('LND-T25-14', 'Tenant, Service Provider, and Legal Practitioner cannot access owner review actions', () => {
  assert.equal(norm.canRoleReviewOwnerApplications('Landlord', 'landlord'), true);
  assert.equal(norm.canRoleReviewOwnerApplications('Agent', 'agent'), true);
  assert.equal(norm.canRoleReviewOwnerApplications('Tenant', 'tenant'), false);
  assert.equal(norm.canRoleReviewOwnerApplications('Service Provider', 'service_provider'), false);
  assert.equal(norm.canRoleReviewOwnerApplications('Landlord', 'legal_practitioner'), false);
  assert.equal(norm.canRoleReviewOwnerApplications('legal_practitioner', 'legal_practitioner'), false);

  assert.equal(norm.canRoleViewTenantApplications('Tenant', 'tenant'), true);
  assert.equal(norm.canRoleViewTenantApplications('Landlord', 'landlord'), false);
  assert.equal(norm.canRoleViewTenantApplications('Service Provider', 'service_provider'), false);
  assert.equal(norm.canRoleViewTenantApplications('Tenant', 'legal_practitioner'), false);
});

runTest('LND-T25-15', 'Role switching clears modal selection and invalidates role-scoped RTK Query caches', () => {
  assert.match(
    hookSrc,
    /useEffect\(\(\)\s*=>\s*\{\s*setSelectedApplicationId\(null\);\s*setIsReviewModalVisible\(false\);\s*setSelectedTenantApplicationId\(null\);\s*setIsTenantDetailModalVisible\(false\);\s*\},\s*\[accountType,\s*currentUser\?\.id,\s*backendRole\]\)/
  );
  assert.match(
    switchTypeSrc,
    /api\.util\.invalidateTags\(\[\s*'Tenant',\s*'Landlord',\s*'Agent',\s*'ServiceProvider'/
  );
});

console.log('\n============================================================');
const passedCount = results.filter((r) => r.passed).length;
console.log(`T25 APPLICATION DETAILS TEST SUMMARY: ${passedCount}/${results.length} PASSED`);
console.log('============================================================');

if (passedCount !== results.length) {
  process.exit(1);
}

