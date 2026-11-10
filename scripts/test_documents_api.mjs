/**
 * Focused Automated Integration & Regression Test Suite for T17: Document Vault API Services & Models
 *
 * Tests all 15 T17 acceptance criteria directly against the transpiled TypeScript modules:
 * - src/services/documentsApi.ts
 * - src/types/documents.ts
 * - src/services/api.ts
 * - src/services/authApi.ts
 * - src/services/userApi.ts
 * - src/store/index.ts
 * - src/utils/authStorage.ts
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

const activeHarnesses = [];

// Load environment-safe helper for transpiling TS modules with mocked @/ imports
function loadDocumentsApiHarness({ fetchMock, sessionToken = 'test-session-token' }) {
  const apiSource = fs.readFileSync(path.resolve('src/services/api.ts'), 'utf8');
  const docsSource = fs.readFileSync(path.resolve('src/services/documentsApi.ts'), 'utf8');

  // Verify api.ts declares the 'Documents' tag type
  assert.ok(apiSource.includes("'Documents'"), "src/services/api.ts must include 'Documents' in tagTypes");

  const testApi = createApi({
    reducerPath: 'api',
    baseQuery: fetchBaseQuery({
      baseUrl: 'https://api.renta.test/api/v1',
      fetchFn: fetchMock,
      prepareHeaders: (headers, { getState }) => {
        const token = getState()?.auth?.token;
        if (token) {
          headers.set('authorization', `Bearer ${token}`);
        }
        return headers;
      },
    }),
    tagTypes: [
      'Auth',
      'Properties',
      'Favorites',
      'User',
      'Tenant',
      'Landlord',
      'Agent',
      'ServiceProvider',
      'Inspections',
      'Notifications',
      'Conversations',
      'MatchAlerts',
      'Billing',
      'Reports',
      'Reviews',
      'Jobs',
      'Banks',
      'BankAccounts',
      'Referrals',
      'Wallet',
      'Ledger',
      'Documents',
    ],
    endpoints: () => ({}),
  });

  const authSlice = createSlice({
    name: 'auth',
    initialState: {
      isAuthenticated: true,
      isInitialized: true,
      token: sessionToken,
      refreshToken: null,
      user: { id: 'usr_issuer_01', activeRole: 'landlord' },
    },
    reducers: {
      setAuthAccount: (state, action) => {
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.isAuthenticated = Boolean(action.payload.token);
      },
      logout: (state) => {
        state.token = null;
        state.user = null;
        state.isAuthenticated = false;
      },
    },
  });

  const transpiled = ts.transpileModule(docsSource, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
  });

  const mod = { exports: {} };
  const moduleCache = new Map();
  const customRequire = (id) => {
    if (id === '@/services/api') return { api: testApi };
    if (id === '@/utils/authStorage') {
      return {
        getAuthSession: async () => (sessionToken ? { token: sessionToken, user: {} } : null),
      };
    }
    if (id === '@/types/documents') return {};
    if (id.startsWith('@/services/documents/')) {
      const rel = `src/${id.slice(2)}.ts`;
      if (moduleCache.has(rel)) return moduleCache.get(rel);
      const subSource = fs.readFileSync(path.resolve(rel), 'utf8');
      const subTranspiled = ts.transpileModule(subSource, {
        compilerOptions: {
          module: ts.ModuleKind.CommonJS,
          target: ts.ScriptTarget.ES2020,
          esModuleInterop: true,
        },
      });
      const subMod = { exports: {} };
      moduleCache.set(rel, subMod.exports);
      const subFn = new vm.Script(
        `(function(exports, require, module, process, fetch, Headers) { ${subTranspiled.outputText} })`
      ).runInThisContext();
      subFn(subMod.exports, customRequire, subMod, process, fetchMock, Headers);
      return subMod.exports;
    }
    return require(id);
  };

  const originalBaseUrl = process.env.EXPO_PUBLIC_BASE_URL;
  process.env.EXPO_PUBLIC_BASE_URL = 'https://api.renta.test/api/v1';

  try {
    const fn = new vm.Script(
      `(function(exports, require, module, process, fetch, Headers) { ${transpiled.outputText} })`
    ).runInThisContext();
    fn(mod.exports, customRequire, mod, process, fetchMock, Headers);
  } finally {
    process.env.EXPO_PUBLIC_BASE_URL = originalBaseUrl;
  }

  const documentsApi = mod.exports.documentsApi;
  const store = configureStore({
    reducer: {
      auth: authSlice.reducer,
      [testApi.reducerPath]: testApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false }).concat(testApi.middleware),
  });

  const harness = {
    store,
    testApi,
    authSlice,
    documentsApi,
    exports: mod.exports,
  };
  activeHarnesses.push(harness);
  return harness;
}

function makeJsonResponse(status, bodyObj, headersObj = {}) {
  const headers = new Headers({
    'content-type': 'application/json',
    ...headersObj,
  });
  const res = {
    ok: status >= 200 && status < 300,
    status,
    statusText: status === 200 ? 'OK' : status === 201 ? 'Created' : 'Error',
    headers,
    text: async () => JSON.stringify(bodyObj),
    json: async () => bodyObj,
    arrayBuffer: async () => new TextEncoder().encode(JSON.stringify(bodyObj)).buffer,
  };
  res.clone = () => res;
  return res;
}

function makeTextResponse(status, htmlText, contentType = 'text/html; charset=utf-8') {
  const headers = new Headers({ 'content-type': contentType });
  const res = {
    ok: status >= 200 && status < 300,
    status,
    statusText: status === 200 ? 'OK' : 'Error',
    headers,
    text: async () => htmlText,
    json: async () => {
      throw new Error('Unexpected JSON parse on HTML response');
    },
  };
  res.clone = () => res;
  return res;
}

function makeBinaryPdfResponse(status, byteArray, fileName = 'receipt.pdf') {
  const headers = new Headers({
    'content-type': 'application/pdf',
    'content-disposition': `attachment; filename="${fileName}"`,
  });
  const uint8 = byteArray instanceof Uint8Array ? byteArray : new Uint8Array(byteArray);
  const res = {
    ok: status >= 200 && status < 300,
    status,
    statusText: 'OK',
    headers,
    arrayBuffer: async () => uint8.buffer.slice(uint8.byteOffset, uint8.byteOffset + uint8.byteLength),
    text: async () => {
      throw new Error('Binary PDF must not be decoded via response.text()');
    },
    json: async () => {
      throw new Error('Binary PDF must not be parsed as JSON');
    },
  };
  res.clone = () => res;
  return res;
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
console.log('RENTA MOBILE — T17 DOCUMENT VAULT API & MODELS TEST SUITE');
console.log('===============================================================\n');

// 1. Correct GET /documents URL and query parameters (and NO body on GET)
await runTest('T17.1: GET /documents constructs query parameters accurately and sends no body', async () => {
  const calls = [];
  const fetchMock = async (input, init) => {
    const url = typeof input === 'string' ? input : input.url;
    const method = (init?.method || input?.method || 'GET').toUpperCase();
    const body = init?.body ?? input?.body;
    calls.push({ url, method, body });
    return makeJsonResponse(200, {
      success: true,
      message: 'Documents retrieved successfully',
      data: {
        documents: [],
        pagination: {
          current_page: 2,
          has_next: false,
          has_prev: true,
          per_page: 10,
          total_pages: 2,
          total_records: 15,
        },
      },
    });
  };

  const { store, documentsApi, exports: docsExports } = loadDocumentsApiHarness({ fetchMock });

  assert.strictEqual(docsExports.buildListDocumentsUrl(), '/documents');
  assert.strictEqual(
    docsExports.buildListDocumentsUrl({ document_type: 'rent_receipt', page: 2, limit: 10 }),
    '/documents?document_type=rent_receipt&page=2&limit=10'
  );

  const action = store.dispatch(
    documentsApi.endpoints.listDocuments.initiate({
      document_type: 'rent_receipt',
      page: 2,
      limit: 10,
    })
  );
  const res = await action;

  assert.strictEqual(res.status, 'fulfilled');
  assert.strictEqual(calls.length, 1);
  assert.strictEqual(calls[0].method, 'GET');
  assert.strictEqual(
    calls[0].url,
    'https://api.renta.test/api/v1/documents?document_type=rent_receipt&page=2&limit=10'
  );
  assert.ok(
    calls[0].body === undefined || calls[0].body === null,
    'GET /documents must NEVER attach a body'
  );
});

// 2. Correct GET /documents/:id URL & safe encoding
await runTest('T17.2: GET /documents/:id builds URL safely and rejects empty IDs', async () => {
  const calls = [];
  const fetchMock = async (input, init) => {
    const url = typeof input === 'string' ? input : input.url;
    const method = (init?.method || input?.method || 'GET').toUpperCase();
    calls.push({ url, method });
    return makeJsonResponse(200, {
      success: true,
      data: {
        id: '3292c0c5-d276-4cfc-86ba-84f6a7224473',
        document_type: 'rent_receipt',
        document_number: 'DOC-2026-RCP-0002',
        title: 'Rent Payment Receipt - John Doe',
        issuer_id: 'usr_issuer',
        recipient_id: 'usr_tenant',
        status: 'issued',
        verification_hash: '3974ecb7fe4f500f808b8f475ec8e657',
        download_url: '/api/v1/documents/3292c0c5-d276-4cfc-86ba-84f6a7224473/pdf',
        created_at: '2026-11-03T11:53:05.120835+01:00',
      },
    });
  };

  const { store, documentsApi, exports: docsExports } = loadDocumentsApiHarness({ fetchMock });

  assert.strictEqual(docsExports.buildDocumentByIdUrl('doc/123?x=1'), '/documents/doc%2F123%3Fx%3D1');
  assert.throws(() => docsExports.buildDocumentByIdUrl('   '), /Document ID is required/);

  const res = await store.dispatch(
    documentsApi.endpoints.getDocumentById.initiate('3292c0c5-d276-4cfc-86ba-84f6a7224473')
  );
  assert.strictEqual(res.status, 'fulfilled');
  assert.strictEqual(
    calls[0].url,
    'https://api.renta.test/api/v1/documents/3292c0c5-d276-4cfc-86ba-84f6a7224473'
  );
  assert.strictEqual(res.data.data.document_number, 'DOC-2026-RCP-0002');
});

// 3. Correct HTML response handling
await runTest('T17.3: GET /documents/:id/html preserves text/html without JSON parsing and handles errors', async () => {
  const htmlSample = '<!doctype html><html><body><h1>TapRent Checklist</h1></body></html>';
  let capturedAcceptHeader = null;

  const fetchMock = async (input, init) => {
    const url = typeof input === 'string' ? input : input.url;
    const headers = init?.headers || input?.headers;
    capturedAcceptHeader = headers?.get ? headers.get('accept') : null;
    if (url.includes('missing-doc')) {
      return makeJsonResponse(404, { success: false, error: 'Document not found' });
    }
    return makeTextResponse(200, htmlSample);
  };

  const { store, documentsApi, exports: docsExports } = loadDocumentsApiHarness({ fetchMock });

  const okRes = await store.dispatch(
    documentsApi.endpoints.getDocumentHtml.initiate('083a7081-a87f-4f67-8715-2c20fb7945bb')
  );
  assert.strictEqual(okRes.status, 'fulfilled');
  assert.strictEqual(okRes.data, htmlSample);
  assert.ok(capturedAcceptHeader && capturedAcceptHeader.includes('text/html'));

  const directErr = await docsExports.handleDocumentHtmlResponse(
    makeJsonResponse(403, { success: false, error: 'You do not have permission to view this document' })
  );
  assert.deepStrictEqual(directErr, {
    success: false,
    error: 'You do not have permission to view this document',
    message: undefined,
    status: 403,
  });
});

// 4. Correct authenticated PDF retrieval behavior
await runTest('T17.4: Authenticated PDF retrieval sends Bearer header, reads binary bytes safely, and keeps binary out of Redux', async () => {
  const samplePdfBytes = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34, 0xff, 0x00]); // %PDF-1.4 + non-UTF8 bytes
  let capturedUrl = '';
  let capturedAuth = '';
  let callbackResult = null;

  const fetchMock = async (url, init) => {
    capturedUrl = url;
    capturedAuth = init.headers.get('Authorization');
    return makeBinaryPdfResponse(200, samplePdfBytes, 'DOC-2026-RCP-0002.pdf');
  };

  const { store, documentsApi, exports: docsExports } = loadDocumentsApiHarness({
    fetchMock,
    sessionToken: 'secret-jwt-token',
  });

  const bin = await docsExports.fetchDocumentPdfBinary('doc-abc-123', {
    token: 'secret-jwt-token',
    fetchImpl: fetchMock,
    onBinaryReceived: (r) => {
      callbackResult = r;
    },
  });

  assert.strictEqual(capturedUrl, 'https://api.renta.test/api/v1/documents/doc-abc-123/pdf');
  assert.strictEqual(capturedAuth, 'Bearer secret-jwt-token');
  assert.strictEqual(capturedUrl.includes('secret-jwt-token'), false, 'Token must never appear in download URL');
  assert.deepStrictEqual(bin.bytes, samplePdfBytes, 'Binary PDF bytes including 0xff/0x00 must not be corrupted');
  assert.strictEqual(bin.fileName, 'DOC-2026-RCP-0002.pdf');
  assert.strictEqual(callbackResult.byteLength, samplePdfBytes.byteLength);

  // Verify RTK Query endpoint keeps only lightweight metadata and NEVER stores binary bytes in Redux state
  const rtkRes = await store.dispatch(
    documentsApi.endpoints.getDocumentPdf.initiate({ id: 'doc-abc-123' })
  );
  assert.strictEqual(rtkRes.status, 'fulfilled');
  assert.strictEqual(rtkRes.data.byteLength, samplePdfBytes.byteLength);
  assert.strictEqual(rtkRes.data.bytes, undefined, 'Binary bytes must not be placed in RTK Query cache');
});

// 5. Correct blank inventory PDF endpoint
await runTest('T17.5: Blank inventory PDF hits GET /documents/property-inventory/blank-pdf with Bearer auth', async () => {
  const blankPdfBytes = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37]);
  let capturedUrl = '';
  let capturedAuth = '';

  const fetchMock = async (url, init) => {
    capturedUrl = url;
    capturedAuth = init.headers.get('Authorization');
    return makeBinaryPdfResponse(200, blankPdfBytes, 'property-inventory-blank.pdf');
  };

  const { store, documentsApi, exports: docsExports } = loadDocumentsApiHarness({
    fetchMock,
    sessionToken: 'landlord-token-99',
  });

  assert.strictEqual(
    docsExports.buildBlankPropertyInventoryPdfUrl(),
    '/documents/property-inventory/blank-pdf'
  );

  const res = await store.dispatch(documentsApi.endpoints.getBlankPropertyInventoryPdf.initiate());
  assert.strictEqual(res.status, 'fulfilled');
  assert.strictEqual(
    capturedUrl,
    'https://api.renta.test/api/v1/documents/property-inventory/blank-pdf'
  );
  assert.strictEqual(capturedAuth, 'Bearer landlord-token-99');
  assert.strictEqual(res.data.fileName, 'property-inventory-blank.pdf');
});

// 6. Valid tenancy-linked rent receipt payload (Mode 1)
await runTest('T17.6: Tenancy-linked POST /documents/rent-receipt validates and submits Mode 1 payload', async () => {
  let postedBody = null;
  let postedUrl = '';

  const fetchMock = async (input, init) => {
    postedUrl = typeof input === 'string' ? input : input.url;
    const rawBody = init?.body ?? (await input.text());
    postedBody = JSON.parse(rawBody);
    return makeJsonResponse(201, {
      success: true,
      message: 'Rent receipt generated successfully',
      data: {
        id: '3292c0c5-d276-4cfc-86ba-84f6a7224473',
        document_type: 'rent_receipt',
        document_number: 'DOC-2026-RCP-0002',
        title: 'Rent Payment Receipt - John Doe',
        tenancy_id: 'ten_01',
        issuer_id: 'usr_landlord',
        recipient_id: 'usr_tenant',
        status: 'issued',
        created_at: '2026-11-03T11:53:05+01:00',
      },
    });
  };

  const { store, documentsApi } = loadDocumentsApiHarness({ fetchMock });

  const mode1Payload = {
    tenancy_id: 'ten_01',
    payment_method: 'bank_transfer',
    payment_reference: 'TRF-2026-001',
    send_email: true,
  };

  const res = await store.dispatch(
    documentsApi.endpoints.generateRentReceipt.initiate(mode1Payload)
  );

  assert.strictEqual(postedUrl, 'https://api.renta.test/api/v1/documents/rent-receipt');
  assert.deepStrictEqual(postedBody, mode1Payload);
  assert.strictEqual(res.data.success, true);
  assert.strictEqual(res.data.data.document_number, 'DOC-2026-RCP-0002');
});

// 7. Valid manual rent receipt payload (Mode 2)
await runTest('T17.7: Offline/manual POST /documents/rent-receipt validates and submits Mode 2 payload', async () => {
  let postedBody = null;

  const fetchMock = async (_input, init) => {
    const rawBody = init?.body ?? (await _input.text());
    postedBody = JSON.parse(rawBody);
    return makeJsonResponse(201, {
      success: true,
      message: 'Rent receipt generated successfully',
      data: {
        id: 'doc-manual-1',
        document_type: 'rent_receipt',
        document_number: 'DOC-2026-RCP-0003',
        title: 'Rent Payment Receipt - Ada Lovelace',
        property_id: 'prop_01',
        issuer_id: 'usr_landlord',
        recipient_id: 'usr_tenant_02',
        status: 'issued',
        created_at: '2026-11-05T10:00:00+01:00',
      },
    });
  };

  const { store, documentsApi } = loadDocumentsApiHarness({ fetchMock });

  const mode2Payload = {
    property_id: 'prop_01',
    recipient_tenant_id: 'usr_tenant_02',
    tenant_name: 'Ada Lovelace',
    rental_property_address: '12 Admiralty Way, Lekki Phase 1, Lagos',
    landlord_name: 'Jane Smith',
    period_start: '2026-11-01',
    period_end: '2027-10-31',
    payment_date: '2026-11-03',
    payment_method: 'card',
    amount_paid: 2500000,
    amount_applied_to: 'annual_rent',
    outstanding_balance: 0,
  };

  const res = await store.dispatch(
    documentsApi.endpoints.generateRentReceipt.initiate(mode2Payload)
  );

  assert.deepStrictEqual(postedBody, mode2Payload);
  assert.strictEqual(res.data.data.id, 'doc-manual-1');
});

// 8. Invalid or missing required receipt fields
await runTest('T17.8: Invalid or missing required rent receipt fields are rejected before API dispatch', () => {
  const { exports: docsExports } = loadDocumentsApiHarness({ fetchMock: async () => makeJsonResponse(200, {}) });

  // Invalid payment_method enum
  assert.throws(
    () =>
      docsExports.validateRentReceiptPayload({
        tenancy_id: 'ten_01',
        payment_method: 'crypto',
      }),
    /Invalid payment_method/
  );

  // payment_method === 'other' requires payment_method_other
  assert.throws(
    () =>
      docsExports.validateRentReceiptPayload({
        tenancy_id: 'ten_01',
        payment_method: 'other',
      }),
    /payment_method_other is required/
  );

  // amount_applied_to === 'other' requires amount_applied_to_other
  assert.throws(
    () =>
      docsExports.validateRentReceiptPayload({
        tenancy_id: 'ten_01',
        payment_method: 'cash',
        amount_applied_to: 'other',
      }),
    /amount_applied_to_other is required/
  );

  // Manual receipt missing required fields
  assert.throws(
    () =>
      docsExports.validateRentReceiptPayload({
        property_id: 'prop_01',
        payment_method: 'bank_transfer',
        amount_paid: 500000,
      }),
    /recipient_tenant_id is required/
  );

  // Manual receipt non-positive amount_paid
  assert.throws(
    () =>
      docsExports.validateRentReceiptPayload({
        property_id: 'prop_01',
        recipient_tenant_id: 'usr_t1',
        tenant_name: 'John Doe',
        rental_property_address: '12 Lekki',
        landlord_name: 'Jane',
        period_start: '2026-01-01',
        period_end: '2026-12-31',
        payment_date: '2026-01-02',
        payment_method: 'bank_transfer',
        amount_paid: 0,
      }),
    /amount_paid must be a positive number/
  );
});

// 9. Correct property inventory payload
await runTest('T17.9: Property inventory generation validates and submits blank & prefilled payloads', async () => {
  const postedPayloads = [];
  const fetchMock = async (input, init) => {
    const rawBody = init?.body ?? (await input.text());
    postedPayloads.push(JSON.parse(rawBody));
    return makeJsonResponse(201, {
      success: true,
      message: 'Property inventory document generated successfully',
      data: {
        id: '083a7081-a87f-4f67-8715-2c20fb7945bb',
        document_type: 'property_inventory',
        document_number: 'DOC-2026-INV-0001',
        title: 'Property Condition & Inventory Checklist - Standard Inspection',
        issuer_id: 'usr_landlord',
        recipient_id: 'usr_landlord',
        content: {
          document_number: 'DOC-2026-INV-0001',
          inspection_type: 'move_in',
          is_blank_template: false,
        },
        status: 'issued',
        created_at: '2026-11-05T10:09:33+01:00',
      },
    });
  };

  const { store, documentsApi, exports: docsExports } = loadDocumentsApiHarness({ fetchMock });

  await store.dispatch(
    documentsApi.endpoints.generatePropertyInventory.initiate({ is_blank: true })
  );
  await store.dispatch(
    documentsApi.endpoints.generatePropertyInventory.initiate({
      tenancy_id: 'ten_123',
      property_address: '15 Admiralty Way, Lekki Phase 1, Lagos',
      inspection_date: '2026-11-05',
      inspection_type: 'move_in',
      is_blank: false,
    })
  );

  assert.deepStrictEqual(postedPayloads[0], { is_blank: true });
  assert.strictEqual(postedPayloads[1].is_blank, false);
  assert.strictEqual(postedPayloads[1].inspection_type, 'move_in');

  assert.throws(
    () => docsExports.validatePropertyInventoryPayload({ is_blank: false, inspection_type: 'unknown' }),
    /Invalid inspection_type/
  );
});

// 10. Correct response normalization (without fabricating records)
await runTest('T17.10: Response normalization preserves empty lists and documented metadata without fabrication', () => {
  const { exports: docsExports } = loadDocumentsApiHarness({
    fetchMock: async () => makeJsonResponse(200, {}),
  });

  const emptyNormalized = docsExports.normalizeDocumentListResponse({
    success: true,
    message: 'Documents retrieved successfully',
    data: {
      documents: [],
      pagination: {
        current_page: 1,
        has_next: false,
        has_prev: false,
        per_page: 20,
        total_pages: 1,
        total_records: 0,
      },
    },
  });
  assert.strictEqual(emptyNormalized.data.documents.length, 0, 'Empty backend list must never be filled with mock docs');
  assert.strictEqual(emptyNormalized.data.pagination.total_records, 0);

  const partialDoc = docsExports.normalizeVaultDocument({
    id: 'doc-minimal',
    document_type: 'property_inventory',
    document_number: 'DOC-2026-INV-0001',
    title: 'Checklist',
    issuer_id: 'u1',
    recipient_id: 'u2',
    status: 'issued',
    created_at: '2026-11-05T10:00:00Z',
  });
  assert.strictEqual(partialDoc.property_id, undefined, 'Optional omitted fields must remain undefined');
  assert.strictEqual(partialDoc.tenancy_id, undefined);
});

// 11. Unauthorized/forbidden/not-found error handling
await runTest('T17.11: 401, 403, and 404 errors are extracted cleanly across JSON, HTML, and PDF endpoints', async () => {
  const fetchMock = async (input) => {
    const url = typeof input === 'string' ? input : input.url;
    if (url.includes('/pdf')) {
      return makeJsonResponse(403, {
        success: false,
        error: 'You do not have permission to download this document',
      });
    }
    if (url.includes('404')) {
      return makeJsonResponse(404, {
        success: false,
        error: 'Document not found',
      });
    }
    return makeJsonResponse(401, {
      success: false,
      error: 'Invalid or expired access token',
    });
  };

  const { store, documentsApi, exports: docsExports } = loadDocumentsApiHarness({
    fetchMock,
    sessionToken: 'valid-format-token',
  });

  const doc404 = await store.dispatch(documentsApi.endpoints.getDocumentById.initiate('doc-404'));
  assert.strictEqual(doc404.status, 'rejected');
  assert.strictEqual(doc404.error.status, 404);
  assert.strictEqual(
    docsExports.extractDocumentVaultErrorMessage(doc404.error),
    'Document not found'
  );

  const doc401 = await store.dispatch(documentsApi.endpoints.listDocuments.initiate());
  assert.strictEqual(doc401.status, 'rejected');
  assert.strictEqual(doc401.error.status, 401);
  assert.strictEqual(
    docsExports.extractDocumentVaultErrorMessage(doc401.error),
    'Invalid or expired access token'
  );

  await assert.rejects(
    () =>
      docsExports.fetchDocumentPdfBinary('doc-forbidden', {
        token: 'valid-format-token',
        fetchImpl: fetchMock,
      }),
    (err) => err.status === 403 && err.message === 'You do not have permission to download this document'
  );
});

// 12. Document list/detail cache invalidation after generation
await runTest('T17.12: listDocuments automatically refetches/invalidates after generateRentReceipt succeeds', async () => {
  let listCount = 0;
  const fetchMock = async (input, init) => {
    const url = typeof input === 'string' ? input : input.url;
    const method = (init?.method || input?.method || 'GET').toUpperCase();

    if (url.endsWith('/documents') && method === 'GET') {
      listCount++;
      const docs =
        listCount === 1
          ? []
          : [
              {
                id: 'doc-new-001',
                document_type: 'rent_receipt',
                document_number: 'DOC-2026-RCP-0001',
                title: 'Rent Payment Receipt - Jane Doe',
                issuer_id: 'usr_1',
                recipient_id: 'usr_2',
                status: 'issued',
                created_at: '2026-11-05T12:00:00Z',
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
          id: 'doc-new-001',
          document_type: 'rent_receipt',
          document_number: 'DOC-2026-RCP-0001',
          title: 'Rent Payment Receipt - Jane Doe',
          issuer_id: 'usr_1',
          recipient_id: 'usr_2',
          status: 'issued',
          created_at: '2026-11-05T12:00:00Z',
        },
      });
    }

    return makeJsonResponse(404, { success: false, error: 'Not found' });
  };

  const { store, documentsApi } = loadDocumentsApiHarness({ fetchMock });

  // Subscribe to listDocuments so RTK Query tracks active cache tag
  const sub = store.dispatch(documentsApi.endpoints.listDocuments.initiate());
  const firstResult = await sub;
  assert.strictEqual(firstResult.data.data.documents.length, 0);

  await store.dispatch(
    documentsApi.endpoints.generateRentReceipt.initiate({
      tenancy_id: 'ten_123',
      payment_method: 'bank_transfer',
    })
  );

  // Allow RTK Query invalidation refetch to settle
  await new Promise((r) => setTimeout(r, 25));

  assert.strictEqual(listCount, 2, 'Active listDocuments query must refetch when Documents tag is invalidated');
  const latestState = documentsApi.endpoints.listDocuments.select()(store.getState());
  assert.strictEqual(latestState.data.data.documents.length, 1);
  assert.strictEqual(latestState.data.data.documents[0].id, 'doc-new-001');
  sub.unsubscribe();
});

// 13. No duplicate Redux API middleware
await runTest('T17.13: src/store/index.ts registers a single shared api reducer and middleware without duplicates', () => {
  const storeSource = fs.readFileSync(path.resolve('src/store/index.ts'), 'utf8');
  const docsSource = fs.readFileSync(path.resolve('src/services/documentsApi.ts'), 'utf8');

  assert.ok(docsSource.includes('api.injectEndpoints('), 'documentsApi must use shared api.injectEndpoints');
  assert.strictEqual(docsSource.includes('createApi('), false, 'documentsApi must NOT create a second RTK Query API slice');

  const reducerMatches = storeSource.match(/\[api\.reducerPath\]\s*:\s*api\.reducer/g) || [];
  const middlewareMatches = storeSource.match(/\.concat\(api\.middleware\)/g) || [];
  assert.strictEqual(reducerMatches.length, 1, 'Store must contain exactly 1 api.reducer');
  assert.strictEqual(middlewareMatches.length, 1, 'Store must contain exactly 1 api.middleware');
});

// 14. No fabricated success when document generation fails
await runTest('T17.14: Failed document generation returns error and does not insert fabricated documents or invalidate success', async () => {
  let listCount = 0;
  const fetchMock = async (input, init) => {
    const url = typeof input === 'string' ? input : input.url;
    const method = (init?.method || input?.method || 'GET').toUpperCase();

    if (url.endsWith('/documents') && method === 'GET') {
      listCount++;
      return makeJsonResponse(200, {
        success: true,
        data: {
          documents: [],
          pagination: {
            current_page: 1,
            has_next: false,
            has_prev: false,
            per_page: 20,
            total_pages: 1,
            total_records: 0,
          },
        },
      });
    }

    return makeJsonResponse(403, {
      success: false,
      error: 'unauthorized: only the landlord or assigned agent of this tenancy can issue this document',
    });
  };

  const { store, documentsApi } = loadDocumentsApiHarness({ fetchMock });

  const sub = store.dispatch(documentsApi.endpoints.listDocuments.initiate());
  await sub;

  const failRes = await store.dispatch(
    documentsApi.endpoints.generateRentReceipt.initiate({
      tenancy_id: 'ten_other',
      payment_method: 'bank_transfer',
    })
  );

  await new Promise((r) => setTimeout(r, 20));

  assert.ok(failRes.error, 'Mutation must resolve with error object on 403');
  assert.strictEqual(failRes.error.status, 403);
  assert.strictEqual(
    failRes.error.data.error,
    'unauthorized: only the landlord or assigned agent of this tenancy can issue this document'
  );
  const latestState = documentsApi.endpoints.listDocuments.select()(store.getState());
  assert.strictEqual(latestState.data.data.documents.length, 0, 'No fabricated document may appear in cache');
  assert.strictEqual(listCount, 1);
  sub.unsubscribe();
});

// 15. No cross-account document cache leakage
await runTest('T17.15: Account logout/role switch/cache reset prevents cross-account document leakage', async () => {
  const authApiSource = fs.readFileSync(path.resolve('src/services/authApi.ts'), 'utf8');
  const userApiSource = fs.readFileSync(path.resolve('src/services/userApi.ts'), 'utf8');
  const authStorageSource = fs.readFileSync(path.resolve('src/utils/authStorage.ts'), 'utf8');

  // Verify static invalidation and reset safeguards across auth/role transitions
  assert.ok(authApiSource.includes("'Documents'"), "authApi must invalidate 'Documents' on auth mutations");
  assert.ok(userApiSource.includes("'Documents'"), "userApi must invalidate 'Documents' on role switch/account deletion");
  assert.ok(authStorageSource.includes('api.util.resetApiState()'), 'clearAppSessionAndCache must reset RTK Query cache');

  // Runtime test: Account A fetches documents, then cache resets on logout; Account B sees only Account B docs
  const fetchMock = async (input, init) => {
    const reqHeaders = init?.headers ?? (typeof input !== 'string' ? input?.headers : undefined);
    const authHeader = (reqHeaders?.get ? reqHeaders.get('authorization') : '') || '';
    const url = typeof input === 'string' ? input : input.url;
    if (!url.endsWith('/documents')) {
      return makeJsonResponse(404, { success: false, error: 'Not found' });
    }
    if (authHeader === 'Bearer token-account-A') {
      return makeJsonResponse(200, {
        success: true,
        data: {
          documents: [
            {
              id: 'doc-A-secret',
              document_type: 'rent_receipt',
              document_number: 'DOC-A-001',
              title: 'Account A Receipt',
              issuer_id: 'usr_A',
              recipient_id: 'usr_A_tenant',
              status: 'issued',
              created_at: '2026-11-05T10:00:00Z',
            },
          ],
          pagination: { current_page: 1, has_next: false, has_prev: false, per_page: 20, total_pages: 1, total_records: 1 },
        },
      });
    }
    return makeJsonResponse(200, {
      success: true,
      data: {
        documents: [],
        pagination: { current_page: 1, has_next: false, has_prev: false, per_page: 20, total_pages: 1, total_records: 0 },
      },
    });
  };

  const { store, testApi, authSlice, documentsApi } = loadDocumentsApiHarness({
    fetchMock,
    sessionToken: 'token-account-A',
  });

  const subA = store.dispatch(documentsApi.endpoints.listDocuments.initiate());
  const resA = await subA;
  assert.strictEqual(resA.data.data.documents[0].id, 'doc-A-secret');
  subA.unsubscribe();

  // Simulate logout + clearAppSessionAndCache + Account B login
  store.dispatch(authSlice.actions.logout());
  store.dispatch(testApi.util.resetApiState());

  const cachedAfterLogout = documentsApi.endpoints.listDocuments.select()(store.getState());
  assert.strictEqual(cachedAfterLogout.data, undefined, 'Document cache must be wiped immediately after resetApiState()');

  store.dispatch(
    authSlice.actions.setAuthAccount({
      token: 'token-account-B',
      user: { id: 'usr_B', activeRole: 'tenant' },
    })
  );
  const subB = store.dispatch(documentsApi.endpoints.listDocuments.initiate());
  const resB = await subB;
  assert.strictEqual(resB.data.data.documents.length, 0, 'Account B must never observe Account A cached documents');
  subB.unsubscribe();
});

for (const harness of activeHarnesses) {
  harness.store.dispatch(harness.testApi.util.resetApiState());
}

const pct = totalTests > 0 ? Math.round((passedTests / totalTests) * 100) : 0;
console.log('\n===============================================================');
console.log(`SUMMARY: ${passedTests} / ${totalTests} TESTS PASSED (${pct}% SUCCESS)`);
console.log('===============================================================\n');
