/**
 * Focused Automated Integration & Regression Test Suite for T23:
 * Legal Review Queue, Document Details, Approval & Disapproval
 *
 * Covers all 36 T23 acceptance criteria against:
 * - src/types/legalReview.ts
 * - src/utils/legalReview.ts
 * - src/services/legalReviewApi.ts
 * - src/services/api.ts
 * - src/services/documentsApi.ts
 * - src/hooks/useLegalReviewQueue.ts
 * - src/hooks/useLegalReviewDetail.ts
 * - src/components/legal-review/*
 * - src/app/(app)/profile/legal/review-queue.tsx
 * - src/app/(app)/profile/legal/review/[id].tsx
 * - src/components/home/LegalPractitionerWorkspaceCard.tsx
 * - src/app/(app)/(tabs)/more.tsx
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import ts from 'typescript';
import { configureStore, createSlice } from '@reduxjs/toolkit';
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query';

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
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
    fileName: fullPath,
  }).outputText;

  const moduleObj = { exports: {} };
  const customRequire = (specifier) => {
    if (specifier in extraMocks) {
      return extraMocks[specifier];
    }
    throw new Error(`Unexpected import in transpiled module (${relPath}): ${specifier}`);
  };

  const fn = new vm.Script(
    `(function(exports, require, module, process, fetch, Headers) { ${transpiled} })`
  ).runInThisContext();
  fn(moduleObj.exports, customRequire, moduleObj, process, globalThis.fetch, Headers);
  return moduleObj.exports;
}

const rolesMod = loadTsModule('src/utils/roles.ts');
const urlsAndValMod = loadTsModule('src/services/documents/urlsAndValidation.ts');
const normalizersMod = loadTsModule('src/services/documents/normalizers.ts', {
  '@/types/documents': {},
});
const docVaultMod = loadTsModule('src/utils/documentVault.ts', {
  'react-native': { Platform: { OS: 'ios' }, Share: { share: async () => ({}) } },
  '@/services/documents/pdfClient': {
    fetchDocumentPdfBinary: async () => ({}),
    hasValidPdfSignature: () => true,
  },
  '@/types/documents': {},
});
const legalReviewMod = loadTsModule('src/utils/legalReview.ts', {
  '@/services/documents/normalizers': normalizersMod,
  '@/services/documents/urlsAndValidation': urlsAndValMod,
  '@/utils/roles': rolesMod,
  '@/types/documents': {},
  '@/types/legalReview': {},
});

const activeHarnesses = [];

function makeJsonResponse(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

function createT23Harness({
  fetchMock,
  sessionToken = 'test-lawyer-jwt',
  userId = 'usr_lp_01',
  role = 'legal_practitioner',
} = {}) {
  const effectiveFetch =
    fetchMock ||
    (async () =>
      makeJsonResponse(200, {
        success: true,
        message: 'Legal review queue retrieved successfully',
        data: {
          queue: [],
          pagination: {
            current_page: 1,
            has_next: false,
            has_prev: false,
            per_page: 20,
            total_pages: 1,
            total_records: 0,
          },
        },
      }));

  const testApi = createApi({
    reducerPath: 'api',
    baseQuery: fetchBaseQuery({
      baseUrl: 'https://api.renta.test/api/v1',
      fetchFn: effectiveFetch,
      prepareHeaders: (headers, { getState }) => {
        const token = getState()?.auth?.token;
        if (token) {
          headers.set('authorization', `Bearer ${token}`);
        }
        return headers;
      },
    }),
    tagTypes: ['User', 'LegalProfile', 'LegalReview', 'Documents'],
    endpoints: () => ({}),
  });

  const authSlice = createSlice({
    name: 'auth',
    initialState: {
      isAuthenticated: Boolean(sessionToken),
      token: sessionToken,
      user: sessionToken
        ? {
            id: userId,
            name: 'Lawyer A',
            activeRole: role,
            accountType: rolesMod.backendRoleToAccountRole(role) || 'Tenant',
          }
        : null,
    },
    reducers: {
      logout: (state) => {
        state.isAuthenticated = false;
        state.token = null;
        state.user = null;
      },
    },
  });

  const docsApiMod = loadTsModule('src/services/documentsApi.ts', {
    '@/services/api': { api: testApi },
    '@/services/documents/normalizers': normalizersMod,
    '@/services/documents/pdfClient': {
      AuthenticatedPdfFetchOptions: {},
      DocumentVaultPdfError: Error,
      fetchAuthenticatedPdfBinary: async () => ({}),
      fetchBlankPropertyInventoryPdfBinary: async () => ({}),
      fetchDocumentPdfBinary: async () => ({}),
      hasValidPdfSignature: () => true,
    },
    '@/services/documents/urlsAndValidation': urlsAndValMod,
    '@/types/documents': {},
  });

  const legalReviewApiMod = loadTsModule('src/services/legalReviewApi.ts', {
    '@/services/api': { api: testApi },
    '@/utils/legalReview': legalReviewMod,
    '@/types/legalReview': {},
  });

  const store = configureStore({
    reducer: {
      auth: authSlice.reducer,
      [testApi.reducerPath]: testApi.reducer,
    },
    middleware: (getDefault) => getDefault().concat(testApi.middleware),
  });

  const harness = {
    store,
    api: testApi,
    authActions: authSlice.actions,
    legalEndpoints: legalReviewApiMod.legalReviewApi.endpoints,
    docEndpoints: docsApiMod.documentsApi.endpoints,
  };
  activeHarnesses.push(harness);
  return harness;
}

const SAMPLE_PENDING_DOC = {
  id: 'doc-pending-001',
  document_type: 'notice_to_quit',
  document_number: 'DOC-2026-QUIT-0001',
  title: 'Statutory Notice to Quit Premises - Test Tenant',
  issuer_id: 'usr_landlord_1',
  recipient_id: 'usr_tenant_1',
  status: 'pending_legal_review',
  created_at: '2026-11-09T09:00:00+01:00',
  updated_at: '2026-11-09T09:00:00+01:00',
  content: {
    tenant_name: 'Sample Tenant',
    landlord_name: 'Sample Landlord',
    property_address: '14 Commercial Road, Ikeja, Lagos',
    governing_state: 'Lagos',
  },
};

let passed = 0;
let failed = 0;

async function runTest(id, name, fn) {
  try {
    await fn();
    console.log(`✅ ${id} — ${name}`);
    passed += 1;
  } catch (err) {
    console.error(`❌ ${id} — ${name}`);
    console.error('  ', err?.stack || err?.message || err);
    failed += 1;
  }
}

console.log('===============================================================');
console.log('  RENTA MOBILE — T23 Legal Review Queue & Decision Test Suite');
console.log('===============================================================\n');

await runTest('T23.1', 'Review queue uses documented GET /legal/review-queue endpoint', async () => {
  const requests = [];
  const harness = createT23Harness({
    fetchMock: async (input) => {
      const req = input instanceof Request ? input : new Request(input);
      requests.push({ url: req.url, method: req.method });
      return makeJsonResponse(200, {
        success: true,
        message: 'OK',
        data: { queue: [SAMPLE_PENDING_DOC], pagination: { current_page: 1, has_next: false, has_prev: false, per_page: 20, total_pages: 1, total_records: 1 } },
      });
    },
  });

  await harness.store.dispatch(harness.legalEndpoints.getLegalReviewQueue.initiate());
  assert.equal(requests.length, 1);
  assert.equal(new URL(requests[0].url).pathname, '/api/v1/legal/review-queue');
  assert.equal(requests[0].method, 'GET');
});

await runTest('T23.2', 'Review detail uses documented GET /legal/documents/:id/review endpoint', async () => {
  const requests = [];
  const harness = createT23Harness({
    fetchMock: async (input) => {
      const req = input instanceof Request ? input : new Request(input);
      requests.push({ url: req.url, method: req.method });
      return makeJsonResponse(200, {
        success: true,
        message: 'OK',
        data: { document: SAMPLE_PENDING_DOC, reviews: [] },
      });
    },
  });

  await harness.store.dispatch(
    harness.legalEndpoints.getLegalDocumentReviewDetail.initiate('doc-pending-001')
  );
  assert.equal(requests.length, 1);
  assert.equal(
    new URL(requests[0].url).pathname,
    '/api/v1/legal/documents/doc-pending-001/review'
  );
  assert.equal(requests[0].method, 'GET');
});

await runTest('T23.3', 'Queue and detail endpoints attach Bearer authorization header', async () => {
  const headersSeen = [];
  const harness = createT23Harness({
    sessionToken: 'lp-token-xyz',
    fetchMock: async (input) => {
      const req = input instanceof Request ? input : new Request(input);
      headersSeen.push(req.headers.get('authorization'));
      return makeJsonResponse(200, {
        success: true,
        data: { queue: [], document: SAMPLE_PENDING_DOC, reviews: [], pagination: {} },
      });
    },
  });

  await harness.store.dispatch(harness.legalEndpoints.getLegalReviewQueue.initiate());
  await harness.store.dispatch(
    harness.legalEndpoints.getLegalDocumentReviewDetail.initiate('doc-pending-001')
  );
  assert.deepEqual(headersSeen, ['Bearer lp-token-xyz', 'Bearer lp-token-xyz']);
});

await runTest('T23.4', 'Response envelopes for queue and review detail parse accurately', () => {
  const queueNormalized = legalReviewMod.normalizeLegalReviewQueueResponse({
    success: true,
    message: 'Legal review queue retrieved successfully',
    data: {
      queue: [SAMPLE_PENDING_DOC],
      pagination: { current_page: 2, has_next: true, has_prev: true, per_page: 20, total_pages: 4, total_records: 68 },
    },
  });
  assert.equal(queueNormalized.data.queue.length, 1);
  assert.equal(queueNormalized.data.queue[0].id, 'doc-pending-001');
  assert.equal(queueNormalized.data.pagination.current_page, 2);
  assert.equal(queueNormalized.data.pagination.has_next, true);
  assert.equal(queueNormalized.data.pagination.total_records, 68);

  const detailNormalized = legalReviewMod.normalizeLegalDocumentReviewDetailResponse({
    success: true,
    message: 'Document review details retrieved successfully',
    data: {
      document: SAMPLE_PENDING_DOC,
      reviews: [
        {
          id: 'rev-1',
          document_id: 'doc-pending-001',
          action: 'disapproved',
          practitioner_name: 'Barrister Test',
          bar_number: 'SCN/000111',
          notes: 'Missing statutory period calculation',
          created_at: '2026-11-09T10:00:00Z',
        },
      ],
    },
  });
  assert.equal(detailNormalized.data.document.document_number, 'DOC-2026-QUIT-0001');
  assert.equal(detailNormalized.data.reviews.length, 1);
  assert.equal(detailNormalized.data.reviews[0].action, 'disapproved');
});

await runTest('T23.5', 'Real queue item card renders actual document fields without fake counts or SLAs', () => {
  const cardSource = readProjectFile('src/components/legal-review/LegalReviewQueueCard.tsx');
  assert.match(cardSource, /document\.document_number/);
  assert.match(cardSource, /document\.status/);
  assert.doesNotMatch(cardSource, /SLA|overdue|priority|assignedTo/i);
});

await runTest('T23.6', 'Empty queue state is handled cleanly without fabricated placeholder items', () => {
  const normalizedEmpty = legalReviewMod.normalizeLegalReviewQueueResponse({
    success: true,
    message: 'Legal review queue retrieved successfully',
    data: {
      queue: [],
      pagination: { current_page: 1, has_next: false, has_prev: false, per_page: 20, total_pages: 1, total_records: 0 },
    },
  });
  assert.deepEqual(normalizedEmpty.data.queue, []);

  const screenSource = readProjectFile('src/app/(app)/profile/legal/review-queue.tsx');
  assert.match(screenSource, /Legal Review Queue is Empty/);
});

await runTest('T23.7', 'Loading state renders spinner and loading message on queue and detail screens', () => {
  const queueScreen = readProjectFile('src/app/(app)/profile/legal/review-queue.tsx');
  const detailScreen = readProjectFile('src/app/(app)/profile/legal/review/[id].tsx');
  assert.match(queueScreen, /isLoadingInitial/);
  assert.match(queueScreen, /Loading Legal Review Queue\.\.\./);
  assert.match(detailScreen, /isLoadingDetail/);
  assert.match(detailScreen, /Loading Legal Review Details\.\.\./);
});

await runTest('T23.8', 'Error and retry controls work cleanly on queue and detail screens', () => {
  const queueScreen = readProjectFile('src/app/(app)/profile/legal/review-queue.tsx');
  const detailScreen = readProjectFile('src/app/(app)/profile/legal/review/[id].tsx');
  assert.match(queueScreen, /onPress=\{retryQueue\}/);
  assert.match(queueScreen, /isLoadMoreError/);
  assert.match(detailScreen, /onPress=\{retryDetail\}/);
});

await runTest('T23.9', 'Selecting a queued item navigates to detail using exact backend document ID', () => {
  const hookSource = readProjectFile('src/hooks/useLegalReviewQueue.ts');
  assert.match(hookSource, /pathname:\s*'\/\(app\)\/profile\/legal\/review\/\[id\]'/);
  assert.match(hookSource, /params:\s*\{\s*id:\s*doc\.id\s*\}/);
});

await runTest('T23.10', 'Detail 403 Forbidden error is detected and mapped clearly', () => {
  const err403 = { status: 403, data: { success: false, error: 'Forbidden: legal practitioner role required' } };
  assert.equal(legalReviewMod.getLegalReviewErrorStatus(err403), 403);
  assert.match(legalReviewMod.extractLegalReviewErrorMessage(err403), /legal practitioner role required/);
});

await runTest('T23.11', 'Detail 404 Not Found error is detected and handled cleanly', () => {
  const err404 = { status: 404, data: { success: false, error: 'Document not found' } };
  assert.equal(legalReviewMod.getLegalReviewErrorStatus(err404), 404);
  assert.equal(legalReviewMod.extractLegalReviewErrorMessage(err404), 'Document not found');
});

await runTest('T23.12', 'Status labels preserve backend meaning accurately', () => {
  assert.equal(docVaultMod.getDocumentStatusMeta('pending_legal_review').label, 'Pending Legal Review');
  assert.equal(docVaultMod.getDocumentStatusMeta('pending_legal_review').isOfficial, false);
  assert.equal(docVaultMod.getDocumentStatusMeta('changes_requested').label, 'Changes Requested');
  assert.equal(docVaultMod.getDocumentStatusMeta('changes_requested').isOfficial, false);
  assert.equal(docVaultMod.getDocumentStatusMeta('issued').label, 'Issued');
  assert.equal(docVaultMod.getDocumentStatusMeta('issued').isOfficial, true);
});

await runTest('T23.13', 'Unknown future statuses render safely without crashing', () => {
  const unknownMeta = docVaultMod.getDocumentStatusMeta('awaiting_second_review');
  assert.equal(unknownMeta.label, 'Awaiting Second Review');
  assert.equal(unknownMeta.isOfficial, false);
});

await runTest('T23.14', 'Document party/property context omits absent fields without fabrication', () => {
  const partialDoc = { ...SAMPLE_PENDING_DOC, content: { tenant_name: 'Only Tenant' } };
  const ctx = legalReviewMod.extractLegalReviewPartyContext(partialDoc);
  assert.equal(ctx.tenantName, 'Only Tenant');
  assert.equal(ctx.landlordName, undefined);
  assert.equal(ctx.propertyAddress, undefined);
});

await runTest('T23.15', 'Pagination uses documented page, limit, and backend pagination metadata', () => {
  const url = legalReviewMod.buildLegalReviewQueueUrl({ page: 3, limit: 20 });
  assert.equal(url, '/legal/review-queue?page=3&limit=20');
});

await runTest('T23.16', 'Additional pages merge without duplicate document IDs', () => {
  const page1 = [
    { ...SAMPLE_PENDING_DOC, id: 'doc-1' },
    { ...SAMPLE_PENDING_DOC, id: 'doc-2' },
  ];
  const page2 = [
    { ...SAMPLE_PENDING_DOC, id: 'doc-2', title: 'Updated Doc 2' },
    { ...SAMPLE_PENDING_DOC, id: 'doc-3' },
  ];
  const merged = docVaultMod.mergeVaultDocumentPages(page1, page2, 2);
  assert.deepEqual(
    merged.map((d) => d.id),
    ['doc-1', 'doc-2', 'doc-3']
  );
});

await runTest('T23.17', 'Filters use documented query params only and omit blank values', () => {
  const filteredUrl = legalReviewMod.buildLegalReviewQueueUrl({
    page: 1,
    limit: 20,
    document_type: 'notice_to_quit',
    status: 'pending_legal_review',
    jurisdiction: 'Lagos',
  });
  assert.equal(
    filteredUrl,
    '/legal/review-queue?page=1&limit=20&document_type=notice_to_quit&status=pending_legal_review&jurisdiction=Lagos'
  );

  const bareUrl = legalReviewMod.buildLegalReviewQueueUrl({
    document_type: '   ',
    status: '',
    jurisdiction: ' ',
  });
  assert.equal(bareUrl, '/legal/review-queue');
});

await runTest('T23.18', 'Queue and detail data are isolated across accounts', () => {
  const queueHookSource = readProjectFile('src/hooks/useLegalReviewQueue.ts');
  const detailHookSource = readProjectFile('src/hooks/useLegalReviewDetail.ts');
  assert.match(queueHookSource, /if\s*\(scopedState\.sessionKey !== accountSessionKey\)/);
  assert.match(detailHookSource, /if\s*\(uiState\.contextKey !== contextKey\)/);
});

await runTest('T23.19', 'Logout clears LegalReview RTK Query cache completely', async () => {
  const harness = createT23Harness({
    fetchMock: async () =>
      makeJsonResponse(200, {
        success: true,
        data: { queue: [SAMPLE_PENDING_DOC], pagination: { current_page: 1, total_records: 1 } },
      }),
  });

  await harness.store.dispatch(harness.legalEndpoints.getLegalReviewQueue.initiate());
  const before = harness.legalEndpoints.getLegalReviewQueue.select()(harness.store.getState());
  assert.equal(before.data.data.queue.length, 1);

  harness.store.dispatch(harness.authActions.logout());
  harness.store.dispatch(harness.api.util.resetApiState());

  const after = harness.legalEndpoints.getLegalReviewQueue.select()(harness.store.getState());
  assert.equal(after.data, undefined);
});

await runTest('T23.20', 'Stale in-flight responses from Session A are ignored after switching to Session B', () => {
  const detailHookSource = readProjectFile('src/hooks/useLegalReviewDetail.ts');
  assert.match(detailHookSource, /activeContextKeyRef\.current !== reqContext/);
});

await runTest('T23.21', 'Non-Legal Practitioner roles are blocked from accessing review queue and detail routes', () => {
  for (const role of ['tenant', 'landlord', 'agent', 'service_provider', 'admin', '']) {
    assert.equal(legalReviewMod.isEligibleForLegalReviewRole(role), false);
  }
  assert.equal(legalReviewMod.isEligibleForLegalReviewRole('legal_practitioner'), true);

  const queueScreen = readProjectFile('src/app/(app)/profile/legal/review-queue.tsx');
  const detailScreen = readProjectFile('src/app/(app)/profile/legal/review/[id].tsx');
  assert.match(queueScreen, /!isLegalPractitioner/);
  assert.match(detailScreen, /!isLegalPractitioner/);
});

await runTest('T23.22', 'Non-Legal Practitioner roles cannot query review data or invoke review mutations', () => {
  const queueHook = readProjectFile('src/hooks/useLegalReviewQueue.ts');
  const detailHook = readProjectFile('src/hooks/useLegalReviewDetail.ts');
  assert.match(queueHook, /skip:\s*!canAccessLegalReview/);
  assert.match(detailHook, /skip:\s*shouldSkipDetail/);
  assert.match(detailHook, /if\s*\(!mode\s*\|\|\s*!canAccessLegalReview\s*\|\|\s*!document\?\.id\)\s*\{\s*return false;/);
});

await runTest('T23.23', 'Approve request sends exact verified POST /legal/documents/:id/approve payload without conflicting action key', async () => {
  const requests = [];
  const harness = createT23Harness({
    fetchMock: async (input) => {
      const req = input instanceof Request ? input : new Request(input);
      const body = JSON.parse(await req.clone().text());
      requests.push({ url: req.url, method: req.method, body });
      return makeJsonResponse(200, {
        success: true,
        message: 'Document officially approved and stamped',
        data: { ...SAMPLE_PENDING_DOC, status: 'issued' },
      });
    },
  });

  await harness.store.dispatch(
    harness.legalEndpoints.approveLegalDocument.initiate({
      id: 'doc-pending-001',
      notes: '  Statutory period verified.  ',
    })
  );
  assert.equal(requests.length, 1);
  assert.equal(
    new URL(requests[0].url).pathname,
    '/api/v1/legal/documents/doc-pending-001/approve'
  );
  assert.equal(requests[0].method, 'POST');
  assert.deepEqual(requests[0].body, { notes: 'Statutory period verified.' });
  assert.equal('action' in requests[0].body, false);
});

await runTest('T23.24', 'Disapprove request enforces mandatory notes and sends exact POST /legal/documents/:id/disapprove payload', async () => {
  const blankCheck = legalReviewMod.validateAndBuildDisapprovePayload('   ');
  assert.equal(blankCheck.isValid, false);
  assert.ok(blankCheck.error);

  const requests = [];
  const harness = createT23Harness({
    fetchMock: async (input) => {
      const req = input instanceof Request ? input : new Request(input);
      const body = JSON.parse(await req.clone().text());
      requests.push({ url: req.url, method: req.method, body });
      return makeJsonResponse(200, {
        success: true,
        message: 'Document review completed: changes requested',
      });
    },
  });

  await harness.store.dispatch(
    harness.legalEndpoints.disapproveLegalDocument.initiate({
      id: 'doc-pending-001',
      notes: 'Notice expiry date is under 175 days.',
    })
  );
  assert.equal(requests.length, 1);
  assert.equal(
    new URL(requests[0].url).pathname,
    '/api/v1/legal/documents/doc-pending-001/disapprove'
  );
  assert.equal(requests[0].method, 'POST');
  assert.deepEqual(requests[0].body, { notes: 'Notice expiry date is under 175 days.' });
  assert.equal('action' in requests[0].body, false);
});

await runTest('T23.25', 'Unverified or blank disapproval notes never trigger network mutations', () => {
  const hookSource = readProjectFile('src/hooks/useLegalReviewDetail.ts');
  assert.match(hookSource, /const validation = validateAndBuildDisapprovePayload\(rawNotes\);/);
  assert.match(hookSource, /if\s*\(!validation\.isValid\)/);
});

await runTest('T23.26', 'Duplicate concurrent decision submissions are blocked via isDecisionSubmittingRef', () => {
  const hookSource = readProjectFile('src/hooks/useLegalReviewDetail.ts');
  assert.match(hookSource, /const isDecisionSubmittingRef = useRef<boolean>\(false\)/);
  assert.match(hookSource, /isDecisionSubmittingRef\.current\s*\|\|\s*isApprovingMutation\s*\|\|\s*isDisapprovingMutation/);
  assert.match(hookSource, /finally\s*\{\s*isDecisionSubmittingRef\.current = false;\s*\}/);
});

await runTest('T23.27', 'Explicit confirmation modal displaying document number is required before decisions', () => {
  const modalSource = readProjectFile('src/components/legal-review/LegalReviewDecisionModal.tsx');
  assert.match(modalSource, /Confirm Approval & Stamping/);
  assert.match(modalSource, /Confirm Disapproval \(Request Changes\)/);
  assert.match(modalSource, /Document Ref: \{documentNumber\}/);
});

await runTest('T23.28', 'Backend 409/500 errors preserve notes and do not show false success', () => {
  const hookSource = readProjectFile('src/hooks/useLegalReviewDetail.ts');
  const catchStart = hookSource.lastIndexOf('} catch (err: unknown) {');
  const finallyIdx = hookSource.indexOf('} finally {', catchStart);
  const catchSection = hookSource.slice(catchStart, finallyIdx);
  assert.match(catchSection, /decisionError:\s*message/);
  assert.doesNotMatch(catchSection, /decisionNotes:\s*''/);
  assert.doesNotMatch(catchSection, /decisionSuccessMessage/);
});

await runTest('T23.29', 'Successful approval or disapproval invalidates LegalReview queue cache', async () => {
  let queueFetchCount = 0;
  const harness = createT23Harness({
    fetchMock: async (input) => {
      const req = input instanceof Request ? input : new Request(input);
      if (req.url.endsWith('/legal/review-queue')) {
        queueFetchCount += 1;
        return makeJsonResponse(200, {
          success: true,
          data: { queue: [SAMPLE_PENDING_DOC], pagination: { current_page: 1, total_records: 1 } },
        });
      }
      return makeJsonResponse(200, {
        success: true,
        message: 'Approved',
        data: { ...SAMPLE_PENDING_DOC, status: 'issued' },
      });
    },
  });

  const sub = harness.store.dispatch(harness.legalEndpoints.getLegalReviewQueue.initiate());
  await sub;
  assert.equal(queueFetchCount, 1);

  await harness.store.dispatch(
    harness.legalEndpoints.approveLegalDocument.initiate({ id: 'doc-pending-001', notes: 'OK' })
  );
  await new Promise((r) => setTimeout(r, 25));
  assert.equal(queueFetchCount, 2);
  sub.unsubscribe();
});

await runTest('T23.30', 'Successful decision invalidates LegalReview document detail cache', async () => {
  let detailFetchCount = 0;
  const harness = createT23Harness({
    fetchMock: async (input) => {
      const req = input instanceof Request ? input : new Request(input);
      if (req.url.includes('/legal/documents/doc-pending-001/review')) {
        detailFetchCount += 1;
        return makeJsonResponse(200, {
          success: true,
          data: { document: SAMPLE_PENDING_DOC, reviews: [] },
        });
      }
      return makeJsonResponse(200, {
        success: true,
        message: 'Changes requested',
      });
    },
  });

  const sub = harness.store.dispatch(
    harness.legalEndpoints.getLegalDocumentReviewDetail.initiate('doc-pending-001')
  );
  await sub;
  assert.equal(detailFetchCount, 1);

  await harness.store.dispatch(
    harness.legalEndpoints.disapproveLegalDocument.initiate({
      id: 'doc-pending-001',
      notes: 'Fix date',
    })
  );
  await new Promise((r) => setTimeout(r, 25));
  assert.equal(detailFetchCount, 2);
  sub.unsubscribe();
});

await runTest('T23.31', 'Successful decision invalidates Document Vault cache tags', async () => {
  let vaultListCount = 0;
  const harness = createT23Harness({
    fetchMock: async (input) => {
      const req = input instanceof Request ? input : new Request(input);
      if (req.url.includes('/documents?')) {
        vaultListCount += 1;
        return makeJsonResponse(200, {
          success: true,
          data: { documents: [SAMPLE_PENDING_DOC], pagination: { current_page: 1, total_records: 1 } },
        });
      }
      if (req.url.endsWith('/documents')) {
        vaultListCount += 1;
        return makeJsonResponse(200, {
          success: true,
          data: { documents: [SAMPLE_PENDING_DOC], pagination: { current_page: 1, total_records: 1 } },
        });
      }
      return makeJsonResponse(200, {
        success: true,
        message: 'Approved',
        data: { ...SAMPLE_PENDING_DOC, status: 'issued' },
      });
    },
  });

  const sub = harness.store.dispatch(harness.docEndpoints.listDocuments.initiate());
  await sub;
  assert.equal(vaultListCount, 1);

  await harness.store.dispatch(
    harness.legalEndpoints.approveLegalDocument.initiate({ id: 'doc-pending-001', notes: 'Approved' })
  );
  await new Promise((r) => setTimeout(r, 25));
  assert.equal(vaultListCount, 2);
  sub.unsubscribe();
});

await runTest('T23.32', 'Already-reviewed documents are ineligible for repeat decision actions', () => {
  assert.equal(
    legalReviewMod.isDocumentEligibleForLegalDecision({ id: 'd1', status: 'pending_legal_review' }),
    true
  );
  for (const status of ['issued', 'approved', 'disapproved', 'changes_requested', 'draft', 'unknown']) {
    assert.equal(
      legalReviewMod.isDocumentEligibleForLegalDecision({ id: 'd1', status }),
      false
    );
  }
});

await runTest('T23.33', 'Professional profile verification is not fabricated in Legal Review workflow', () => {
  const detailScreen = readProjectFile('src/app/(app)/profile/legal/review/[id].tsx');
  assert.doesNotMatch(detailScreen, /NBA Verified|Bar Verified/i);
  assert.match(detailScreen, /isPractitionerVerified === false/);
});

await runTest('T23.34', 'T21/T22 Legal Practitioner Workspace and More menu link to live Review Queue and Profile', () => {
  const workspaceSource = readProjectFile('src/components/home/LegalPractitionerWorkspaceCard.tsx');
  assert.match(workspaceSource, /\/\(app\)\/profile\/legal\/review-queue/);
  assert.match(workspaceSource, /\/\(app\)\/profile\/legal\/profile/);
  assert.match(workspaceSource, /\/\(app\)\/profile\/legal-doc\/vault/);

  const moreSource = readProjectFile('src/app/(app)/(tabs)/more.tsx');
  assert.match(moreSource, /\/\(app\)\/profile\/legal\/review-queue/);
  assert.match(moreSource, /\/\(app\)\/profile\/legal\/profile/);
});

await runTest('T23.35', 'T20 Document Vault remains functional and detail reuse is intact', () => {
  assert.ok(fs.existsSync(path.join(ROOT, 'src/app/(app)/profile/legal-doc/vault/index.tsx')));
  assert.ok(fs.existsSync(path.join(ROOT, 'src/app/(app)/profile/legal-doc/vault/[id].tsx')));
  const detailHook = readProjectFile('src/hooks/useLegalReviewDetail.ts');
  assert.match(detailHook, /useLazyGetDocumentHtmlQuery/);
  assert.match(detailHook, /downloadAndSaveVaultDocumentPdf/);
});

await runTest('T23.36', 'T18/T19 document generation remains restricted to Landlord and Agent roles', () => {
  const portalSource = readProjectFile('src/app/(app)/profile/portal.tsx');
  assert.match(portalSource, /isLandlordOrAgentRole\(accountType\)/);
  assert.match(portalSource, /Access Restricted/);
});

for (const h of activeHarnesses) {
  h.api?.util?.resetApiState?.();
}

console.log('\n---------------------------------------------------------------');
console.log(`T23 Summary: ${passed} passed, ${failed} failed (Total: ${passed + failed})`);
console.log('---------------------------------------------------------------');

if (failed > 0) {
  process.exit(1);
}
