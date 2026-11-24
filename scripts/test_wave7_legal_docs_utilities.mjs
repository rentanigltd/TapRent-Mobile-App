/**
 * TAPRENT — Wave 7 Category 2: Legal Documents, Utilities & Global Brand Audit Verification
 * Verifies Architectural Calm styling across all 12 Legal Documents/Utilities routes,
 * preserved T33/T-LD02 document availability (Cards 1,2,3,4,5,6,8 supported; Card 7 unavailable),
 * Vault & HTML preview preservation, and Global TAPRENT branding compliance.
 */
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

const primaryRoutes = [
  'src/app/(app)/profile/portal.tsx',
  'src/app/(app)/profile/legal-doc/[id].tsx',
  'src/app/(app)/profile/legal-doc/vault/index.tsx',
  'src/app/(app)/profile/legal-doc/vault/[id].tsx',
  'src/app/+not-found.tsx',
];

const generatorWrappers = [
  'src/app/(app)/profile/legal-doc/final-notice-to-vacate.tsx',
  'src/app/(app)/profile/legal-doc/guarantor-form.tsx',
  'src/app/(app)/profile/legal-doc/notice-of-owners-intention.tsx',
  'src/app/(app)/profile/legal-doc/notice-to-quit.tsx',
  'src/app/(app)/profile/legal-doc/property-inventory.tsx',
  'src/app/(app)/profile/legal-doc/rent-receipt.tsx',
  'src/app/(app)/profile/legal-doc/tenancy-agreement.tsx',
];

const sharedLegal = [
  'src/components/portal/legal-doc/theme.ts',
  'src/components/portal/legal-doc/LegalDocLayout.tsx',
];

let passed = 0;
let failed = 0;

function check(id, label, condition) {
  if (condition) {
    console.log(`  PASS  ${id}: ${label}`);
    passed++;
  } else {
    console.error(`  FAIL  ${id}: ${label}`);
    failed++;
  }
}

console.log('\n=== TAPRENT — WAVE 7 CATEGORY 2: LEGAL DOCS, UTILITIES & GLOBAL BRAND VERIFICATION ===\n');

// W7C2-01: Primary legal/utility routes & LegalDocTopBar use dark StatusBar + Surface.card/canvas
const layoutSrc = read('src/components/portal/legal-doc/LegalDocLayout.tsx');
const themeSrc = read('src/components/portal/legal-doc/theme.ts');
const primaryOk = primaryRoutes.every((rel) => {
  const s = read(rel);
  return s.includes('<StatusBar style="dark" />') && s.includes('Surface.card') && s.includes('Surface.canvas');
});
const wrappersOk = generatorWrappers.every((rel) => read(rel).includes('<LegalDocTopBar'));
check(
  'W7C2-01',
  'All 12 Legal Documents & Utilities routes use dark StatusBar and Architectural Calm Surface tokens (directly or via LegalDocTopBar/theme)',
  primaryOk &&
    wrappersOk &&
    layoutSrc.includes('<StatusBar style="dark" />') &&
    layoutSrc.includes('TouchTarget.min') &&
    themeSrc.includes('Surface.card') &&
    themeSrc.includes('Surface.canvas'),
);

// W7C2-02: Zero raw hex literals across all primary routes & shared legal layout/theme
const hexViolations = [...primaryRoutes, ...sharedLegal]
  .map((rel) => [rel, (read(rel).match(/#[0-9a-fA-F]{3,8}\b/g) || []).length])
  .filter(([, n]) => n > 0);
check(
  'W7C2-02',
  `Zero raw hex literals across primary legal/utility routes and shared legal layout/theme (violations: ${JSON.stringify(hexViolations)})`,
  hexViolations.length === 0,
);

// W7C2-03: All fontSize literals >= 12px across primary routes & shared legal layout
const tinyFonts = [...primaryRoutes, 'src/components/portal/legal-doc/LegalDocLayout.tsx']
  .map((rel) => [rel, (read(rel).match(/fontSize:\s*(?:[0-9]|10|11)(?:\.[0-9]+)?\b/g) || []).length])
  .filter(([, n]) => n > 0);
check(
  'W7C2-03',
  `All fontSize literals >= 12px across primary legal/utility routes and LegalDocLayout (violations: ${JSON.stringify(tinyFonts)})`,
  tinyFonts.length === 0,
);

// W7C2-04: T33 & T-LD02 document availability and billing strictly preserved (Cards 1,2,3,4,5,6,8; Card 7 unavailable)
const portalSrc = read('src/app/(app)/profile/portal.tsx');
const templateSrc = read('src/app/(app)/profile/legal-doc/[id].tsx');
check(
  'W7C2-04',
  'Legal Document Portal & [id].tsx preserve Cards 1,2,3,4,5,6,8 redirects, Card 7 unavailable, T-LD02 billing, and PaystackCheckoutModal',
  portalSrc.includes('useLegalDocBilling') &&
    portalSrc.includes('<LegalDocCreditBanner') &&
    portalSrc.includes('<LegalDocInsufficientCreditModal') &&
    portalSrc.includes('<PaystackCheckoutModal') &&
    portalSrc.includes('getLegalDocumentAvailability') &&
    templateSrc.includes("if (id === '1')") &&
    templateSrc.includes("if (id === '8')") &&
    !templateSrc.includes("if (id === '7')"),
);

// W7C2-05: Vault & HTML preview preserved
const vaultIndexSrc = read('src/app/(app)/profile/legal-doc/vault/index.tsx');
const vaultDetailSrc = read('src/app/(app)/profile/legal-doc/vault/[id].tsx');
check(
  'W7C2-05',
  'Document Vault list & detail preserve DocumentVaultList, useDocumentDetail, DocumentHtmlPreviewModal, and PDF export actions',
  vaultIndexSrc.includes('<DocumentVaultList') &&
    vaultDetailSrc.includes('useDocumentDetail') &&
    vaultDetailSrc.includes('<DocumentHtmlPreviewModal') &&
    vaultDetailSrc.includes('<DocumentDetailActionsCard'),
);

// W7C2-06: Global TAPRENT brand audit (app.json display name + Face ID permission updated; package/bundle/scheme preserved)
const appJsonSrc = read('app.json');
check(
  'W7C2-06',
  'app.json updates customer-facing display name and Face ID permission to TAPRENT while preserving technical slug/bundleIdentifier/package/scheme',
  appJsonSrc.includes('"name": "TAPRENT"') &&
    appJsonSrc.includes('"faceIDPermission": "Allow TAPRENT to use Face ID."') &&
    appJsonSrc.includes('"slug": "renta-mobile-app"') &&
    appJsonSrc.includes('"bundleIdentifier": "com.renta.mobileapp"') &&
    appJsonSrc.includes('"package": "com.renta.mobileapp"'),
);

// W7C2-07: Global TAPRENT brand audit in customer-facing screens/components (no legacy RENTA/TapRent copy)
const brandCheckedFiles = [
  'src/app/(app)/property/details.tsx',
  'src/app/(app)/property/booking.tsx',
  'src/app/(app)/(tabs)/index.tsx',
  'src/app/(app)/wallet/index.tsx',
  'src/app/(app)/wallet/add-bank.tsx',
  'src/app/(app)/wallet/withdraw.tsx',
  'src/app/(app)/wallet/topup.tsx',
  'src/app/(app)/wallet/transaction-detail.tsx',
  'src/app/(auth)/account-type.tsx',
  'src/app/(auth)/welcome.tsx',
  'src/components/settings/SettingsProfileCard.tsx',
  'src/components/home/MatchAlertModal.tsx',
  'src/components/portal/tenancy-agreement/TenancyAgreementFormView.tsx',
  'src/components/portal/rent-receipt/TenancyOrManualSection.tsx',
  'src/components/portal/property-inventory/InventoryModeSection.tsx',
  'src/components/portal/property-inventory/InspectionDetailsSection.tsx',
  'src/components/chat/ChatReportModal.tsx',
  'src/components/wallet/TopUpModal.tsx',
  'src/components/wallet/WalletFrozenBanner.tsx',
  'src/components/billing/InspectionPayoutNoticeCard.tsx',
];
const brandViolations = brandCheckedFiles.filter((rel) => {
  const s = read(rel);
  return /\b(TapRent|Renta)\b/.test(s) || /['"`][^'"`]*\bRENTA\b[^'"`]*['"`]/.test(s);
});
check(
  'W7C2-07',
  `Global TAPRENT brand audit clean across all ${brandCheckedFiles.length} audited UI files (violations: ${JSON.stringify(brandViolations)})`,
  brandViolations.length === 0,
);

console.log('\n====================================================================');
console.log(`  Total: ${passed + failed}  Passed: ${passed}  Failed: ${failed}`);
console.log('====================================================================\n');

process.exit(failed > 0 ? 1 : 0);

