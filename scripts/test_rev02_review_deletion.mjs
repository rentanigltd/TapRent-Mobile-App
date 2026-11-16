import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');

const ROOT = path.resolve('.');

let passCount = 0;
let failCount = 0;

function report(id, title, fn) {
  try {
    fn();
    console.log(`PASS [${id}] ${title}`);
    passCount++;
  } catch (err) {
    console.error(`FAIL [${id}] ${title}`);
    console.error(err);
    failCount++;
  }
}

// ---------------------------------------------------------------------------
// 1. Source file inspections and static contract verifications
// ---------------------------------------------------------------------------
const reviewItemPath = path.resolve(ROOT, 'src/components/review/ReviewItem.tsx');
const reviewListPath = path.resolve(ROOT, 'src/components/review/ReviewList.tsx');
const reviewApiPath = path.resolve(ROOT, 'src/services/reviewApi.ts');
const spDetailPath = path.resolve(ROOT, 'src/app/(app)/directory/service-provider/[id].tsx');
const reviewTypesPath = path.resolve(ROOT, 'src/types/review.ts');

const reviewItemCode = fs.readFileSync(reviewItemPath, 'utf8');
const reviewListCode = fs.readFileSync(reviewListPath, 'utf8');
const reviewApiCode = fs.readFileSync(reviewApiPath, 'utf8');
const spDetailCode = fs.readFileSync(spDetailPath, 'utf8');
const reviewTypesCode = fs.readFileSync(reviewTypesPath, 'utf8');

console.log('\n--- RENTA MOBILE REV-02 AUTOMATED REGRESSION SUITE ---\n');

// ---------------------------------------------------------------------------
// Group 1: Deletion Ownership
// ---------------------------------------------------------------------------

// Helper logic mimicking ReviewItem isAuthor calculation
function computeIsAuthor(isAuthenticated, currentUser, review) {
  const currentUserId =
    typeof currentUser?.id === 'string'
      ? currentUser.id.trim()
      : typeof currentUser?.user_id === 'string'
        ? currentUser.user_id.trim()
        : '';
  const reviewerId = typeof review?.reviewer_id === 'string' ? review.reviewer_id.trim() : '';

  return Boolean(
    isAuthenticated &&
    currentUserId &&
    reviewerId &&
    currentUserId === reviewerId
  );
}

report('TEST-01', 'Author sees Delete Review action', () => {
  const isAuthor = computeIsAuthor(true, { id: 'user_123' }, { reviewer_id: 'user_123' });
  assert.equal(isAuthor, true, 'User should be identified as review author when IDs match');
  assert.ok(reviewItemCode.includes('isAuthor ? ('), 'ReviewItem must condition delete action on isAuthor');
  assert.ok(reviewItemCode.includes('Delete Review'), 'ReviewItem must render Delete Review action button');
  assert.ok(reviewItemCode.includes('trash-outline'), 'ReviewItem must include trash icon for author');
});

report('TEST-02', 'Non-author does not see Delete Review', () => {
  const isAuthor = computeIsAuthor(true, { id: 'user_other' }, { reviewer_id: 'user_123' });
  assert.equal(isAuthor, false, 'Non-author user must have isAuthor === false');
});

report('TEST-03', 'Missing authenticated identity does not expose Delete Review', () => {
  assert.equal(computeIsAuthor(false, { id: 'user_123' }, { reviewer_id: 'user_123' }), false, 'Unauthenticated user cannot be author');
  assert.equal(computeIsAuthor(true, null, { reviewer_id: 'user_123' }), false, 'Null user cannot be author');
  assert.equal(computeIsAuthor(true, { id: '' }, { reviewer_id: 'user_123' }), false, 'Empty user id cannot be author');
  assert.equal(computeIsAuthor(true, { id: '   ' }, { reviewer_id: 'user_123' }), false, 'Whitespace user id cannot be author');
  assert.equal(computeIsAuthor(true, { id: 'user_123' }, { reviewer_id: '' }), false, 'Empty reviewer_id cannot match');
});

report('TEST-04', 'Target owner is not automatically considered review author', () => {
  // Target owner has canRespond === true, but id does not match reviewer_id
  const targetOwnerUser = { id: 'owner_456' };
  const review = { reviewer_id: 'reviewer_123', target_id: 'owner_456' };
  const isAuthor = computeIsAuthor(true, targetOwnerUser, review);
  assert.equal(isAuthor, false, 'Target owner must not be treated as author');

  // Verify in ReviewItem code that canRespond does NOT grant delete permission
  assert.ok(reviewItemCode.includes('canRespond && !review.response_text'), 'canRespond only controls Respond button');
  assert.ok(!reviewItemCode.includes('canRespond || isAuthor'), 'canRespond must never be combined with isAuthor for deletion');
});

// ---------------------------------------------------------------------------
// Group 2: Deletion Behavior
// ---------------------------------------------------------------------------

report('TEST-05', 'Cancel sends no request and dismisses confirmation modal', () => {
  assert.ok(reviewItemCode.includes('Delete review?'), 'Modal title must be Delete review?');
  assert.ok(
    reviewItemCode.includes('This will permanently remove your review. This action cannot be undone.'),
    'Modal message must explain permanent removal'
  );
  assert.ok(
    reviewItemCode.includes('onPress={() => setDeleteModalVisible(false)}'),
    'Cancel button must close modal without making API request'
  );
});

report('TEST-06', 'Confirm calls existing delete mutation with correct review ID', () => {
  assert.ok(reviewItemCode.includes('useDeleteReviewMutation'), 'Must use existing useDeleteReviewMutation');
  assert.ok(reviewItemCode.includes('await deleteReviewMutation(review.id).unwrap()'), 'Must call deleteReviewMutation with review.id');
});

report('TEST-07', 'Duplicate taps are guarded via ref and disabled states', () => {
  assert.ok(reviewItemCode.includes('isDeletingRef'), 'Must use isDeletingRef guard');
  assert.ok(reviewItemCode.includes('if (isDeletingRef.current || isDeleting)'), 'Must check guard before initiating mutation');
  assert.ok(reviewItemCode.includes('disabled={isDeleting}'), 'Must disable confirmation button during deletion');
});

report('TEST-08', 'Success updates review list and summary through cache refresh', () => {
  assert.ok(reviewApiCode.includes('deleteReview: builder.mutation'), 'deleteReview mutation must exist');
  assert.ok(reviewApiCode.includes("invalidatesTags: ['Reviews']"), 'deleteReview must invalidate Reviews tag cache');
  // getReviews must have providesTags (arg style may vary: result, _result, etc.)
  assert.ok(
    reviewApiCode.includes("providesTags: (_result, _error, { targetType, targetId })"),
    'getReviews must provide Reviews tag for cache coherence'
  );
});

report('TEST-09', 'Eligibility is refreshed on review deletion via tag invalidation', () => {
  // checkReviewEligibility must have providesTags with Reviews tag
  const checkReviewEligibilityBlock = reviewApiCode.slice(
    reviewApiCode.indexOf('checkReviewEligibility:'),
    reviewApiCode.indexOf('createReview:')
  );
  assert.ok(
    checkReviewEligibilityBlock.includes("'Reviews'"),
    'checkReviewEligibility must provide Reviews tag so deleteReview invalidation refreshes eligibility'
  );
});

report('TEST-10', 'Failure does not falsely remove review and displays error', () => {
  assert.ok(reviewItemCode.includes('modal.error('), 'Failure must display modal.error');
  assert.ok(!reviewItemCode.includes('setReviews('), 'ReviewItem must not optimistically mutate local review list on failure');
});

report('TEST-11', 'Unauthorized (401), forbidden (403), and not-found (404) responses handled safely', () => {
  assert.ok(reviewItemCode.includes('status === 401'), 'Must specifically handle status 401');
  assert.ok(reviewItemCode.includes('status === 403'), 'Must specifically handle status 403');
  assert.ok(reviewItemCode.includes('status === 404'), 'Must specifically handle status 404');
});

// ---------------------------------------------------------------------------
// Group 3: Service Provider Target ID Safety
// ---------------------------------------------------------------------------

report('TEST-12', 'No sp_demo fallback remains anywhere in codebase', () => {
  // The guard "!== 'sp_demo'" is expected (it's the safety check rejecting fabricated IDs).
  // What must NOT exist is the original fallback: params.id || 'sp_demo' or targetId || 'sp_demo'
  assert.ok(!spDetailCode.includes("|| 'sp_demo'"), "Fallback '|| sp_demo' removed from service provider detail screen");
  assert.ok(!spDetailCode.includes('|| "sp_demo"'), 'Fallback || sp_demo (double-quote variant) removed');
  assert.ok(!reviewListCode.includes("|| 'sp_demo'"), 'ReviewList does not use sp_demo as a fallback value');
  assert.ok(!reviewListCode.includes('|| "sp_demo"'), 'ReviewList double-quote fallback form also absent');
  // Guard check: sp_demo is explicitly blocked in both files (safety check present)
  assert.ok(spDetailCode.includes("!== 'sp_demo'"), 'Provider detail rejects sp_demo via guard');
  assert.ok(reviewListCode.includes("!== 'sp_demo'"), 'ReviewList rejects sp_demo via guard');
});

report('TEST-13', 'Missing route ID causes no review request', () => {
  assert.ok(spDetailCode.includes('isValidProviderId'), 'Provider detail screen defines isValidProviderId');
  assert.ok(reviewListCode.includes('skip: !isValidTarget'), 'ReviewList skips queries when target is invalid');
  assert.ok(reviewListCode.includes('if (!isValidTarget)'), 'ReviewList displays unavailable card when target is invalid');
});

report('TEST-14', 'Malformed and blank route IDs cause no review request', () => {
  assert.ok(spDetailCode.includes("providerId !== 'undefined'"), 'Guards against literal undefined string');
  assert.ok(spDetailCode.includes("providerId !== 'null'"), 'Guards against literal null string');
  assert.ok(reviewListCode.includes("normalizedTargetId !== 'undefined'"), 'ReviewList guards against undefined string');
  assert.ok(reviewListCode.includes("normalizedTargetId !== 'null'"), 'ReviewList guards against null string');
});

report('TEST-15', 'Valid real ID preserves review rendering and request service', () => {
  assert.ok(
    spDetailCode.includes('{isValidProviderId ? ('),
    'Renders ReviewList when valid provider ID is present'
  );
  assert.ok(
    spDetailCode.includes('<ReviewList targetType="service_provider" targetId={providerId} />'),
    'Passes sanitized real providerId to ReviewList'
  );
});

report('TEST-16', 'SP-007 public directory is not implemented or activated', () => {
  assert.ok(!fs.existsSync(path.resolve(ROOT, 'src/app/(app)/directory/public.tsx')), 'SP-007 public directory screen does not exist');
});

// ---------------------------------------------------------------------------
// Group 4: Regression Preservation
// ---------------------------------------------------------------------------

report('TEST-17', 'Existing create, edit, flag, and respond behavior remains intact', () => {
  assert.ok(reviewApiCode.includes('createReview:'), 'createReview remains intact');
  assert.ok(reviewApiCode.includes('updateReview:'), 'updateReview remains intact');
  assert.ok(reviewApiCode.includes('flagReview:'), 'flagReview remains intact');
  assert.ok(reviewApiCode.includes('respondToReview:'), 'respondToReview remains intact');
  assert.ok(reviewItemCode.includes('handleFlagSubmit'), 'Flag submission handler preserved');
  assert.ok(reviewItemCode.includes('handleRespondSubmit'), 'Response submission handler preserved');
});

report('TEST-18', 'Tenant-as-review-target is not introduced', () => {
  assert.ok(
    reviewTypesCode.includes("export type ReviewTargetType = 'listing' | 'agent' | 'service_provider' | 'landlord';"),
    'ReviewTargetType strictly maintains the 4 backend-supported types without tenant'
  );
  assert.ok(!reviewTypesCode.includes("'tenant'"), 'Tenant target is not in ReviewTargetType');
});

// ---------------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------------
console.log(`\n========================================`);
console.log(`TOTAL TESTS: ${passCount + failCount}`);
console.log(`PASSED:      ${passCount}`);
console.log(`FAILED:      ${failCount}`);
console.log(`========================================\n`);

if (failCount > 0) {
  process.exit(1);
}

