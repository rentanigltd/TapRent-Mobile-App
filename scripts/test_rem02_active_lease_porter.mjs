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

const rolesSrc = readFile('src/utils/roles.ts');
const tenancyNormalizerSrc = readFile('src/utils/tenancyNormalizer.ts');
const usePorterHubSrc = readFile('src/hooks/usePorterHub.ts');
const porterScreenSrc = readFile('src/app/(app)/profile/porter.tsx');
const tenantLeaseCardSrc = readFile('src/components/porter/TenantLeaseCard.tsx');
const porterHeroCardSrc = readFile('src/components/porter/PorterHeroCard.tsx');
const tenantApiSrc = readFile('src/services/tenantApi.ts');
const landlordApiSrc = readFile('src/services/landlordApi.ts');
const switchTypeSrc = readFile('src/app/(app)/profile/switch-type.tsx');

function transpileTsModule(tsCode, injectedModules = {}) {
  const js = ts.transpileModule(tsCode, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
    },
  }).outputText;

  const exportsObj = {};
  const moduleObj = { exports: exportsObj };
  const customRequire = (modId) => {
    if (injectedModules[modId]) {
      return injectedModules[modId];
    }
    throw new Error(`Unexpected require in test runtime: ${modId}`);
  };

  const fn = new Function('exports', 'module', 'require', js);
  fn(exportsObj, moduleObj, customRequire);
  return moduleObj.exports;
}

const rolesMod = transpileTsModule(rolesSrc);
const tenancyNorm = transpileTsModule(tenancyNormalizerSrc, {
  '@/utils/roles': rolesMod,
  '@/types/porter': {},
});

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

console.log('===============================================================');
console.log('RENTA MOBILE — REM-02 ACTIVE LEASE, AGENT TENANTS & PAYMENT INTEGRITY');
console.log('===============================================================\n');

// ============================================================================
// PART 1: TENANT ACTIVE LEASE TESTS (AL-REM02-01 .. AL-REM02-12)
// ============================================================================

const postmanActiveTenancySuccess = {
  success: true,
  message: 'Active tenancy loaded successfully',
  data: {
    tenancy_id: '01a09bf1-90dd-7828-b3aa-7682f88f72df',
    property_id: 'fc8c11c7-edff-458a-8998-537d1680f217',
    property_title: 'LND-2026-fc8c11',
    property_address: 'Ogun State, Ibeju-Lekki',
    landlord_id: '01a080bd-0a82-7e5b-8f4f-2391e31cdcfa',
    landlord_name: 'josh hoppe',
    landlord_email: 'delbert_volkman@hotmail.com',
    landlord_phone: '483-824-8808',
    start_date: '2026-10-01',
    end_date: '2027-09-30',
    rent_amount: 1500000,
    payment_frequency: 'annually',
    caution_fee: 100000,
    service_charge: 50000,
    days_remaining: 369,
    status: 'active',
    created_at: '2026-09-13T19:04:54.877161+01:00',
  },
};

runTest('AL-REM02-01', 'tenancy_id is recognized as the authoritative tenancy identifier', () => {
  const id = tenancyNorm.resolveValidTenancyId(postmanActiveTenancySuccess.data);
  assert.equal(id, '01a09bf1-90dd-7828-b3aa-7682f88f72df');

  const normalized = tenancyNorm.normalizeActiveTenancy(postmanActiveTenancySuccess, {
    accountType: 'Tenant',
    backendRole: 'tenant',
  });
  assert.equal(normalized.hasActiveLease, true);
  assert.equal(normalized.tenancyId, '01a09bf1-90dd-7828-b3aa-7682f88f72df');
});

runTest('AL-REM02-02', 'Documented flat fields normalize accurately from GET /tenant/tenancies/active', () => {
  const normalized = tenancyNorm.normalizeActiveTenancy(postmanActiveTenancySuccess, {
    accountType: 'Tenant',
    backendRole: 'tenant',
  });

  assert.equal(normalized.propertyId, 'fc8c11c7-edff-458a-8998-537d1680f217');
  assert.equal(normalized.propertyTitle, 'LND-2026-fc8c11');
  assert.equal(normalized.propertyAddress, 'Ogun State, Ibeju-Lekki');
  assert.equal(normalized.landlordId, '01a080bd-0a82-7e5b-8f4f-2391e31cdcfa');
  assert.equal(normalized.landlordName, 'josh hoppe');
  assert.equal(normalized.landlordEmail, 'delbert_volkman@hotmail.com');
  assert.equal(normalized.landlordPhone, '483-824-8808');
  assert.equal(normalized.startDate, '2026-10-01');
  assert.equal(normalized.endDate, '2027-09-30');
  assert.equal(normalized.rentAmountNumber, 1500000);
  assert.equal(normalized.rentAmount, '₦1,500,000');
  assert.equal(normalized.paymentFrequency, 'Annually');
  assert.equal(normalized.cautionFee, 100000);
  assert.equal(normalized.serviceCharge, 50000);
  assert.equal(normalized.daysRemaining, 369);
});

runTest('AL-REM02-03', 'Valid active tenancy is displayed in Porter Hub and TenantLeaseCard', () => {
  assert.match(tenantApiSrc, /getActiveTenancy:\s*builder\.query/);
  assert.match(tenantApiSrc, /\/tenant\/tenancies\/active/);
  assert.match(usePorterHubSrc, /normalizeActiveTenancy\(activeTenancyRes/);
  assert.match(porterScreenSrc, /<TenantLeaseCard[\s\S]*?summary=\{leaseSummary\}/);

  const normalized = tenancyNorm.normalizeActiveTenancy(postmanActiveTenancySuccess);
  assert.equal(normalized.hasActiveLease, true);
  assert.equal(normalized.state, 'active');
  assert.equal(normalized.tenancyStatusLabel, 'Active Lease');
});

runTest('AL-REM02-04', 'Legitimate legacy id and nested property/landlord objects are supported as secondary compatibility fallbacks', () => {
  const legacyPayload = {
    id: '01a09bc8-9d72-714d-add3-61802970298c',
    property_id: 'prop-legacy-1',
    landlord_id: 'landlord-legacy-1',
    start_date: '2026-01-01',
    end_date: '2026-12-31',
    rent_amount: '2500000',
    payment_frequency: 'monthly',
    status: 'active',
    property: {
      id: 'prop-legacy-1',
      title: 'Lekki Serviced Duplex',
      location: 'Lekki Phase 1, Lagos',
      price: '2500000',
      images: ['https://cdn.renta.ng/prop1.jpg'],
    },
    landlord: {
      id: 'landlord-legacy-1',
      full_name: 'Chief Adewale',
      phone_number: '08030001111',
      email: 'adewale@example.com',
    },
  };

  const normalized = tenancyNorm.normalizeActiveTenancy(legacyPayload);
  assert.equal(normalized.hasActiveLease, true);
  assert.equal(normalized.tenancyId, '01a09bc8-9d72-714d-add3-61802970298c');
  assert.equal(normalized.propertyTitle, 'Lekki Serviced Duplex');
  assert.equal(normalized.propertyAddress, 'Lekki Phase 1, Lagos');
  assert.equal(normalized.propertyImage, 'https://cdn.renta.ng/prop1.jpg');
  assert.equal(normalized.landlordName, 'Chief Adewale');
  assert.equal(normalized.landlordPhone, '08030001111');
  assert.equal(normalized.landlordEmail, 'adewale@example.com');
  assert.equal(normalized.rentAmount, '₦2,500,000');
  assert.equal(normalized.paymentFrequency, 'Monthly');
});

runTest('AL-REM02-05', 'Missing, empty, or synthetic tenancy ID does not fabricate a lease', () => {
  for (const invalidId of [undefined, null, '', '   ', 'undefined', 'null', 'placeholder_1', 'ten_0.8237482']) {
    const res = tenancyNorm.normalizeActiveTenancy({
      tenancy_id: invalidId,
      property_title: 'Fake Lease',
      status: 'active',
    });
    assert.equal(res.hasActiveLease, false, `ID "${invalidId}" must not produce an active lease`);
    assert.equal(res.state, 'invalid_id');
  }
});

runTest('AL-REM02-06', 'Inactive, pending, terminated, or expired tenancy is never labeled active', () => {
  for (const nonActiveStatus of ['pending', 'terminated', 'expired', 'inactive', 'cancelled', '']) {
    const res = tenancyNorm.normalizeActiveTenancy({
      ...postmanActiveTenancySuccess.data,
      status: nonActiveStatus,
    });
    assert.equal(
      res.hasActiveLease,
      false,
      `Tenancy with status="${nonActiveStatus}" must not be marked active`
    );
    assert.equal(res.state, 'inactive');
  }
});

runTest('AL-REM02-07', 'Documented empty response ("No active tenancy found") shows no active tenancy', () => {
  const postmanNoActiveTenancy = {
    success: true,
    message: 'No active tenancy found',
  };

  const res = tenancyNorm.normalizeActiveTenancy(postmanNoActiveTenancy);
  assert.equal(res.hasActiveLease, false);
  assert.equal(res.state, 'empty');

  const resNull = tenancyNorm.normalizeActiveTenancy(null);
  assert.equal(resNull.hasActiveLease, false);
  assert.equal(resNull.state, 'empty');

  const classified404Empty = tenancyNorm.classifyTenancyError(
    { status: 404, data: { message: 'No active tenancy found' } },
    'active_lease'
  );
  assert.equal(classified404Empty.isErrorState, false);
  assert.equal(classified404Empty.kind, 'empty');
});

runTest('AL-REM02-08', 'Network and server failures are distinct from an empty tenancy and expose Retry', () => {
  const netErr = tenancyNorm.classifyTenancyError(
    { status: 'FETCH_ERROR', error: 'TypeError: Network request failed' },
    'active_lease'
  );
  assert.equal(netErr.isErrorState, true);
  assert.equal(netErr.kind, 'network');
  assert.equal(netErr.canRetry, true);

  const serverErr = tenancyNorm.classifyTenancyError(
    { status: 500, data: { error: 'Database connection timeout' } },
    'active_lease'
  );
  assert.equal(serverErr.isErrorState, true);
  assert.equal(serverErr.kind, 'server');
  assert.equal(serverErr.canRetry, true);

  assert.match(tenantLeaseCardSrc, /errorInfo\?\.isErrorState/);
  assert.match(tenantLeaseCardSrc, /onPress=\{onRetry\}/);
});

runTest('AL-REM02-09', '403 Forbidden response on Active Lease is handled safely without leaking cached data', () => {
  const err403 = tenancyNorm.classifyTenancyError(
    { status: 403, data: { error: 'Forbidden: tenant persona required' } },
    'active_lease'
  );
  assert.equal(err403.isErrorState, true);
  assert.equal(err403.kind, 'forbidden');
  assert.equal(err403.canRetry, false);

  const normalizedWhenError = tenancyNorm.normalizeActiveTenancy(postmanActiveTenancySuccess, {
    accountType: 'Tenant',
    backendRole: 'tenant',
    hasError: true,
  });
  assert.equal(normalizedWhenError.hasActiveLease, false);
  assert.equal(normalizedWhenError.state, 'error');
});

runTest('AL-REM02-10', 'Correct property and landlord information is displayed without fabricating contact details', () => {
  const withoutContact = tenancyNorm.normalizeActiveTenancy({
    tenancy_id: 'ten-no-contact-1',
    property_id: 'prop-1',
    property_title: 'Ikeja Studio Flat',
    property_address: 'Ikeja GRA, Lagos',
    landlord_id: 'landlord-1',
    landlord_name: 'Mrs. Bello',
    start_date: '2026-10-01',
    end_date: '2027-09-30',
    rent_amount: 900000,
    status: 'active',
  });

  assert.equal(withoutContact.hasActiveLease, true);
  assert.equal(withoutContact.propertyTitle, 'Ikeja Studio Flat');
  assert.equal(withoutContact.propertyAddress, 'Ikeja GRA, Lagos');
  assert.equal(withoutContact.landlordName, 'Mrs. Bello');
  assert.equal(withoutContact.landlordPhone, null);
  assert.equal(withoutContact.landlordEmail, null);

  // Verify hardcoded fake contact strings were removed from usePorterHub.ts
  assert.doesNotMatch(usePorterHubSrc, /\+234 800 000 0000/);
  assert.doesNotMatch(usePorterHubSrc, /landlord@renta\.ng/);
});

runTest('AL-REM02-11', 'Role and account changes do not leak stale Tenant Active Lease data', () => {
  for (const [roleLabel, roleKey] of [
    ['Landlord', 'landlord'],
    ['Agent', 'agent'],
    ['Service Provider', 'service_provider'],
    ['Legal Practitioner', 'legal_practitioner'],
  ]) {
    assert.equal(
      tenancyNorm.canRoleViewTenantActiveLease(roleLabel, roleKey),
      false,
      `Role ${roleLabel} (${roleKey}) must not view Tenant Active Lease`
    );

    const leaked = tenancyNorm.normalizeActiveTenancy(postmanActiveTenancySuccess, {
      accountType: roleLabel,
      backendRole: roleKey,
    });
    assert.equal(leaked.hasActiveLease, false);
    assert.equal(leaked.state, 'unauthorized_role');
  }
});

runTest('AL-REM02-12', 'Active tenancy status does not imply rent payment', () => {
  const normalized = tenancyNorm.normalizeActiveTenancy(postmanActiveTenancySuccess);
  assert.equal(normalized.hasActiveLease, true);
  assert.equal(normalized.isPaymentVerified, false);
  assert.equal(normalized.paymentStatusCode, 'unavailable');
  assert.equal(normalized.paymentStatus, 'Payment status unavailable');
  assert.NotEqual?.(normalized.paymentStatus, 'Paid');
  assert.notEqual(normalized.paymentStatus, 'Paid');
});

// ============================================================================
// PART 2: AGENT ACTIVE TENANT VISIBILITY TESTS (AG-REM02-01 .. AG-REM02-06)
// ============================================================================

const postmanLandlordTenantsSuccess = {
  success: true,
  message: 'Active tenants retrieved successfully',
  data: [
    {
      tenancy_id: '01a09bc8-9d72-714d-add3-61802970298c',
      property_id: 'fc8c11c7-edff-458a-8998-537d1680f217',
      property_title: 'LND-2026-fc8c11',
      property_address: 'Ogun State, Ibeju-Lekki',
      tenant_id: '01a08d38-b0c7-744e-a4ca-62f2ad5aa40d',
      tenant_name: 'Miss Isabel Reinger',
      tenant_email: 'Antwon.Hand14@gmail.com',
      tenant_phone: '0811547550',
      start_date: '2027-08-21',
      end_date: '2028-02-21',
      rent_amount: 34000,
      days_remaining: 526,
      status: 'active',
      created_at: '2026-09-13T18:20:11.121032+01:00',
    },
  ],
};

runTest('AG-REM02-01', 'Landlord tenant query remains enabled', () => {
  assert.equal(tenancyNorm.canRoleAccessOwnerTenants('Landlord', 'landlord'), true);
  assert.match(
    usePorterHubSrc,
    /useGetLandlordTenantsQuery\(undefined,\s*\{\s*skip:\s*!isOwnerRole/
  );

  const roster = tenancyNorm.normalizeLandlordTenantsList(postmanLandlordTenantsSuccess, {
    accountType: 'Landlord',
    backendRole: 'landlord',
  });
  assert.equal(roster.length, 1);
  assert.equal(roster[0].tenancyId, '01a09bc8-9d72-714d-add3-61802970298c');
  assert.equal(roster[0].tenantName, 'Miss Isabel Reinger');
});

runTest('AG-REM02-02', 'Authorized Agent tenant query is enabled and normalizes managed tenants', () => {
  assert.equal(tenancyNorm.canRoleAccessOwnerTenants('Agent', 'agent'), true);
  assert.doesNotMatch(
    usePorterHubSrc,
    /useGetLandlordTenantsQuery\(undefined,\s*\{\s*skip:\s*!isLandlord\s*\}\)/
  );

  const roster = tenancyNorm.normalizeLandlordTenantsList(postmanLandlordTenantsSuccess, {
    accountType: 'Agent',
    backendRole: 'agent',
  });
  assert.equal(roster.length, 1);
  assert.equal(roster[0].tenancyId, '01a09bc8-9d72-714d-add3-61802970298c');
  assert.equal(roster[0].propertyTitle, 'LND-2026-fc8c11');
  assert.equal(roster[0].rentAmount, '₦34,000 / yr');
});

runTest('AG-REM02-03', 'Tenant role does not request owner tenant data', () => {
  assert.equal(tenancyNorm.canRoleAccessOwnerTenants('Tenant', 'tenant'), false);
  const roster = tenancyNorm.normalizeLandlordTenantsList(postmanLandlordTenantsSuccess, {
    accountType: 'Tenant',
    backendRole: 'tenant',
  });
  assert.equal(roster.length, 0);
});

runTest('AG-REM02-04', 'Service Provider and Legal Practitioner roles do not request owner tenant data', () => {
  assert.equal(
    tenancyNorm.canRoleAccessOwnerTenants('Service Provider', 'service_provider'),
    false
  );
  assert.equal(
    tenancyNorm.canRoleAccessOwnerTenants('Legal Practitioner', 'legal_practitioner'),
    false
  );
  assert.equal(
    tenancyNorm.canRoleAccessOwnerTenants('Landlord', 'legal_practitioner'),
    false
  );

  const spRoster = tenancyNorm.normalizeLandlordTenantsList(postmanLandlordTenantsSuccess, {
    accountType: 'Service Provider',
    backendRole: 'service_provider',
  });
  assert.equal(spRoster.length, 0);
});

runTest('AG-REM02-05', 'Unauthorized Agent 403 is handled safely without leaking cached tenant data', () => {
  const err403 = tenancyNorm.classifyTenancyError(
    { status: 403, data: { error: 'Forbidden: landlord access required' } },
    'owner_tenants'
  );
  assert.equal(err403.isErrorState, true);
  assert.equal(err403.kind, 'forbidden');
  assert.equal(err403.canRetry, false);

  const rosterOnError = tenancyNorm.normalizeLandlordTenantsList(postmanLandlordTenantsSuccess, {
    accountType: 'Agent',
    backendRole: 'agent',
    hasError: true,
  });
  assert.equal(rosterOnError.length, 0);
  assert.match(porterScreenSrc, /tenantsErrorInfo\?\.isErrorState/);
});

runTest('AG-REM02-06', 'Switching roles does not display stale owner tenant records', () => {
  const asAgent = tenancyNorm.normalizeLandlordTenantsList(postmanLandlordTenantsSuccess, {
    accountType: 'Agent',
    backendRole: 'agent',
  });
  assert.equal(asAgent.length, 1);

  const afterSwitchToTenant = tenancyNorm.normalizeLandlordTenantsList(
    postmanLandlordTenantsSuccess,
    {
      accountType: 'Tenant',
      backendRole: 'tenant',
    }
  );
  assert.equal(afterSwitchToTenant.length, 0);

  assert.match(
    switchTypeSrc,
    /api\.util\.invalidateTags\(\[\s*'Tenant',\s*'Landlord',\s*'Agent',\s*'ServiceProvider'/
  );
});

// ============================================================================
// PART 3: PAYMENT-INTEGRITY TESTS (PAY-REM02-01 .. PAY-REM02-06)
// ============================================================================

runTest('PAY-REM02-01', 'No "Paid", "Due Soon", or "Overdue" label is derived from days_remaining', () => {
  for (const days of [526, 369, 60, 30, 15, 1, 0, -1, -30]) {
    const activeLease = tenancyNorm.normalizeActiveTenancy({
      ...postmanActiveTenancySuccess.data,
      days_remaining: days,
    });
    assert.equal(activeLease.isPaymentVerified, false);
    assert.equal(activeLease.paymentStatus, 'Payment status unavailable');
    assert.notEqual(activeLease.paymentStatus, 'Paid');
    assert.notEqual(activeLease.paymentStatus, 'Due Soon');
    assert.notEqual(activeLease.paymentStatus, 'Overdue');

    const ownerTenant = tenancyNorm.normalizeLandlordTenantItem({
      ...postmanLandlordTenantsSuccess.data[0],
      days_remaining: days,
    });
    assert.ok(ownerTenant);
    assert.equal(ownerTenant.isPaymentVerified, false);
    assert.equal(ownerTenant.paymentStatus, 'Payment status unavailable');
    assert.notEqual(ownerTenant.paymentStatus, 'Paid');
    assert.doesNotMatch(ownerTenant.paymentStatus, /Due in/i);
  }

  // Ensure prohibited days_remaining payment derivation is completely removed from source files
  assert.doesNotMatch(usePorterHubSrc, /paymentStatus\s*=\s*['"]Paid['"]/);
  assert.doesNotMatch(usePorterHubSrc, /paymentStatus\s*=\s*['"]Due Soon['"]/);
  assert.doesNotMatch(porterScreenSrc, /Due in \$\{t\.days_remaining\} days/);
  assert.doesNotMatch(porterScreenSrc, /\?\s*`Due in[\s\S]*?:\s*['"]Paid['"]/);
});

runTest('PAY-REM02-02', 'No "Paid" label is derived from active tenancy status', () => {
  const paymentInfo = tenancyNorm.resolveVerifiedPaymentStatus({
    tenancy_id: 'ten-1',
    status: 'active',
    rent_amount: 1500000,
    days_remaining: 365,
  });
  assert.equal(paymentInfo.isVerified, false);
  assert.equal(paymentInfo.code, 'unavailable');
  assert.equal(paymentInfo.label, 'Payment status unavailable');
});

runTest('PAY-REM02-03', 'No payment status or active lease is inferred from application acceptance', () => {
  const acceptedApplicationRecord = {
    id: '01a09bdf-4502-70b3-a5f0-742383fd6ff7',
    property_id: 'fc8c11c7-edff-458a-8998-537d1680f217',
    property_title: 'LND-2026-fc8c11',
    status: 'accepted',
    proposed_move_in_date: '2027-08-21',
    lease_duration_months: 12,
    offered_rent: 9000,
  };

  const leaseFromApp = tenancyNorm.normalizeActiveTenancy(acceptedApplicationRecord);
  assert.equal(leaseFromApp.hasActiveLease, false);
  assert.equal(leaseFromApp.state, 'invalid_id');
});

runTest('PAY-REM02-04', 'Missing backend payment status renders neutral wording without blocking tenancy details', () => {
  const lease = tenancyNorm.normalizeActiveTenancy(postmanActiveTenancySuccess);
  assert.equal(lease.hasActiveLease, true);
  assert.equal(lease.propertyTitle, 'LND-2026-fc8c11');
  assert.equal(lease.rentAmount, '₦1,500,000');
  assert.equal(lease.paymentStatus, 'Payment status unavailable');
  assert.equal(lease.paymentStatusShort, 'Unavailable');

  assert.match(tenantLeaseCardSrc, /Payment status unavailable/);
  assert.match(porterHeroCardSrc, /Payment Status/);
});

runTest('PAY-REM02-05', 'Tenancy expiry is formatted strictly as a tenancy-date statement, never as payment due', () => {
  const label25 = tenancyNorm.buildTenancyCountdownLabel(25, '2027-09-30');
  assert.equal(label25, 'Tenancy ends in 25 days');
  assert.doesNotMatch(label25, /payment|due|rent|paid|overdue/i);

  const label1 = tenancyNorm.buildTenancyCountdownLabel(1, '2027-09-30');
  assert.equal(label1, 'Tenancy ends in 1 day');

  const label0 = tenancyNorm.buildTenancyCountdownLabel(0, '2027-09-30');
  assert.equal(label0, 'Tenancy ends today');

  const labelNeg = tenancyNorm.buildTenancyCountdownLabel(-5, '2026-01-01');
  assert.equal(labelNeg, 'Tenancy period ended');
  assert.doesNotMatch(labelNeg, /payment|due|overdue/i);
});

runTest('PAY-REM02-06', 'Explicit verified backend payment status is respected while unverified strings are rejected', () => {
  const verifiedPaid = tenancyNorm.resolveVerifiedPaymentStatus({
    payment_status: 'paid',
  });
  assert.equal(verifiedPaid.isVerified, true);
  assert.equal(verifiedPaid.code, 'paid');
  assert.equal(verifiedPaid.label, 'Paid');

  const verifiedOverdue = tenancyNorm.resolveVerifiedPaymentStatus({
    payment_status: 'overdue',
  });
  assert.equal(verifiedOverdue.isVerified, true);
  assert.equal(verifiedOverdue.code, 'overdue');
  assert.equal(verifiedOverdue.label, 'Overdue');

  const fabricatedDueString = tenancyNorm.resolveVerifiedPaymentStatus({
    payment_status: 'Due in 14 days',
  });
  assert.equal(fabricatedDueString.isVerified, false);
  assert.equal(fabricatedDueString.code, 'unavailable');
  assert.equal(fabricatedDueString.label, 'Payment status unavailable');
});

const passedCount = results.filter((r) => r.passed).length;
console.log('\n===============================================================');
console.log(`REM-02 TEST SUMMARY: ${passedCount}/${results.length} PASSED`);
console.log('===============================================================');

if (passedCount !== results.length) {
  process.exit(1);
}

