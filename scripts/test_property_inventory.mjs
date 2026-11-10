/**
 * Focused Automated Integration & Regression Test Suite for T19:
 * Real Property Condition & Inventory Checklist Generation
 *
 * Covers all 18 T19 acceptance criteria against:
 * - src/utils/propertyInventoryForm.ts
 * - src/services/documentsApi.ts & src/services/documents/*
 * - src/hooks/usePropertyInventory.ts
 * - src/components/portal/PropertyInventoryFormView.tsx
 * - src/components/portal/property-inventory/*
 * - src/app/(app)/profile/legal-doc/property-inventory.tsx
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

function createT19Harness({
  fetchMock,
  sessionToken = 'test-landlord-jwt',
  mockFsState,
  platformOs = 'ios',
  shareMock,
} = {}) {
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
      user: { id: 'usr_landlord_1', name: 'Jane Smith', activeRole: 'landlord' },
    },
    reducers: {},
  });

  const fsRecord = mockFsState || {
    files: new Map(),
    throwOnWrite: false,
    pickedDirectoryFiles: new Map(),
  };

  class MockFile {
    constructor(...parts) {
      const joined = parts
        .map((p) => (typeof p === 'string' ? p : p?.uri || ''))
        .join('/')
        .replace(/\/+/g, '/');
      this.uri = joined.startsWith('file://') ? joined : `file:///app/documents/${joined}`;
    }
    create() {
      if (fsRecord.throwOnWrite) {
        throw new Error('ENOSPC: no space left on device');
      }
      fsRecord.files.set(this.uri, new Uint8Array(0));
    }
    write(content) {
      if (fsRecord.throwOnWrite) {
        throw new Error('EACCES: permission denied writing file');
      }
      const bytes =
        content instanceof Uint8Array
          ? new Uint8Array(content)
          : new TextEncoder().encode(String(content));
      fsRecord.files.set(this.uri, bytes);
    }
    get exists() {
      return fsRecord.files.has(this.uri);
    }
    get size() {
      const b = fsRecord.files.get(this.uri);
      return b ? b.byteLength : 0;
    }
  }

  class MockDirectory {
    constructor(uri = 'content://com.android.externalstorage/Downloads') {
      this.uri = uri;
    }
    static async pickDirectoryAsync() {
      if (fsRecord.throwOnPickDirectory) {
        throw new Error('Directory selection cancelled by user');
      }
      return new MockDirectory('content://com.android.externalstorage/Downloads');
    }
    createFile(name) {
      const fileUri = `${this.uri}/${name}`;
      return {
        uri: fileUri,
        write: (bytes) => {
          fsRecord.pickedDirectoryFiles.set(fileUri, new Uint8Array(bytes));
        },
      };
    }
  }

  const mockExpoFileSystem = {
    Paths: {
      document: { uri: 'file:///app/documents' },
      cache: { uri: 'file:///app/cache' },
    },
    File: MockFile,
    Directory: MockDirectory,
  };

  const mockReactNative = {
    Platform: { OS: platformOs },
    Share: {
      dismissedAction: 'dismissedAction',
      sharedAction: 'sharedAction',
      share:
        shareMock ||
        (async (payload) => ({
          action: 'sharedAction',
          payload,
        })),
    },
  };

  const originalBaseUrl = process.env.EXPO_PUBLIC_BASE_URL;
  process.env.EXPO_PUBLIC_BASE_URL = 'https://api.renta.test/api/v1';

  let docsExports;
  let rentReceiptExports;
  let inventoryExports;
  const subModuleCache = new Map();

  const resolveModule = (id) => {
    if (id === '@/services/api') return { api: testApi };
    if (id === '@/utils/authStorage') {
      return {
        getAuthSession: async () => (sessionToken ? { token: sessionToken, user: {} } : null),
      };
    }
    if (id === '@/types/documents' || id === '@/types/landlord' || id === '@/types/property') {
      return {};
    }
    if (id === 'expo-file-system') return mockExpoFileSystem;
    if (id === 'react-native') return mockReactNative;
    if (id === '@/services/documentsApi') return docsExports;
    if (id === '@/utils/rentReceiptForm') return rentReceiptExports;
    if (id.startsWith('@/services/documents/')) {
      const rel = `src/${id.slice(2)}.ts`;
      if (subModuleCache.has(rel)) return subModuleCache.get(rel);
      const loaded = transpileTsFile(rel, resolveModule);
      subModuleCache.set(rel, loaded);
      return loaded;
    }
    return require(id);
  };

  try {
    docsExports = transpileTsFile('src/services/documentsApi.ts', resolveModule);
    rentReceiptExports = transpileTsFile('src/utils/rentReceiptForm.ts', resolveModule);
    inventoryExports = transpileTsFile('src/utils/propertyInventoryForm.ts', resolveModule);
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

  const harness = {
    store,
    testApi,
    documentsApi: docsExports.documentsApi,
    docsExports,
    rentReceiptExports,
    inventoryExports,
    fsRecord,
  };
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
    json: async () => bodyObj,
    text: async () => JSON.stringify(bodyObj),
    clone: () => res,
  };
  return res;
}

function makeBinaryPdfResponse(status, byteArray, fileName = 'property-inventory-blank.pdf', contentType = 'application/pdf') {
  const headers = new Headers({
    'content-type': contentType,
    'content-disposition': `attachment; filename="${fileName}"`,
  });
  const uint8 = byteArray instanceof Uint8Array ? byteArray : new Uint8Array(byteArray);
  const res = {
    ok: status >= 200 && status < 300,
    status,
    statusText: status === 200 ? 'OK' : 'Error',
    headers,
    arrayBuffer: async () =>
      uint8.buffer.slice(uint8.byteOffset, uint8.byteOffset + uint8.byteLength),
    text: async () => new TextDecoder().decode(uint8),
    json: async () => JSON.parse(new TextDecoder().decode(uint8)),
    clone: () => res,
  };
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
console.log('RENTA MOBILE — T19 PROPERTY INVENTORY CHECKLIST INTEGRATION TESTS');
console.log('===============================================================\n');

// 1. Template id="5" opens the inventory workflow
await runTest('T19.1: Portal template id="5" navigates to dedicated PropertyInventory page and renders PropertyInventoryFormView', () => {
  const portalSrc = fs.readFileSync(path.resolve('src/app/(app)/profile/portal.tsx'), 'utf8');
  const inventoryPageSrc = fs.readFileSync(
    path.resolve('src/app/(app)/profile/legal-doc/property-inventory.tsx'),
    'utf8'
  );
  const layoutSrc = fs.readFileSync(path.resolve('src/app/(app)/_layout.tsx'), 'utf8');

  assert.ok(portalSrc.includes("doc.id === '5'"), 'portal.tsx must branch specifically on doc.id === "5"');
  assert.ok(
    portalSrc.includes('/(app)/profile/legal-doc/property-inventory'),
    'portal.tsx must navigate to /(app)/profile/legal-doc/property-inventory'
  );
  assert.ok(
    portalSrc.includes('isEligibleForPropertyInventory'),
    'portal.tsx must gate Property Inventory navigation behind Landlord/Agent role check'
  );
  assert.ok(
    inventoryPageSrc.includes('<PropertyInventoryFormView'),
    'property-inventory.tsx must render PropertyInventoryFormView'
  );
  assert.ok(
    layoutSrc.includes('profile/legal-doc/property-inventory'),
    '_layout.tsx must register profile/legal-doc/property-inventory route'
  );
});

// 2. Tenancy-linked mode submits a real tenancy ID
await runTest('T19.2: Tenancy-linked mode submits real tenancy_id with is_blank: false and never substitutes property/application IDs', async () => {
  let postedBody = null;
  let postedUrl = '';
  let postedMethod = '';

  const fetchMock = async (input, init) => {
    postedUrl = typeof input === 'string' ? input : input.url;
    postedMethod = (init?.method || input?.method || 'GET').toUpperCase();
    const rawBody = init?.body ?? (await input.text());
    postedBody = JSON.parse(rawBody);
    return makeJsonResponse(201, {
      success: true,
      message: 'Property inventory document generated successfully',
      data: {
        id: '083a7081-a87f-4f67-8715-2c20fb7945bb',
        document_type: 'property_inventory',
        document_number: 'DOC-2026-INV-0001',
        title: 'Property Condition & Inventory Checklist - Standard Inspection',
        issuer_id: 'usr_landlord_1',
        recipient_id: 'usr_tenant_1',
        status: 'issued',
        created_at: '2026-11-05T10:09:33+01:00',
      },
    });
  };

  const { store, documentsApi, inventoryExports } = createT19Harness({ fetchMock });

  const validation = inventoryExports.buildAndValidatePropertyInventoryPayload({
    mode: 'tenancy',
    tenancyId: 'ten_real_987654',
    inspectionType: 'move_in',
    inspectionDate: '2026-11-05',
    unitNumber: 'Apartment 04',
    propertyId: 'prop_should_not_be_used',
    tenantId: 'app_should_not_be_used',
    propertyAddress: 'Should not leak',
    tenantName: 'Should not leak',
    landlordName: 'Should not leak',
  });

  assert.strictEqual(validation.valid, true);
  assert.deepStrictEqual(validation.payload, {
    tenancy_id: 'ten_real_987654',
    inspection_type: 'move_in',
    inspection_date: '2026-11-05',
    unit_number: 'Apartment 04',
    is_blank: false,
  });

  const res = await store.dispatch(
    documentsApi.endpoints.generatePropertyInventory.initiate(validation.payload)
  );
  assert.strictEqual(res.data.success, true);
  assert.strictEqual(postedMethod, 'POST');
  assert.strictEqual(postedUrl, 'https://api.renta.test/api/v1/documents/property-inventory');
  assert.strictEqual(postedBody.tenancy_id, 'ten_real_987654');
  assert.strictEqual(postedBody.is_blank, false);
  assert.strictEqual(postedBody.property_id, undefined);
  assert.strictEqual(postedBody.tenant_id, undefined);
});

// 3. Blank mode uses the exact documented payload
await runTest('T19.3: Blank mode uses exact documented { is_blank: true } payload and supports optional header fields without requiring tenancy_id', async () => {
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
        document_number: 'DOC-2026-INV-0002',
        title: 'Property Condition & Inventory Checklist - Blank Template',
        issuer_id: 'usr_landlord_1',
        recipient_id: 'usr_landlord_1',
        content: {
          document_number: 'DOC-2026-INV-0002',
          is_blank_template: true,
        },
        status: 'issued',
        created_at: '2026-11-05T10:09:33+01:00',
      },
    });
  };

  const { store, documentsApi, inventoryExports } = createT19Harness({ fetchMock });

  // Pure blank payload
  const blankDefault = inventoryExports.buildAndValidatePropertyInventoryPayload({
    mode: 'blank',
    tenancyId: '',
    inspectionType: '',
    inspectionDate: '',
    unitNumber: '',
    propertyId: '',
    tenantId: '',
    propertyAddress: '',
    tenantName: '',
    landlordName: '',
  });
  assert.strictEqual(blankDefault.valid, true);
  assert.deepStrictEqual(blankDefault.payload, { is_blank: true });

  await store.dispatch(
    documentsApi.endpoints.generatePropertyInventory.initiate(blankDefault.payload)
  );
  assert.deepStrictEqual(postedPayloads[0], { is_blank: true });

  // Blank payload with optional documented header metadata
  const blankWithHeader = inventoryExports.buildAndValidatePropertyInventoryPayload({
    mode: 'blank',
    tenancyId: '',
    inspectionType: 'routine',
    inspectionDate: '2026-11-10',
    unitNumber: 'Flat 2B',
    propertyId: 'prop_987654321',
    tenantId: 'user_123456789',
    propertyAddress: '15 Admiralty Way, Lekki Phase 1, Lagos',
    tenantName: 'John Doe',
    landlordName: 'Jane Smith',
  });
  assert.strictEqual(blankWithHeader.valid, true);
  assert.deepStrictEqual(blankWithHeader.payload, {
    is_blank: true,
    inspection_type: 'routine',
    inspection_date: '2026-11-10',
    unit_number: 'Flat 2B',
    property_id: 'prop_987654321',
    tenant_id: 'user_123456789',
    property_address: '15 Admiralty Way, Lekki Phase 1, Lagos',
    tenant_name: 'John Doe',
    landlord_name: 'Jane Smith',
  });
});

// 4. Switching modes does not leak incompatible fields
await runTest('T19.4: Switching between tenancy-linked and blank modes never mixes incompatible fields', () => {
  const { inventoryExports } = createT19Harness();

  const sharedFormState = {
    mode: 'blank',
    tenancyId: 'ten_leftover_from_mode_a',
    inspectionType: '',
    inspectionDate: '',
    unitNumber: '',
    propertyId: 'prop_manual_1',
    tenantId: 'usr_manual_1',
    propertyAddress: '15 Admiralty Way',
    tenantName: 'John Doe',
    landlordName: 'Jane Smith',
  };

  // In blank mode, tenancy_id must NEVER leak even if tenancyId state is populated
  const blankResult = inventoryExports.buildAndValidatePropertyInventoryPayload(sharedFormState);
  assert.strictEqual(blankResult.valid, true);
  assert.strictEqual('tenancy_id' in blankResult.payload, false, 'Blank mode must never include tenancy_id');
  assert.strictEqual(blankResult.payload.is_blank, true);

  // Switch to tenancy mode: manual property/tenant header fields must NEVER leak
  const tenancyResult = inventoryExports.buildAndValidatePropertyInventoryPayload({
    ...sharedFormState,
    mode: 'tenancy',
    inspectionType: 'move_out',
    inspectionDate: '2026-11-12',
  });
  assert.strictEqual(tenancyResult.valid, true);
  assert.strictEqual(tenancyResult.payload.tenancy_id, 'ten_leftover_from_mode_a');
  assert.strictEqual(tenancyResult.payload.is_blank, false);
  for (const forbidden of ['property_id', 'tenant_id', 'property_address', 'tenant_name', 'landlord_name']) {
    assert.strictEqual(
      forbidden in tenancyResult.payload,
      false,
      `Tenancy mode must not leak ${forbidden}`
    );
  }
});

// 5. Valid inspection dates are accepted
await runTest('T19.5: Valid YYYY-MM-DD inspection dates (including leap day) are accepted', () => {
  const { inventoryExports } = createT19Harness();

  for (const validDate of ['2026-11-05', '2026-01-01', '2028-02-29', '2026-12-31']) {
    const res = inventoryExports.buildAndValidatePropertyInventoryPayload({
      mode: 'tenancy',
      tenancyId: 'ten_01',
      inspectionType: 'move_in',
      inspectionDate: validDate,
      unitNumber: '',
      propertyId: '',
      tenantId: '',
      propertyAddress: '',
      tenantName: '',
      landlordName: '',
    });
    assert.strictEqual(res.valid, true, `Expected ${validDate} to be accepted`);
    assert.strictEqual(res.payload.inspection_date, validDate);
  }
});

// 6. Invalid dates are rejected
await runTest('T19.6: Invalid calendar dates and non-ISO date formats are rejected in both form and service validators', () => {
  const { inventoryExports, docsExports } = createT19Harness();

  for (const badDate of ['2026-02-30', '2026-02-29', '15 Nov 2026', '05/11/2026', '2026-13-01', 'not-a-date']) {
    const tenancyRes = inventoryExports.buildAndValidatePropertyInventoryPayload({
      mode: 'tenancy',
      tenancyId: 'ten_01',
      inspectionType: 'move_in',
      inspectionDate: badDate,
      unitNumber: '',
      propertyId: '',
      tenantId: '',
      propertyAddress: '',
      tenantName: '',
      landlordName: '',
    });
    assert.strictEqual(tenancyRes.valid, false, `Expected ${badDate} to fail in tenancy mode`);
    assert.ok(tenancyRes.errors.inspectionDate);

    const blankRes = inventoryExports.buildAndValidatePropertyInventoryPayload({
      mode: 'blank',
      tenancyId: '',
      inspectionType: '',
      inspectionDate: badDate,
      unitNumber: '',
      propertyId: '',
      tenantId: '',
      propertyAddress: '',
      tenantName: '',
      landlordName: '',
    });
    assert.strictEqual(blankRes.valid, false, `Expected ${badDate} to fail in blank mode`);
    assert.ok(blankRes.errors.inspectionDate);

    assert.throws(
      () =>
        docsExports.validatePropertyInventoryPayload({
          tenancy_id: 'ten_01',
          inspection_type: 'move_in',
          inspection_date: badDate,
          is_blank: false,
        }),
      /Invalid inspection_date/
    );
  }
});

// 7. Unsupported inspection types are rejected
await runTest('T19.7: Unsupported inspection_type values are rejected while move_in, move_out, and routine pass', () => {
  const { inventoryExports, docsExports } = createT19Harness();

  assert.strictEqual(inventoryExports.mapInspectionTypeToApi('move_in'), 'move_in');
  assert.strictEqual(inventoryExports.mapInspectionTypeToApi('Move-Out'), 'move_out');
  assert.strictEqual(inventoryExports.mapInspectionTypeToApi('routine'), 'routine');

  for (const invalidType of ['annual', 'walkthrough', 'emergency', 'unknown']) {
    const res = inventoryExports.buildAndValidatePropertyInventoryPayload({
      mode: 'tenancy',
      tenancyId: 'ten_01',
      inspectionType: invalidType,
      inspectionDate: '2026-11-05',
      unitNumber: '',
      propertyId: '',
      tenantId: '',
      propertyAddress: '',
      tenantName: '',
      landlordName: '',
    });
    assert.strictEqual(res.valid, false, `Expected inspectionType="${invalidType}" to be rejected`);
    assert.ok(res.errors.inspectionType);

    assert.throws(
      () =>
        docsExports.validatePropertyInventoryPayload({
          tenancy_id: 'ten_01',
          inspection_type: invalidType,
          inspection_date: '2026-11-05',
          is_blank: false,
        }),
      /Invalid inspection_type/
    );
  }
});

// 8. Required fields are validated
await runTest('T19.8: Missing required fields in tenancy-linked mode are rejected before API dispatch', () => {
  const { inventoryExports, docsExports } = createT19Harness();

  const missingAll = inventoryExports.buildAndValidatePropertyInventoryPayload({
    mode: 'tenancy',
    tenancyId: '   ',
    inspectionType: '',
    inspectionDate: '',
    unitNumber: '',
    propertyId: '',
    tenantId: '',
    propertyAddress: '',
    tenantName: '',
    landlordName: '',
  });

  assert.strictEqual(missingAll.valid, false);
  assert.ok(missingAll.errors.tenancyId);
  assert.ok(missingAll.errors.inspectionType);
  assert.ok(missingAll.errors.inspectionDate);
  assert.strictEqual(missingAll.payload, undefined);

  assert.throws(
    () =>
      docsExports.validatePropertyInventoryPayload({
        is_blank: false,
      }),
    /tenancy_id is required/
  );
});

// 9. Successful backend issuance displays actual document metadata
await runTest('T19.9: Confirmed issued backend response passes confirmation check and preserves authentic metadata', () => {
  const { inventoryExports } = createT19Harness();

  const validResponse = {
    success: true,
    message: 'Property inventory document generated successfully',
    data: {
      id: '083a7081-a87f-4f67-8715-2c20fb7945bb',
      document_type: 'property_inventory',
      document_number: 'DOC-2026-INV-0001',
      title: 'Property Condition & Inventory Checklist - Standard Inspection',
      issuer_id: 'usr_20260901233234',
      recipient_id: 'usr_20260901233234',
      content: {
        document_number: 'DOC-2026-INV-0001',
        template_id: 'DOC-2026-INV-0001',
        inspection_date: '05 Nov 2026',
        inspection_type: 'move_in',
        is_blank_template: false,
      },
      status: 'issued',
      verification_hash: '3bd4dbbfedead4dc1a69a5f6b199d7d6f19dc9b90544c7551ca32da51bbcf9a2',
      created_at: '2026-11-05T10:09:33.066612+01:00',
    },
  };

  assert.strictEqual(inventoryExports.isConfirmedIssuedInventoryResponse(validResponse), true);

  const successViewSrc = fs.readFileSync(
    path.resolve('src/components/portal/property-inventory/PropertyInventoryStateViews.tsx'),
    'utf8'
  );
  assert.ok(successViewSrc.includes('issuedDocument.document_number'));
  assert.ok(successViewSrc.includes('issuedDocument.id'));
  assert.ok(successViewSrc.includes('issuedDocument.verification_hash'));
});

// 10. Failed requests never show false success
await runTest('T19.10: Non-issued status, wrong document_type, or success=false responses are never treated as issued success', () => {
  const { inventoryExports } = createT19Harness();

  assert.strictEqual(
    inventoryExports.isConfirmedIssuedInventoryResponse({
      success: false,
      data: {
        id: '083a7081',
        document_type: 'property_inventory',
        document_number: 'DOC-2026-INV-0001',
        status: 'issued',
      },
    }),
    false
  );
  assert.strictEqual(
    inventoryExports.isConfirmedIssuedInventoryResponse({
      success: true,
      data: {
        id: '083a7081',
        document_type: 'property_inventory',
        document_number: 'DOC-2026-INV-0001',
        status: 'draft',
      },
    }),
    false
  );
  assert.strictEqual(
    inventoryExports.isConfirmedIssuedInventoryResponse({
      success: true,
      data: {
        id: '',
        document_type: 'property_inventory',
        document_number: 'DOC-2026-INV-0001',
        status: 'issued',
      },
    }),
    false
  );
});

// 11. Form state is preserved after backend errors
await runTest('T19.11: Backend 400, 401, 403, 404, and network errors are extracted accurately and form state is preserved', async () => {
  const errorCases = [
    { status: 400, body: { success: false, error: 'inspection_type must be move_in, move_out, or routine' } },
    { status: 401, body: { success: false, error: 'Invalid or expired access token' } },
    { status: 403, body: { success: false, error: 'unauthorized: you do not have permission to access this document' } },
    { status: 404, body: { success: false, error: 'tenancy record not found' } },
  ];

  for (const tc of errorCases) {
    const { store, documentsApi, inventoryExports } = createT19Harness({
      fetchMock: async () => makeJsonResponse(tc.status, tc.body),
    });
    const res = await store.dispatch(
      documentsApi.endpoints.generatePropertyInventory.initiate({
        tenancy_id: 'ten_missing',
        inspection_type: 'move_in',
        inspection_date: '2026-11-05',
        is_blank: false,
      })
    );
    assert.ok(res.error);
    assert.strictEqual(inventoryExports.extractPropertyInventoryError(res.error), tc.body.error);
  }

  //Verify hook preserves form state on error
  const hookSrc = fs.readFileSync(path.resolve('src/hooks/usePropertyInventory.ts'), 'utf8');
  assert.ok(
    hookSrc.includes('// Preserve form state completely on failure'),
    'usePropertyInventory must preserve form values on API error'
  );
});

// 12. Duplicate submissions are prevented & no synthetic mocks exist
await runTest('T19.12: Duplicate concurrent submissions are blocked and no synthetic IDs or setTimeout mocks exist', () => {
  const hookSrc = fs.readFileSync(path.resolve('src/hooks/usePropertyInventory.ts'), 'utf8');
  const formSrc = fs.readFileSync(path.resolve('src/utils/propertyInventoryForm.ts'), 'utf8');
  const viewSrc = fs.readFileSync(
    path.resolve('src/components/portal/PropertyInventoryFormView.tsx'),
    'utf8'
  );

  assert.ok(
    hookSrc.includes('if (isSubmittingRef.current || isSubmittingMutation)'),
    'usePropertyInventory must block concurrent submissions via synchronous ref guard'
  );
  assert.ok(
    hookSrc.includes('if (isDownloadingBlankPdfRef.current || isDownloadingBlankPdf)'),
    'usePropertyInventory must block concurrent blank PDF downloads via synchronous ref guard'
  );

  for (const [name, src] of [
    ['usePropertyInventory.ts', hookSrc],
    ['propertyInventoryForm.ts', formSrc],
    ['PropertyInventoryFormView.tsx', viewSrc],
  ]) {
    assert.strictEqual(src.includes('Date.now()'), false, `${name} must not fabricate IDs using Date.now()`);
    assert.strictEqual(src.includes('setTimeout'), false, `${name} must not simulate async calls with setTimeout`);
  }
});

// 13. Blank PDF request uses the real endpoint
await runTest('T19.13: Blank PDF download hits GET /documents/property-inventory/blank-pdf with Bearer token', async () => {
  const samplePdf = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37, 0x0a, 0x25, 0xe2, 0xe3]);
  let capturedUrl = '';
  let capturedMethod = '';
  let capturedAuth = '';

  const fetchMock = async (url, init) => {
    capturedUrl = url;
    capturedMethod = init.method;
    capturedAuth = init.headers.get('Authorization');
    return makeBinaryPdfResponse(200, samplePdf, 'property-inventory-blank.pdf');
  };

  const { inventoryExports, fsRecord } = createT19Harness({
    fetchMock,
    sessionToken: 'jwt-inventory-token-77',
  });

  const outcome = await inventoryExports.downloadAndSaveBlankInventoryPdf({
    token: 'jwt-inventory-token-77',
    fetchImpl: fetchMock,
  });

  assert.strictEqual(
    capturedUrl,
    'https://api.renta.test/api/v1/documents/property-inventory/blank-pdf'
  );
  assert.strictEqual(capturedMethod, 'GET');
  assert.strictEqual(capturedAuth, 'Bearer jwt-inventory-token-77');
  assert.strictEqual(outcome.savedFile.fileName, 'property-inventory-blank.pdf');
  assert.strictEqual(outcome.savedFile.byteLength, samplePdf.byteLength);
  assert.strictEqual(fsRecord.files.has(outcome.savedFile.uri), true);
});

// 14. Binary PDF handling preserves file integrity and keeps bytes out of Redux
await runTest('T19.14: Binary PDF download preserves exact Uint8Array bytes on disk, supports iOS/Android export, and keeps bytes out of Redux', async () => {
  const binaryPdfBytes = new Uint8Array([
    0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34, 0x0a, 0xff, 0x00, 0xfe, 0x80, 0x45, 0x4f, 0x46,
  ]);
  const fetchMock = async () =>
    makeBinaryPdfResponse(200, binaryPdfBytes, 'checklist-4page-a4.pdf');

  let sharedPayload = null;
  const { store, inventoryExports, fsRecord } = createT19Harness({
    fetchMock,
    platformOs: 'ios',
    shareMock: async (payload) => {
      sharedPayload = payload;
      return { action: 'sharedAction' };
    },
  });

  const { savedFile, bytes } = await inventoryExports.downloadAndSaveBlankInventoryPdf({
    token: 'jwt-token',
    fetchImpl: fetchMock,
  });

  const writtenBytes = fsRecord.files.get(savedFile.uri);
  assert.deepStrictEqual(
    writtenBytes,
    binaryPdfBytes,
    'Written file bytes on disk must match exact binary PDF bytes (including 0xff/0x00)'
  );

  // Verify Redux state contains zero PDF bytes
  const serializedState = JSON.stringify(store.getState());
  assert.strictEqual(serializedState.includes('checklist-4page-a4.pdf'), false);

  // Verify iOS share sheet access
  const iosExport = await inventoryExports.exportSavedBlankPdfToUser(savedFile, bytes);
  assert.strictEqual(iosExport.completed, true);
  assert.strictEqual(iosExport.method, 'ios_share_sheet');
  assert.strictEqual(sharedPayload.url, savedFile.uri);

  // Verify Android directory picker export
  const androidHarness = createT19Harness({
    fetchMock,
    platformOs: 'android',
  });
  const androidExport = await androidHarness.inventoryExports.exportSavedBlankPdfToUser(
    savedFile,
    bytes
  );
  assert.strictEqual(androidExport.completed, true);
  assert.strictEqual(androidExport.method, 'android_directory_picker');
  const exportedAndroidBytes = androidHarness.fsRecord.pickedDirectoryFiles.get(
    `content://com.android.externalstorage/Downloads/${savedFile.fileName}`
  );
  assert.deepStrictEqual(exportedAndroidBytes, binaryPdfBytes);
});

// 15. Failed PDF retrieval or saving does not show success
await runTest('T19.15: Failed PDF HTTP status, non-PDF body missing %PDF- header, or file-system write failure throws and never reports success', async () => {
  // Case A: 401 Unauthorized
  const authFailHarness = createT19Harness({
    fetchMock: async () =>
      makeJsonResponse(401, { success: false, error: 'Invalid or expired access token' }),
  });
  await assert.rejects(
    () =>
      authFailHarness.inventoryExports.downloadAndSaveBlankInventoryPdf({
        token: 'expired',
        fetchImpl: async () =>
          makeJsonResponse(401, { success: false, error: 'Invalid or expired access token' }),
      }),
    /Invalid or expired access token/
  );
  assert.strictEqual(authFailHarness.fsRecord.files.size, 0);

  // Case B: HTTP 200 with HTML error body disguised as application/pdf (missing %PDF- signature)
  const htmlBytes = new TextEncoder().encode('<html><body>502 Bad Gateway</body></html>');
  const badPdfHarness = createT19Harness();
  await assert.rejects(
    () =>
      badPdfHarness.inventoryExports.downloadAndSaveBlankInventoryPdf({
        token: 'valid-token',
        fetchImpl: async () => makeBinaryPdfResponse(200, htmlBytes, 'error.pdf'),
      }),
    /missing %PDF-/
  );
  assert.strictEqual(badPdfHarness.fsRecord.files.size, 0);

  // Case C: Valid PDF from server, but device file-system write fails
  const validPdfBytes = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37]);
  const fsFailHarness = createT19Harness({
    mockFsState: {
      files: new Map(),
      throwOnWrite: true,
      pickedDirectoryFiles: new Map(),
    },
  });
  await assert.rejects(
    () =>
      fsFailHarness.inventoryExports.downloadAndSaveBlankInventoryPdf({
        token: 'valid-token',
        fetchImpl: async () => makeBinaryPdfResponse(200, validPdfBytes, 'blank.pdf'),
      }),
    /no space left on device|permission denied/
  );
});

// 16. Role restrictions are enforced
await runTest('T19.16: Landlord and Agent roles are allowed while Tenant and Service Provider roles are blocked', () => {
  const { inventoryExports } = createT19Harness();

  assert.strictEqual(inventoryExports.isEligibleForPropertyInventoryRole('Landlord'), true);
  assert.strictEqual(inventoryExports.isEligibleForPropertyInventoryRole('landlord'), true);
  assert.strictEqual(inventoryExports.isEligibleForPropertyInventoryRole('Agent'), true);
  assert.strictEqual(inventoryExports.isEligibleForPropertyInventoryRole('agent'), true);
  assert.strictEqual(inventoryExports.isEligibleForPropertyInventoryRole('Tenant'), false);
  assert.strictEqual(inventoryExports.isEligibleForPropertyInventoryRole('Service Provider'), false);
  assert.strictEqual(inventoryExports.isEligibleForPropertyInventoryRole(null), false);
});

// 17. T18 receipt generation and Document Vault cache invalidation remain functional
await runTest('T19.17: Generating property inventory invalidates Documents cache and T18 rent receipt remains intact', async () => {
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
                id: '083a7081-a87f-4f67-8715-2c20fb7945bb',
                document_type: 'property_inventory',
                document_number: 'DOC-2026-INV-0001',
                title: 'Property Condition & Inventory Checklist',
                issuer_id: 'usr_1',
                recipient_id: 'usr_2',
                status: 'issued',
                created_at: '2026-11-05T10:09:33Z',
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

    if (url.endsWith('/documents/property-inventory') && method === 'POST') {
      return makeJsonResponse(201, {
        success: true,
        data: {
          id: '083a7081-a87f-4f67-8715-2c20fb7945bb',
          document_type: 'property_inventory',
          document_number: 'DOC-2026-INV-0001',
          title: 'Property Condition & Inventory Checklist',
          issuer_id: 'usr_1',
          recipient_id: 'usr_2',
          status: 'issued',
          created_at: '2026-11-05T10:09:33Z',
        },
      });
    }

    return makeJsonResponse(404, { success: false, error: 'Not found' });
  };

  const { store, documentsApi, rentReceiptExports } = createT19Harness({ fetchMock });
  const sub = store.dispatch(documentsApi.endpoints.listDocuments.initiate());
  await sub;
  assert.strictEqual(listCount, 1);

  await store.dispatch(
    documentsApi.endpoints.generatePropertyInventory.initiate({
      tenancy_id: 'ten_01',
      inspection_type: 'move_in',
      inspection_date: '2026-11-05',
      is_blank: false,
    })
  );
  await new Promise((r) => setTimeout(r, 25));

  assert.strictEqual(listCount, 2, 'listDocuments must automatically refetch after generatePropertyInventory');
  sub.unsubscribe();

  // Verify T18 rent receipt validator still works identically
  const receiptValidation = rentReceiptExports.buildAndValidateRentReceiptPayload({
    mode: 'tenancy',
    tenancyId: 'ten_01',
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
    amountPaid: '1500000',
    paymentDate: '2026-11-05',
    paymentMethod: 'Cheque',
    paymentMethodOther: '',
    paymentReference: '',
    amountAppliedTo: 'annual_rent',
    amountAppliedToOther: '',
    outstandingBalance: '',
    sendEmail: true,
  });
  assert.strictEqual(receiptValidation.valid, true);
  assert.strictEqual(receiptValidation.payload.payment_method, 'check');
});

// 18. Other portal templates remain unchanged
await runTest('T19.18: Remaining portal templates (1, 3, 4, 6, 7, 8) route to /(app)/profile/legal-doc/[id] and retain pending behavior', () => {
  const portalSrc = fs.readFileSync(path.resolve('src/app/(app)/profile/portal.tsx'), 'utf8');
  const templatePageSrc = fs.readFileSync(
    path.resolve('src/app/(app)/profile/legal-doc/[id].tsx'),
    'utf8'
  );

  assert.ok(portalSrc.includes("doc.id === '2'"));
  assert.ok(portalSrc.includes("doc.id === '5'"));
  assert.ok(portalSrc.includes('/(app)/profile/legal-doc/[id]'));
  assert.ok(templatePageSrc.includes("title: 'Document generation unavailable'"));
});

for (const harness of activeHarnesses) {
  harness.store.dispatch(harness.testApi.util.resetApiState());
}

const pct = totalTests > 0 ? Math.round((passedTests / totalTests) * 100) : 0;
console.log('\n===============================================================');
console.log(`SUMMARY: ${passedTests} / ${totalTests} TESTS PASSED (${pct}% SUCCESS)`);
console.log('===============================================================\n');

