import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve('.');

let passCount = 0;
let failCount = 0;

function report(id, title, fn) {
  try {
    fn();
    console.log(`  ✅ ${id}: ${title}`);
    passCount++;
  } catch (err) {
    console.error(`  ❌ ${id}: ${title}`);
    console.error(`     ${err.message}`);
    failCount++;
  }
}

console.log('\n── MORE-01 Custom Hook (useMoreMenu) ─────────────────────────────────');

const hookPath = path.resolve(ROOT, 'src/hooks/useMoreMenu.tsx');
const hookSrc = fs.existsSync(hookPath) ? fs.readFileSync(hookPath, 'utf8') : '';

report('MORE-01-01', 'useMoreMenu.tsx hook exists', () => {
  assert.ok(fs.existsSync(hookPath), 'useMoreMenu.tsx must exist');
});

report('MORE-01-02', 'useMoreMenu hook function is exported', () => {
  assert.ok(hookSrc.includes('export const useMoreMenu ='), 'useMoreMenu must be exported');
});

report('MORE-01-03', 'Hook integrates Redux selectors', () => {
  assert.ok(hookSrc.includes('selectUser'), 'Must select user');
  assert.ok(hookSrc.includes('selectAccountType'), 'Must select accountType');
  assert.ok(hookSrc.includes('selectRefreshToken'), 'Must select refreshToken');
});

report('MORE-01-04', 'Hook queries useGetServiceProviderProfileQuery conditionally', () => {
  assert.ok(
    hookSrc.includes('useGetServiceProviderProfileQuery(undefined, { skip: !isServiceProvider })'),
    'Must query SP profile skipping non-SPs',
  );
});

report('MORE-01-05', 'Hook formats trade category with fallbacks', () => {
  assert.ok(
    hookSrc.includes('formatServiceProviderCategoryLabel(rawTradeCategory)'),
    'Must format category via formatServiceProviderCategoryLabel',
  );
  assert.ok(hookSrc.includes('"Loading trade..."') || hookSrc.includes("'Loading trade...'"));
  assert.ok(hookSrc.includes('"Trade info unavailable"') || hookSrc.includes("'Trade info unavailable'"));
  assert.ok(hookSrc.includes('"Trade setup incomplete"') || hookSrc.includes("'Trade setup incomplete'"));
});

report('MORE-01-06', 'Hook renders genuine plan status states', () => {
  assert.ok(hookSrc.includes('spProfile?.is_subscribed'), 'Must check is_subscribed');
  assert.ok(hookSrc.includes('Active Subscription'), 'Must show Active Subscription');
  assert.ok(hookSrc.includes('spProfile?.trial_days_remaining'), 'Must check trial_days_remaining');
  assert.ok(hookSrc.includes('Expired'), 'Must handle expired trial');
  assert.ok(hookSrc.includes('Free Trial Not Claimed'), 'Must handle unclaimed trial');
  assert.ok(hookSrc.includes('Trial status unavailable'), 'Must handle unavailable status');
});

report('MORE-01-07', 'Hook provides handleLogout with cleanup and navigation', () => {
  assert.ok(hookSrc.includes('logoutApi'), 'Must trigger logoutApi');
  assert.ok(hookSrc.includes('clearAppSessionAndCache(dispatch)'), 'Must clear session and cache');
  assert.ok(hookSrc.includes('/(auth)/welcome'), 'Must redirect to welcome screen');
});

report('MORE-01-08', 'Hook dynamically generates role-aware menuSections', () => {
  assert.ok(hookSrc.includes('if (accountType === \'Landlord\')') || hookSrc.includes('if (accountType === "Landlord")'));
  assert.ok(hookSrc.includes('accountType === \'Agent\'') || hookSrc.includes('accountType === "Agent"'));
  assert.ok(hookSrc.includes('accountType === \'Tenant\'') || hookSrc.includes('accountType === "Tenant"'));
  assert.ok(hookSrc.includes('accountType === \'Service Provider\'') || hookSrc.includes('accountType === "Service Provider"'));
  assert.ok(hookSrc.includes('id: \'receivedReviews\'') || hookSrc.includes('id: "receivedReviews"'));
  assert.ok(hookSrc.includes('/(app)/profile/received-reviews'));
});

console.log('\n── MORE-02 Atomic UI Components ──────────────────────────────────────');

const headerPath = path.resolve(ROOT, 'src/components/more/MoreHeader.tsx');
const headerSrc = fs.existsSync(headerPath) ? fs.readFileSync(headerPath, 'utf8') : '';

report('MORE-02-01', 'MoreHeader component exists and is memoized', () => {
  assert.ok(fs.existsSync(headerPath), 'MoreHeader.tsx must exist');
  assert.ok(headerSrc.includes('export const MoreHeader'), 'MoreHeader must be exported');
  assert.ok(headerSrc.includes('React.memo'), 'MoreHeader must be memoized');
  assert.ok(headerSrc.includes('Menu'), 'MoreHeader must display Menu title');
  assert.ok(headerSrc.includes('headset'), 'MoreHeader must display headset icon');
});

const profileCardPath = path.resolve(ROOT, 'src/components/more/MoreProfileCard.tsx');
const profileCardSrc = fs.existsSync(profileCardPath) ? fs.readFileSync(profileCardPath, 'utf8') : '';

report('MORE-02-02', 'MoreProfileCard component exists, is memoized, and reuses UserAvatar', () => {
  assert.ok(fs.existsSync(profileCardPath), 'MoreProfileCard.tsx must exist');
  assert.ok(profileCardSrc.includes('export const MoreProfileCard'), 'MoreProfileCard must be exported');
  assert.ok(profileCardSrc.includes('React.memo'), 'MoreProfileCard must be memoized');
  assert.ok(profileCardSrc.includes('UserAvatar'), 'MoreProfileCard must reuse UserAvatar');
  assert.ok(profileCardSrc.includes('@/utils/avatar'), 'MoreProfileCard must import UserAvatar from utils/avatar');
});

report('MORE-02-03', 'MoreProfileCard includes wallet button, role badge, trade badge, and trial banner', () => {
  assert.ok(profileCardSrc.includes('wallet-outline'), 'Must have wallet icon button');
  assert.ok(profileCardSrc.includes('roleBadge'), 'Must have role badge');
  assert.ok(profileCardSrc.includes('tradeBadge'), 'Must have trade badge');
  assert.ok(profileCardSrc.includes('planStatusContent'), 'Must render plan status');
});

const itemRowPath = path.resolve(ROOT, 'src/components/more/MoreMenuItemRow.tsx');
const itemRowSrc = fs.existsSync(itemRowPath) ? fs.readFileSync(itemRowPath, 'utf8') : '';

report('MORE-02-04', 'MoreMenuItemRow component exists and is memoized', () => {
  assert.ok(fs.existsSync(itemRowPath), 'MoreMenuItemRow.tsx must exist');
  assert.ok(itemRowSrc.includes('export const MoreMenuItemRow'), 'MoreMenuItemRow must be exported');
  assert.ok(itemRowSrc.includes('React.memo'), 'MoreMenuItemRow must be memoized');
  assert.ok(itemRowSrc.includes('chevron-forward'), 'Must render chevron-forward icon');
});

report('MORE-02-05', 'MoreMenuItemRow supports danger styling variant', () => {
  assert.ok(itemRowSrc.includes('menuIconCircleDanger'), 'Must have danger circle style');
  assert.ok(itemRowSrc.includes('menuItemTextDanger'), 'Must have danger text style');
  assert.ok(itemRowSrc.includes('#EF4444'), 'Must use danger color');
});

const sectionPath = path.resolve(ROOT, 'src/components/more/MoreMenuSection.tsx');
const sectionSrc = fs.existsSync(sectionPath) ? fs.readFileSync(sectionPath, 'utf8') : '';

report('MORE-02-06', 'MoreMenuSection component exists and is memoized', () => {
  assert.ok(fs.existsSync(sectionPath), 'MoreMenuSection.tsx must exist');
  assert.ok(sectionSrc.includes('export const MoreMenuSection'), 'MoreMenuSection must be exported');
  assert.ok(sectionSrc.includes('React.memo'), 'MoreMenuSection must be memoized');
  assert.ok(sectionSrc.includes('sectionHeading'), 'Must render sectionHeading');
  assert.ok(sectionSrc.includes('MoreMenuItemRow'), 'Must render MoreMenuItemRow items');
});

console.log('\n── MORE-03 Barrel Exports & Reusability ──────────────────────────────');

const barrelPath = path.resolve(ROOT, 'src/components/more/index.ts');
const barrelSrc = fs.existsSync(barrelPath) ? fs.readFileSync(barrelPath, 'utf8') : '';

report('MORE-03-01', 'src/components/more/index.ts barrel exists', () => {
  assert.ok(fs.existsSync(barrelPath), 'index.ts barrel must exist');
});

report('MORE-03-02', 'Barrel exports all atomic more components', () => {
  assert.ok(barrelSrc.includes('./MoreHeader'), 'Must export MoreHeader');
  assert.ok(barrelSrc.includes('./MoreProfileCard'), 'Must export MoreProfileCard');
  assert.ok(barrelSrc.includes('./MoreMenuItemRow'), 'Must export MoreMenuItemRow');
  assert.ok(barrelSrc.includes('./MoreMenuSection'), 'Must export MoreMenuSection');
});

console.log('\n── MORE-04 Screen Integration (more.tsx) ─────────────────────────────');

const screenPath = path.resolve(ROOT, 'src/app/(app)/(tabs)/more.tsx');
const screenSrc = fs.existsSync(screenPath) ? fs.readFileSync(screenPath, 'utf8') : '';
const lineCount = screenSrc.split('\n').length;

report('MORE-04-01', 'more.tsx imports and invokes useMoreMenu hook', () => {
  assert.ok(screenSrc.includes("import { useMoreMenu } from '@/hooks/useMoreMenu'"), 'Must import useMoreMenu');
  assert.ok(screenSrc.includes('useMoreMenu()'), 'Must invoke useMoreMenu');
});

report('MORE-04-02', 'more.tsx mounts MoreHeader', () => {
  assert.ok(screenSrc.includes('<MoreHeader'), 'Must mount MoreHeader');
});

report('MORE-04-03', 'more.tsx mounts MoreProfileCard with user props', () => {
  assert.ok(screenSrc.includes('<MoreProfileCard'), 'Must mount MoreProfileCard');
  assert.ok(screenSrc.includes('userName='), 'Must pass userName');
  assert.ok(screenSrc.includes('accountType='), 'Must pass accountType');
});

report('MORE-04-04', 'more.tsx mounts MoreMenuSection list', () => {
  assert.ok(screenSrc.includes('<MoreMenuSection'), 'Must mount MoreMenuSection');
  assert.ok(screenSrc.includes('menuSections.map'), 'Must map over menuSections');
});

report('MORE-04-05', `Screen line count is concise (${lineCount} lines <= 100 lines)`, () => {
  assert.ok(lineCount <= 100, `Expected <= 100 lines, got ${lineCount}`);
});

console.log('\n════════════════════════════════════════════════════════════════════');
console.log(`  Total: ${passCount + failCount}  ✅ Passed: ${passCount}  ❌ Failed: ${failCount}`);
console.log('════════════════════════════════════════════════════════════════════\n');

if (failCount > 0) {
  process.exit(1);
}

