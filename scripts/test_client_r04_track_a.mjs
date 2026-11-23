import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

function loadTsModule(relPath, stripAfterRegex) {
  const fullPath = path.resolve(ROOT, relPath);
  let source = fs.readFileSync(fullPath, 'utf8');
  source = source.replace(/import\s+[\s\S]*?from\s+['"][^'"]+['"];?/g, '');
  if (stripAfterRegex) {
    source = source.replace(stripAfterRegex, '');
  }
  const transpiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
    fileName: fullPath,
  });
  const mod = { exports: {} };
  const fn = new Function('exports', 'require', 'module', '__filename', '__dirname', transpiled.outputText);
  fn(mod.exports, require, mod, fullPath, path.dirname(fullPath));
  return mod.exports;
}

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`  PASS  ${name}`);
    passed++;
  } catch (err) {
    console.error(`  FAIL  ${name}`);
    console.error(`        ${err.message}`);
    failed++;
  }
}

console.log('\n=== RENTA MOBILE — CLIENT-R04 TRACK A Automated Verification ===\n');

const legalDocsMod = loadTsModule('src/components/portal/legalDocuments.ts');
const vaultMod = loadTsModule(
  'src/utils/documentVault.ts',
  /export\s+async\s+function\s+downloadAndSaveVaultDocumentPdf[\s\S]*$/g
);

const rentReceiptFormSrc = read('src/components/portal/RentReceiptFormView.tsx');
const rentReceiptPreviewSrc = read('src/components/portal/rent-receipt/RentReceiptPreviewModal.tsx');
const rentReceiptStateSrc = read('src/components/portal/rent-receipt/RentReceiptStateViews.tsx');
const useRentReceiptSrc = read('src/hooks/useRentReceipt.ts');
const propInvStateSrc = read('src/components/portal/property-inventory/PropertyInventoryStateViews.tsx');
const htmlPreviewModalSrc = read('src/components/portal/document-vault/DocumentHtmlPreviewModal.tsx');
const noticeToQuitViewSrc = read('src/components/portal/notices/NoticeToQuitFormView.tsx');

// ---------------------------------------------------------------------------
// Track A-1: Rent Receipt Pre-Issue Preview & Document Vault Navigation
// ---------------------------------------------------------------------------
console.log('Track A-1: Rent Receipt Pre-Issue Preview & Vault Navigation');

test('A-1.1: Preview opens after validateBeforePreview() without calling POST /documents/rent-receipt', () => {
  assert.match(useRentReceiptSrc, /const validateBeforePreview = useCallback/);
  assert.match(rentReceiptFormSrc, /onPress=\{handleOpenPreview\}/);
  assert.match(rentReceiptFormSrc, /if \(validateBeforePreview\(\)\) \{\s*setPreviewVisible\(true\);\s*\}/);
  assert.match(rentReceiptFormSrc, /Preview & Issue Receipt/);
});

test('A-1.2: Preview modal clearly labels draft state, shows actual inputs, and provides Edit Details & Confirm & Issue Receipt', () => {
  assert.match(rentReceiptPreviewSrc, /Pre-Issue Receipt Preview/);
  assert.match(rentReceiptPreviewSrc, /DRAFT/);
  assert.match(rentReceiptPreviewSrc, /not an official receipt or server PDF yet/);
  assert.match(rentReceiptPreviewSrc, /Edit Details/);
  assert.match(rentReceiptPreviewSrc, /Confirm & Issue Receipt/);
});

test('A-1.3: Confirm submits once with pending guard, preserves inputs on failure, and exposes View in Document Vault on success', () => {
  assert.match(rentReceiptFormSrc, /if \(isSubmitting\) return;/);
  assert.match(rentReceiptFormSrc, /const succeeded = await handleSubmit\(\);/);
  assert.match(useRentReceiptSrc, /isSubmittingRef\.current \|\| isSubmittingMutation/);
  assert.match(rentReceiptStateSrc, /View in Document Vault/);
  assert.match(rentReceiptStateSrc, /resolveDocumentVaultRoute\(issuedDocument\?\.id\)/);
});

test('A-1.4: resolveDocumentVaultRoute routes to real detail ID when present and safely falls back to Vault list when missing', () => {
  assert.deepEqual(vaultMod.resolveDocumentVaultRoute('doc-real-123'), {
    pathname: '/(app)/profile/legal-doc/vault/[id]',
    params: { id: 'doc-real-123' },
  });
  assert.deepEqual(vaultMod.resolveDocumentVaultRoute(''), {
    pathname: '/(app)/profile/legal-doc/vault',
  });
  assert.deepEqual(vaultMod.resolveDocumentVaultRoute(null), {
    pathname: '/(app)/profile/legal-doc/vault',
  });
  assert.deepEqual(vaultMod.resolveDocumentVaultRoute('   '), {
    pathname: '/(app)/profile/legal-doc/vault',
  });
});

// ---------------------------------------------------------------------------
// Track A-2: Property Inventory Responsive HTML Preview & Vault Navigation
// ---------------------------------------------------------------------------
console.log('\nTrack A-2: Property Inventory Responsive HTML Preview & Vault Navigation');

test('A-2.1: sanitizeDocumentHtmlForPreview removes overflow-x: hidden clipping and wraps tables in horizontal scroll container', () => {
  const sampleHtml = '<html><head><title>Inventory</title></head><body><table><tr><td>Living Room</td><td>Good</td></tr></table></body></html>';
  const result = vaultMod.sanitizeDocumentHtmlForPreview(sampleHtml);
  assert.doesNotMatch(result, /overflow-x:\s*hidden/);
  assert.match(result, /overflow-x:\s*auto/);
  assert.match(result, /<div class="taprent-table-scroll"><table/);
  assert.match(result, /<\/table><\/div>/);
  assert.match(result, /maximum-scale=4\.0/);
});

test('A-2.2: HTML sanitization security safeguards remain intact (strips script, iframe, inline handlers, javascript:)', () => {
  const malicious = '<html><body><script>alert(1)</script><iframe src="https://evil.test"></iframe><a href="javascript:alert(2)" onclick="steal()">Click</a><table><tr><td>Safe</td></tr></table></body></html>';
  const sanitized = vaultMod.sanitizeDocumentHtmlForPreview(malicious);
  assert.doesNotMatch(sanitized, /<script/i);
  assert.doesNotMatch(sanitized, /<iframe/i);
  assert.doesNotMatch(sanitized, /onclick=/i);
  assert.doesNotMatch(sanitized, /javascript:/i);
  assert.match(sanitized, /Safe/);
});

test('A-2.3: DocumentHtmlPreviewModal preserves WebView security boundaries while enabling zoom and horizontal/nested scroll', () => {
  assert.match(htmlPreviewModalSrc, /javaScriptEnabled=\{false\}/);
  assert.match(htmlPreviewModalSrc, /domStorageEnabled=\{false\}/);
  assert.match(htmlPreviewModalSrc, /allowFileAccess=\{false\}/);
  assert.match(htmlPreviewModalSrc, /scalesPageToFit/);
  assert.match(htmlPreviewModalSrc, /nestedScrollEnabled/);
  assert.match(htmlPreviewModalSrc, /showsHorizontalScrollIndicator/);
});

test('A-2.4: PropertyInventorySuccessView exposes View in Document Vault using safe route resolver', () => {
  assert.match(propInvStateSrc, /View in Document Vault/);
  assert.match(propInvStateSrc, /resolveDocumentVaultRoute\(issuedDocument\?\.id\)/);
});

// ---------------------------------------------------------------------------
// Track A-3: Legal Notice Card Labels Only
// ---------------------------------------------------------------------------
console.log('\nTrack A-3: Legal Notice Card Labels');

test('A-3.1: Card 3 exact title is "Initial Notice to Quit" with no hardcoded "7-Day"', () => {
  const card3 = legalDocsMod.LEGAL_DOCUMENTS.find((d) => d.id === '3');
  assert.ok(card3);
  assert.equal(card3.title, 'Initial Notice to Quit');
  assert.doesNotMatch(card3.title, /7-Day/i);
  assert.doesNotMatch(noticeToQuitViewSrc, /7-Day Notice to Quit/i);
});

test('A-3.2: Card 4 exact title is "Notice of Owner\'s Intention to Recover Possession" with no hardcoded "30-Day"', () => {
  const card4 = legalDocsMod.LEGAL_DOCUMENTS.find((d) => d.id === '4');
  assert.ok(card4);
  assert.equal(card4.title, "Notice of Owner's Intention to Recover Possession");
  assert.doesNotMatch(card4.title, /30-Day/i);
});

test('A-3.3: Supported cards 2, 5, 6 remain supported and Card 7 / unknown IDs remain unavailable', () => {
  for (const id of ['2', '5', '6']) {
    assert.equal(legalDocsMod.getLegalDocumentAvailability(id).isSupported, true);
  }
  assert.equal(legalDocsMod.getLegalDocumentAvailability('7').isSupported, false);
  assert.equal(legalDocsMod.getLegalDocumentAvailability('unknown-id').isSupported, false);
});

console.log(`\n=== Summary: ${passed} passed, ${failed} failed ===\n`);
if (failed > 0) process.exit(1);

