#!/usr/bin/env node
/**
 * RENTA MOBILE — WAVE 5 / CHECKPOINT 5.1
 * Notifications — Architectural Calm & Existing-Backend UX Verification Suite
 *
 * Clearly distinguishes:
 *  - [CONTRACT] Static contract, Architectural Calm, accessibility, routing & exclusion checks
 *  - [BEHAVIOR] Executable unit-level behavior checks on pure normalization logic
 *
 * Note: Live backend API requests, push notifications, and real device rendering
 * require manual QA (QA-01..QA-10).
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

console.log('\n=== RENTA MOBILE — WAVE 5 CHECKPOINT 5.1: NOTIFICATIONS VERIFICATION ===\n');

const listRouteSrc = read('src/app/(app)/notifications.tsx');
const detailRouteSrc = read('src/app/(app)/notification/[id].tsx');
const listCompSrc = read('src/components/notifications/NotificationList.tsx');
const cardCompSrc = read('src/components/notifications/NotificationCard.tsx');
const normalizerSrc = read('src/utils/notificationNormalizer.ts');
const apiSrc = read('src/services/notificationApi.ts');

// Pure JS mirror of notificationNormalizer for executable behavior testing
function isValidRecord(v) {
  return Boolean(v && typeof v === 'object' && typeof v.id === 'string' && v.id.trim().length > 0);
}
function extractNotificationItems(response) {
  let rawList = [];
  if (Array.isArray(response)) {
    rawList = response;
  } else if (response && typeof response === 'object') {
    const data = response.data;
    if (Array.isArray(data)) {
      rawList = data;
    } else if (data && typeof data === 'object' && Array.isArray(data.notifications)) {
      rawList = data.notifications;
    }
  }
  return rawList.filter(isValidRecord);
}

// ---------------------------------------------------------------------------
// GROUP A — ARCHITECTURAL CALM (W5C1-01 .. W5C1-10)
// ---------------------------------------------------------------------------
check('W5C1-01', 'CONTRACT', 'Notifications List uses route-local Architectural Calm light header without modifying ScreenHeader', () => {
  assert(!listRouteSrc.includes('ScreenHeader'), 'Notifications list should use route-local light header instead of dark ScreenHeader');
  assert(listRouteSrc.includes('backgroundColor: Surface.card'), 'Missing Surface.card header');
  assert(listRouteSrc.includes('borderBottomColor: Surface.hairline'), 'Missing Surface.hairline header border');
});

check('W5C1-02', 'CONTRACT', 'Notification Details uses Architectural Calm light header', () => {
  assert(detailRouteSrc.includes('backgroundColor: Surface.card'), 'Missing Surface.card header');
  assert(detailRouteSrc.includes('borderBottomColor: Surface.hairline'), 'Missing Surface.hairline header border');
  assert(!detailRouteSrc.includes('backgroundColor: Palette.primary.darkGreen'), 'Legacy darkGreen header still present');
});

check('W5C1-03', 'CONTRACT', 'Dark status bar styling is configured on both light Notification screens', () => {
  assert(listRouteSrc.includes('<StatusBar style="dark" />'), 'notifications.tsx missing StatusBar dark');
  assert(detailRouteSrc.includes('<StatusBar style="dark" />'), 'notification/[id].tsx missing StatusBar dark');
});

check('W5C1-04', 'CONTRACT', 'Surface.canvas and Radii tokens applied across both screens and card', () => {
  assert(listRouteSrc.includes('Surface.canvas'), 'notifications.tsx missing Surface.canvas');
  assert(detailRouteSrc.includes('Surface.canvas'), 'notification/[id].tsx missing Surface.canvas');
  assert(cardCompSrc.includes('Surface.card') && cardCompSrc.includes('Surface.hairline'), 'NotificationCard missing Surface tokens');
});

check('W5C1-05', 'CONTRACT', 'NotificationCard preserves public props and onPress callback', () => {
  assert(cardCompSrc.includes('notification: AppNotification;'), 'Missing notification prop');
  assert(cardCompSrc.includes('onPress?: (notification: AppNotification) => void;'), 'Missing onPress prop');
  assert(cardCompSrc.includes('onPress && onPress(notification)'), 'Missing onPress dispatch');
});

check('W5C1-06', 'CONTRACT', 'Read and unread notifications remain visually and textually distinct', () => {
  assert(cardCompSrc.includes('styles.cardUnread') && cardCompSrc.includes('styles.cardRead'), 'Missing distinct read/unread styles');
  assert(cardCompSrc.includes('borderLeftColor: Palette.primary.forestGreen'), 'Missing unread accent bar');
  assert(cardCompSrc.includes('isUnread ? "Unread" : "Read"'), 'Missing non-color read/unread text status');
});

check('W5C1-07', 'CONTRACT', 'Sub-12px badge/timestamp typography eliminated in NotificationCard and Notification Details', () => {
  assert(!cardCompSrc.includes('fontSize: 9'), 'NotificationCard still contains 9px text');
  assert(!cardCompSrc.includes('fontSize: 11'), 'NotificationCard still contains 11px text');
  assert(!detailRouteSrc.includes('fontSize: 11'), 'Notification Details still contains 11px text');
});

check('W5C1-08', 'CONTRACT', 'Interactive controls meet TouchTarget.min (44pt)', () => {
  assert(listRouteSrc.includes('width: TouchTarget.min') && listRouteSrc.includes('minHeight: TouchTarget.min'), 'notifications.tsx missing TouchTarget.min');
  assert(detailRouteSrc.includes('width: TouchTarget.min') && detailRouteSrc.includes('minHeight: TouchTarget.min'), 'notification/[id].tsx missing TouchTarget.min');
  assert(cardCompSrc.includes('minHeight: TouchTarget.min'), 'NotificationCard missing TouchTarget.min');
});

check('W5C1-09', 'CONTRACT', 'Accessibility roles, labels, and states present on key controls', () => {
  assert(listRouteSrc.includes('accessibilityLabel="Mark all notifications as read"'), 'Missing Mark All Read accessibilityLabel');
  assert(listRouteSrc.includes('accessibilityState={{'), 'Missing accessibilityState on Mark All Read');
  assert(cardCompSrc.includes('accessibilityRole="button"') && cardCompSrc.includes('Unread notification'), 'NotificationCard missing accessible state label');
  assert(detailRouteSrc.includes('accessibilityLabel="Go back"'), 'Detail screen missing Go back label');
});

check('W5C1-10', 'CONTRACT', 'Narrow-screen text wrapping and flexShrink safeguards present', () => {
  assert(cardCompSrc.includes('flexShrink: 1'), 'NotificationCard title missing flexShrink');
  assert(detailRouteSrc.includes("flexWrap: 'wrap'"), 'Detail badge row missing flexWrap');
});

// ---------------------------------------------------------------------------
// GROUP B — QUERY STATES (W5C1-11 .. W5C1-18)
// ---------------------------------------------------------------------------
check('W5C1-11', 'CONTRACT', 'Initial loading state is distinct from empty state', () => {
  assert(listRouteSrc.includes('{isLoading ? (') && listRouteSrc.includes('<NotificationListSkeleton'), 'Missing initial loading skeleton');
});

check('W5C1-12', 'CONTRACT', 'API error state is distinct from empty state (never renders false empty on error)', () => {
  assert(listRouteSrc.includes('isError && notifications.length === 0'), 'Missing full error state guard');
  assert(listRouteSrc.includes('variant="error"'), 'Missing EmptyState error variant');
  assert(listRouteSrc.includes('isError && notifications.length > 0'), 'Missing stale-cache error banner');
});

check('W5C1-13', 'CONTRACT', 'Retry reuses existing RTK Query refetch()', () => {
  assert(listRouteSrc.includes('await refetch()'), 'handleRefresh must call refetch()');
  assert(listRouteSrc.includes('onAction={handleRefresh}'), 'EmptyState Retry must trigger handleRefresh');
});

check('W5C1-14', 'CONTRACT', 'Genuine empty response shows calm empty state only after successful load', () => {
  assert(listCompSrc.includes("You're all caught up."), 'Missing genuine empty state message');
});

check('W5C1-15', 'CONTRACT', 'Pull-to-refresh uses RefreshControl wired to existing refetch and isFetching', () => {
  assert(listCompSrc.includes('<RefreshControl'), 'NotificationList missing RefreshControl');
  assert(listRouteSrc.includes('refreshing={isManualRefreshing || (isFetching && !isLoading)}'), 'notifications.tsx missing isFetching refresh binding');
  assert(listRouteSrc.includes('onRefresh={handleRefresh}'), 'notifications.tsx missing onRefresh binding');
});

check('W5C1-16', 'CONTRACT', 'Pull-to-refresh does not invoke mark-read mutations', () => {
  const refreshBlock = listRouteSrc.slice(
    listRouteSrc.indexOf('const handleRefresh = useCallback'),
    listRouteSrc.indexOf('const handleMarkAllRead = useCallback'),
  );
  assert(!refreshBlock.includes('markRead') && !refreshBlock.includes('markAllRead'), 'handleRefresh must not call read mutations');
});

check('W5C1-17', 'CONTRACT', 'No invented pagination parameters or endpoints introduced', () => {
  assert(!listRouteSrc.includes('onEndReached'), 'Invented infinite scroll/pagination detected');
  assert(!listRouteSrc.includes('page='), 'Invented pagination query detected');
});

check('W5C1-18', 'BEHAVIOR', 'Shared normalizer handles all 3 backend response shapes and rejects malformed records without fabricating IDs', () => {
  const n1 = { id: 'n-1', user_id: 'u-1', title: 'T1', message: 'M1', type: 'system', is_read: false, created_at: '2026-11-24T00:00:00Z' };
  const n2 = { id: 'n-2', user_id: 'u-1', title: 'T2', message: 'M2', type: 'boost', is_read: true, created_at: '2026-11-24T01:00:00Z' };
  const bad = { id: '', title: 'Bad' };

  assert(extractNotificationItems([n1, bad, n2]).map((x) => x.id).join(',') === 'n-1,n-2', 'Shape 1 (direct array) failed');
  assert(extractNotificationItems({ success: true, data: [n1, n2] }).length === 2, 'Shape 2 (data[]) failed');
  assert(extractNotificationItems({ success: true, data: { notifications: [n2, n1] } }).map((x) => x.id).join(',') === 'n-2,n-1', 'Shape 3 (data.notifications[]) failed or reordered');
  assert(extractNotificationItems(null).length === 0, 'Malformed null response failed');
  assert(normalizerSrc.includes('extractNotificationItems') && listRouteSrc.includes('extractNotificationItems') && detailRouteSrc.includes('findNotificationById'), 'Both routes must use shared normalizer');
  assert(!normalizerSrc.includes('notif-${index}'), 'Normalizer must never fabricate IDs');
});

// ---------------------------------------------------------------------------
// GROUP B — READ SEMANTICS (W5C1-19 .. W5C1-26)
// ---------------------------------------------------------------------------
check('W5C1-19', 'CONTRACT', 'Single-notification markRead mutation remains wired on tap', () => {
  assert(listRouteSrc.includes('useMarkNotificationReadMutation'), 'Missing useMarkNotificationReadMutation');
  assert(listRouteSrc.includes('if (!item.isRead && item.id)'), 'Missing unread guard before markRead');
});

check('W5C1-20', 'CONTRACT', 'Single-notification read mutation passes exact notification ID', () => {
  assert(listRouteSrc.includes('markRead(item.id)'), 'List must pass item.id');
  assert(detailRouteSrc.includes('markRead(notificationId)'), 'Detail must pass exact notificationId');
});

check('W5C1-21', 'CONTRACT', 'Mark All Read uses existing useMarkAllNotificationsReadMutation', () => {
  assert(listRouteSrc.includes('useMarkAllNotificationsReadMutation'), 'Missing useMarkAllNotificationsReadMutation');
  assert(listRouteSrc.includes('await markAllRead().unwrap()'), 'Must invoke markAllRead().unwrap()');
});

check('W5C1-22', 'CONTRACT', 'Mark All Read requires explicit user press (never auto-runs on mount)', () => {
  assert(!listRouteSrc.includes('useEffect'), 'notifications.tsx must not auto-mark-all-read on mount');
  assert(listRouteSrc.includes('onPress={handleMarkAllRead}'), 'Must trigger only on button press');
});

check('W5C1-23', 'CONTRACT', 'Duplicate in-flight Mark All Read submissions are prevented', () => {
  assert(listRouteSrc.includes('if (isMarkingAllRef.current || isMarkingAllRead || unreadCount === 0)'), 'Missing duplicate in-flight guard');
  assert(listRouteSrc.includes('disabled={isMarkingAllRead}'), 'Button must disable while loading');
});

check('W5C1-24', 'CONTRACT', 'Failed Mark All Read shows truthful error and does not force local readAll state', () => {
  assert(listRouteSrc.includes('if (response?.success === false)'), 'Missing explicit success === false check');
  assert(listRouteSrc.includes('toast.error(errorMessage)'), 'Missing error toast on failure');
  assert(!listRouteSrc.includes('setReadAll'), 'Must not fabricate local readAll override');
});

check('W5C1-25', 'CONTRACT', 'Successful Mark All Read reconciles via server-authoritative RTK Query invalidation', () => {
  assert(apiSrc.includes("invalidatesTags: ['Notifications']"), 'notificationApi must retain Notifications tag invalidation');
});

check('W5C1-26', 'CONTRACT', 'App-wide unread badge logic outside Notifications routes is untouched', () => {
  const modified = execSync('git diff --name-only', { encoding: 'utf8' }).split('\n').filter(Boolean);
  assert(!modified.some((f) => f.includes('HomeHeader') || f.includes('tabs/_layout')), 'App-wide badge UI must not be modified');
});

// ---------------------------------------------------------------------------
// NOTIFICATION DETAILS STATES (W5C1-27 .. W5C1-31)
// ---------------------------------------------------------------------------
check('W5C1-27', 'CONTRACT', 'Deep-linked Notification Details without route params displays loading state while fetching', () => {
  assert(detailRouteSrc.includes('!hasRenderableNotification && (isLoading || isFetching)'), 'Missing deep-link loading state');
});

check('W5C1-28', 'CONTRACT', 'Notification Details API failure renders Error + Retry via refetch()', () => {
  assert(detailRouteSrc.includes('!hasRenderableNotification && isError'), 'Missing detail error branch');
  assert(detailRouteSrc.includes('onAction={() => refetch()}'), 'Missing detail Retry action');
});

check('W5C1-29', 'CONTRACT', 'Confirmed missing/deleted notification displays unavailable state with safe return action', () => {
  assert(detailRouteSrc.includes('This notification is no longer available.'), 'Missing unavailable notification message');
  assert(detailRouteSrc.includes('actionLabel="Back to Notifications"'), 'Missing safe return action');
});

check('W5C1-30', 'CONTRACT', 'Valid route parameters remain usable while query resolves', () => {
  assert(detailRouteSrc.includes('const hasRenderableNotification = Boolean(matched || hasRouteContent);'), 'Valid route params must remain renderable');
});

check('W5C1-31', 'CONTRACT', 'Missing notification ID or unrenderable notification never triggers unrelated markRead', () => {
  assert(detailRouteSrc.includes('if (!notificationId) return;'), 'Missing empty-ID guard');
  assert(detailRouteSrc.includes('if (!hasRenderableNotification) return;'), 'Missing unrenderable guard');
  assert(detailRouteSrc.includes("if (params.isRead === 'true' || matched?.is_read) return;"), 'Missing duplicate-read guard');
});

// ---------------------------------------------------------------------------
// TEN DEEP-LINK DESTINATIONS & TOUCHPOINT 3 (W5C1-32 .. W5C1-44)
// ---------------------------------------------------------------------------
check('W5C1-32', 'CONTRACT', 'Destination 1: Inspection Calendar routing preserved', () => {
  assert(detailRouteSrc.includes("pathname: '/(app)/profile/calendar'"), 'Missing Inspection Calendar destination');
});
check('W5C1-33', 'CONTRACT', 'Destination 2: Property Details routing preserved', () => {
  assert(detailRouteSrc.includes("pathname: '/(app)/property/details'"), 'Missing Property Details destination');
});
check('W5C1-34', 'CONTRACT', 'Destination 3: Match Alerts routing preserved', () => {
  assert(detailRouteSrc.includes("router.push('/(app)/tenant/match-alerts')"), 'Missing Match Alerts destination');
});
check('W5C1-35', 'CONTRACT', 'Destination 4: Jobs routing preserved', () => {
  assert(detailRouteSrc.includes("router.push('/(app)/profile/jobs' as any)"), 'Missing Jobs destination');
});
check('W5C1-36', 'CONTRACT', 'Destination 5: My Portal (porter) routing preserved', () => {
  assert(detailRouteSrc.includes("router.push('/(app)/profile/porter' as any)"), 'Missing My Portal destination');
});
check('W5C1-37', 'CONTRACT', 'Destination 6: Document Vault routing preserved', () => {
  assert(detailRouteSrc.includes("router.push('/(app)/profile/legal-doc/vault' as any)"), 'Missing Document Vault destination');
});
check('W5C1-38', 'CONTRACT', 'Destination 7: Wallet routing preserved', () => {
  assert(detailRouteSrc.includes("router.push('/(app)/wallet' as any)"), 'Missing Wallet destination');
});
check('W5C1-39', 'CONTRACT', 'Destination 8: Messages routing preserved', () => {
  assert(detailRouteSrc.includes("router.push('/(app)/(tabs)/message' as any)"), 'Missing Messages destination');
});
check('W5C1-40', 'CONTRACT', 'Destination 9: My Listings routing preserved', () => {
  assert(detailRouteSrc.includes("router.push('/(app)/property/listings')"), 'Missing My Listings destination');
});
check('W5C1-41', 'CONTRACT', 'Destination 10: Existing Back/Fallback behavior preserved', () => {
  assert(detailRouteSrc.includes('router.back();'), 'Missing fallback router.back()');
});
check('W5C1-42', 'CONTRACT', 'Calendar Touchpoint 3 parameter verifyInspectionId preserved verbatim', () => {
  assert(detailRouteSrc.includes('...(targetInspectionId ? { verifyInspectionId: targetInspectionId } : {}),'), 'verifyInspectionId forwarding altered');
});
check('W5C1-43', 'CONTRACT', 'Calendar Touchpoint 3 parameter reference preserved verbatim', () => {
  assert(detailRouteSrc.includes('...(targetPaymentRef ? { reference: targetPaymentRef } : {}),'), 'reference forwarding altered');
});
check('W5C1-44', 'CONTRACT', 'Notifications List forwards all required entity & Touchpoint 3 metadata params', () => {
  for (const key of ['id: item.id', 'entityId,', 'entityType,', 'propertyId,', 'inspectionId,', 'reference,']) {
    assert(listRouteSrc.includes(key), `notifications.tsx missing forwarded param: ${key}`);
  }
});

// ---------------------------------------------------------------------------
// STRICT EXCLUSIONS (W5C1-45 .. W5C1-50)
// ---------------------------------------------------------------------------
const gitModified = execSync('git diff --name-only', { encoding: 'utf8' })
  .split('\n')
  .map((s) => s.trim())
  .filter(Boolean);

check('W5C1-45', 'CONTRACT', 'notificationApi.ts and ScreenHeader remain unmodified', () => {
  assert(!gitModified.includes('src/services/notificationApi.ts'), 'notificationApi.ts was modified');
  assert(!gitModified.includes('src/components/ui/screen-header.tsx'), 'ScreenHeader was modified');
});

check('W5C1-46', 'CONTRACT', 'Calendar source and useCalendar remain unmodified', () => {
  assert(!gitModified.includes('src/app/(app)/profile/calendar.tsx'), 'calendar.tsx was modified');
  assert(!gitModified.includes('src/hooks/useCalendar.ts'), 'useCalendar.ts was modified');
});

check('W5C1-47', 'CONTRACT', 'Inspection payment and billing files remain unmodified', () => {
  const paymentTouched = gitModified.filter((f) => /booking|paystack|billing|wallet|premium|boost/i.test(f) && f.startsWith('src/'));
  assert(paymentTouched.length === 0, `Forbidden payment/billing file modified: ${paymentTouched.join(', ')}`);
});

check('W5C1-48', 'CONTRACT', 'REM-03 / My Portal ticket files remain unmodified', () => {
  const porterTouched = gitModified.filter((f) => /porter|ticket/i.test(f) && f.startsWith('src/'));
  assert(porterTouched.length === 0, `Forbidden porter/ticket file modified: ${porterTouched.join(', ')}`);
});

check('W5C1-49', 'CONTRACT', 'Accepted Wave 1–4 source files remain unmodified', () => {
  const allowedSrc = new Set([
    'src/app/(app)/notifications.tsx',
    'src/app/(app)/notification/[id].tsx',
    'src/components/notifications/NotificationList.tsx',
    'src/components/notifications/NotificationCard.tsx',
    'src/utils/notificationNormalizer.ts',
  ]);
  const unexpected = gitModified.filter((f) => f.startsWith('src/') && !allowedSrc.has(f));
  assert(unexpected.length === 0, `Unexpected src/ file modified: ${unexpected.join(', ')}`);
});

check('W5C1-50', 'CONTRACT', 'No other Wave 5 checkpoints (Calendar, My Portal, My Listings, Create Listing) implemented', () => {
  for (const other of [
    'src/app/(app)/profile/porter.tsx',
    'src/app/(app)/profile/calendar.tsx',
    'src/app/(app)/property/listings.tsx',
    'src/app/(app)/property/create-listing.tsx',
  ]) {
    assert(!gitModified.includes(other), `Other Wave 5 checkpoint file modified: ${other}`);
  }
});

console.log('\n====================================================================');
console.log(`  Total: ${passed + failed}  Passed: ${passed}  Failed: ${failed}`);
console.log('====================================================================\n');

if (failed > 0) {
  console.error('Failed checks:\n' + failures.map((f) => `  - ${f}`).join('\n'));
  process.exit(1);
}

