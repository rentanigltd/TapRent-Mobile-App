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

const typesSrc = readFile('src/types/documents.ts');
const urlsSrc = readFile('src/services/documents/urlsAndValidation.ts');
const normalizersSrc = readFile('src/services/documents/normalizers.ts');
const pdfClientSrc = readFile('src/services/documents/pdfClient.ts');
const documentsApiSrc = readFile('src/services/documentsApi.ts');
const authApiSrc = readFile('src/services/authApi.ts');
const userApiSrc = readFile('src/services/userApi.ts');
const authStorageSrc = readFile('src/utils/authStorage.ts');
const vaultUtilSrc = readFile('src/utils/documentVault.ts');
const useVaultHookSrc = readFile('src/hooks/useDocumentVault.ts');
const useDetailHookSrc = readFile('src/hooks/useDocumentDetail.ts');
const vaultListSrc = readFile('src/components/porter/DocumentVaultList.tsx');
const vaultScreenSrc = readFile('src/app/(app)/profile/legal-doc/vault/index.tsx');
const detailScreenSrc = readFile('src/app/(app)/profile/legal-doc/vault/[id].tsx');
const statusBadgeSrc = readFile('src/components/portal/document-vault/DocumentStatusBadge.tsx');
const filterBarSrc = readFile('src/components/portal/document-vault/DocumentVaultFilterBar.tsx');
const vaultCardSrc = readFile('src/components/portal/document-vault/DocumentVaultCard.tsx');
const paginationFooterSrc = readFile('src/components/portal/document-vault/DocumentVaultPaginationFooter.tsx');
const detailOverviewSrc = readFile('src/components/portal/document-vault/DocumentDetailOverviewCard.tsx');
const detailPartiesSrc = readFile('src/components/portal/document-vault/DocumentDetailPartiesCard.tsx');
const detailActionsSrc = readFile('src/components/portal/document-vault/DocumentDetailActionsCard.tsx');
const htmlPreviewModalSrc = readFile('src/components/portal/document-vault/DocumentHtmlPreviewModal.tsx');
const portalSrc = readFile('src/app/(app)/profile/portal.tsx');
const porterSrc = readFile('src/app/(app)/profile/porter.tsx');
const rentReceiptScreenSrc = readFile('src/app/(app)/profile/legal-doc/rent-receipt.tsx');
const inventoryScreenSrc = readFile('src/app/(app)/profile/legal-doc/property-inventory.tsx');
const pendingDocScreenSrc = readFile('src/app/(app)/profile/legal-doc/[id].tsx');

// Load executable pure logic from urlsAndValidation.ts and documentVault.ts using TypeScript transpilation
function loadVaultRuntimeHelpers() {
  const urlsPureTs = urlsSrc.replace(/import\s+[\s\S]*?from\s+['"][^'"]+['"];?/g, '');
  const urlsJs = ts.transpileModule(urlsPureTs, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;

  const vaultPureTs = vaultUtilSrc
    .replace(/import\s+[\s\S]*?from\s+['"][^'"]+['"];?/g, '')
    .replace(/export\s+async\s+function\s+downloadAndSaveVaultDocumentPdf[\s\S]*$/g, '');
  const vaultJs = ts.transpileModule(vaultPureTs, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;

  const exportsObj = {};
  const moduleObj = { exports: exportsObj };
  const fn = new Function('exports', 'module', `${urlsJs}\n${vaultJs}`);
  fn(exportsObj, moduleObj);
  return moduleObj.exports;
}

const helpers = loadVaultRuntimeHelpers();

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

// T20.1 — Vault list loads real documents from GET /documents
runTest('T20.1', 'Vault list loads real documents from GET /documents and removes fake pending placeholder', () => {
  assert.match(useVaultHookSrc, /useListDocumentsQuery\(queryParams/);
  assert.match(vaultListSrc, /useDocumentVault\(/);
  assert.match(vaultListSrc, /DocumentVaultCard/);
  assert.doesNotMatch(vaultListSrc, /Document Vault persistence pending backend synchronization/);

  const page1Docs = [
    {
      id: 'doc-001',
      document_type: 'rent_receipt',
      document_number: 'DOC-2026-RCP-0001',
      title: 'Rent Payment Receipt - Jane Doe',
      issuer_id: 'usr-landlord-1',
      recipient_id: 'usr-tenant-1',
      status: 'issued',
      created_at: '2026-11-09T10:00:00Z',
    },
    {
      id: 'doc-002',
      document_type: 'property_inventory',
      document_number: 'DOC-2026-INV-0001',
      title: 'Property Inventory Checklist',
      issuer_id: 'usr-landlord-1',
      recipient_id: 'usr-tenant-1',
      status: 'issued',
      created_at: '2026-11-10T10:00:00Z',
    },
  ];
  const merged = helpers.mergeVaultDocumentPages([], page1Docs, 1);
  assert.equal(merged.length, 2);
  assert.equal(merged[0].id, 'doc-001');
  assert.equal(merged[1].document_number, 'DOC-2026-INV-0001');
});

// T20.2 — Vault list handles empty data.documents: []
runTest('T20.2', 'Vault list handles empty data.documents: [] cleanly', () => {
  const merged = helpers.mergeVaultDocumentPages([], [], 1);
  assert.deepEqual(merged, []);
  assert.match(vaultListSrc, /No Vaulted Documents Yet/);
  assert.match(vaultListSrc, /No Matching Documents/);
});

// T20.3 — Vault list handles backend error and retry
runTest('T20.3', 'Vault list handles backend error and exposes retryVault action', () => {
  assert.match(useVaultHookSrc, /extractDocumentVaultErrorMessage/);
  assert.match(useVaultHookSrc, /const retryVault = useCallback/);
  assert.match(vaultListSrc, /Unable to Load Vault/);
  assert.match(vaultListSrc, /onPress=\{retryVault\}/);
});

// T20.4 — Vault list supports pagination using documented pagination fields
runTest('T20.4', 'Vault list supports pagination using current_page, has_next, total_pages, total_records without duplicates', () => {
  const page1 = [
    { id: 'doc-1', document_type: 'rent_receipt', document_number: 'R-1', title: 'R1', issuer_id: 'u1', recipient_id: 'u2', status: 'issued', created_at: '2026-01-01' },
    { id: 'doc-2', document_type: 'property_inventory', document_number: 'I-1', title: 'I1', issuer_id: 'u1', recipient_id: 'u2', status: 'issued', created_at: '2026-01-02' },
  ];
  const page2 = [
    { id: 'doc-2', document_type: 'property_inventory', document_number: 'I-1-updated', title: 'I1 Updated', issuer_id: 'u1', recipient_id: 'u2', status: 'issued', created_at: '2026-01-02' },
    { id: 'doc-3', document_type: 'notice_to_quit', document_number: 'Q-1', title: 'Q1', issuer_id: 'u1', recipient_id: 'u2', status: 'pending_legal_review', created_at: '2026-01-03' },
  ];
  const afterPage1 = helpers.mergeVaultDocumentPages([], page1, 1);
  const afterPage2 = helpers.mergeVaultDocumentPages(afterPage1, page2, 2);
  assert.equal(afterPage2.length, 3);
  assert.equal(afterPage2[1].document_number, 'I-1-updated');
  assert.equal(afterPage2[2].id, 'doc-3');

  assert.match(paginationFooterSrc, /pagination\.has_next/);
  assert.match(paginationFooterSrc, /pagination\.total_records/);
  assert.match(paginationFooterSrc, /pagination\.total_pages/);
  assert.match(paginationFooterSrc, /pagination\.current_page/);
});

// T20.5 — Vault list supports documented document_type filter and tenancy_id filter
runTest('T20.5', 'Vault list supports documented document_type and tenancy_id query parameters', () => {
  assert.equal(helpers.buildListDocumentsUrl(), '/documents');
  assert.equal(
    helpers.buildListDocumentsUrl({ document_type: 'rent_receipt', page: 1, limit: 20 }),
    '/documents?document_type=rent_receipt&page=1&limit=20'
  );
  assert.equal(
    helpers.buildListDocumentsUrl({
      document_type: 'notice_to_quit',
      tenancy_id: 'ten-999',
      page: 2,
      limit: 10,
    }),
    '/documents?document_type=notice_to_quit&tenancy_id=ten-999&page=2&limit=10'
  );
  assert.match(urlsSrc, /searchParams\.set\('tenancy_id',\s*params\.tenancy_id\.trim\(\)\)/);
  assert.match(typesSrc, /tenancy_id\?:\s*string/);
});

// T20.6 — Selecting a document navigates/opens detail view with real id
runTest('T20.6', 'Selecting a document navigates to detail view with real backend id', () => {
  assert.match(
    useVaultHookSrc,
    /router\.push\(`\/\(app\)\/profile\/legal-doc\/vault\/\$\{encodeURIComponent\(trimmedId\)\}`/
  );
  assert.match(vaultCardSrc, /onPress=\{\(\)\s*=>\s*onPress\(document\.id\)\}/);
});

// T20.7 — Document detail calls GET /documents/:id
runTest('T20.7', 'Document detail calls GET /documents/:id via useGetDocumentByIdQuery', () => {
  assert.match(useDetailHookSrc, /useGetDocumentByIdQuery\(normalizedDocumentId/);
  assert.match(detailScreenSrc, /useDocumentDetail\(id\)/);
});

// T20.8 — Document detail renders rent_receipt, property_inventory, and legal notice records safely
runTest('T20.8', 'Document detail renders rent_receipt, property_inventory, and legal notice records safely', () => {
  const receiptRows = helpers.extractDocumentContentSummaryRows({
    id: 'r1',
    document_type: 'rent_receipt',
    content: {
      receipt_number: 'DOC-2026-RCP-0001',
      tenant_name: 'Adaobi Nwosu',
      amount_paid: 2500000,
      currency: 'NGN',
      payment_method: 'bank_transfer',
      period_start: '2026-01-01',
      period_end: '2026-12-31',
    },
  });
  assert.ok(receiptRows.some((r) => r.key === 'amount_paid' && r.value.includes('2,500,000.00')));
  assert.ok(receiptRows.some((r) => r.key === 'payment_method' && r.value === 'Bank Transfer'));

  const inventoryRows = helpers.extractDocumentContentSummaryRows({
    id: 'i1',
    document_type: 'property_inventory',
    content: {
      inspection_type: 'move_in',
      inspection_date: '2026-11-10',
      is_blank_template: false,
      property_address: '12 Admiralty Way, Lekki',
    },
  });
  assert.ok(inventoryRows.some((r) => r.key === 'inspection_type' && r.value === 'Move In'));
  assert.ok(inventoryRows.some((r) => r.key === 'is_blank_template' && r.value === 'Tenancy-Linked Checklist'));

  const noticeRows = helpers.extractDocumentContentSummaryRows({
    id: 'n1',
    document_type: 'notice_to_quit',
    content: {
      notice_number: 'DOC-2026-QUIT-0002',
      notice_period: '6 Months Notice in Advance',
      expiry_date: '06 May 2027',
      statutory_ref: 'Section 13 of the Lagos State Tenancy Law 2011',
      is_legally_stamped: false,
    },
  });
  assert.ok(noticeRows.some((r) => r.key === 'notice_period' && r.value === '6 Months Notice in Advance'));
  assert.ok(noticeRows.some((r) => r.key === 'is_legally_stamped' && r.value === 'Not Yet Stamped'));
});

// T20.9 — Document detail handles empty recipient_id for manual/offline documents
runTest('T20.9', 'Document detail handles empty recipient_id ("") for manual/offline documents cleanly', () => {
  const offlineRecipient = helpers.resolveRecipientDisplay({
    id: 'doc-offline-1',
    recipient_id: '',
    content: {
      tenant_name: 'Chief Emeka Okafor',
    },
  });
  assert.equal(offlineRecipient.hasPlatformRecipientId, false);
  assert.equal(offlineRecipient.recipientIdText, 'Not linked (Offline / Manual)');
  assert.equal(offlineRecipient.recipientNameText, 'Chief Emeka Okafor');

  const linkedRecipient = helpers.resolveRecipientDisplay({
    id: 'doc-linked-1',
    recipient_id: 'usr_tenant_88',
    content: {
      tenant_name: 'Jane Doe',
    },
  });
  assert.equal(linkedRecipient.hasPlatformRecipientId, true);
  assert.equal(linkedRecipient.recipientIdText, 'usr_tenant_88');
});

// T20.10 — Document detail handles pending_legal_review and changes_requested statuses accurately
runTest('T20.10', 'Document detail handles pending_legal_review and changes_requested statuses accurately without marking them issued', () => {
  const pendingMeta = helpers.getDocumentStatusMeta('pending_legal_review');
  assert.equal(pendingMeta.label, 'Pending Legal Review');
  assert.equal(pendingMeta.isOfficial, false);
  assert.equal(pendingMeta.isPendingReview, true);
  assert.equal(pendingMeta.tone, 'warning');
  assert.match(pendingMeta.summary, /Not yet issued/i);

  const changesMeta = helpers.getDocumentStatusMeta('changes_requested');
  assert.equal(changesMeta.label, 'Changes Requested');
  assert.equal(changesMeta.isOfficial, false);
  assert.equal(changesMeta.requiresChanges, true);
  assert.equal(changesMeta.tone, 'danger');

  const issuedMeta = helpers.getDocumentStatusMeta('issued');
  assert.equal(issuedMeta.label, 'Issued');
  assert.equal(issuedMeta.isOfficial, true);
  assert.equal(issuedMeta.tone, 'success');
});

// T20.11 — Document detail handles 404/not-found and unauthorized errors
runTest('T20.11', 'Document detail handles 404/not-found and 401/403 unauthorized errors', () => {
  assert.match(useDetailHookSrc, /const isNotFoundError = detailStatusCode === 404/);
  assert.match(useDetailHookSrc, /const isForbiddenError = detailStatusCode === 403 \|\| detailStatusCode === 401/);
  assert.match(detailScreenSrc, /Access Restricted/);
  assert.match(detailScreenSrc, /Document Not Found/);
});

// T20.12 — HTML preview calls GET /documents/:id/html
runTest('T20.12', 'HTML preview calls GET /documents/:id/html via useLazyGetDocumentHtmlQuery', () => {
  assert.match(useDetailHookSrc, /useLazyGetDocumentHtmlQuery/);
  assert.match(useDetailHookSrc, /triggerGetDocumentHtml\(normalizedDocumentId,\s*false\)\.unwrap\(\)/);
});

// T20.13 — HTML preview renders raw HTML safely without executing scripts or navigating externally
runTest('T20.13', 'HTML preview sanitizes raw HTML, strips scripts/handlers, disables WebView JS, and blocks external navigation', () => {
  const maliciousHtml = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta http-equiv="refresh" content="0;url=https://evil.example.com">
        <script>window.stealToken && window.stealToken();</script>
      </head>
      <body onload="alert(1)">
        <div class="screen-toolbar">
          <a href="/api/v1/documents/123/pdf">Download Official PDF</a>
          <button onclick="window.print()">Print Document</button>
        </div>
        <iframe src="https://evil.example.com/frame"></iframe>
        <a href="javascript:alert('xss')">Click me</a>
        <div class="notice-container"><h1>STATUTORY NOTICE TO QUIT</h1></div>
      </body>
    </html>
  `;
  const validation = helpers.validateHtmlPreviewResponse(maliciousHtml);
  assert.equal(validation.valid, true);
  assert.doesNotMatch(validation.sanitizedHtml, /<script/i);
  assert.doesNotMatch(validation.sanitizedHtml, /<iframe/i);
  assert.doesNotMatch(validation.sanitizedHtml, /http-equiv\s*=\s*["']?refresh/i);
  assert.doesNotMatch(validation.sanitizedHtml, /onload=/i);
  assert.doesNotMatch(validation.sanitizedHtml, /onclick=/i);
  assert.doesNotMatch(validation.sanitizedHtml, /javascript:/i);
  assert.match(validation.sanitizedHtml, /\.screen-toolbar\s*\{\s*display:\s*none\s*!important;\s*\}/);
  assert.match(validation.sanitizedHtml, /STATUTORY NOTICE TO QUIT/);

  // Navigation guard checks
  assert.equal(helpers.isAllowedPreviewNavigationUrl('about:blank'), true);
  assert.equal(helpers.isAllowedPreviewNavigationUrl('about:srcdoc'), true);
  assert.equal(helpers.isAllowedPreviewNavigationUrl('https://evil.example.com'), false);
  assert.equal(helpers.isAllowedPreviewNavigationUrl('http://localhost:8080/api/v1/documents/1/pdf'), false);
  assert.equal(helpers.isAllowedPreviewNavigationUrl('javascript:alert(1)'), false);
  assert.equal(helpers.isAllowedPreviewNavigationUrl('file:///etc/passwd'), false);

  // WebView props check
  assert.match(htmlPreviewModalSrc, /javaScriptEnabled=\{false\}/);
  assert.match(htmlPreviewModalSrc, /originWhitelist=\{\['about:blank',\s*'about:srcdoc'\]\}/);
  assert.match(htmlPreviewModalSrc, /onShouldStartLoadWithRequest/);
});

// T20.14 — HTML preview handles empty or error HTML responses without fabricating preview content
runTest('T20.14', 'HTML preview rejects empty or JSON-error responses and never fabricates HTML from metadata', () => {
  const emptyCheck = helpers.validateHtmlPreviewResponse('   ');
  assert.equal(emptyCheck.valid, false);
  assert.match(emptyCheck.errorMessage, /empty HTML preview/i);

  const jsonErrorCheck = helpers.validateHtmlPreviewResponse(
    JSON.stringify({ success: false, error: 'Document HTML template not available' })
  );
  assert.equal(jsonErrorCheck.valid, false);
  assert.equal(jsonErrorCheck.errorMessage, 'Document HTML template not available');
});

// T20.15 — PDF download calls GET /documents/:id/pdf with authentication
runTest('T20.15', 'PDF download calls GET /documents/:id/pdf via authenticated fetchDocumentPdfBinary helper', () => {
  assert.match(vaultUtilSrc, /fetchDocumentPdfBinary\(\s*trimmedId/);
  assert.match(pdfClientSrc, /buildDocumentPdfUrl\(/);
  assert.match(pdfClientSrc, /Bearer \$\{/);
  assert.equal(helpers.buildDocumentPdfUrl('doc-abc-123'), '/documents/doc-abc-123/pdf');
});

// T20.16 — PDF download validates %PDF- signature before saving/sharing
runTest('T20.16', 'PDF download validates %PDF- signature before writing file to disk', () => {
  assert.match(vaultUtilSrc, /if\s*\(!hasValidPdfSignature\(binaryResult\.bytes\)\)/);
  assert.equal(
    helpers.buildVaultDocumentPdfFilename('c106ba8f-03f1', 'DOC-2026-QUIT-0002'),
    'TapRent-DOC-2026-QUIT-0002.pdf'
  );
  assert.equal(
    helpers.buildVaultDocumentPdfFilename('c106ba8f-03f1', ''),
    'TapRent-c106ba8f-03f1.pdf'
  );
});

// T20.17 — PDF download rejects empty or invalid binary responses
runTest('T20.17', 'PDF download rejects empty or non-PDF binary responses', () => {
  assert.match(
    vaultUtilSrc,
    /if\s*\(!\(binaryResult\.bytes instanceof Uint8Array\)\s*\|\|\s*binaryResult\.bytes\.byteLength === 0\)/
  );
  assert.match(vaultUtilSrc, /The downloaded file does not have a valid PDF header/);
});

// T20.18 — PDF binary bytes are not stored in Redux state
runTest('T20.18', 'PDF binary bytes are never stored in Redux state', () => {
  assert.doesNotMatch(useDetailHookSrc, /bytes:\s*Uint8Array/);
  assert.doesNotMatch(vaultUtilSrc, /bytes:\s*binaryResult\.bytes/);
  assert.match(vaultUtilSrc, /return\s*\{\s*fileUri:\s*targetFile\.uri,\s*fileName,\s*byteLength:\s*binaryResult\.byteLength,\s*contentType:\s*binaryResult\.contentType,?\s*\}/);
});

// T20.19 — Duplicate PDF download taps are prevented while downloading
runTest('T20.19', 'Duplicate PDF download taps are prevented while a download is in flight', () => {
  assert.match(useDetailHookSrc, /if\s*\(downloadInFlightRef\.current\s*\|\|\s*isDownloadingPdf\)\s*\{\s*return;\s*\}/);
  assert.match(detailActionsSrc, /disabled=\{isDownloadingPdf\}/);
});

// T20.20 — Missing/invalid document ID is rejected before detail, HTML or PDF calls
runTest('T20.20', 'Missing or invalid document ID is rejected before detail, HTML, or PDF calls', () => {
  assert.match(
    useDetailHookSrc,
    /const shouldSkipDetail = !isAuthenticated \|\| !token \|\| normalizedDocumentId\.length === 0/
  );
  assert.match(
    useDetailHookSrc,
    /if\s*\(!normalizedDocumentId \|\| shouldSkipDetail\)/
  );
  assert.match(
    vaultUtilSrc,
    /if\s*\(!trimmedId\)\s*\{\s*throw new Error\('Document ID is required before downloading a PDF\.'\);\s*\}/
  );
});

// T20.21 — Newly generated T18 rent receipt and T19 inventory invalidate and refresh Vault list
runTest('T20.21', 'T18 generateRentReceipt and T19 generatePropertyInventory invalidate Documents cache tags', () => {
  assert.match(documentsApiSrc, /generateRentReceipt:[\s\S]*?\{\s*type:\s*'Documents',\s*id:\s*'LIST'\s*\},\s*'Documents'/);
  assert.match(documentsApiSrc, /generatePropertyInventory:[\s\S]*?\{\s*type:\s*'Documents',\s*id:\s*'LIST'\s*\},\s*'Documents'/);
});

// T20.22 — Cross-account cache isolation prevents Account A documents from appearing for Account B
runTest('T20.22', 'Cross-account cache and session isolation across logout, login, role switch, and account restoration', () => {
  assert.match(authApiSrc, /login:[\s\S]*?invalidatesTags:\s*\[[^\]]*'Documents'[^\]]*\]/);
  assert.match(authApiSrc, /restoreAccount:[\s\S]*?invalidatesTags:\s*\[[^\]]*'Documents'[^\]]*\]/);
  assert.match(authApiSrc, /logout:[\s\S]*?invalidatesTags:\s*\[[^\]]*'Documents'[^\]]*\]/);
  assert.match(userApiSrc, /switchRole:[\s\S]*?invalidatesTags:\s*\[[^\]]*'Documents'[^\]]*\]/);
  assert.match(userApiSrc, /updateActiveRole:[\s\S]*?invalidatesTags:\s*\[[^\]]*'Documents'[^\]]*\]/);
  assert.match(authStorageSrc, /dispatch\(api\.util\.resetApiState\(\)\)/);
  assert.match(useVaultHookSrc, /if\s*\(activeSessionKeyRef\.current !== accountSessionKey\)/);
  assert.match(useDetailHookSrc, /if\s*\(activeContextKeyRef\.current !== contextKey\)/);
});

// T20.23 — Unknown future document_type and status values render fallback labels without crashing
runTest('T20.23', 'All documented and unknown future document_type and status values render safely', () => {
  const documentedTypes = [
    ['rent_receipt', 'Rent Payment Receipt'],
    ['property_inventory', 'Property Condition & Inventory Checklist'],
    ['residential_tenancy_agreement', 'Residential Tenancy Agreement'],
    ['tenancy_agreement', 'Residential Tenancy Agreement'],
    ['notice_to_quit', 'Statutory Notice to Quit'],
    ['notice_of_owners_intention', "Notice of Owner's Intention to Recover Possession"],
    ['final_notice_to_vacate', 'Final Notice to Vacate'],
    ['guarantor_form', 'Tenant Guarantor Form'],
  ];
  for (const [rawType, expectedLabel] of documentedTypes) {
    assert.equal(helpers.getDocumentTypeLabel(rawType), expectedLabel);
  }

  // Unknown future document_type
  const unknownTypeMeta = helpers.getDocumentTypeMeta('deed_of_sublease_addendum');
  assert.equal(unknownTypeMeta.label, 'Deed Of Sublease Addendum');
  assert.equal(unknownTypeMeta.category, 'general');

  // Unknown future status
  const unknownStatusMeta = helpers.getDocumentStatusMeta('archived_by_court');
  assert.equal(unknownStatusMeta.label, 'Archived By Court');
  assert.equal(unknownStatusMeta.isOfficial, false);
  assert.equal(unknownStatusMeta.tone, 'neutral');
});

// T20.24 — T18 rent receipt, T19 inventory, and pending templates remain intact
runTest('T20.24', 'T18 rent receipt, T19 property inventory, and pending legal document templates remain intact', () => {
  assert.match(portalSrc, /doc\.id === '2'/);
  assert.match(portalSrc, /\/\(app\)\/profile\/legal-doc\/rent-receipt/);
  assert.match(portalSrc, /doc\.id === '5'/);
  assert.match(portalSrc, /\/\(app\)\/profile\/legal-doc\/property-inventory/);
  assert.match(portalSrc, /\/\(app\)\/profile\/legal-doc\/vault/);
  assert.match(porterSrc, /<DocumentVaultList/);
  assert.ok(rentReceiptScreenSrc.length > 100);
  assert.ok(inventoryScreenSrc.length > 100);
  assert.ok(pendingDocScreenSrc.length > 100);
});

const failed = results.filter((r) => !r.passed);
console.log(`\nT20 Document Vault UI Test Summary: ${results.length - failed.length}/${results.length} passed.`);
if (failed.length > 0) {
  process.exit(1);
}
