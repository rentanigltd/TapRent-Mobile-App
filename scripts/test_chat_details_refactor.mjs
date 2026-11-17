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

console.log('\n── CHAT-01 Custom Hook (useChatDetails) ───────────────────────────');

const hookPath = path.resolve(ROOT, 'src/hooks/useChatDetails.ts');
const hookSrc = fs.existsSync(hookPath) ? fs.readFileSync(hookPath, 'utf8') : '';

report('CHAT-01-01', 'useChatDetails.ts exists and exports hook function', () => {
  assert.ok(fs.existsSync(hookPath), 'useChatDetails.ts must exist');
  assert.ok(hookSrc.includes('export function useChatDetails()'), 'Must export useChatDetails');
});

report('CHAT-01-02', 'Hook connects chat services and WebSocket synchronization', () => {
  assert.ok(hookSrc.includes('useGetConversationMessagesQuery'), 'Must use getConversationMessages');
  assert.ok(hookSrc.includes('useSendMessageMutation'), 'Must use sendMessage mutation');
  assert.ok(hookSrc.includes('useDeleteMessageMutation'), 'Must use deleteMessage mutation');
  assert.ok(hookSrc.includes('useChatWebSocket'), 'Must connect useChatWebSocket');
});

report('CHAT-01-03', 'Hook encapsulates Cloudinary image uploads and media selection', () => {
  assert.ok(hookSrc.includes('uploadImageToCloudinary'), 'Must use uploadImageToCloudinary');
  assert.ok(hookSrc.includes('handlePickImage'), 'Must provide handlePickImage');
  assert.ok(hookSrc.includes('handleRemoveSelectedImage'), 'Must provide handleRemoveSelectedImage');
  assert.ok(hookSrc.includes('selectedImageUri'), 'Must expose selectedImageUri');
  assert.ok(hookSrc.includes('isUploadingMedia'), 'Must expose isUploadingMedia');
});

report('CHAT-01-04', 'Hook manages message replies and optimistic local state', () => {
  assert.ok(hookSrc.includes('replyingToMessage'), 'Must expose replyingToMessage');
  assert.ok(hookSrc.includes('handleInitiateReply'), 'Must provide handleInitiateReply');
  assert.ok(hookSrc.includes('handleCancelReply'), 'Must provide handleCancelReply');
  assert.ok(hookSrc.includes('handleRetryMessage'), 'Must provide handleRetryMessage');
  assert.ok(hookSrc.includes('local_'), 'Must support local optimistic message ids');
});

report('CHAT-01-05', 'Hook handles message selection and batch delete/copy', () => {
  assert.ok(hookSrc.includes('isSelectionMode'), 'Must expose isSelectionMode');
  assert.ok(hookSrc.includes('selectedMessageIds'), 'Must expose selectedMessageIds');
  assert.ok(hookSrc.includes('handleLongPressMessage'), 'Must handle long press');
  assert.ok(hookSrc.includes('handlePressMessage'), 'Must handle selection toggle');
  assert.ok(hookSrc.includes('handleClearSelection'), 'Must handle clear selection');
  assert.ok(hookSrc.includes('handleDeleteSelected'), 'Must handle batch delete');
});

report('CHAT-01-06', 'Hook encapsulates Review & Report workflows with eligibility checks', () => {
  assert.ok(hookSrc.includes('useCheckReviewEligibilityQuery'), 'Must check review eligibility');
  assert.ok(hookSrc.includes('useCreateReviewMutation'), 'Must use create review mutation');
  assert.ok(hookSrc.includes('useSubmitReportMutation'), 'Must use report mutation');
  assert.ok(hookSrc.includes('handleSubmitRating'), 'Must provide handleSubmitRating');
  assert.ok(hookSrc.includes('handleSubmitReport'), 'Must provide handleSubmitReport');
  assert.ok(hookSrc.includes('canReviewCounterpart'), 'Must expose canReviewCounterpart');
});

console.log('\n── CHAT-02 Atomic Chat Components (src/components/chat/) ───────────────');

const componentsDir = path.resolve(ROOT, 'src/components/chat');

report('CHAT-02-01', 'Chat components folder and index barrel exist', () => {
  assert.ok(fs.existsSync(componentsDir), 'src/components/chat directory must exist');
  const indexPath = path.resolve(componentsDir, 'index.ts');
  assert.ok(fs.existsSync(indexPath), 'index.ts must exist');
});

report('CHAT-02-02', 'ChatHeader reuses UserAvatar and handles selection & status states', () => {
  const file = path.resolve(componentsDir, 'ChatHeader.tsx');
  assert.ok(fs.existsSync(file), 'ChatHeader.tsx must exist');
  const src = fs.readFileSync(file, 'utf8');
  assert.ok(src.includes("from '@/utils/avatar'"), 'Must reuse UserAvatar from @/utils/avatar');
  assert.ok(src.includes('isSelectionMode'), 'Must handle selection mode header');
  assert.ok(src.includes('selectedCount'), 'Must display selected count');
  assert.ok(src.includes('isOnline'), 'Must display online status indicator');
});

report('CHAT-02-03', 'ChatMessageBubble renders sender/receiver, quotes, media, system messages, and status ticks', () => {
  const file = path.resolve(componentsDir, 'ChatMessageBubble.tsx');
  assert.ok(fs.existsSync(file), 'ChatMessageBubble.tsx must exist');
  const src = fs.readFileSync(file, 'utf8');
  assert.ok(src.includes('isSender'), 'Must support sender layout');
  assert.ok(src.includes('isSystem'), 'Must support system messages');
  assert.ok(src.includes('reply_to'), 'Must render quoted reply preview');
  assert.ok(src.includes('media_urls'), 'Must render media photos');
  assert.ok(src.includes('statusTick') || src.includes('renderStatusIcon'), 'Must render status tick indicators');
});

report('CHAT-02-04', 'ChatDateHeader renders centered date badges', () => {
  const file = path.resolve(componentsDir, 'ChatDateHeader.tsx');
  assert.ok(fs.existsSync(file), 'ChatDateHeader.tsx must exist');
  const src = fs.readFileSync(file, 'utf8');
  assert.ok(src.includes('dateText'), 'Must render date text');
});

report('CHAT-02-05', 'ChatQuoteReplyBar renders dismissable quote preview', () => {
  const file = path.resolve(componentsDir, 'ChatQuoteReplyBar.tsx');
  assert.ok(fs.existsSync(file), 'ChatQuoteReplyBar.tsx must exist');
  const src = fs.readFileSync(file, 'utf8');
  assert.ok(src.includes('onCancelReply'), 'Must accept onCancelReply prop');
  assert.ok(src.includes('replyingTo'), 'Must accept replyingTo message');
});

report('CHAT-02-06', 'ChatInputBar supports multiline text, photo attachment, and send loading', () => {
  const file = path.resolve(componentsDir, 'ChatInputBar.tsx');
  assert.ok(fs.existsSync(file), 'ChatInputBar.tsx must exist');
  const src = fs.readFileSync(file, 'utf8');
  assert.ok(src.includes('onPickImage'), 'Must provide image picker trigger');
  assert.ok(src.includes('onRemoveSelectedImage'), 'Must allow removing attached image');
  assert.ok(src.includes('onSend'), 'Must provide onSend trigger');
});

report('CHAT-02-07', 'ChatOptionsModal provides contextual 3-dots actions', () => {
  const file = path.resolve(componentsDir, 'ChatOptionsModal.tsx');
  assert.ok(fs.existsSync(file), 'ChatOptionsModal.tsx must exist');
  const src = fs.readFileSync(file, 'utf8');
  assert.ok(src.includes('onReportPress'), 'Must handle report option');
  assert.ok(src.includes('onReviewPress'), 'Must handle review option');
});

report('CHAT-02-08', 'ChatReviewModal reuses StarRating and provides scrollable feedback form', () => {
  const file = path.resolve(componentsDir, 'ChatReviewModal.tsx');
  assert.ok(fs.existsSync(file), 'ChatReviewModal.tsx must exist');
  const src = fs.readFileSync(file, 'utf8');
  assert.ok(src.includes("from '@/components/review/StarRating'"), 'Must reuse StarRating');
  assert.ok(src.includes('onRate'), 'Must handle star rating selection');
  assert.ok(src.includes('selectedTags'), 'Must handle review tags');
  assert.ok(src.includes('ScrollView'), 'Must wrap in ScrollView for keyboard accessibility');
});

report('CHAT-02-09', 'ChatReportModal provides structured issue selection and details input', () => {
  const file = path.resolve(componentsDir, 'ChatReportModal.tsx');
  assert.ok(fs.existsSync(file), 'ChatReportModal.tsx must exist');
  const src = fs.readFileSync(file, 'utf8');
  assert.ok(src.includes('onSelectReason'), 'Must allow reason selection');
  assert.ok(src.includes('onChangeDetails'), 'Must allow details text editing');
  assert.ok(src.includes('ScrollView'), 'Must wrap in ScrollView for keyboard accessibility');
});

report('CHAT-02-10', 'ChatMediaPreviewModal and ChatUncertainMessageModal handle full-screen viewing and recovery', () => {
  const mediaFile = path.resolve(componentsDir, 'ChatMediaPreviewModal.tsx');
  assert.ok(fs.existsSync(mediaFile), 'ChatMediaPreviewModal.tsx must exist');
  const uncertainFile = path.resolve(componentsDir, 'ChatUncertainMessageModal.tsx');
  assert.ok(fs.existsSync(uncertainFile), 'ChatUncertainMessageModal.tsx must exist');
});

console.log('\n── CHAT-03 Screen Architecture (details.tsx) ───────────────────────');

const screenPath = path.resolve(ROOT, 'src/app/(app)/message/details.tsx');
const screenSrc = fs.existsSync(screenPath) ? fs.readFileSync(screenPath, 'utf8') : '';

report('CHAT-03-01', 'details.tsx line count is reduced by over 90% (from 3,129 to < 270 lines)', () => {
  const lines = screenSrc.split('\n').length;
  console.log(`     Current lines in details.tsx: ${lines} (previously 3,129 lines)`);
  assert.ok(lines < 270, `Screen line count must be < 270, got ${lines}`);
});

report('CHAT-03-02', 'Screen reuses SwipeableMessageRow from @/components/messages/SwipeableMessageRow', () => {
  assert.ok(
    screenSrc.includes("from '@/components/messages/SwipeableMessageRow'"),
    'Must reuse SwipeableMessageRow without reinvention'
  );
  assert.ok(screenSrc.includes('<SwipeableMessageRow'), 'Must render SwipeableMessageRow');
});

report('CHAT-03-03', 'Screen delegates state orchestration entirely to useChatDetails hook', () => {
  assert.ok(screenSrc.includes("from '@/hooks/useChatDetails'"), 'Must import useChatDetails');
  assert.ok(screenSrc.includes('useChatDetails()'), 'Must invoke useChatDetails()');
});

report('CHAT-03-04', 'Screen composes atomic chat components cleanly', () => {
  assert.ok(screenSrc.includes('<ChatHeader'), 'Must render ChatHeader');
  assert.ok(screenSrc.includes('<ChatMessageBubble'), 'Must render ChatMessageBubble');
  assert.ok(screenSrc.includes('<ChatDateHeader'), 'Must render ChatDateHeader');
  assert.ok(screenSrc.includes('<ChatInputBar'), 'Must render ChatInputBar');
  assert.ok(screenSrc.includes('<ChatOptionsModal'), 'Must render ChatOptionsModal');
  assert.ok(screenSrc.includes('<ChatReportModal'), 'Must render ChatReportModal');
  assert.ok(screenSrc.includes('<ChatReviewModal'), 'Must render ChatReviewModal');
  assert.ok(screenSrc.includes('<ChatMediaPreviewModal'), 'Must render ChatMediaPreviewModal');
  assert.ok(screenSrc.includes('<ChatUncertainMessageModal'), 'Must render ChatUncertainMessageModal');
});

console.log('\n────────────────────────────────────────────────────────────────────');
console.log(`Results: ${passCount} passed, ${failCount} failed.`);
if (failCount > 0) {
  process.exit(1);
} else {
  console.log('All chat details refactoring tests passed successfully!\n');
}

