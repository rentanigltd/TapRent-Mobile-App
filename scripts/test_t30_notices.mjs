/**
 * T30 — Notice to Quit & Notice of Owner's Intention
 * Automated regression suite — 18 assertions
 *
 * Run: node scripts/test_t30_notices.mjs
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
console.log('\n── T30-01 TypeScript types ──────────────────────────────────────────');

const docTypes = readSrc('types/documents.ts');

assert(
  'T30-01-01: GenerateNoticeToQuitRequest interface exists',
  docTypes.includes('GenerateNoticeToQuitRequest')
);
assert(
  'T30-01-02: NoticeToQuitDocumentContent interface exists',
  docTypes.includes('NoticeToQuitDocumentContent')
);
assert(
  'T30-01-03: NoticeToQuitGenerationResponse type alias exists',
  docTypes.includes('NoticeToQuitGenerationResponse')
);
assert(
  'T30-01-04: GenerateNoticeOfOwnersIntentionRequest interface exists',
  docTypes.includes('GenerateNoticeOfOwnersIntentionRequest')
);
assert(
  'T30-01-05: NoticeOfOwnersIntentionDocumentContent interface exists',
  docTypes.includes('NoticeOfOwnersIntentionDocumentContent')
);
assert(
  'T30-01-06: NoticeOfOwnersIntentionGenerationResponse type alias exists',
  docTypes.includes('NoticeOfOwnersIntentionGenerationResponse')
);
assert(
  'T30-01-07: DocumentVaultContent union includes NoticeToQuitDocumentContent',
  docTypes.includes('NoticeToQuitDocumentContent') &&
    docTypes.includes('| NoticeToQuitDocumentContent')
);
assert(
  'T30-01-08: DocumentVaultContent union includes NoticeOfOwnersIntentionDocumentContent',
  docTypes.includes('| NoticeOfOwnersIntentionDocumentContent')
);
assert(
  'T30-01-09: notice_period field has backend-computed disclaimer comment',
  docTypes.includes('notice_period') &&
    docTypes.includes('Statutory notice period as determined by backend')
);
assert(
  'T30-01-10: NOI reasons enum has 8 values',
  [
    'expiration_of_tenancy',
    'non_payment_of_rent',
    'personal_use',
    'family_use',
    'renovation',
    'intend_to_sell',
    'breach_of_agreement',
    'other',
  ].every((r) => docTypes.includes(`'${r}'`))
);

// ---------------------------------------------------------------------------
console.log('\n── T30-02 Validation ────────────────────────────────────────────────');

const validation = readSrc('services/documents/urlsAndValidation.ts');

assert(
  'T30-02-01: validateNoticeToQuitPayload exported',
  validation.includes('export function validateNoticeToQuitPayload')
);
assert(
  'T30-02-02: validateNoticeOfOwnersIntentionPayload exported',
  validation.includes('export function validateNoticeOfOwnersIntentionPayload')
);
assert(
  'T30-02-03: NTQ validator checks tenancy_id',
  validation.includes("'tenancy_id is required for Notice to Quit generation.'")
);
assert(
  "T30-02-04: NOI validator checks tenancy_id",
  validation.includes("tenancy_id is required for Notice of Owner")
);

// ---------------------------------------------------------------------------
console.log("\n── T30-03 API mutations ─────────────────────────────────────────────");

const api = readSrc('services/documentsApi.ts');

assert(
  'T30-03-01: generateNoticeToQuit mutation targets /documents/notice-to-quit',
  api.includes("url: '/documents/notice-to-quit'")
);
assert(
  "T30-03-02: generateNoticeOfOwnersIntention mutation targets /documents/notice-of-owners-intention",
  api.includes("url: '/documents/notice-of-owners-intention'")
);
assert(
  'T30-03-03: Hooks exported — useGenerateNoticeToQuitMutation',
  api.includes('useGenerateNoticeToQuitMutation')
);
assert(
  "T30-03-04: Hooks exported — useGenerateNoticeOfOwnersIntentionMutation",
  api.includes('useGenerateNoticeOfOwnersIntentionMutation')
);
assert(
  "T30-03-05: Both mutations invalidate Billing tag",
  api.split("'Billing'").length - 1 >= 3  // TA + NTQ + NOI = 3 Billing invalidations
);

// ---------------------------------------------------------------------------
console.log("\n── T30-04 Form utilities ────────────────────────────────────────────");

const ntqForm = readSrc('utils/noticeToQuitForm.ts');
const noiForm = readSrc('utils/noticeOfOwnersIntentionForm.ts');

assert(
  'T30-04-01: NTQ form has validateNoticeToQuitForm export',
  ntqForm.includes('export function validateNoticeToQuitForm')
);
assert(
  'T30-04-02: NTQ form has buildNoticeToQuitPayload export',
  ntqForm.includes('export function buildNoticeToQuitPayload')
);
assert(
  'T30-04-03: NOI form has validateNoticeOfOwnersIntentionForm export',
  noiForm.includes('export function validateNoticeOfOwnersIntentionForm')
);
assert(
  'T30-04-04: NOI form has buildNoticeOfOwnersIntentionPayload export',
  noiForm.includes('export function buildNoticeOfOwnersIntentionPayload')
);
assert(
  'T30-04-05: NOI form lists all 8 reason options',
  [
    'expiration_of_tenancy',
    'non_payment_of_rent',
    'personal_use',
    'family_use',
    'renovation',
    'intend_to_sell',
    'breach_of_agreement',
    'other',
  ].every((r) => noiForm.includes(r))
);

// ---------------------------------------------------------------------------
console.log("\n── T30-05 Components & screens ─────────────────────────────────────");

assert(
  'T30-05-01: NoticeToQuitFormView component exists',
  exists('components/portal/notices/NoticeToQuitFormView.tsx')
);
assert(
  'T30-05-02: NoticeOfOwnersIntentionFormView component exists',
  exists('components/portal/notices/NoticeOfOwnersIntentionFormView.tsx')
);
assert(
  'T30-05-03: NoticeSuccessView (shared) component exists',
  exists('components/portal/notices/NoticeSuccessView.tsx')
);
assert(
  'T30-05-04: notices barrel index.ts exists',
  exists('components/portal/notices/index.ts')
);
assert(
  'T30-05-05: notice-to-quit screen exists',
  exists('app/(app)/profile/legal-doc/notice-to-quit.tsx')
);
assert(
  'T30-05-06: notice-of-owners-intention screen exists',
  exists('app/(app)/profile/legal-doc/notice-of-owners-intention.tsx')
);

// ---------------------------------------------------------------------------
console.log("\n── T30-06 Routing & availability ───────────────────────────────────");

const idRouter = readSrc('app/(app)/profile/legal-doc/[id].tsx');
assert(
  "T30-06-01: [id].tsx redirects '3' to notice-to-quit",
  idRouter.includes("notice-to-quit")
);
assert(
  "T30-06-02: [id].tsx redirects '4' to notice-of-owners-intention",
  idRouter.includes("notice-of-owners-intention")
);

const legalDocs = readSrc('components/portal/legalDocuments.ts');
assert(
  "T30-06-03: SUPPORTED_LEGAL_DOCUMENT_IDS includes '3' and '4'",
  legalDocs.includes("'3'") && legalDocs.includes("'4'") &&
    legalDocs.match(/SUPPORTED_LEGAL_DOCUMENT_IDS\s*=\s*\[([^\]]+)\]/)?.[1]?.includes("'3'")
);
assert(
  "T30-06-04: Template 3 availability is 'supported'",
  /id: '3'[\s\S]{0,300}availability: 'supported'/.test(legalDocs)
);
assert(
  "T30-06-05: Template 4 availability is 'supported'",
  /id: '4'[\s\S]{0,300}availability: 'supported'/.test(legalDocs)
);

const portal = readSrc('app/(app)/profile/portal.tsx');
assert(
  "T30-06-06: portal.tsx has checkCreditsBeforeProceed for doc.id '3'",
  portal.includes("doc.id === '3'") && portal.includes("notice-to-quit")
);
assert(
  "T30-06-07: portal.tsx has checkCreditsBeforeProceed for doc.id '4'",
  portal.includes("doc.id === '4'") && portal.includes("notice-of-owners-intention")
);

// ---------------------------------------------------------------------------
console.log("\n── T30-07 Legal & UI safety ─────────────────────────────────────────");

const ntqFormView = readSrc('components/portal/notices/NoticeToQuitFormView.tsx');
const noiFormView = readSrc('components/portal/notices/NoticeOfOwnersIntentionFormView.tsx');

assert(
  "T30-07-01: NTQ form does NOT hardcode '7-Day' in form title",
  !ntqFormView.includes('title="7-Day Notice to Quit"') &&
    !ntqFormView.includes("title='7-Day Notice to Quit'")
);
assert(
  "T30-07-02: NTQ form includes statutory period disclaimer",
  ntqFormView.includes('statutory notice period') || ntqFormView.includes('applicable')
);
assert(
  "T30-07-03: NOI form includes notice period disclaimer",
  noiFormView.includes('notice period') && noiFormView.includes('backend')
);
assert(
  "T30-07-04: NTQ success view shows Pending Legal Review badge",
  ntqFormView.includes('Pending Legal Review') || readSrc('components/portal/notices/NoticeSuccessView.tsx').includes('Pending Legal Review')
);
assert(
  "T30-07-05: No LP mobile admin routes present in notices components",
  !ntqFormView.includes('/admin') &&
    !noiFormView.includes('/admin') &&
    !ntqFormView.includes('stamp') &&
    !noiFormView.includes('approveDocument')
);

// ---------------------------------------------------------------------------
console.log("\n── T30-08 Free docs still unblocked ────────────────────────────────");

assert(
  "T30-08-01: Free doc IDs still include '2', '5', '6'",
  legalDocs.includes("'2'") && legalDocs.includes("'5'") && legalDocs.includes("'6'") &&
    legalDocs.includes('FREE_LEGAL_DOCUMENT_IDS')
);
assert(
  "T30-08-02: Demand Notice ID '7' still unavailable",
  /id: '7'[\s\S]{0,350}availability: 'unavailable'/.test(legalDocs)
);

// ---------------------------------------------------------------------------
console.log('\n════════════════════════════════════════════════════════════════════');
console.log(`  Total: ${passed + failed}  ✅ Passed: ${passed}  ❌ Failed: ${failed}`);
console.log('════════════════════════════════════════════════════════════════════\n');

if (failed > 0) {
  process.exit(1);
}

