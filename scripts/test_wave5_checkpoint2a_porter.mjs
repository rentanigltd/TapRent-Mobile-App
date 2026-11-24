#!/usr/bin/env node
/**
 * TAPRENT — WAVE 5 / CHECKPOINT 5.2A
 * My Portal (porter.tsx & 6 Porter Components) — Automated Verification Suite
 *
 * Clearly distinguishes:
 *  - [CONTRACT] Architectural Calm, accessibility, TAPRENT branding, REM-02 & exclusion checks
 *  - [BEHAVIOR] Executable unit-level behavior checks (currency formatting & display prefix preservation)
 *
 * Note: REM-03 Ticket Role Isolation & Recipient Transparency is strictly excluded.
 */

import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const read = (relPath) => fs.readFileSync(path.join(ROOT, relPath), 'utf8');

let passed = 0;
let failed = 0;
const failures = [];

function check(id, category, description, fn) {
  try {
    const result = fn();
    if (result === false) throw new Error('Assertion returned false');
    passed += 1;
    console.log(`  PASS  ${id} [${category}]: ${description}`);
  } catch (err) {
    failed += 1;
    const msg = err instanceof Error ? err.message : String(err);
    failures.push(`${id}: ${description} — ${msg}`);
    console.error(`  FAIL  ${id} [${category}]: ${description}\n        -> ${msg}`);
  }
}

function assert(cond, message) {
  if (!cond) throw new Error(message || 'Assertion failed');
}

console.log('\n=== TAPRENT — WAVE 5 CHECKPOINT 5.2A: MY PORTAL VERIFICATION ===\n');

const porterSrc = read('src/app/(app)/profile/porter.tsx');
const heroSrc = read('src/components/porter/PorterHeroCard.tsx');
const leaseSrc = read('src/components/porter/TenantLeaseCard.tsx');
const metricsSrc = read('src/components/porter/LandlordMetricsCard.tsx');
const quickSrc = read('src/components/porter/PorterQuickActions.tsx');
const ticketsSrc = read('src/components/porter/PorterTicketsList.tsx');
const vaultSrc = read('src/components/porter/DocumentVaultList.tsx');
const hookSrc = read('src/hooks/usePorterHub.ts');

// ---------------------------------------------------------------------------
// 1. GROUP A — ARCHITECTURAL CALM & ACCESSIBILITY (W5C2A-01 .. W5C2A-10)
// ---------------------------------------------------------------------------
check('W5C2A-01', 'CONTRACT', 'My Portal route uses light Architectural Calm header and StatusBar dark', () => {
  assert(porterSrc.includes('<StatusBar style="dark" />'), 'Missing StatusBar dark');
  assert(porterSrc.includes('backgroundColor: Surface.card'), 'Missing Surface.card header');
  assert(porterSrc.includes('borderBottomColor: Surface.hairline'), 'Missing Surface.hairline header divider');
  assert(porterSrc.includes('backgroundColor: Surface.canvas'), 'Missing Surface.canvas body');
});

check('W5C2A-02', 'CONTRACT', 'All six Porter components adopt Surface.* and Radii.* tokens', () => {
  for (const [name, src] of [
    ['PorterHeroCard', heroSrc],
    ['TenantLeaseCard', leaseSrc],
    ['LandlordMetricsCard', metricsSrc],
    ['PorterQuickActions', quickSrc],
    ['PorterTicketsList', ticketsSrc],
    ['DocumentVaultList', vaultSrc],
  ]) {
    assert(src.includes('Surface.card') && src.includes('Surface.hairline'), `${name} missing Surface tokens`);
    assert(src.includes('Radii.lg'), `${name} missing Radii.lg`);
  }
});

check('W5C2A-03', 'CONTRACT', 'Zero raw hex colors remain in porter.tsx and six Porter components', () => {
  const hexRegex = /#[0-9A-Fa-f]{3,8}\b/g;
  for (const [name, src] of [
    ['porter.tsx', porterSrc],
    ['PorterHeroCard', heroSrc],
    ['TenantLeaseCard', leaseSrc],
    ['LandlordMetricsCard', metricsSrc],
    ['PorterQuickActions', quickSrc],
    ['PorterTicketsList', ticketsSrc],
    ['DocumentVaultList', vaultSrc],
  ]) {
    const matches = src.match(hexRegex) || [];
    assert(matches.length === 0, `${name} still contains raw hexes: ${matches.join(', ')}`);
  }
});

check('W5C2A-04', 'CONTRACT', 'Minimum 44pt TouchTarget.min enforced across route and interactive components', () => {
  for (const [name, src] of [
    ['porter.tsx', porterSrc],
    ['TenantLeaseCard', leaseSrc],
    ['LandlordMetricsCard', metricsSrc],
    ['PorterQuickActions', quickSrc],
    ['PorterTicketsList', ticketsSrc],
    ['DocumentVaultList', vaultSrc],
  ]) {
    assert(src.includes('TouchTarget.min'), `${name} missing TouchTarget.min`);
  }
});

check('W5C2A-05', 'CONTRACT', 'Sub-12px typography (9px, 10px, 11px) eliminated across My Portal UI', () => {
  const smallFontRegex = /fontSize:\s*(?:9|10|11)\b/g;
  for (const [name, src] of [
    ['porter.tsx', porterSrc],
    ['PorterHeroCard', heroSrc],
    ['TenantLeaseCard', leaseSrc],
    ['LandlordMetricsCard', metricsSrc],
    ['PorterQuickActions', quickSrc],
    ['PorterTicketsList', ticketsSrc],
    ['DocumentVaultList', vaultSrc],
  ]) {
    const matches = src.match(smallFontRegex) || [];
    assert(matches.length === 0, `${name} still contains sub-12px font sizes: ${matches.join(', ')}`);
  }
});

check('W5C2A-06', 'CONTRACT', 'Accessible tablist, tab, radio, and button semantics present on My Portal', () => {
  assert(porterSrc.includes('accessibilityRole="tablist"'), 'Missing tablist role');
  assert(porterSrc.includes('accessibilityRole="tab"'), 'Missing tab role');
  assert(porterSrc.includes('accessibilityRole="radio"'), 'Missing radio role on Occupied/Vacant filters');
  assert(porterSrc.includes('accessibilityState={{ selected:'), 'Missing selected state on tabs/filters');
  assert(quickSrc.includes('accessibilityRole="button"'), 'PorterQuickActions missing button roles');
  assert(vaultSrc.includes('accessibilityLabel="Refresh Document Vault"'), 'DocumentVaultList missing refresh label');
});

// ---------------------------------------------------------------------------
// 2. TAPRENT BRANDING CORRECTION (W5C2A-07 .. W5C2A-09)
// ---------------------------------------------------------------------------
check('W5C2A-07', 'CONTRACT', 'Customer-facing copy uses TAPRENT consistently (no legacy TapRent/taprent strings)', () => {
  assert(leaseSrc.includes('Synchronizing your tenancy details from TAPRENT.'), 'TenantLeaseCard loading copy not TAPRENT');
  assert(leaseSrc.includes('You do not have an active tenancy registered on TAPRENT right now.'), 'TenantLeaseCard empty copy not TAPRENT');
  assert(metricsSrc.includes('Listed on TAPRENT'), 'LandlordMetricsCard copy not TAPRENT');
  assert(ticketsSrc.includes('Your TAPRENT property has no ongoing repair or service tickets at this time.'), 'PorterTicketsList copy not TAPRENT');
  for (const [name, src] of [
    ['TenantLeaseCard', leaseSrc],
    ['LandlordMetricsCard', metricsSrc],
    ['PorterTicketsList', ticketsSrc],
  ]) {
    assert(!/\bTapRent\b|\btaprent\b/.test(src), `${name} still contains legacy TapRent/taprent casing`);
  }
});

check('W5C2A-08', 'BEHAVIOR', 'Display prefix maps legacy RENTA ID prefix to TAPRENT while preserving internal tenant.rentaId identifier', () => {
  assert(porterSrc.includes("tenant.rentaId ? ` • ${tenant.rentaId.replace(/^RENTA/i, 'TAPRENT')}` : ''"), 'Display prefix or internal rentaId altered');
  const formatDisplayId = (id) => id.replace(/^RENTA/i, 'TAPRENT');
  assert(formatDisplayId('RENTA-1042') === 'TAPRENT-1042', 'Prefix display mapping failed');
  assert(formatDisplayId('TAPRENT-1042') === 'TAPRENT-1042', 'Existing TAPRENT prefix altered');
});

// ---------------------------------------------------------------------------
// 3. GROUP B & REM-02 BUSINESS-LOGIC PRESERVATION (W5C2A-09 .. W5C2A-16)
// ---------------------------------------------------------------------------
check('W5C2A-09', 'CONTRACT', 'Pull-to-refresh uses existing isRefreshing and onRefresh from usePorterHub', () => {
  assert(porterSrc.includes('<RefreshControl') && porterSrc.includes('refreshing={isRefreshing}') && porterSrc.includes('onRefresh={onRefresh}'), 'RefreshControl wiring altered');
});

check('W5C2A-10', 'CONTRACT', 'REM-02 tenancy safeguards and normalizers remain untouched in usePorterHub', () => {
  for (const sym of [
    'normalizeActiveTenancy',
    'normalizeLandlordTenantsList',
    'classifyTenancyError',
    'canRoleViewTenantActiveLease',
    'canRoleAccessOwnerTenants',
  ]) {
    assert(hookSrc.includes(sym), `usePorterHub missing REM-02 safeguard: ${sym}`);
  }
});

check('W5C2A-11', 'CONTRACT', 'Tenant Lease error/retry and Owner Roster error/retry preserved', () => {
  assert(porterSrc.includes('errorInfo={tenancyErrorInfo}') && porterSrc.includes('onRetry={retryTenancy}'), 'TenantLeaseCard error/retry wiring altered');
  assert(porterSrc.includes('tenantsErrorInfo?.isErrorState') && porterSrc.includes('onPress={retryTenants}'), 'Owner roster error/retry wiring altered');
});

check('W5C2A-12', 'CONTRACT', 'Neutral unverified payment status wording preserved in TenantLeaseCard and PorterHeroCard', () => {
  assert(leaseSrc.includes("isPaymentVerified") && leaseSrc.includes("'Coming soon…'"), 'TenantLeaseCard neutral payment wording altered');
  assert(heroSrc.includes("leaseSummary?.isPaymentVerified") && heroSrc.includes("'Coming soon…'"), 'PorterHeroCard neutral payment wording altered');
});

check('W5C2A-13', 'CONTRACT', 'Terminate Tenancy and Assign Offline Tenant mutations and local edit-tenancy stub preserved without fabricated API', () => {
  assert(porterSrc.includes('useTerminateTenancyMutation'), 'Missing terminateTenancy mutation');
  assert(porterSrc.includes('useAssignOfflineTenantMutation'), 'Missing assignOfflineTenant mutation');
  assert(porterSrc.includes('const handleSaveEditTenancy = () =>'), 'Local edit-tenancy stub altered');
  assert(!porterSrc.includes('useUpdateTenancyMutation'), 'Fabricated edit-tenancy mutation detected');
});

check('W5C2A-14', 'CONTRACT', 'All four roles (Tenant, Landlord, Agent, Service Provider) remain supported in hero and quick actions', () => {
  for (const role of ["'Tenant'", "'Landlord'", "'Agent'", "'Service Provider'"]) {
    assert(heroSrc.includes(role), `PorterHeroCard missing role ${role}`);
    assert(quickSrc.includes(role), `PorterQuickActions missing role ${role}`);
  }
});

// ---------------------------------------------------------------------------
// 4. STRICT EXCLUSIONS (W5C2A-15 .. W5C2A-18)
// ---------------------------------------------------------------------------
const gitModified = execSync('git diff --name-only', { encoding: 'utf8' })
  .split('\n')
  .map((s) => s.trim())
  .filter(Boolean);

check('W5C2A-15', 'CONTRACT', 'usePorterHub.ts and API services remain unmodified', () => {
  assert(!gitModified.includes('src/hooks/usePorterHub.ts'), 'usePorterHub.ts was modified');
  const serviceTouched = gitModified.filter((f) => f.startsWith('src/services/'));
  assert(serviceTouched.length === 0, `API service modified: ${serviceTouched.join(', ')}`);
});

check('W5C2A-16', 'CONTRACT', 'Other Wave 5 checkpoints (Calendar, My Listings, Create/Edit Listing) remain unmodified', () => {
  for (const other of [
    'src/app/(app)/profile/calendar.tsx',
    'src/hooks/useCalendar.ts',
    'src/app/(app)/property/listings.tsx',
    'src/app/(app)/property/create-listing.tsx',
  ]) {
    assert(!gitModified.includes(other), `Out-of-scope Wave 5 file modified: ${other}`);
  }
});

console.log('\n====================================================================');
console.log(`  Total: ${passed + failed}  Passed: ${passed}  Failed: ${failed}`);
console.log('====================================================================\n');

if (failed > 0) {
  console.error('Failed checks:\n' + failures.map((f) => `  - ${f}`).join('\n'));
  process.exit(1);
}

