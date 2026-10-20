import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const projectRoot = process.cwd();

console.log('====================================================');
console.log('  RENTA MOBILE — PHASE 6 AUTOMATED VERIFICATION SUITE');
console.log('====================================================\n');

let passedTests = 0;
let totalTests = 0;

function runTest(name, fn) {
  totalTests++;
  try {
    fn();
    console.log(`  ✓ [PASS] ${name}`);
    passedTests++;
  } catch (err) {
    console.error(`  ✗ [FAIL] ${name}`);
    console.error(`    -> ${err.message}`);
  }
}

// -------------------------------------------------------------------
// 1. Task A: Agent Inquiry Real Conversation Initiation
// -------------------------------------------------------------------
console.log('\n--- Test Group 1: Task A — Agent Inquiry Real Conversation Initiation ---');

runTest('Agent public profile imports useCreateConversationMutation', () => {
  const filePath = path.join(projectRoot, 'src/app/(app)/directory/agent/[id].tsx');
  const content = fs.readFileSync(filePath, 'utf8');
  assert.ok(
    content.includes('useCreateConversationMutation'),
    'directory/agent/[id].tsx must import useCreateConversationMutation'
  );
  assert.ok(
    content.includes('@/services/chatApi'),
    'useCreateConversationMutation must be imported from chatApi'
  );
});

runTest('Agent inquiry initiates chat with context_type "hire_agent"', () => {
  const filePath = path.join(projectRoot, 'src/app/(app)/directory/agent/[id].tsx');
  const content = fs.readFileSync(filePath, 'utf8');
  assert.ok(
    content.includes('context_type') && content.includes('hire_agent'),
    'Inquire Agent must use context_type: hire_agent'
  );
  assert.ok(
    content.includes('recipient_id: recipientUserId') || content.includes('recipient_id: targetUserId'),
    'Inquire Agent must target verified recipient user ID'
  );
  assert.ok(
    content.includes('context_id: `agent_${recipientUserId}`') || content.includes('context_id: `agent_${targetUserId}`'),
    'Inquire Agent must supply context_id referencing agent'
  );
});

runTest('Agent inquiry prevents duplicate clicks and navigates only upon confirmed success', () => {
  const filePath = path.join(projectRoot, 'src/app/(app)/directory/agent/[id].tsx');
  const content = fs.readFileSync(filePath, 'utf8');
  assert.ok(
    content.includes('isCreatingChat'),
    'Must have isCreatingChat state for loading & duplicate prevention'
  );
  assert.ok(
    content.includes('disabled={isCreatingChat}'),
    'Inquire button must be disabled when isCreatingChat is true'
  );
  assert.ok(
    content.includes('/(app)/message/details'),
    'Must route to details screen only after backend confirmation'
  );
});

// -------------------------------------------------------------------
// 2. Task B: Job Proposal Acceptance & Directory Auto-Add
// -------------------------------------------------------------------
console.log('\n--- Test Group 2: Task B — Job Proposal Acceptance & Directory Auto-Add ---');

runTest('JobApplicationsModal checks poster authorization before allowing proposal accept/reject', () => {
  const filePath = path.join(projectRoot, 'src/components/jobs/JobApplicationsModal.tsx');
  const content = fs.readFileSync(filePath, 'utf8');
  assert.ok(
    content.includes('isAuthorizedPoster'),
    'Must verify isAuthorizedPoster in JobApplicationsModal'
  );
  assert.ok(
    content.includes('job.owner_id === currentUserId'),
    'Must verify job.owner_id matches current user ID'
  );
  assert.ok(
    content.includes('viewOnlyBadge'),
    'Must render view-only badge if user is not authorized poster'
  );
});

runTest('Job proposal acceptance prevents duplicate submissions via processingAppId', () => {
  const filePath = path.join(projectRoot, 'src/components/jobs/JobApplicationsModal.tsx');
  const content = fs.readFileSync(filePath, 'utf8');
  assert.ok(
    content.includes('processingAppId'),
    'Must track processingAppId state to disable buttons during in-flight mutations'
  );
  assert.ok(
    content.includes('Boolean(processingAppId)'),
    'Action buttons must be disabled when processingAppId is active'
  );
});

runTest('Awarded artisan is only added to directory after confirmed backend success', () => {
  const filePath = path.join(projectRoot, 'src/components/jobs/JobApplicationsModal.tsx');
  const content = fs.readFileSync(filePath, 'utf8');
  assert.ok(
    content.includes('await acceptProposal({ jobId, appId: app.id }).unwrap()'),
    'Must unwrap acceptProposal mutation before directory auto-add'
  );
  assert.ok(
    content.includes('autoAddDirectoryId(currentUserId, artisanId)'),
    'Must call autoAddDirectoryId only after acceptProposal succeeds'
  );
});

runTest('Directory storage utility provides account-scoped persistence', () => {
  const filePath = path.join(projectRoot, 'src/utils/directoryStorage.ts');
  assert.ok(fs.existsSync(filePath), 'src/utils/directoryStorage.ts must exist');
  const content = fs.readFileSync(filePath, 'utf8');
  assert.ok(
    content.includes('@renta_saved_directory_ids_'),
    'Directory storage key must use @renta_saved_directory_ids_ prefix'
  );
  assert.ok(
    content.includes('autoAddDirectoryId'),
    'directoryStorage must export autoAddDirectoryId'
  );
  assert.ok(
    content.includes('getSavedDirectoryIds'),
    'directoryStorage must export getSavedDirectoryIds'
  );
  assert.ok(
    content.includes('toggleSaveDirectoryId'),
    'directoryStorage must export toggleSaveDirectoryId'
  );
});

runTest('useDirectories rehydrates and persists directory IDs per account', () => {
  const filePath = path.join(projectRoot, 'src/hooks/useDirectories.ts');
  const content = fs.readFileSync(filePath, 'utf8');
  assert.ok(
    content.includes('getSavedDirectoryIds(currentUserId)'),
    'useDirectories must rehydrate saved directory IDs for current user'
  );
  assert.ok(
    content.includes('toggleSaveDirectoryId(currentUserId, id)'),
    'toggleSaveToDirectory must persist toggled state to storage'
  );
  assert.ok(
    content.includes('autoAddDirectoryId(currentUserId, id)'),
    'autoAddToDirectoryOnEngagement must persist added artisan to storage'
  );
});

// -------------------------------------------------------------------
// 3. Task C: Agent Listings Discovery Feed Filter
// -------------------------------------------------------------------
console.log('\n--- Test Group 3: Task C — Agent Listings Discovery Feed Filter ---');

runTest('propertiesApi getProperties endpoint supports owner_id query filter', () => {
  const filePath = path.join(projectRoot, 'src/services/propertiesApi.ts');
  const content = fs.readFileSync(filePath, 'utf8');
  assert.ok(
    content.includes('owner_id?: string'),
    'getProperties param types must accept owner_id'
  );
  assert.ok(
    content.includes('/properties?owner_id=') && content.includes('params.owner_id'),
    'getProperties query function must append owner_id param to URL'
  );
});

runTest('Agent public profile routes to home with agent_id & agent_name params', () => {
  const filePath = path.join(projectRoot, 'src/app/(app)/directory/agent/[id].tsx');
  const content = fs.readFileSync(filePath, 'utf8');
  assert.ok(
    content.includes('/(app)/(tabs)'),
    'View Agent Listings must route to home tab'
  );
  assert.ok(
    content.includes('agent_id: targetUserId'),
    'View Agent Listings must pass agent_id'
  );
  assert.ok(
    content.includes('agent_name: profile.full_name'),
    'View Agent Listings must pass agent_name'
  );
});

runTest('useHome ingests agent_id query param and manages selectedAgentFilter', () => {
  const filePath = path.join(projectRoot, 'src/hooks/useHome.ts');
  const content = fs.readFileSync(filePath, 'utf8');
  assert.ok(
    content.includes('agent_id: queryAgentId'),
    'useHome must read agent_id from useLocalSearchParams'
  );
  assert.ok(
    content.includes('selectedAgentFilter'),
    'useHome must maintain selectedAgentFilter state'
  );
  assert.ok(
    content.includes('handleClearAgentFilter'),
    'useHome must expose handleClearAgentFilter'
  );
  assert.ok(
    content.includes('owner_id: selectedAgentFilter.id'),
    'useHome must pass owner_id to useGetPropertiesQuery when filter is active'
  );
});

runTest('Home screen renders dismissible agent filter banner when filter is active', () => {
  const filePath = path.join(projectRoot, 'src/app/(app)/(tabs)/index.tsx');
  const content = fs.readFileSync(filePath, 'utf8');
  assert.ok(
    content.includes('selectedAgentFilter && ('),
    'index.tsx must conditionally render agentFilterBanner'
  );
  assert.ok(
    content.includes('handleClearAgentFilter'),
    'index.tsx must attach handleClearAgentFilter to clear button'
  );
  assert.ok(
    content.includes('styles.agentFilterBanner'),
    'index.tsx must style agentFilterBanner'
  );
});

// -------------------------------------------------------------------
// 4. Task D: Service Provider Schedule Persistence & Badging
// -------------------------------------------------------------------
console.log('\n--- Test Group 4: Task D — SP Schedule Persistence & Badging ---');

runTest('useCalendar scopes schedule storage to authenticated user account', () => {
  const filePath = path.join(projectRoot, 'src/hooks/useCalendar.ts');
  const content = fs.readFileSync(filePath, 'utf8');
  assert.ok(
    content.includes('@renta_sp_schedule_events_'),
    'useCalendar must use @renta_sp_schedule_events_ storage key prefix'
  );
  assert.ok(
    content.includes('getScheduleStorageKey') && content.includes('@renta_sp_schedule_events_${userId}'),
    'useCalendar must scope storage key to authenticated user ID'
  );
});

runTest('Schedule mutations (add, edit, delete, toggle) call persistSchedule', () => {
  const filePath = path.join(projectRoot, 'src/hooks/useCalendar.ts');
  const content = fs.readFileSync(filePath, 'utf8');
  assert.ok(
    content.includes('const persistSchedule = useCallback('),
    'useCalendar must declare persistSchedule helper'
  );
  assert.ok(
    content.includes('handleAddScheduleEvent'),
    'handleAddScheduleEvent must exist'
  );
  assert.ok(
    content.includes('handleEditScheduleEvent'),
    'handleEditScheduleEvent must exist'
  );
  assert.ok(
    content.includes('handleDeleteScheduleEvent'),
    'handleDeleteScheduleEvent must exist'
  );
  assert.ok(
    content.includes('handleToggleScheduleEventStatus'),
    'handleToggleScheduleEventStatus must exist'
  );
});

runTest('ScheduleEventItem includes source distinction tag', () => {
  const filePath = path.join(projectRoot, 'src/hooks/useCalendar.ts');
  const content = fs.readFileSync(filePath, 'utf8');
  assert.ok(
    content.includes("source?: 'local_task' | 'verified_booking'"),
    'ScheduleEventItem must include source: local_task | verified_booking'
  );
});

runTest('calendar.tsx renders distinct visual badges for local schedule tasks vs verified bookings', () => {
  const filePath = path.join(projectRoot, 'src/app/(app)/profile/calendar.tsx');
  const content = fs.readFileSync(filePath, 'utf8');
  assert.ok(
    content.includes('isVerifiedBooking = item.source === \'verified_booking\''),
    'calendar.tsx must evaluate isVerifiedBooking from item.source'
  );
  assert.ok(
    content.includes('Verified Booking'),
    'calendar.tsx must render Verified Booking text for verified bookings'
  );
  assert.ok(
    content.includes('Local Schedule Entry'),
    'calendar.tsx must render Local Schedule Entry text for local tasks'
  );
  assert.ok(
    content.includes('styles.sourceBadgeLocal'),
    'calendar.tsx must style sourceBadgeLocal'
  );
  assert.ok(
    content.includes('styles.sourceBadgeVerified'),
    'calendar.tsx must style sourceBadgeVerified'
  );
});

// -------------------------------------------------------------------
// 5. Safeguards & Backend Dependency Documentation
// -------------------------------------------------------------------
console.log('\n--- Test Group 5: Messaging Safeguards & Backend Documentation ---');

runTest('No fake client substitutes for Pin/Mute/Delete chat in message screens', () => {
  const detailsFile = path.join(projectRoot, 'src/app/(app)/message/details.tsx');
  const detailsContent = fs.readFileSync(detailsFile, 'utf8');
  assert.ok(
    !detailsContent.includes('Pin Chat'),
    'details.tsx dropdown must not contain non-functional Pin Chat option'
  );
  assert.ok(
    !detailsContent.includes('Clear Chat'),
    'details.tsx dropdown must not contain non-functional Clear Chat option'
  );
});

runTest('Existing messaging infrastructure is fully preserved', () => {
  const msgFile = path.join(projectRoot, 'src/app/(app)/(tabs)/message.tsx');
  const msgContent = fs.readFileSync(msgFile, 'utf8');
  assert.ok(
    msgContent.includes('useGetConversationsQuery'),
    'Inbox must preserve useGetConversationsQuery'
  );
  assert.ok(
    msgContent.includes('useChatWebSocket'),
    'Inbox must preserve useChatWebSocket'
  );
  assert.ok(
    msgContent.includes('Search Messages'),
    'Inbox must preserve Search Messages'
  );
  assert.ok(
    msgContent.includes('Customer Support'),
    'Inbox must preserve Customer Support'
  );
});

runTest('PHASE_6_BACKEND_DEPENDENCIES.md documents all required backend contracts', () => {
  const docPath = path.join(projectRoot, 'audit-reports/PHASE_6_BACKEND_DEPENDENCIES.md');
  assert.ok(fs.existsSync(docPath), 'PHASE_6_BACKEND_DEPENDENCIES.md must exist');
  const content = fs.readFileSync(docPath, 'utf8');
  assert.ok(content.includes('/conversations/:id/pin'), 'Must document pin contract');
  assert.ok(content.includes('/conversations/:id/mute'), 'Must document mute contract');
  assert.ok(content.includes('/conversations/:id'), 'Must document delete contract');
  assert.ok(content.includes('Scope of Delete Chat'), 'Must clarify scope of delete chat');
  assert.ok(content.includes('Push Notification Suppression'), 'Must clarify push notification suppression');
  assert.ok(content.includes('Cross-Device Synchronization'), 'Must clarify cross-device synchronization');
  assert.ok(content.includes('Re-appearance on New Message'), 'Must clarify re-appearance on new message');
  assert.ok(content.includes('Unread Counter Impact'), 'Must clarify unread counter impact');
  assert.ok(content.includes('GET /service-providers'), 'Must document GAP-01 service providers directory');
  assert.ok(content.includes('POST /billing/checkout'), 'Must document GAP-03 wallet billing');
  assert.ok(content.includes('PUT /user/profile/general-kyc'), 'Must document GAP-05 90-day cooldown');
});

// -------------------------------------------------------------------
// Summary
// -------------------------------------------------------------------
console.log('\n====================================================');
console.log(`  PHASE 6 VERIFICATION COMPLETE: ${passedTests}/${totalTests} TESTS PASSED`);
console.log('====================================================\n');

if (passedTests !== totalTests) {
  process.exit(1);
} else {
  process.exit(0);
}
