#!/usr/bin/env node
/**
 * TAPRENT — WAVE 5 / CHECKPOINT 5.2B
 * Calendar — Architectural Calm & Frozen Financial Boundaries Verification Suite
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const read = (relPath) => fs.readFileSync(path.join(ROOT, relPath), 'utf8');

let passed = 0;
let failed = 0;
const failures = [];

function check(id, description, fn) {
  try {
    fn();
    passed += 1;
    console.log(`  PASS  ${id}: ${description}`);
  } catch (err) {
    failed += 1;
    const msg = err instanceof Error ? err.message : String(err);
    failures.push(`${id}: ${description} — ${msg}`);
    console.error(`  FAIL  ${id}: ${description}\n        -> ${msg}`);
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg || 'Assertion failed');
}

console.log('\n=== TAPRENT — WAVE 5 CHECKPOINT 5.2B: CALENDAR VERIFICATION ===\n');

const calSrc = read('src/app/(app)/profile/calendar.tsx');
const hookSrc = read('src/hooks/useCalendar.ts');

check('W5C2B-01', 'Calendar uses light Architectural Calm header, Surface.canvas, and StatusBar dark', () => {
  assert(calSrc.includes('<StatusBar style="dark" />'), 'Missing StatusBar dark');
  assert(calSrc.includes('backgroundColor: Surface.card'), 'Missing Surface.card header');
  assert(calSrc.includes('borderBottomColor: Surface.hairline'), 'Missing Surface.hairline divider');
  assert(calSrc.includes('backgroundColor: Surface.canvas'), 'Missing Surface.canvas body');
});

check('W5C2B-02', 'Calendar week navigation, Today pill, tabs, and sub-filters use TouchTarget.min and accessibility roles', () => {
  assert(calSrc.includes('accessibilityLabel="Previous week"'), 'Missing Previous week label');
  assert(calSrc.includes('accessibilityLabel="Next week"'), 'Missing Next week label');
  assert(calSrc.includes('accessibilityLabel="Jump to today"'), 'Missing Today label');
  assert(calSrc.includes('accessibilityRole="tablist"') && calSrc.includes('accessibilityRole="tab"'), 'Missing tab semantics');
  assert(calSrc.includes('accessibilityRole="radio"'), 'Missing radio semantics on sub-filters');
  assert(calSrc.includes('TouchTarget.min'), 'Missing TouchTarget.min');
});

check('W5C2B-03', 'Read-only inspection query error state and Retry via handleRefresh are wired', () => {
  assert(hookSrc.includes('isError: isInspectionsError'), 'useCalendar missing isInspectionsError');
  assert(calSrc.includes('isInspectionsError && allInspections.length === 0'), 'Missing full error EmptyState branch');
  assert(calSrc.includes('variant="error"') && calSrc.includes('onAction={handleRefresh}'), 'Missing EmptyState error Retry');
  assert(calSrc.includes('Unable to refresh inspections. Showing last loaded schedule.'), 'Missing stale-cache error banner');
});

check('W5C2B-04', 'TAPRENT branding standardized (legacy TapRent removed from checklist)', () => {
  assert(calSrc.includes('Would you recommend this property to other TAPRENT users?'), 'Missing TAPRENT checklist copy');
  assert(!calSrc.includes('TapRent'), 'Legacy TapRent string still present in calendar.tsx');
});

check('W5C2B-05', 'STRICT FREEZE: PaystackCheckoutModal and Touchpoint 3 deep-link verification preserved verbatim', () => {
  assert(calSrc.includes('handleVerifyCalendarPayment(searchParams.verifyInspectionId, searchParams.reference)'), 'Touchpoint 3 effect altered');
  assert(calSrc.includes('handlePayInspectionFee'), 'handlePayInspectionFee altered');
  assert(calSrc.includes('PaystackCheckoutModal'), 'PaystackCheckoutModal altered');
});

check('W5C2B-06', 'STRICT FREEZE: InspectionPayoutNoticeCard and attendance/escrow handlers preserved verbatim', () => {
  assert(calSrc.includes('<InspectionPayoutNoticeCard'), 'InspectionPayoutNoticeCard missing');
  assert(calSrc.includes('extractInspectionFeeRules(billingEntitlements)'), 'extractInspectionFeeRules missing');
  assert(calSrc.includes('handleConfirmAttendance(bookingId)'), 'handleConfirmAttendance altered');
});

check('W5C2B-07', 'STRICT FREEZE: 404-only inspection accuracy-log guard preserved verbatim', () => {
  assert(calSrc.includes('const isNotFound = errorStatus === 404;'), '404-only guard altered');
  assert(calSrc.includes('Review Status Unavailable'), 'Non-404 error safeguard altered');
});

check('W5C2B-08', 'STRICT FREEZE: Reschedule, cancel, inventory accuracy, and review mutations preserved', () => {
  assert(calSrc.includes('handleRescheduleInspection'), 'Missing handleRescheduleInspection');
  assert(calSrc.includes('handleCancelInspection'), 'Missing handleCancelInspection');
  assert(calSrc.includes('handleCompleteInventoryLog'), 'Missing handleCompleteInventoryLog');
  assert(calSrc.includes('<ReviewForm'), 'Missing ReviewForm');
});

console.log('\n====================================================================');
console.log(`  Total: ${passed + failed}  Passed: ${passed}  Failed: ${failed}`);
console.log('====================================================================\n');

if (failed > 0) {
  console.error('Failed checks:\n' + failures.map((f) => `  - ${f}`).join('\n'));
  process.exit(1);
}
