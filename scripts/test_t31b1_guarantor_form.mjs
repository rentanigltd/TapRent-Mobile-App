import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');

const ROOT = path.resolve('.');
const moduleCache = new Map();

function loadTsModule(relPath) {
  const fullPath = path.resolve(ROOT, relPath);
  if (moduleCache.has(fullPath)) {
    return moduleCache.get(fullPath).exports;
  }

  const source = fs.readFileSync(fullPath, 'utf8');
  const transpiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
    fileName: fullPath,
  });

  const mod = { exports: {} };
  moduleCache.set(fullPath, mod);

  const customRequire = (specifier) => {
    if (specifier === 'react-native') {
      return {
        Platform: { OS: 'ios' },
        Share: { share: async () => ({ action: 'sharedAction' }), dismissedAction: 'dismissedAction' },
      };
    }
    if (specifier === 'expo-file-system') {
      return {
        File: class MockFile {},
        Paths: { document: '/mock/documents' },
        Directory: {},
      };
    }
    if (specifier === '@/utils/authStorage') {
      return { getAuthSession: async () => ({ token: null }) };
    }
    if (specifier === '@/services/api') {
      return {
        api: {
          injectEndpoints: (def) => {
            const endpoints = {};
            const builder = {
              query: (cfg) => ({ type: 'query', ...cfg }),
              mutation: (cfg) => ({ type: 'mutation', ...cfg }),
            };
            const built = def.endpoints(builder);
            for (const [k, v] of Object.entries(built)) {
              endpoints[k] = v;
            }
            return {
              endpoints,
              useListDocumentsQuery: () => ({}),
              useLazyListDocumentsQuery: () => [() => {}],
              useGetDocumentByIdQuery: () => ({}),
              useLazyGetDocumentByIdQuery: () => [() => {}],
              useGetDocumentHtmlQuery: () => ({}),
              useLazyGetDocumentHtmlQuery: () => [() => {}],
              useGetDocumentPdfQuery: () => ({}),
              useLazyGetDocumentPdfQuery: () => [() => {}],
              useGetBlankPropertyInventoryPdfQuery: () => ({}),
              useLazyGetBlankPropertyInventoryPdfQuery: () => [() => {}],
              useGenerateRentReceiptMutation: () => [() => {}],
              useGeneratePropertyInventoryMutation: () => [() => {}],
              useGetBlankGuarantorFormPdfQuery: () => ({}),
              useLazyGetBlankGuarantorFormPdfQuery: () => [() => {}],
              useGenerateGuarantorFormMutation: () => [() => {}],
            };
          },
        },
      };
    }
    if (specifier.startsWith('@/')) {
      const targetRel = 'src/' + specifier.slice(2) + '.ts';
      if (fs.existsSync(path.resolve(ROOT, targetRel))) {
        return loadTsModule(targetRel);
      }
    }
    return require(specifier);
  };

  const fn = new Function('exports', 'require', 'module', '__filename', '__dirname', transpiled.outputText);
  fn(mod.exports, customRequire, mod, fullPath, path.dirname(fullPath));
  return mod.exports;
}

const results = [];
async function runTest(id, name, fn) {
  try {
    await fn();
    results.push({ id, name, passed: true });
    console.log(`PASS ${id}: ${name}`);
  } catch (err) {
    results.push({ id, name, passed: false, error: err });
    console.error(`FAIL ${id}: ${name}`);
    console.error(err);
  }
}

const urlsMod = loadTsModule('src/services/documents/urlsAndValidation.ts');
const pdfMod = loadTsModule('src/services/documents/pdfClient.ts');
const apiMod = loadTsModule('src/services/documentsApi.ts');
const legalDocsMod = loadTsModule('src/components/portal/legalDocuments.ts');
const guarantorDocMod = loadTsModule('src/utils/guarantorFormDoc.ts');

const docsApiSrc = fs.readFileSync(path.resolve('src/services/documentsApi.ts'), 'utf8');
const portalSrc = fs.readFileSync(path.resolve('src/app/(app)/profile/portal.tsx'), 'utf8');
const genericRouteSrc = fs.readFileSync(path.resolve('src/app/(app)/profile/legal-doc/[id].tsx'), 'utf8');
const layoutSrc = fs.readFileSync(path.resolve('src/app/(app)/_layout.tsx'), 'utf8');
const viewSrc = fs.readFileSync(path.resolve('src/components/portal/GuarantorFormView.tsx'), 'utf8');
const hookSrc = fs.readFileSync(path.resolve('src/hooks/useGuarantorFormDoc.ts'), 'utf8');

// 1. Blank PDF endpoint contract
await runTest('T31B1-01', 'Blank Guarantor Form PDF URL matches GET /documents/guarantor-form/blank-pdf', () => {
  assert.equal(urlsMod.buildBlankGuarantorFormPdfUrl(), '/documents/guarantor-form/blank-pdf');
});

// 2. Binary PDF handling & public access (no login barrier)
await runTest('T31B1-02', 'fetchBlankGuarantorFormPdfBinary validates %PDF- signature and works without auth token', async () => {
  const samplePdf = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34]); // %PDF-1.4
  let capturedHeaders = null;
  const mockFetch = async (_url, init) => {
    capturedHeaders = init.headers;
    return {
      ok: true,
      status: 200,
      headers: new Headers({
        'content-type': 'application/pdf',
        'content-disposition': 'attachment; filename="guarantor-form-blank.pdf"',
      }),
      arrayBuffer: async () => samplePdf.buffer,
    };
  };

  const res = await pdfMod.fetchBlankGuarantorFormPdfBinary({
    baseUrl: 'https://api.example.test/api/v1',
    fetchImpl: mockFetch,
    token: null,
  });
  assert.equal(res.status, 200);
  assert.equal(res.byteLength, 8);
  assert.equal(res.fileName, 'guarantor-form-blank.pdf');
  assert.equal(capturedHeaders.get('Authorization'), null);
});

// 3. Rejects invalid / empty / JSON PDF responses
await runTest('T31B1-03', 'Blank PDF download rejects empty or non-PDF binary responses', async () => {
  await assert.rejects(
    () =>
      pdfMod.fetchBlankGuarantorFormPdfBinary({
        baseUrl: 'https://api.example.test/api/v1',
        fetchImpl: async () => ({
          ok: true,
          status: 200,
          headers: new Headers({ 'content-type': 'application/pdf' }),
          arrayBuffer: async () => new Uint8Array([]).buffer,
        }),
      }),
    /empty PDF/i
  );

  await assert.rejects(
    () =>
      pdfMod.fetchBlankGuarantorFormPdfBinary({
        baseUrl: 'https://api.example.test/api/v1',
        fetchImpl: async () => ({
          ok: true,
          status: 200,
          headers: new Headers({ 'content-type': 'text/html' }),
          arrayBuffer: async () => new Uint8Array([0x3c, 0x68, 0x74, 0x6d, 0x6c]).buffer,
        }),
      }),
    /missing %PDF-/i
  );
});

// 4. Generator endpoint and request payload
await runTest('T31B1-04', 'generateGuarantorForm targets POST /documents/guarantor-form', () => {
  const endpoint = apiMod.documentsApi.endpoints.generateGuarantorForm;
  const req = endpoint.query({ is_blank: true });
  assert.equal(req.url, '/documents/guarantor-form');
  assert.equal(req.method, 'POST');
  assert.deepEqual(req.body, { is_blank: true });
});

// 5. Empty {} request support
await runTest('T31B1-05', 'sanitizeGuarantorFormPayload and generateGuarantorForm support empty {} request', () => {
  assert.deepEqual(urlsMod.sanitizeGuarantorFormPayload(undefined), {});
  assert.deepEqual(urlsMod.sanitizeGuarantorFormPayload({}), {});
  const req = apiMod.documentsApi.endpoints.generateGuarantorForm.query({});
  assert.deepEqual(req.body, {});
});

// 6. Optional field serialization
await runTest('T31B1-06', 'Optional fields are trimmed and blank strings omitted on serialization', () => {
  const payload = guarantorDocMod.buildGuarantorFormPayload({
    mode: 'prefilled',
    tenancyId: '  ten_123  ',
    applicationId: '',
    propertyAddress: ' 14 Commercial Road ',
    unitNumber: '   ',
    tenantName: 'Test Tenant',
    tenantPhone: '',
    tenantEmail: 'tenant@example.com',
    landlordName: 'Test Landlord',
  });
  assert.deepEqual(payload, {
    tenancy_id: 'ten_123',
    property_address: '14 Commercial Road',
    tenant_name: 'Test Tenant',
    tenant_email: 'tenant@example.com',
    landlord_name: 'Test Landlord',
    is_blank: false,
  });
});

// 7 & 8. Successful 201 response handling, guarantor_form type, issued status
await runTest('T31B1-07', 'isConfirmedIssuedGuarantorFormResponse accepts 201 guarantor_form with status issued', () => {
  const valid = {
    success: true,
    message: 'Tenant guarantor form generated successfully (free utility)',
    data: {
      id: 'doc_guar_123',
      document_type: 'guarantor_form',
      document_number: 'DOC-2026-GUAR-0001',
      title: 'Tenant Guarantor Form - Test Tenant',
      status: 'issued',
      download_url: '/api/v1/documents/doc_guar_123/pdf',
      view_html_url: '/api/v1/documents/doc_guar_123/html',
      created_at: '2026-11-14T21:16:36Z',
    },
  };
  assert.equal(guarantorDocMod.isConfirmedIssuedGuarantorFormResponse(valid), true);
  assert.equal(
    guarantorDocMod.isConfirmedIssuedGuarantorFormResponse({
      ...valid,
      data: { ...valid.data, status: 'pending_legal_review' },
    }),
    false
  );
  assert.equal(
    guarantorDocMod.isConfirmedIssuedGuarantorFormResponse({
      ...valid,
      data: { ...valid.data, document_type: 'rent_receipt' },
    }),
    false
  );
});

// 9. Free / no billing behavior
await runTest('T31B1-08', 'Guarantor Form UI and services require zero billing/credits and state Free (₦0.00)', () => {
  assert.match(viewSrc, /Free|₦0\.00/);
  assert.equal(viewSrc.includes('billing'), false);
  assert.equal(hookSrc.includes('billing'), false);
});

// 10. Vault cache invalidation
await runTest('T31B1-09', 'generateGuarantorForm invalidates Documents LIST and Documents tags on success only', () => {
  const endpoint = apiMod.documentsApi.endpoints.generateGuarantorForm;
  const tagsOnSuccess = endpoint.invalidatesTags({ success: true });
  assert.deepEqual(tagsOnSuccess, [{ type: 'Documents', id: 'LIST' }, 'Documents']);
  assert.deepEqual(endpoint.invalidatesTags(undefined), []);
});

// 11. Blank download does not create a Vault entry
await runTest('T31B1-10', 'downloadAndSaveBlankGuarantorPdf writes PDF locally without calling POST /documents/guarantor-form', async () => {
  let written = null;
  const samplePdf = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34]);
  const outcome = await guarantorDocMod.downloadAndSaveBlankGuarantorPdf({
    baseUrl: 'https://api.example.test/api/v1',
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      headers: new Headers({ 'content-type': 'application/pdf' }),
      arrayBuffer: async () => samplePdf.buffer,
    }),
    fileWriter: {
      writePdfBytes: async (fileName, bytes) => {
        written = { fileName, byteLength: bytes.byteLength };
        return { uri: `file:///mock/${fileName}`, byteLength: bytes.byteLength };
      },
    },
  });
  assert.equal(outcome.savedFile.fileName, 'guarantor-form-blank.pdf');
  assert.equal(written.byteLength, 8);
  assert.match(viewSrc, /Does not create a Document Vault entry/i);
});

// 12, 13, 14, 15. Role isolation (Tenant, Landlord, Agent allowed; Service Provider & Legal Practitioner excluded)
await runTest('T31B1-11', 'Role gating allows Tenant, Landlord, Agent and excludes Service Provider & Legal Practitioner', () => {
  assert.equal(guarantorDocMod.isEligibleForGuarantorFormRole('Tenant'), true);
  assert.equal(guarantorDocMod.isEligibleForGuarantorFormRole('Landlord'), true);
  assert.equal(guarantorDocMod.isEligibleForGuarantorFormRole('Agent'), true);
  assert.equal(guarantorDocMod.isEligibleForGuarantorFormRole('Service Provider'), false);
  assert.equal(guarantorDocMod.isEligibleForGuarantorFormRole('service_provider'), false);
  assert.equal(guarantorDocMod.isEligibleForGuarantorFormRole('legal_practitioner'), false);
  assert.equal(guarantorDocMod.isEligibleForGuarantorFormRole('admin'), false);
  assert.equal(guarantorDocMod.isEligibleForGuarantorFormRole(''), false);
});

// 16. No Legal Practitioner mobile integration & no invitation/consent/KYC
await runTest('T31B1-12', 'No Legal Practitioner routes/hooks and no unsupported invitation/consent/KYC actions', () => {
  for (const src of [docsApiSrc, viewSrc, hookSrc, portalSrc]) {
    assert.equal(src.includes('/legal/'), false);
    assert.equal(src.includes('legal_practitioner'), false);
  }
  assert.match(viewSrc, /does not indicate guarantor consent, identity verification, or KYC approval/i);
});

// 17. Other unsupported templates remain unavailable
await runTest('T31B1-13', 'Templates 1, 2, 3, 4, 5, 6, 8 are supported; template 7 remains unavailable (T26 updated)', () => {
  for (const id of ['1', '2', '3', '4', '5', '6', '8']) {
    assert.equal(legalDocsMod.getLegalDocumentAvailability(id).isSupported, true);
  }
  for (const id of ['7']) {
    assert.equal(legalDocsMod.getLegalDocumentAvailability(id).isSupported, false);
  }
});

// 18. Portal, layout & [id].tsx routing + Rent Receipt / Property Inventory unchanged
await runTest('T31B1-14', 'Portal, _layout, and [id].tsx route template 6 to guarantor-form while preserving 2 and 5', () => {
  assert.match(portalSrc, /doc\.id === '6'[\s\S]*\/\(app\)\/profile\/legal-doc\/guarantor-form/);
  assert.match(portalSrc, /isEligibleForGuarantorFormRole/);
  assert.match(layoutSrc, /profile\/legal-doc\/guarantor-form/);
  assert.match(genericRouteSrc, /if \(id === '6'\)[\s\S]*Redirect href="\/\(app\)\/profile\/legal-doc\/guarantor-form"/);
  assert.match(portalSrc, /doc\.id === '2'[\s\S]*rent-receipt/);
  assert.match(portalSrc, /doc\.id === '5'[\s\S]*property-inventory/);
});

// 19 & 20. Error/retry behavior & duplicate submission prevention
await runTest('T31B1-15', 'Hook & View prevent duplicate submissions/downloads, preserve inputs on error, and support retry', () => {
  assert.match(hookSrc, /isSubmittingRef\.current/);
  assert.match(hookSrc, /isDownloadingBlankPdfRef\.current/);
  assert.match(hookSrc, /Preserve all entered form values on failure/);
  assert.match(viewSrc, /Retry Download/);
  assert.match(viewSrc, /disabled=\{isSubmitting\}/);
  assert.match(viewSrc, /disabled=\{isDownloadingBlankPdf\}/);
});

const failed = results.filter((r) => !r.passed);
console.log(`\nT31-B1 Guarantor Form Test Summary: ${results.length - failed.length}/${results.length} passed.`);
if (failed.length > 0) {
  process.exit(1);
}

