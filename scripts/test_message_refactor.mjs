/**
 * Automated test suite for Message Tab modular refactor
 * Verifies hook, atomic components, and screen integration
 *
 * Run: export PATH="/opt/homebrew/bin:$PATH" && node scripts/test_message_refactor.mjs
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
console.log('\n── MSG-01 Custom Hook (useConversations) ─────────────────────────────');

assert('MSG-01-01: useConversations.ts hook exists', exists('hooks/useConversations.ts'));

const hookSrc = readSrc('hooks/useConversations.ts');
assert('MSG-01-02: useConversations function is exported', hookSrc.includes('export function useConversations('));
assert('MSG-01-03: CONVERSATION_FILTER_TABS is exported', hookSrc.includes('export const CONVERSATION_FILTER_TABS'));
assert('MSG-01-04: Hook integrates RTK Query useGetConversationsQuery', hookSrc.includes('useGetConversationsQuery('));
assert('MSG-01-05: Hook integrates WebSocket useChatWebSocket', hookSrc.includes('useChatWebSocket()'));
assert('MSG-01-06: Hook handles debounced sync', hookSrc.includes('wsDebounceRef.current'));
assert('MSG-01-07: Hook computes unreadCounts per filter category', hookSrc.includes('unreadCounts: UnreadFilterCounts'));
assert('MSG-01-08: Hook computes filteredConversations for search and tab', hookSrc.includes('filteredConversations'));

// ---------------------------------------------------------------------------
console.log('\n── MSG-02 Atomic Components ─────────────────────────────────────────');

assert('MSG-02-01: MessageHeader component exists', exists('components/messages/MessageHeader.tsx'));
const headerSrc = readSrc('components/messages/MessageHeader.tsx');
assert('MSG-02-02: MessageHeader is exported and memoized', headerSrc.includes('export const MessageHeader') && headerSrc.includes('React.memo('));

assert('MSG-02-03: MessageSearchBar component exists', exists('components/messages/MessageSearchBar.tsx'));
const searchSrc = readSrc('components/messages/MessageSearchBar.tsx');
assert('MSG-02-04: MessageSearchBar is exported and memoized', searchSrc.includes('export const MessageSearchBar') && searchSrc.includes('React.memo('));

assert('MSG-02-05: ConversationFilterTabs component exists', exists('components/messages/ConversationFilterTabs.tsx'));
const tabsSrc = readSrc('components/messages/ConversationFilterTabs.tsx');
assert('MSG-02-06: ConversationFilterTabs is exported and memoized', tabsSrc.includes('export const ConversationFilterTabs') && tabsSrc.includes('React.memo('));

assert('MSG-02-07: MessageOptionsModal component exists', exists('components/messages/MessageOptionsModal.tsx'));
const modalSrc = readSrc('components/messages/MessageOptionsModal.tsx');
assert('MSG-02-08: MessageOptionsModal is exported and memoized', modalSrc.includes('export const MessageOptionsModal') && modalSrc.includes('React.memo('));

// ---------------------------------------------------------------------------
console.log('\n── MSG-03 Barrel Export & Reusability ───────────────────────────────');

assert('MSG-03-01: components/messages/index.ts barrel exists', exists('components/messages/index.ts'));
const barrelSrc = readSrc('components/messages/index.ts');
assert('MSG-03-02: Barrel exports ConversationList (reused)', barrelSrc.includes("export { ConversationList } from './ConversationList';"));
assert('MSG-03-03: Barrel exports MessageHeader', barrelSrc.includes("export { MessageHeader } from './MessageHeader';"));
assert('MSG-03-04: Barrel exports MessageSearchBar', barrelSrc.includes("export { MessageSearchBar } from './MessageSearchBar';"));
assert('MSG-03-05: Barrel exports ConversationFilterTabs', barrelSrc.includes("export { ConversationFilterTabs } from './ConversationFilterTabs';"));
assert('MSG-03-06: Barrel exports MessageOptionsModal', barrelSrc.includes("export { MessageOptionsModal } from './MessageOptionsModal';"));

// ---------------------------------------------------------------------------
console.log('\n── MSG-04 Screen Integration (message.tsx) ──────────────────────────');

const screenSrc = readSrc('app/(app)/(tabs)/message.tsx');
assert('MSG-04-01: message.tsx imports and uses useConversations hook', screenSrc.includes("useConversations()"));
assert('MSG-04-02: message.tsx mounts MessageHeader', screenSrc.includes('<MessageHeader'));
assert('MSG-04-03: message.tsx mounts MessageSearchBar conditionally', screenSrc.includes('<MessageSearchBar'));
assert('MSG-04-04: message.tsx mounts ConversationFilterTabs', screenSrc.includes('<ConversationFilterTabs'));
assert('MSG-04-05: message.tsx mounts ConversationList', screenSrc.includes('<ConversationList'));
assert('MSG-04-06: message.tsx mounts MessageOptionsModal', screenSrc.includes('<MessageOptionsModal'));
assert('MSG-04-07: Screen line count is under 120 lines (monolith eliminated)', screenSrc.split('\n').length <= 120);

// ---------------------------------------------------------------------------
console.log('\n════════════════════════════════════════════════════════════════════');
console.log(`  Total: ${passed + failed}  ✅ Passed: ${passed}  ❌ Failed: ${failed}`);
console.log('════════════════════════════════════════════════════════════════════\n');

if (failed > 0) {
  process.exit(1);
}

