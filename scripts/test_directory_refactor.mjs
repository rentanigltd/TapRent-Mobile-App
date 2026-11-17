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

console.log('\n── DIR-01 Custom Hook (useDirectoryScreen) ───────────────────────────');

const hookPath = path.resolve(ROOT, 'src/hooks/useDirectoryScreen.ts');
const hookSrc = fs.existsSync(hookPath) ? fs.readFileSync(hookPath, 'utf8') : '';

report('DIR-01-01', 'useDirectoryScreen.ts exists and exports hook function', () => {
  assert.ok(fs.existsSync(hookPath), 'useDirectoryScreen.ts must exist');
  assert.ok(hookSrc.includes('export function useDirectoryScreen()'), 'Must export useDirectoryScreen');
});

report('DIR-01-02', 'Hook integrates useDirectories', () => {
  assert.ok(hookSrc.includes('useDirectories()'), 'Must call useDirectories');
  assert.ok(hookSrc.includes('activeTab'), 'Must expose activeTab');
  assert.ok(hookSrc.includes('searchQuery'), 'Must expose searchQuery');
  assert.ok(hookSrc.includes('landlordsList'), 'Must expose landlordsList');
  assert.ok(hookSrc.includes('agentsList'), 'Must expose agentsList');
  assert.ok(hookSrc.includes('serviceProvidersList'), 'Must expose serviceProvidersList');
});

report('DIR-01-03', 'Hook computes dynamic search placeholder and clear action', () => {
  assert.ok(hookSrc.includes('searchPlaceholder'), 'Must compute searchPlaceholder');
  assert.ok(hookSrc.includes('Search agents by name or agency...'));
  assert.ok(hookSrc.includes('Search landlords by name or company...'));
  assert.ok(hookSrc.includes('Search certified artisans by trade or name...'));
  assert.ok(hookSrc.includes('handleClearSearch'), 'Must provide handleClearSearch');
});

report('DIR-01-04', 'Hook manages chat initiation for Agents with debounce and hire_agent context', () => {
  assert.ok(hookSrc.includes('handleChatWithAgent'), 'Must provide handleChatWithAgent');
  assert.ok(hookSrc.includes('if (startingChatId) return;'), 'Must guard against rapid taps');
  assert.ok(hookSrc.includes("context_type: 'hire_agent'"), 'Must use hire_agent context');
  assert.ok(hookSrc.includes('agent.user_id || agent.id'), 'Must resolve recipientUserId');
});

report('DIR-01-05', 'Hook manages chat initiation for Landlords with debounce and direct context', () => {
  assert.ok(hookSrc.includes('handleChatWithLandlord'), 'Must provide handleChatWithLandlord');
  assert.ok(hookSrc.includes("context_type: 'direct'"), 'Must use direct context');
  assert.ok(hookSrc.includes('landlord.user_id || landlord.id'), 'Must resolve recipientUserId');
});

report('DIR-01-06', 'Hook encapsulates Service Request modal state and submission', () => {
  assert.ok(hookSrc.includes('requestModalVisible'), 'Must manage requestModalVisible');
  assert.ok(hookSrc.includes('openServiceRequest'), 'Must provide openServiceRequest');
  assert.ok(hookSrc.includes('closeServiceRequest'), 'Must provide closeServiceRequest');
  assert.ok(hookSrc.includes('handleSendServiceRequest'), 'Must provide handleSendServiceRequest');
  assert.ok(hookSrc.includes("context_type: 'service_request'"), 'Must use service_request context');
  assert.ok(hookSrc.includes('autoAddToDirectoryOnEngagement'), 'Must auto-add on engagement');
});

report('DIR-01-07', 'Hook provides profile navigation helpers', () => {
  assert.ok(hookSrc.includes('handleOpenAgentProfile'), 'Must provide handleOpenAgentProfile');
  assert.ok(hookSrc.includes('handleOpenLandlordProfile'), 'Must provide handleOpenLandlordProfile');
  assert.ok(hookSrc.includes('handleGoBack'), 'Must provide handleGoBack');
});

console.log('\n── DIR-02 Atomic UI Components ───────────────────────────────────────');

const headerPath = path.resolve(ROOT, 'src/components/directory/DirectoryHeader.tsx');
const headerSrc = fs.existsSync(headerPath) ? fs.readFileSync(headerPath, 'utf8') : '';

report('DIR-02-01', 'DirectoryHeader exists, is memoized, and renders title with back button', () => {
  assert.ok(fs.existsSync(headerPath), 'DirectoryHeader.tsx must exist');
  assert.ok(headerSrc.includes('React.memo'), 'Must be memoized');
  assert.ok(headerSrc.includes('arrow-back'), 'Must render arrow-back icon');
  assert.ok(headerSrc.includes('Professional Directory'), 'Must render default title');
});

const searchBarPath = path.resolve(ROOT, 'src/components/directory/DirectorySearchBar.tsx');
const searchBarSrc = fs.existsSync(searchBarPath) ? fs.readFileSync(searchBarPath, 'utf8') : '';

report('DIR-02-02', 'DirectorySearchBar exists, is memoized, and handles query + clear', () => {
  assert.ok(fs.existsSync(searchBarPath), 'DirectorySearchBar.tsx must exist');
  assert.ok(searchBarSrc.includes('React.memo'), 'Must be memoized');
  assert.ok(searchBarSrc.includes('close-circle'), 'Must render clear button');
  assert.ok(searchBarSrc.includes('onChangeSearchQuery'), 'Must handle change query');
});

const tabsPath = path.resolve(ROOT, 'src/components/directory/DirectoryTabs.tsx');
const tabsSrc = fs.existsSync(tabsPath) ? fs.readFileSync(tabsPath, 'utf8') : '';

report('DIR-02-03', 'DirectoryTabs exists, is memoized, and handles 3 directory tabs', () => {
  assert.ok(fs.existsSync(tabsPath), 'DirectoryTabs.tsx must exist');
  assert.ok(tabsSrc.includes('React.memo'), 'Must be memoized');
  assert.ok(tabsSrc.includes('Agents'), 'Must render Agents tab');
  assert.ok(tabsSrc.includes('Landlords'), 'Must render Landlords tab');
  assert.ok(tabsSrc.includes('Artisans'), 'Must render Artisans tab');
});

const agentCardPath = path.resolve(ROOT, 'src/components/directory/DirectoryAgentCard.tsx');
const agentCardSrc = fs.existsSync(agentCardPath) ? fs.readFileSync(agentCardPath, 'utf8') : '';

report('DIR-02-04', 'DirectoryAgentCard exists, is memoized, and renders stats and actions', () => {
  assert.ok(fs.existsSync(agentCardPath), 'DirectoryAgentCard.tsx must exist');
  assert.ok(agentCardSrc.includes('React.memo'), 'Must be memoized');
  assert.ok(agentCardSrc.includes('active_listings_count'), 'Must display active listings count');
  assert.ok(agentCardSrc.includes('Chat'), 'Must render Chat button');
  assert.ok(agentCardSrc.includes('See Listings'), 'Must render See Listings button');
});

const spCardPath = path.resolve(ROOT, 'src/components/directory/DirectoryServiceProviderCard.tsx');
const spCardSrc = fs.existsSync(spCardPath) ? fs.readFileSync(spCardPath, 'utf8') : '';

report('DIR-02-05', 'DirectoryServiceProviderCard exists, is memoized, and renders Request Service button', () => {
  assert.ok(fs.existsSync(spCardPath), 'DirectoryServiceProviderCard.tsx must exist');
  assert.ok(spCardSrc.includes('React.memo'), 'Must be memoized');
  assert.ok(spCardSrc.includes('completed_jobs_count'), 'Must display completed jobs');
  assert.ok(spCardSrc.includes('Request Service'), 'Must render Request Service button');
});

const modalPath = path.resolve(ROOT, 'src/components/directory/ServiceRequestModal.tsx');
const modalSrc = fs.existsSync(modalPath) ? fs.readFileSync(modalPath, 'utf8') : '';

report('DIR-02-06', 'ServiceRequestModal exists, is memoized, and includes urgency selector + fields', () => {
  assert.ok(fs.existsSync(modalPath), 'ServiceRequestModal.tsx must exist');
  assert.ok(modalSrc.includes('React.memo'), 'Must be memoized');
  assert.ok(modalSrc.includes('Submit Service Request'), 'Must render modal title');
  assert.ok(modalSrc.includes('Normal'), 'Must have Normal urgency');
  assert.ok(modalSrc.includes('Urgent'), 'Must have Urgent urgency');
  assert.ok(modalSrc.includes('Emergency'), 'Must have Emergency urgency');
  assert.ok(modalSrc.includes('Submit Request'), 'Must render submit button');
});

const listContentPath = path.resolve(ROOT, 'src/components/directory/DirectoryListContent.tsx');
const listContentSrc = fs.existsSync(listContentPath) ? fs.readFileSync(listContentPath, 'utf8') : '';

report('DIR-02-07', 'DirectoryListContent exists, is memoized, and mounts atomic cards + EmptyState', () => {
  assert.ok(fs.existsSync(listContentPath), 'DirectoryListContent.tsx must exist');
  assert.ok(listContentSrc.includes('React.memo'), 'Must be memoized');
  assert.ok(listContentSrc.includes('DirectoryAgentCard'), 'Must mount DirectoryAgentCard');
  assert.ok(listContentSrc.includes('DirectoryLandlordCard'), 'Must mount DirectoryLandlordCard');
  assert.ok(listContentSrc.includes('DirectoryServiceProviderCard'), 'Must mount DirectoryServiceProviderCard');
  assert.ok(listContentSrc.includes('EmptyState'), 'Must reuse EmptyState');
});

console.log('\n── DIR-03 Barrel Exports & Component Reusability ─────────────────────');

const barrelPath = path.resolve(ROOT, 'src/components/directory/index.ts');
const barrelSrc = fs.existsSync(barrelPath) ? fs.readFileSync(barrelPath, 'utf8') : '';

report('DIR-03-01', 'src/components/directory/index.ts barrel exists', () => {
  assert.ok(fs.existsSync(barrelPath), 'index.ts barrel must exist');
});

report('DIR-03-02', 'Barrel reuses existing DirectoryLandlordCard without reinvention', () => {
  assert.ok(barrelSrc.includes('./directory-landlord-card'), 'Must re-export directory-landlord-card');
});

report('DIR-03-03', 'Barrel exports all directory components', () => {
  assert.ok(barrelSrc.includes('./DirectoryAgentCard'), 'Must export DirectoryAgentCard');
  assert.ok(barrelSrc.includes('./DirectoryServiceProviderCard'), 'Must export DirectoryServiceProviderCard');
  assert.ok(barrelSrc.includes('./DirectoryHeader'), 'Must export DirectoryHeader');
  assert.ok(barrelSrc.includes('./DirectorySearchBar'), 'Must export DirectorySearchBar');
  assert.ok(barrelSrc.includes('./DirectoryTabs'), 'Must export DirectoryTabs');
  assert.ok(barrelSrc.includes('./DirectoryListContent'), 'Must export DirectoryListContent');
  assert.ok(barrelSrc.includes('./ServiceRequestModal'), 'Must export ServiceRequestModal');
});

console.log('\n── DIR-04 Screen Integration (directory/index.tsx) ───────────────────');

const screenPath = path.resolve(ROOT, 'src/app/(app)/directory/index.tsx');
const screenSrc = fs.existsSync(screenPath) ? fs.readFileSync(screenPath, 'utf8') : '';
const lineCount = screenSrc.split('\n').length;

report('DIR-04-01', 'directory/index.tsx imports and invokes useDirectoryScreen', () => {
  assert.ok(screenSrc.includes("import { useDirectoryScreen } from '@/hooks/useDirectoryScreen'"), 'Must import useDirectoryScreen');
  assert.ok(screenSrc.includes('useDirectoryScreen()'), 'Must invoke useDirectoryScreen');
});

report('DIR-04-02', 'Screen mounts DirectoryHeader, DirectorySearchBar, and DirectoryTabs', () => {
  assert.ok(screenSrc.includes('<DirectoryHeader'), 'Must mount DirectoryHeader');
  assert.ok(screenSrc.includes('<DirectorySearchBar'), 'Must mount DirectorySearchBar');
  assert.ok(screenSrc.includes('<DirectoryTabs'), 'Must mount DirectoryTabs');
});

report('DIR-04-03', 'Screen mounts DirectoryListContent with all handlers', () => {
  assert.ok(screenSrc.includes('<DirectoryListContent'), 'Must mount DirectoryListContent');
});

report('DIR-04-04', 'Screen mounts ServiceRequestModal with all props connected', () => {
  assert.ok(screenSrc.includes('<ServiceRequestModal'), 'Must mount ServiceRequestModal');
  assert.ok(screenSrc.includes('visible={requestModalVisible}'), 'Must pass visible');
  assert.ok(screenSrc.includes('onSubmit={handleSendServiceRequest}'), 'Must pass onSubmit');
});

report('DIR-04-05', `Screen line count is concise (${lineCount} lines <= 120 lines vs 1194 previously)`, () => {
  assert.ok(lineCount <= 120, `Expected <= 120 lines, got ${lineCount}`);
});

console.log('\n════════════════════════════════════════════════════════════════════');
console.log(`  Total: ${passCount + failCount}  ✅ Passed: ${passCount}  ❌ Failed: ${failCount}`);
console.log('════════════════════════════════════════════════════════════════════\n');

if (failCount > 0) {
  process.exit(1);
}
