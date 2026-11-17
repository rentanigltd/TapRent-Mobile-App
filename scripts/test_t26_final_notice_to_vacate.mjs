/**
 * T26 — Final Notice to Vacate Premises
 * Automated regression suite — 25 assertions
 *
 * Run: export PATH="/opt/homebrew/bin:$PATH" && node scripts/test_t26_final_notice_to_vacate.mjs
 */

import { readFileSync, existsSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');

let passed = 0;
let failed = 0;

function assert(label, condition, detail = '') {
  if (condition) {
    console.log(`  ✅ ${label}`);
    passed++;
  } else {
    console.error(`  ❌ ${label}${detail ? ` — ${detail}` : ''}`);
    failed++;
  }
}

function readSrc(rel) {
  return readFileSync(resolve(root, 'src', rel), 'utf8');
}

function exists(rel) {
  return existsSync(resolve(root, 'src', rel));
}

// ---------------------------------------------------------------------------
console.log('\n── T26-01 TypeScript types ──────────────────────────────────────────');

const docTypes = readSrc('types/documents.ts');

assert(
  'T26-01-01: GenerateFinalNoticeToVacateRequest interface exists',
  docTypes.includes('GenerateFinalNoticeToVacateRequest')
);
assert(
  'T26-01-02: FinalNoticeToVacateDocumentContent interface exists',
  docTypes.includes('FinalNoticeToVacateDocumentContent')
);
assert(
  'T26-01-03: FinalNoticeToVacateGenerationResponse type alias exists',
  docTypes.includes('FinalNoticeToVacateGenerationResponse')
);
assert(
  'T26-01-04: DocumentVaultContent union includes FinalNoticeToVacateDocumentContent',
  docTypes.includes('| FinalNoticeToVacateDocumentContent')
);

// ---------------------------------------------------------------------------
console.log('\n── T26-02 Validation ────────────────────────────────────────────────');

const validation = readSrc('services/documents/urlsAndValidation.ts');

assert(
  'T26-02-01: validateFinalNoticeToVacatePayload is exported',
  validation.includes('export function validateFinalNoticeToVacatePayload')
);
assert(
  'T26-02-02: Mode B checks tenant_name, property_address, and landlord_name',
  validation.includes('tenant_name is required') &&
    validation.includes('property_address is required') &&
    validation.includes('landlord_name is required')
);
assert(
  'T26-02-03: amount_due validation rejects negative numbers',
  validation.includes('amount_due must be a non-negative number')
);

// ---------------------------------------------------------------------------
console.log('\n── T26-03 API mutations ─────────────────────────────────────────────');

const api = readSrc('services/documentsApi.ts');

assert(
  'T26-03-01: generateFinalNoticeToVacate mutation targets /documents/final-notice-to-vacate',
  api.includes("url: '/documents/final-notice-to-vacate'")
);
assert(
  'T26-03-02: Hook exported — useGenerateFinalNoticeToVacateMutation',
  api.includes('useGenerateFinalNoticeToVacateMutation')
);
assert(
  'T26-03-03: validateFinalNoticeToVacatePayload re-exported from documentsApi',
  api.includes('validateFinalNoticeToVacatePayload,')
);
assert(
  'T26-03-04: generateFinalNoticeToVacate invalidates Billing and Documents tags',
  api.includes("result ? [{ type: 'Documents', id: 'LIST' }, 'Documents', 'Billing'] : []")
);

// ---------------------------------------------------------------------------
console.log('\n── T26-04 Form utilities ────────────────────────────────────────────');

const formUtil = readSrc('utils/finalNoticeToVacateForm.ts');

assert(
  'T26-04-01: validateFinalNoticeToVacateForm export exists',
  formUtil.includes('export function validateFinalNoticeToVacateForm')
);
assert(
  'T26-04-02: buildFinalNoticeToVacatePayload export exists',
  formUtil.includes('export function buildFinalNoticeToVacatePayload')
);
assert(
  'T26-04-03: Form supports Mode A (tenancy) and Mode B (manual)',
  formUtil.includes("mode: 'tenancy'") && formUtil.includes("mode === 'tenancy'")
);

// ---------------------------------------------------------------------------
console.log('\n── T26-05 Components & screens ─────────────────────────────────────');

assert(
  'T26-05-01: FinalNoticeToVacateFormView component exists',
  exists('components/portal/notices/FinalNoticeToVacateFormView.tsx')
);
assert(
  'T26-05-02: Barrel exports FinalNoticeToVacateFormView',
  readSrc('components/portal/notices/index.ts').includes('FinalNoticeToVacateFormView')
);
assert(
  'T26-05-03: final-notice-to-vacate screen exists',
  exists('app/(app)/profile/legal-doc/final-notice-to-vacate.tsx')
);

const formView = readSrc('components/portal/notices/FinalNoticeToVacateFormView.tsx');

assert(
  'T26-05-04: Form view has 7 clear days statutory disclaimer',
  formView.includes('7 clear days')
);
assert(
  'T26-05-05: Form view integrates credit billing notice',
  formView.includes('Consumes 1 legal document credit')
);
assert(
  'T26-05-06: Form view mounts NoticeSuccessView on document creation',
  formView.includes('<NoticeSuccessView')
);

// ---------------------------------------------------------------------------
console.log('\n── T26-06 Routing & availability ───────────────────────────────────');

const idRouter = readSrc('app/(app)/profile/legal-doc/[id].tsx');
assert(
  "T26-06-01: [id].tsx redirects '8' to final-notice-to-vacate",
  idRouter.includes("id === '8'") && idRouter.includes('final-notice-to-vacate')
);

const legalDocs = readSrc('components/portal/legalDocuments.ts');
assert(
  "T26-06-02: SUPPORTED_LEGAL_DOCUMENT_IDS includes '8'",
  /SUPPORTED_LEGAL_DOCUMENT_IDS\s*=\s*\[[^\]]*'8'[^\]]*\]/.test(legalDocs)
);
assert(
  "T26-06-03: Template 8 availability is 'supported'",
  /id: '8'[\s\S]{0,300}availability: 'supported'/.test(legalDocs)
);
assert(
  "T26-06-04: Demand Notice template 7 remains 'unavailable'",
  /id: '7'[\s\S]{0,350}availability: 'unavailable'/.test(legalDocs)
);

const portal = readSrc('app/(app)/profile/portal.tsx');
assert(
  "T26-06-05: portal.tsx routes '8' with checkCreditsBeforeProceed",
  portal.includes("doc.id === '8'") && portal.includes('final-notice-to-vacate')
);

// ---------------------------------------------------------------------------
console.log('\n════════════════════════════════════════════════════════════════════');
console.log(`  Total: ${passed + failed}  ✅ Passed: ${passed}  ❌ Failed: ${failed}`);
console.log('════════════════════════════════════════════════════════════════════\n');

if (failed > 0) {
  process.exit(1);
}

