import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');

function loadTsModule(relPath) {
  const fullPath = path.resolve(relPath);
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
  const fn = new Function('exports', 'require', 'module', '__filename', '__dirname', transpiled.outputText);
  fn(mod.exports, require, mod, fullPath, path.dirname(fullPath));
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

const legalDocsMod = loadTsModule('src/components/portal/legalDocuments.ts');
const portalSrc = fs.readFileSync(path.resolve('src/app/(app)/profile/portal.tsx'), 'utf8');
const genericRouteSrc = fs.readFileSync(path.resolve('src/app/(app)/profile/legal-doc/[id].tsx'), 'utf8');

// Group A — Availability Classification
await runTest('T33R01-01', 'LEGAL_DOCUMENTS retains all 8 legal document templates (ids 1 through 8)', () => {
  assert.equal(legalDocsMod.LEGAL_DOCUMENTS.length, 8);
  assert.deepEqual(
    legalDocsMod.LEGAL_DOCUMENTS.map((d) => d.id),
    ['1', '2', '3', '4', '5', '6', '7', '8']
  );
});

await runTest('T33R01-02', 'Tenancy Agreement (1), Rent Payment Receipt (2), Property Inventory (5), and Guarantor Form (6) are classified as supported', () => {
  for (const id of ['1', '2', '5', '6']) {
    const doc = legalDocsMod.LEGAL_DOCUMENTS.find((d) => d.id === id);
    assert.equal(doc.availability, 'supported');
    const info = legalDocsMod.getLegalDocumentAvailability(id);
    assert.equal(info.isSupported, true);
    assert.equal(info.status, 'supported');
    assert.equal(info.badgeLabel, null);
  }
});

await runTest('T33R01-03', 'Remaining four templates (3, 4, 7, 8) are classified as unavailable', () => {
  for (const id of ['3', '4', '7', '8']) {
    const doc = legalDocsMod.LEGAL_DOCUMENTS.find((d) => d.id === id);
    assert.equal(doc.availability, 'unavailable');
    const info = legalDocsMod.getLegalDocumentAvailability(id);
    assert.equal(info.isSupported, false);
    assert.equal(info.status, 'unavailable');
    assert.equal(info.badgeLabel, legalDocsMod.LEGAL_DOC_UNAVAILABLE_BADGE_LABEL);
    assert.equal(info.title, legalDocsMod.LEGAL_DOC_UNAVAILABLE_TITLE);
    assert.equal(info.message, legalDocsMod.LEGAL_DOC_UNAVAILABLE_MESSAGE);
  }
});

await runTest('T33R01-04', 'Unknown, empty, null, and undefined IDs safely resolve to unavailable', () => {
  for (const badId of ['999', '', '   ', null, undefined]) {
    const info = legalDocsMod.getLegalDocumentAvailability(badId);
    assert.equal(info.isSupported, false);
    assert.equal(info.status, 'unavailable');
    assert.ok(info.badgeLabel && info.badgeLabel.length > 0);
  }
});

await runTest('T33R01-05', 'Centralized unavailable copy constants are non-empty and consistent', () => {
  assert.equal(legalDocsMod.LEGAL_DOC_UNAVAILABLE_TITLE, 'Document generation unavailable');
  assert.ok(legalDocsMod.LEGAL_DOC_UNAVAILABLE_MESSAGE.includes('not yet supported'));
  assert.ok(legalDocsMod.LEGAL_DOC_UNAVAILABLE_BADGE_LABEL.includes('Unavailable'));
});

// Group B — Portal UI (portal.tsx)
await runTest('T33R01-06', 'Portal renders all 8 templates from LEGAL_DOCUMENTS using getLegalDocumentAvailability', () => {
  assert.match(portalSrc, /LEGAL_DOCUMENTS\.map\(/);
  assert.match(portalSrc, /getLegalDocumentAvailability\(doc\.id\)/);
});

await runTest('T33R01-07', 'Portal shows explicit non-color-only unavailable badge and status text before interaction', () => {
  assert.match(portalSrc, /availability\.badgeLabel/);
  assert.match(portalSrc, /unavailableStatusRow/);
  assert.match(portalSrc, /unavailableStatusText/);
  assert.match(portalSrc, /isSupported \? 'Open' : 'Unavailable'/);
  assert.match(portalSrc, /name="time-outline"/);
  assert.match(portalSrc, /isSupported \? 'create-outline' : 'information-circle-outline'/);
});

await runTest('T33R01-08', 'Portal associates unavailable status with document title for screen readers', () => {
  assert.match(portalSrc, /accessibilityRole="button"/);
  assert.match(portalSrc, /accessibilityLabel=\{/);
  assert.match(portalSrc, /\$\{doc\.title\}, \$\{doc\.type\}, \$\{availability\.badgeLabel\}/);
  assert.match(portalSrc, /accessibilityHint=\{/);
});

await runTest('T33R01-09', 'Portal preserves role gating, Document Vault banner, and dedicated supported routes', () => {
  assert.match(portalSrc, /canGenerateTemplates/);
  assert.match(portalSrc, /\/\(app\)\/profile\/legal-doc\/vault/);
  assert.match(portalSrc, /doc\.id === '2'/);
  assert.match(portalSrc, /\/\(app\)\/profile\/legal-doc\/rent-receipt/);
  assert.match(portalSrc, /doc\.id === '5'/);
  assert.match(portalSrc, /\/\(app\)\/profile\/legal-doc\/property-inventory/);
  assert.match(portalSrc, /\/\(app\)\/profile\/legal-doc\/\[id\]/);
});

// Group C — Generic Template Route ([id].tsx)
await runTest('T33R01-10', 'Generic route redirects supported IDs 2, 5, and 6 to their dedicated screens', () => {
  assert.match(genericRouteSrc, /if \(id === '2'\)[\s\S]*Redirect href="\/\(app\)\/profile\/legal-doc\/rent-receipt"/);
  assert.match(genericRouteSrc, /if \(id === '5'\)[\s\S]*Redirect href="\/\(app\)\/profile\/legal-doc\/property-inventory"/);
  assert.match(genericRouteSrc, /if \(id === '6'\)[\s\S]*Redirect href="\/\(app\)\/profile\/legal-doc\/guarantor-form"/);
});

await runTest('T33R01-11', 'Generic route immediately displays read-only unavailable notice for unsupported and unknown IDs', () => {
  assert.match(genericRouteSrc, /getLegalDocumentAvailability\(id\)/);
  assert.match(genericRouteSrc, /title: 'Document generation unavailable'/);
  assert.match(genericRouteSrc, /LEGAL_DOC_UNAVAILABLE_MESSAGE/);
  assert.match(genericRouteSrc, /LEGAL_DOC_UNAVAILABLE_BADGE_LABEL/);
  assert.match(genericRouteSrc, /Unsupported Document/);
  assert.match(genericRouteSrc, /accessibilityRole="alert"/);
});

await runTest('T33R01-12', 'Generic route does NOT render editable generation fields or active Generate document button', () => {
  const forbiddenTokens = [
    'TemplateFormBody',
    'PropertyLocationSection',
    'PreparerDetailsSection',
    'RecipientDetailsSection',
    'FinalDetailsSection',
    'AgreementTermsSection',
    'GuarantorDetailsSection',
    'PaymentDemandDetailsSection',
    'MoveOutDetailsSection',
    'Generate document',
    'TextInput',
  ];
  for (const token of forbiddenTokens) {
    assert.equal(genericRouteSrc.includes(token), false, `Forbidden form/action token found in [id].tsx: ${token}`);
  }
});

await runTest('T33R01-13', 'Generic route does NOT trigger backend mutations or Document Vault writes', () => {
  const forbiddenApiTokens = [
    'useGenerate',
    'useMutation',
    'documentsApi',
    'fetch(',
    'POST',
    'vault',
  ];
  for (const token of forbiddenApiTokens) {
    assert.equal(genericRouteSrc.includes(token), false, `Forbidden API token found in [id].tsx: ${token}`);
  }
});

await runTest('T33R01-14', 'Generic route preserves back navigation via LegalDocTopBar and Back to Legal Documents button', () => {
  assert.match(genericRouteSrc, /<LegalDocTopBar title=\{screenTitle\} onBack=\{\(\) => router\.back\(\)\} \/>/);
  assert.match(genericRouteSrc, /title="Back to Legal Documents"/);
  assert.match(genericRouteSrc, /onPress=\{\(\) => router\.back\(\)\}/);
});

// Group D — Scope & Regression Boundaries
await runTest('T33R01-15', 'Dedicated Rent Receipt, Property Inventory, and Document Vault screens remain intact', () => {
  for (const rel of [
    'src/app/(app)/profile/legal-doc/rent-receipt.tsx',
    'src/app/(app)/profile/legal-doc/property-inventory.tsx',
    'src/app/(app)/profile/legal-doc/vault/index.tsx',
  ]) {
    assert.ok(fs.existsSync(path.resolve(rel)), `${rel} must exist`);
  }
});

const failed = results.filter((r) => !r.passed);
console.log(`\nT33-R01 Legal Document Availability Test Summary: ${results.length - failed.length}/${results.length} passed.`);
if (failed.length > 0) {
  process.exit(1);
}
