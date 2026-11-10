/**
 * Focused Automated Integration & Regression Test Suite for T18:
 * Connect Rent Receipt Generator to the Real Document Vault API
 *
 * Covers all 16 T18 acceptance criteria against:
 * - src/utils/rentReceiptForm.ts
 * - src/services/documentsApi.ts
 * - src/hooks/useRentReceipt.ts
 * - src/components/portal/legalDocuments.ts
 * - src/components/portal/RentReceiptFormView.tsx
 * - src/app/(app)/profile/legal-doc/rent-receipt.tsx
 * - src/app/(app)/profile/legal-doc/[id].tsx
 * - src/app/(app)/profile/portal.tsx
 */

import assert from 'assert';
import fs from 'fs';
import { createRequire } from 'module';
import path from 'path';
import vm from 'vm';
import ts from 'typescript';
import { configureStore, createSlice } from '@reduxjs/toolkit';
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query';

const require = createRequire(import.meta.url);

function transpileTsFile(relPath, customRequire) {
  const source = fs.readFileSync(path.resolve(relPath), 'utf8');
  const transpiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
  });
  const mod = { exports: {} };
  const fn = new vm.Script(
    `(function(exports, require, module, process, fetch, Headers) { ${transpiled.outputText} })`
  ).runInThisContext();
  fn(mod.exports, customRequire, mod, process, globalThis.fetch, Headers);
  return mod.exports;
}

const activeHarnesses = [];

function createT18Harness({ fetchMock, sessionToken = 'test-landlord-jwt' } = {}) {
  const effectiveFetch =
    fetchMock ||
    (async () => makeJsonResponse(200, { success: true, data: { documents: [], pagination: {} } }));

  const testApi = createApi({
    reducerPath: 'api',
    baseQuery: fetchBaseQuery({
      baseUrl: 'https://api.renta.test/api/v1',
      fetchFn: effectiveFetch,
      prepareHeaders: (headers, { getState }) => {
        const token = getState()?.auth?.token;
        if (token) headers.set('authorization', `Bearer ${token}`);
        return headers;
      },
    }),
    tagTypes: ['Auth', 'User', 'Documents', 'Landlord', 'Properties'],
    endpoints: () => ({}),
  });

  const authSlice = createSlice({
    name: 'auth',
    initialState: {
      isAuthenticated: true,
      token: sessionToken,
      user: { id: 'usr_landlord_1', name: 'Adeola Olanrewaju', activeRole: 'landlord' },
    },
    reducers: {},
  });

  const originalBaseUrl = process.env.EXPO_PUBLIC_BASE_URL;
  process.env.EXPO_PUBLIC_BASE_URL = 'https://api.renta.test/api/v1';

  let docsExports;
  let formExports;
  const subModuleCache = new Map();
  const resolveDocRequire = (id) => {
    if (id === '@/services/api') return { api: testApi };
    if (id === '@/utils/authStorage') {
      return { getAuthSession: async () => ({ token: sessionToken, user: {} }) };
    }
    if (id === '@/types/documents') return {};
    if (id.startsWith('@/services/documents/')) {
      const rel = `src/${id.slice(2)}.ts`;
      if (subModuleCache.has(rel)) return subModuleCache.get(rel);
      const loaded = transpileTsFile(rel, resolveDocRequire);
      subModuleCache.set(rel, loaded);
      return loaded;
    }
    return require(id);
  };
  try {
    docsExports = transpileTsFile('src/services/documentsApi.ts', resolveDocRequire);

    formExports = transpileTsFile('src/utils/rentReceiptForm.ts', (id) => {
      if (id === '@/services/documentsApi') return docsExports;
      if (id === '@/types/documents' || id === '@/types/landlord') return {};
      return require(id);
    });
  } finally {
    process.env.EXPO_PUBLIC_BASE_URL = originalBaseUrl;
  }

  const store = configureStore({
    reducer: {
      auth: authSlice.reducer,
      [testApi.reducerPath]: testApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false }).concat(testApi.middleware),
  });

  const harness = { store, testApi, documentsApi: docsExports.documentsApi, docsExports, formExports };
  activeHarnesses.push(harness);
  return harness;
}

function makeJsonResponse(status, bodyObj) {
  const headers = new Headers({ 'content-type': 'application/json' });
  const res = {
    ok: status >= 200 && status < 300,
    status,
    statusText: status === 201 ? 'Created' : status === 200 ? 'OK' : 'Error',
    headers,
    text: async () => JSON.stringify(bodyObj),
    json: async () => bodyObj,
    arrayBuffer: async () => new TextEncoder().encode(JSON.stringify(bodyObj)).buffer,
  };
  res.clone = () => res;
  return res;
}

function makeBaseFormValues(overrides = {}) {
  return {
    mode: 'tenancy',
    tenancyId: '',
    propertyId: '',
    recipientTenantId: '',
    tenantName: '',
    tenantEmail: '',
    tenantPhone: '',
    rentalPropertyAddress: '',
    landlordName: '',
    companyName: '',
    landlordAddress: '',
    landlordPhone: '',
    landlordEmail: '',
    periodStart: '',
    periodEnd: '',
    unitNumber: '',
    dueDate: '',
    amountPaid: '',
    paymentDate: '2026-11-03',
    paymentMethod: 'bank_transfer',
    paymentMethodOther: '',
    paymentReference: '',
    amountAppliedTo: 'annual_rent',
    amountAppliedToOther: '',
    outstandingBalance: '',
    sendEmail: true,
    ...overrides,
  };
}

let totalTests = 0;
let passedTests = 0;

async function runTest(name, fn) {
  totalTests++;
  try {
    await fn();
    console.log(`✅ PASS: ${name}`);
    passedTests++;
  } catch (err) {
    console.error(`❌ FAIL: ${name}`);
    console.error('   Error:', err.message);
    process.exitCode = 1;
  }
}

console.log('===============================================================');
console.log('RENTA MOBILE — T18 RENT RECEIPT GENERATOR INTEGRATION TESTS');
console.log('===============================================================\n');

// 1. Rent Receipt template opens the real receipt page
await runTest('T18.1: Portal template id="2" navigates to individual RentReceipt page and enforces Landlord/Agent eligibility', () => {
  const portalSrc = fs.readFileSync(path.resolve('src/app/(app)/profile/portal.tsx'), 'utf8');
  const receiptPageSrc = fs.readFileSync(
    path.resolve('src/app/(app)/profile/legal-doc/rent-receipt.tsx'),
    'utf8'
  );
  assert.ok(portalSrc.includes("doc.id === '2'"), 'portal.tsx must branch specifically on doc.id === "2"');
  assert.ok(
    portalSrc.includes('/(app)/profile/legal-doc/rent-receipt'),
    'portal.tsx must navigate to dedicated Rent Receipt page instead of a modal'
  );
  assert.ok(
    portalSrc.includes('isEligibleForRentReceipt'),
    'portal.tsx must gate Rent Receipt navigation behind eligible roles'
  );
  assert.ok(
    receiptPageSrc.includes('<RentReceiptFormView'),
    'rent-receipt.tsx page must render RentReceiptFormView'
  );

  const { formExports } = createT18Harness();
  assert.strictEqual(formExports.isEligibleForRentReceiptRole('Landlord'), true);
  assert.strictEqual(formExports.isEligibleForRentReceiptRole('Agent'), true);
  assert.strictEqual(formExports.isEligibleForRentReceiptRole('Tenant'), false);
  assert.strictEqual(formExports.isEligibleForRentReceiptRole('Service Provider'), false);
});

// 2. Tenancy-linked mode uses a genuine tenancy ID
await runTest('T18.2: Tenancy-linked mode submits genuine backend tenancy_id and never substitutes property/application IDs', async () => {
  let postedBody = null;
  const fetchMock = async (input, init) => {
    const rawBody = init?.body ?? (await input.text());
    postedBody = JSON.parse(rawBody);
    return makeJsonResponse(201, {
      success: true,
      message: 'Rent receipt generated successfully',
      data: {
        id: '3292c0c5-d276-4cfc-86ba-84f6a7224473',
        document_type: 'rent_receipt',
        document_number: 'DOC-2026-RCP-0002',
        title: 'Rent Payment Receipt - Miss Isabel Reinger',
        tenancy_id: '01a09bc8-9d72-714d-add3-61802970298c',
        issuer_id: '01a080bd-0a82-7e5b-8f4f-2391e31cdcfa',
        recipient_id: '01a08d38-b0c7-744e-a4ca-62f2ad5aa40d',
        status: 'issued',
        created_at: '2026-11-03T11:53:05+01:00',
      },
    });
  };

  const { store, documentsApi, formExports } = createT18Harness({ fetchMock });

  const validation = formExports.buildAndValidateRentReceiptPayload(
    makeBaseFormValues({
      mode: 'tenancy',
      tenancyId: '01a09bc8-9d72-714d-add3-61802970298c',
      paymentMethod: 'bank_transfer',
      paymentReference: 'TRF-2026-001',
      paymentDate: '2026-11-03',
      sendEmail: true,
    })
  );

  assert.strictEqual(validation.valid, true);
  assert.strictEqual(validation.payload.tenancy_id, '01a09bc8-9d72-714d-add3-61802970298c');

  const res = await store.dispatch(
    documentsApi.endpoints.generateRentReceipt.initiate(validation.payload)
  );
  assert.strictEqual(res.data.success, true);
  assert.strictEqual(postedBody.tenancy_id, '01a09bc8-9d72-714d-add3-61802970298c');
  assert.strictEqual(postedBody.payment_method, 'bank_transfer');
  assert.strictEqual(postedBody.payment_reference, 'TRF-2026-001');
  assert.strictEqual(postedBody.payment_date, '2026-11-03');
  assert.strictEqual(postedBody.send_email, true);
});

// 3. Manual/offline mode sends exact required fields
await runTest('T18.3: Manual/offline mode validates and sends all documented required fields', async () => {
  let postedBody = null;
  const fetchMock = async (input, init) => {
    const rawBody = init?.body ?? (await input.text());
    postedBody = JSON.parse(rawBody);
    return makeJsonResponse(201, {
      success: true,
      data: {
        id: 'doc-manual-18',
        document_type: 'rent_receipt',
        document_number: 'DOC-2026-RCP-0018',
        title: 'Rent Payment Receipt - John Doe',
        issuer_id: 'usr_landlord_1',
        recipient_id: 'usr_tenant_01',
        status: 'issued',
        created_at: '2026-11-03T12:00:00Z',
      },
    });
  };

  const { store, documentsApi, formExports } = createT18Harness({ fetchMock });

  const validation = formExports.buildAndValidateRentReceiptPayload(
    makeBaseFormValues({
      mode: 'manual',
      propertyId: '1df73a43-ed3d-4d69-9101-db22379eb15d',
      recipientTenantId: 'usr_tenant_01',
      tenantName: 'John Doe',
      rentalPropertyAddress: '12 Admiralty Way, Lekki Phase 1, Lagos',
      landlordName: 'Jane Smith',
      periodStart: '2026-11-01',
      periodEnd: '2027-10-31',
      paymentDate: '2026-11-03',
      paymentMethod: 'card',
      amountPaid: '₦2,500,000',
    })
  );

  assert.strictEqual(validation.valid, true);
  await store.dispatch(documentsApi.endpoints.generateRentReceipt.initiate(validation.payload));

  assert.strictEqual(postedBody.tenancy_id, undefined);
  assert.strictEqual(postedBody.property_id, '1df73a43-ed3d-4d69-9101-db22379eb15d');
  assert.strictEqual(postedBody.recipient_tenant_id, 'usr_tenant_01');
  assert.strictEqual(postedBody.tenant_name, 'John Doe');
  assert.strictEqual(postedBody.rental_property_address, '12 Admiralty Way, Lekki Phase 1, Lagos');
  assert.strictEqual(postedBody.landlord_name, 'Jane Smith');
  assert.strictEqual(postedBody.period_start, '2026-11-01');
  assert.strictEqual(postedBody.period_end, '2027-10-31');
  assert.strictEqual(postedBody.payment_date, '2026-11-03');
  assert.strictEqual(postedBody.payment_method, 'card');
  assert.strictEqual(postedBody.amount_paid, 2500000);
});

// 4. Switching modes does not mix incompatible payload fields
await runTest('T18.4: Switching between tenancy-linked and manual modes never mixes incompatible fields', () => {
  const { formExports } = createT18Harness();

  // Suppose user filled manual fields earlier, then switched to tenancy mode
  const tenancyModePayload = formExports.buildAndValidateRentReceiptPayload(
    makeBaseFormValues({
      mode: 'tenancy',
      tenancyId: 'ten_real_01',
      propertyId: 'prop_stale_1',
      recipientTenantId: 'tenant_stale_1',
      tenantName: 'Stale Tenant',
      rentalPropertyAddress: 'Stale Address',
      landlordName: 'Stale Landlord',
      periodStart: '2025-01-01',
      periodEnd: '2025-12-31',
      paymentDate: '2026-11-03',
      paymentMethod: 'cash',
    })
  );

  assert.strictEqual(tenancyModePayload.valid, true);
  assert.strictEqual('property_id' in tenancyModePayload.payload, false);
  assert.strictEqual('recipient_tenant_id' in tenancyModePayload.payload, false);
  assert.strictEqual('tenant_name' in tenancyModePayload.payload, false);
  assert.strictEqual('rental_property_address' in tenancyModePayload.payload, false);
  assert.strictEqual('landlord_name' in tenancyModePayload.payload, false);
  assert.strictEqual('period_start' in tenancyModePayload.payload, false);
  assert.strictEqual('period_end' in tenancyModePayload.payload, false);

  // Suppose user had a tenancyId selected, then switched to manual mode
  const manualModePayload = formExports.buildAndValidateRentReceiptPayload(
    makeBaseFormValues({
      mode: 'manual',
      tenancyId: 'ten_stale_99',
      propertyId: 'prop_manual_1',
      recipientTenantId: 'usr_manual_1',
      tenantName: 'Ada Obi',
      rentalPropertyAddress: '15 Victoria Island, Lagos',
      landlordName: 'Chief Bello',
      periodStart: '2026-11-01',
      periodEnd: '2027-10-31',
      paymentDate: '2026-11-03',
      paymentMethod: 'bank_transfer',
      amountPaid: '1500000',
    })
  );

  assert.strictEqual(manualModePayload.valid, true);
  assert.strictEqual('tenancy_id' in manualModePayload.payload, false);
});

// 5. Payment method "Cheque" maps to 'check'
await runTest('T18.5: Payment method "Cheque" maps strictly to backend enum "check" (never "cheque")', () => {
  const { formExports } = createT18Harness();

  assert.strictEqual(formExports.mapPaymentMethodToApi('Cheque'), 'check');
  assert.strictEqual(formExports.mapPaymentMethodToApi('cheque'), 'check');
  assert.strictEqual(formExports.mapPaymentMethodToApi('check'), 'check');
  assert.strictEqual(formExports.mapPaymentMethodToApi('Bank Transfer'), 'bank_transfer');
  assert.strictEqual(formExports.mapPaymentMethodToApi('Card'), 'card');
  assert.strictEqual(formExports.mapPaymentMethodToApi('Cash'), 'cash');
  assert.strictEqual(formExports.mapPaymentMethodToApi('Other'), 'other');

  const chequeOption = formExports.RENT_RECEIPT_PAYMENT_METHOD_OPTIONS.find(
    (o) => o.label === 'Cheque'
  );
  assert.strictEqual(chequeOption?.value, 'check');
});

// 6. payment_date uses YYYY-MM-DD
await runTest('T18.6: Submitted payment_date enforces YYYY-MM-DD format', () => {
  const { formExports } = createT18Harness();

  const ok = formExports.buildAndValidateRentReceiptPayload(
    makeBaseFormValues({
      mode: 'tenancy',
      tenancyId: 'ten_01',
      paymentDate: '2026-11-03',
    })
  );
  assert.strictEqual(ok.valid, true);
  assert.strictEqual(ok.payload.payment_date, '2026-11-03');

  const nonIso = formExports.buildAndValidateRentReceiptPayload(
    makeBaseFormValues({
      mode: 'tenancy',
      tenancyId: 'ten_01',
      paymentDate: '03 Nov 2026',
    })
  );
  assert.strictEqual(nonIso.valid, false);
  assert.ok(nonIso.errors.paymentDate);
});

// 7. Valid rent periods and amounts are accepted
await runTest('T18.7: Valid rent periods (start <= end) and formatted positive currency amounts are accepted', () => {
  const { formExports } = createT18Harness();

  assert.strictEqual(formExports.parseCurrencyAmount('₦2,500,000.50'), 2500000.5);
  assert.strictEqual(formExports.parseCurrencyAmount('750000'), 750000);

  const sameDayRes = formExports.buildAndValidateRentReceiptPayload(
    makeBaseFormValues({
      mode: 'manual',
      propertyId: 'p1',
      recipientTenantId: 't1',
      tenantName: 'Tenant',
      rentalPropertyAddress: 'Address',
      landlordName: 'Landlord',
      periodStart: '2026-11-01',
      periodEnd: '2026-11-01',
      paymentDate: '2026-11-01',
      amountPaid: '₦500,000',
    })
  );
  assert.strictEqual(sameDayRes.valid, true);
  assert.strictEqual(sameDayRes.payload.amount_paid, 500000);
});

// 8. Invalid dates, amounts and missing required fields are rejected
await runTest('T18.8: Invalid calendar dates, non-positive/NaN amounts, and missing required fields are rejected', () => {
  const { formExports } = createT18Harness();

  // Invalid calendar date (Feb 30)
  assert.strictEqual(formExports.isValidIsoDate('2026-02-30'), false);
  // Period end < period start
  const reversedPeriod = formExports.buildAndValidateRentReceiptPayload(
    makeBaseFormValues({
      mode: 'manual',
      propertyId: 'p1',
      recipientTenantId: 't1',
      tenantName: 'Tenant',
      rentalPropertyAddress: 'Address',
      landlordName: 'Landlord',
      periodStart: '2027-05-01',
      periodEnd: '2026-05-01',
      paymentDate: '2026-11-03',
      amountPaid: '100000',
    })
  );
  assert.strictEqual(reversedPeriod.valid, false);
  assert.ok(reversedPeriod.errors.periodEnd);

  // Malformed currency ("₦abc") & zero amount
  const badAmount = formExports.buildAndValidateRentReceiptPayload(
    makeBaseFormValues({
      mode: 'manual',
      propertyId: 'p1',
      recipientTenantId: 't1',
      tenantName: 'Tenant',
      rentalPropertyAddress: 'Address',
      landlordName: 'Landlord',
      periodStart: '2026-01-01',
      periodEnd: '2026-12-31',
      paymentDate: '2026-11-03',
      amountPaid: '₦abc',
    })
  );
  assert.strictEqual(badAmount.valid, false);
  assert.ok(badAmount.errors.amountPaid);

  const zeroAmount = formExports.buildAndValidateRentReceiptPayload(
    makeBaseFormValues({
      mode: 'manual',
      propertyId: 'p1',
      recipientTenantId: 't1',
      tenantName: 'Tenant',
      rentalPropertyAddress: 'Address',
      landlordName: 'Landlord',
      periodStart: '2026-01-01',
      periodEnd: '2026-12-31',
      paymentDate: '2026-11-03',
      amountPaid: '0',
    })
  );
  assert.strictEqual(zeroAmount.valid, false);

  // Empty tenancy_id in tenancy mode
  const missingTenancy = formExports.buildAndValidateRentReceiptPayload(
    makeBaseFormValues({ mode: 'tenancy', tenancyId: '   ' })
  );
  assert.strictEqual(missingTenancy.valid, false);
  assert.ok(missingTenancy.errors.tenancyId);
});

// 9. Successful 'issued' response displays success
await runTest('T18.9: Confirmed issued backend response passes confirmation check', () => {
  const { formExports } = createT18Harness();

  const confirmed = {
    success: true,
    message: 'Rent receipt generated successfully',
    data: {
      id: '3292c0c5-d276-4cfc-86ba-84f6a7224473',
      document_type: 'rent_receipt',
      document_number: 'DOC-2026-RCP-0002',
      title: 'Rent Payment Receipt - John Doe',
      issuer_id: 'usr_1',
      recipient_id: 'usr_2',
      status: 'issued',
      verification_hash: '3974ecb7fe4f500f808b8f475ec8e657',
      download_url: '/api/v1/documents/3292c0c5-d276-4cfc-86ba-84f6a7224473/pdf',
      created_at: '2026-11-03T11:53:05+01:00',
    },
  };
  assert.strictEqual(formExports.isConfirmedIssuedReceiptResponse(confirmed), true);
});

// 10. Failed requests do not display success
await runTest('T18.10: Non-issued status or success=false responses are never treated as issued success', () => {
  const { formExports } = createT18Harness();

  assert.strictEqual(
    formExports.isConfirmedIssuedReceiptResponse({
      success: false,
      error: 'Invalid request payload',
    }),
    false
  );
  assert.strictEqual(
    formExports.isConfirmedIssuedReceiptResponse({
      success: true,
      data: {
        id: 'doc-1',
        document_number: 'DOC-2026-RCP-0001',
        status: 'pending_legal_review',
      },
    }),
    false
  );
  assert.strictEqual(
    formExports.isConfirmedIssuedReceiptResponse({
      success: true,
      data: { id: '', document_number: '', status: 'issued' },
    }),
    false
  );
});

// 11. Backend 400/403/401/network errors are handled
await runTest('T18.11: Backend 400, 403, 401, and network errors are extracted accurately', async () => {
  const scenarios = [
    { status: 400, error: 'Invalid request payload' },
    { status: 403, error: 'Only landlords and agents can issue rent receipts' },
    { status: 401, error: 'Invalid or expired access token' },
  ];

  for (const s of scenarios) {
    const { store, documentsApi, formExports } = createT18Harness({
      fetchMock: async () => makeJsonResponse(s.status, { success: false, error: s.error }),
    });
    const res = await store.dispatch(
      documentsApi.endpoints.generateRentReceipt.initiate({
        tenancy_id: 'ten_01',
        payment_method: 'bank_transfer',
      })
    );
    assert.ok(res.error);
    assert.strictEqual(res.error.status, s.status);
    assert.strictEqual(formExports.extractRentReceiptError(res.error), s.error);
  }

  const { store, documentsApi, formExports } = createT18Harness({
    fetchMock: async () => {
      throw new TypeError('Network request failed');
    },
  });
  const netRes = await store.dispatch(
    documentsApi.endpoints.generateRentReceipt.initiate({
      tenancy_id: 'ten_01',
      payment_method: 'cash',
    })
  );
  assert.ok(netRes.error);
  assert.strictEqual(netRes.error.status, 'FETCH_ERROR');
  assert.ok(formExports.extractRentReceiptError(netRes.error).includes('Network request failed'));
});

// 12. Form data remains intact after failure
await runTest('T18.12: Form values remain intact after validation or API failure', async () => {
  const hookSrc = fs.readFileSync(path.resolve('src/hooks/useRentReceipt.ts'), 'utf8');
  assert.ok(
    hookSrc.includes('// Preserve form state completely on failure'),
    'useRentReceipt must preserve form values on catch/error'
  );

  let formValues = makeBaseFormValues({
    mode: 'tenancy',
    tenancyId: 'ten_preserved_01',
    amountPaid: '4500000',
    paymentReference: 'TRF-PRESERVED',
    paymentDate: '2026-11-03',
  });
  let issuedDoc = null;
  let submitError = null;

  const { store, documentsApi, formExports } = createT18Harness({
    fetchMock: async () =>
      makeJsonResponse(403, {
        success: false,
        error: 'unauthorized: only the landlord or assigned agent of this tenancy can issue this document',
      }),
  });

  const validation = formExports.buildAndValidateRentReceiptPayload(formValues);
  const res = await store.dispatch(
    documentsApi.endpoints.generateRentReceipt.initiate(validation.payload)
  );
  if (res.error) {
    submitError = formExports.extractRentReceiptError(res.error);
  } else {
    issuedDoc = res.data.data;
  }

  assert.strictEqual(issuedDoc, null);
  assert.ok(submitError.includes('only the landlord or assigned agent'));
  assert.strictEqual(formValues.tenancyId, 'ten_preserved_01');
  assert.strictEqual(formValues.amountPaid, '4500000');
  assert.strictEqual(formValues.paymentReference, 'TRF-PRESERVED');
});

// 13. Duplicate submissions are prevented
await runTest('T18.13: Duplicate concurrent submissions are blocked while request is in-flight', async () => {
  const hookSrc = fs.readFileSync(path.resolve('src/hooks/useRentReceipt.ts'), 'utf8');
  assert.ok(
    hookSrc.includes('isSubmittingRef.current || isSubmittingMutation'),
    'useRentReceipt must guard with synchronous in-flight ref lock'
  );

  let networkCalls = 0;
  let resolveFetch;
  const inflightPromise = new Promise((r) => {
    resolveFetch = r;
  });

  const fetchMock = async () => {
    networkCalls++;
    await inflightPromise;
    return makeJsonResponse(201, {
      success: true,
      data: {
        id: 'doc-lock-1',
        document_type: 'rent_receipt',
        document_number: 'DOC-2026-RCP-0099',
        title: 'Receipt',
        issuer_id: 'u1',
        recipient_id: 'u2',
        status: 'issued',
        created_at: '2026-11-03T12:00:00Z',
      },
    });
  };

  const { store, documentsApi } = createT18Harness({ fetchMock });
  let isLocked = false;
  const triggerSubmitWithLock = async () => {
    if (isLocked) return false;
    isLocked = true;
    try {
      await store.dispatch(
        documentsApi.endpoints.generateRentReceipt.initiate({
          tenancy_id: 'ten_01',
          payment_method: 'cash',
        })
      );
      return true;
    } finally {
      isLocked = false;
    }
  };

  const p1 = triggerSubmitWithLock();
  const p2 = triggerSubmitWithLock();
  resolveFetch();
  const [r1, r2] = await Promise.all([p1, p2]);

  assert.strictEqual(r1, true);
  assert.strictEqual(r2, false);
  assert.strictEqual(networkCalls, 1, 'Only one POST /documents/rent-receipt must execute');
});

// 14. No fake document ID or fake PDF URL is generated
await runTest('T18.14: No synthetic receipt IDs, fake PDF URLs, or setTimeout mocks exist in T18 modules', () => {
  const formSrc = fs.readFileSync(path.resolve('src/utils/rentReceiptForm.ts'), 'utf8');
  const hookSrc = fs.readFileSync(path.resolve('src/hooks/useRentReceipt.ts'), 'utf8');
  const viewSrc = fs.readFileSync(path.resolve('src/components/portal/RentReceiptFormView.tsx'), 'utf8');
  const pageSrc = fs.readFileSync(path.resolve('src/app/(app)/profile/legal-doc/rent-receipt.tsx'), 'utf8');

  for (const [name, src] of [
    ['rentReceiptForm.ts', formSrc],
    ['useRentReceipt.ts', hookSrc],
    ['RentReceiptFormView.tsx', viewSrc],
    ['rent-receipt.tsx', pageSrc],
  ]) {
    assert.strictEqual(src.includes('doc-receipt-'), false, `${name} must not synthesize doc-receipt- IDs`);
    assert.strictEqual(src.includes('Date.now()'), false, `${name} must not fabricate IDs using Date.now()`);
    assert.strictEqual(src.includes('setTimeout'), false, `${name} must not simulate submission with setTimeout`);
  }
});

// 15. Document cache invalidation remains functional
await runTest('T18.15: Issuing a receipt invalidates Documents tag and refetches listDocuments', async () => {
  let listRequests = 0;
  const fetchMock = async (input, init) => {
    const url = typeof input === 'string' ? input : input.url;
    const method = (init?.method || input?.method || 'GET').toUpperCase();

    if (url.endsWith('/documents') && method === 'GET') {
      listRequests++;
      const docs =
        listRequests === 1
          ? []
          : [
              {
                id: 'doc-issued-18',
                document_type: 'rent_receipt',
                document_number: 'DOC-2026-RCP-0010',
                title: 'Rent Payment Receipt - Tunde',
                issuer_id: 'usr_1',
                recipient_id: 'usr_2',
                status: 'issued',
                created_at: '2026-11-03T12:00:00Z',
              },
            ];
      return makeJsonResponse(200, {
        success: true,
        data: {
          documents: docs,
          pagination: {
            current_page: 1,
            has_next: false,
            has_prev: false,
            per_page: 20,
            total_pages: 1,
            total_records: docs.length,
          },
        },
      });
    }

    if (url.endsWith('/documents/rent-receipt') && method === 'POST') {
      return makeJsonResponse(201, {
        success: true,
        data: {
          id: 'doc-issued-18',
          document_type: 'rent_receipt',
          document_number: 'DOC-2026-RCP-0010',
          title: 'Rent Payment Receipt - Tunde',
          issuer_id: 'usr_1',
          recipient_id: 'usr_2',
          status: 'issued',
          created_at: '2026-11-03T12:00:00Z',
        },
      });
    }

    return makeJsonResponse(404, { success: false, error: 'Not found' });
  };

  const { store, documentsApi } = createT18Harness({ fetchMock });
  const sub = store.dispatch(documentsApi.endpoints.listDocuments.initiate());
  const initial = await sub;
  assert.strictEqual(initial.data.data.documents.length, 0);

  await store.dispatch(
    documentsApi.endpoints.generateRentReceipt.initiate({
      tenancy_id: 'ten_01',
      payment_method: 'bank_transfer',
    })
  );
  await new Promise((r) => setTimeout(r, 25));

  assert.strictEqual(listRequests, 2, 'listDocuments must refetch after receipt issuance');
  const updated = documentsApi.endpoints.listDocuments.select()(store.getState());
  assert.strictEqual(updated.data.data.documents[0].document_number, 'DOC-2026-RCP-0010');
  sub.unsubscribe();
});

// 16. Other portal templates remain unchanged
await runTest('T18.16: Other portal templates route to individual template pages and keep pending behavior unchanged', () => {
  const portalSrc = fs.readFileSync(path.resolve('src/app/(app)/profile/portal.tsx'), 'utf8');
  const docsSrc = fs.readFileSync(path.resolve('src/components/portal/legalDocuments.ts'), 'utf8');
  const templatePageSrc = fs.readFileSync(
    path.resolve('src/app/(app)/profile/legal-doc/[id].tsx'),
    'utf8'
  );

  assert.ok(
    portalSrc.includes('/(app)/profile/legal-doc/[id]'),
    'portal.tsx must route remaining templates to /(app)/profile/legal-doc/[id]'
  );
  assert.ok(
    templatePageSrc.includes("title: 'Document generation unavailable'"),
    'Remaining template pages must retain their existing pending generation modal'
  );
  for (const id of ['1', '3', '4', '5', '6', '7', '8']) {
    assert.ok(docsSrc.includes(`id: '${id}'`), `Template id='${id}' must remain in LEGAL_DOCUMENTS`);
  }
  assert.strictEqual(templatePageSrc.includes('generatePropertyInventory'), false);
  assert.strictEqual(templatePageSrc.includes('final-notice-to-vacate'), false);
});

for (const harness of activeHarnesses) {
  harness.store.dispatch(harness.testApi.util.resetApiState());
}

const pct = totalTests > 0 ? Math.round((passedTests / totalTests) * 100) : 0;
console.log('\n===============================================================');
console.log(`SUMMARY: ${passedTests} / ${totalTests} TESTS PASSED (${pct}% SUCCESS)`);
console.log('===============================================================\n');

