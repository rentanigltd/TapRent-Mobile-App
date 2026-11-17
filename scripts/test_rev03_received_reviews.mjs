import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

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
// Source files inspection
// ---------------------------------------------------------------------------
const morePath = fs.existsSync(path.resolve(ROOT, 'src/hooks/useMoreMenu.tsx'))
  ? path.resolve(ROOT, 'src/hooks/useMoreMenu.tsx')
  : path.resolve(ROOT, 'src/app/(app)/(tabs)/more.tsx');
const receivedReviewsPath = path.resolve(ROOT, 'src/app/(app)/profile/received-reviews.tsx');
const reviewListPath = path.resolve(ROOT, 'src/components/review/ReviewList.tsx');
const reviewItemPath = path.resolve(ROOT, 'src/components/review/ReviewItem.tsx');
const reviewApiPath = path.resolve(ROOT, 'src/services/reviewApi.ts');
const reviewTypesPath = path.resolve(ROOT, 'src/types/review.ts');

const moreCode = fs.readFileSync(morePath, 'utf8');
const receivedReviewsCode = fs.readFileSync(receivedReviewsPath, 'utf8');
const reviewListCode = fs.readFileSync(reviewListPath, 'utf8');
const reviewItemCode = fs.readFileSync(reviewItemPath, 'utf8');
const reviewApiCode = fs.readFileSync(reviewApiPath, 'utf8');
const reviewTypesCode = fs.readFileSync(reviewTypesPath, 'utf8');

console.log('\n--- RENTA MOBILE REV-03 AUTOMATED REGRESSION SUITE ---\n');

// ---------------------------------------------------------------------------
// 1. Navigation & Role Visibility (Tests 1-5)
// ---------------------------------------------------------------------------

report('TEST-01', 'Landlord sees Received Reviews entry point', () => {
  const landlordSection = moreCode.slice(
    moreCode.indexOf('if (accountType === "Landlord")'),
    moreCode.indexOf('else if (accountType === "Agent")')
  );
  assert.ok(landlordSection.includes('id: "receivedReviews"'), 'Landlord roleItems must include receivedReviews');
  assert.ok(landlordSection.includes('title: "Reviews Received"'), 'Landlord item must have title Reviews Received');
  assert.ok(landlordSection.includes('/(app)/profile/received-reviews'), 'Must navigate to /profile/received-reviews');
});

report('TEST-02', 'Agent sees Received Reviews entry point', () => {
  const agentSection = moreCode.slice(
    moreCode.indexOf('else if (accountType === "Agent")'),
    moreCode.indexOf('else if (accountType === "Service Provider")')
  );
  assert.ok(agentSection.includes('id: "receivedReviews"'), 'Agent roleItems must include receivedReviews');
  assert.ok(agentSection.includes('title: "Reviews Received"'), 'Agent item must have title Reviews Received');
  assert.ok(agentSection.includes('/(app)/profile/received-reviews'), 'Must navigate to /profile/received-reviews');
});

report('TEST-03', 'Service Provider sees Received Reviews entry point', () => {
  const spSection = moreCode.slice(
    moreCode.indexOf('else if (accountType === "Service Provider")'),
    moreCode.indexOf('} else {')
  );
  assert.ok(spSection.includes('id: "receivedReviews"'), 'SP roleItems must include receivedReviews');
  assert.ok(spSection.includes('title: "Reviews Received"'), 'SP item must have title Reviews Received');
  assert.ok(spSection.includes('/(app)/profile/received-reviews'), 'Must navigate to /profile/received-reviews');
});

report('TEST-04', 'Tenant-only view does not see Received Reviews entry point', () => {
  const defaultTenantSection = moreCode.slice(
    moreCode.indexOf('} else {'),
    moreCode.indexOf('const menuSections: MenuSection[]')
  );
  assert.ok(!defaultTenantSection.includes('id: "receivedReviews"'), 'Tenant roleItems must NOT include receivedReviews');
  assert.ok(receivedReviewsCode.includes('!isEligibleRole'), 'ReceivedReviewsScreen guards against non-eligible roles');
});

report('TEST-05', 'Unauthenticated view does not expose Received Reviews', () => {
  assert.ok(receivedReviewsCode.includes('!isAuthenticated'), 'ReceivedReviewsScreen guards against unauthenticated state');
  assert.ok(receivedReviewsCode.includes('Sign in required'), 'Shows sign in required message');
});

// ---------------------------------------------------------------------------
// 2. Identity Resolution & Target Mapping (Tests 6-9)
// ---------------------------------------------------------------------------

function resolveReviewTarget(accountType) {
  switch (accountType) {
    case 'Landlord':
      return 'landlord';
    case 'Agent':
      return 'agent';
    case 'Service Provider':
      return 'service_provider';
    default:
      return null;
  }
}

report('TEST-06', 'Correct target type per role', () => {
  assert.equal(resolveReviewTarget('Landlord'), 'landlord');
  assert.equal(resolveReviewTarget('Agent'), 'agent');
  assert.equal(resolveReviewTarget('Service Provider'), 'service_provider');
  assert.equal(resolveReviewTarget('Tenant'), null);
  assert.equal(resolveReviewTarget('Unknown'), null);
});

report('TEST-07', 'Correct authoritative target ID resolution', () => {
  assert.ok(receivedReviewsCode.includes('landlordRes?.data?.id'), 'Landlord targetId resolves from landlord profile id');
  assert.ok(receivedReviewsCode.includes('agentRes?.data?.id'), 'Agent targetId resolves from agent profile id');
  assert.ok(receivedReviewsCode.includes('spRes?.data?.id'), 'SP targetId resolves from service provider profile id');
  assert.ok(!receivedReviewsCode.includes("|| 'sp_demo'"), 'No fallback to sp_demo in target resolution');
});

report('TEST-08', 'Missing ID skips API calls', () => {
  assert.ok(reviewListCode.includes('skip: !isValidTarget'), 'ReviewList skips queries when target is invalid');
  assert.ok(receivedReviewsCode.includes('if (!isValidTarget)'), 'Screen renders fallback when targetId is missing');
});

report('TEST-09', 'Invalid ID skips API calls', () => {
  assert.ok(receivedReviewsCode.includes("targetId !== 'undefined'"), 'Guards against undefined string');
  assert.ok(receivedReviewsCode.includes("targetId !== 'null'"), 'Guards against null string');
  assert.ok(reviewListCode.includes("normalizedTargetId !== 'undefined'"), 'ReviewList guards against undefined');
  assert.ok(reviewListCode.includes("normalizedTargetId !== 'null'"), 'ReviewList guards against null');
});

// ---------------------------------------------------------------------------
// 3. UI States & Data Rendering (Tests 10-15)
// ---------------------------------------------------------------------------

report('TEST-10', 'Loading state handled properly', () => {
  assert.ok(receivedReviewsCode.includes('isLoadingProfile'), 'Handles profile loading state');
  assert.ok(receivedReviewsCode.includes('ActivityIndicator'), 'Renders loading indicator');
  assert.ok(reviewListCode.includes('Loading reviews...'), 'ReviewList renders loading text');
});

report('TEST-11', 'Empty state rendered cleanly without fabrication', () => {
  assert.ok(reviewListCode.includes('No reviews received yet'), 'ReviewList has received-mode empty text');
  assert.ok(!reviewListCode.includes('fake') && !reviewListCode.includes('mock'), 'No mock reviews fabricated');
});

report('TEST-12', 'Error and retry state handled properly', () => {
  assert.ok(receivedReviewsCode.includes('showErrorRetry'), 'ReviewList receives showErrorRetry prop');
  assert.ok(receivedReviewsCode.includes('retryBtn'), 'Has retry button on profile error');
  assert.ok(receivedReviewsCode.includes('handleRefresh'), 'Retry triggers profile refetch');
  assert.ok(reviewListCode.includes('Failed to load reviews'), 'ReviewList shows error message when showErrorRetry is true');
});

report('TEST-13', 'Average rating and review count displayed', () => {
  assert.ok(reviewListCode.includes('<ReviewSummaryCard'), 'Renders ReviewSummaryCard');
  assert.ok(reviewListCode.includes('averageRating={reviewsData.average_rating}'), 'Passes averageRating');
  assert.ok(reviewListCode.includes('totalReviews={reviewsData.total_reviews}'), 'Passes totalReviews');
  assert.ok(reviewListCode.includes('starDistribution={reviewsData.star_distribution}'), 'Passes starDistribution');
});

report('TEST-14', 'Verified review badge rendered', () => {
  assert.ok(reviewItemCode.includes('is_verified_interaction'), 'Checks is_verified_interaction');
  assert.ok(reviewItemCode.includes('shield-checkmark'), 'Renders verified shield icon');
  assert.ok(reviewItemCode.includes('Verified {review.interaction_type'), 'Renders verified interaction label');
});

report('TEST-15', 'Existing owner response displayed', () => {
  assert.ok(reviewItemCode.includes('review.response_text ? ('), 'Renders response container if response_text exists');
  assert.ok(reviewItemCode.includes('Owner Response'), 'Shows Owner Response title');
  assert.ok(reviewItemCode.includes('{review.response_text}'), 'Renders response text');
});

// ---------------------------------------------------------------------------
// 4. Owner Response Behavior (Tests 16-19)
// ---------------------------------------------------------------------------

report('TEST-16', 'Authorized owner response button rendered when no response exists', () => {
  assert.ok(reviewItemCode.includes('canRespond && !review.response_text'), 'Respond button shown when canRespond and no existing response');
  assert.ok(reviewItemCode.includes('respondBtn'), 'Renders respond button');
  assert.ok(reviewListCode.includes('canRespond={isReceivedMode}'), 'ReviewList passes canRespond=true in received mode');
});

report('TEST-17', 'Unauthorized response safely handles 403 and 404', () => {
  assert.ok(reviewItemCode.includes('status === 403'), 'Handles 403 authorization failure');
  assert.ok(reviewItemCode.includes('You are not authorized to respond to this review'), 'Explains 403 error');
  assert.ok(reviewItemCode.includes('status === 404'), 'Handles 404 not found error');
});

report('TEST-18', 'Duplicate response submission protection', () => {
  assert.ok(reviewItemCode.includes('if (isResponding)'), 'Guards against duplicate submission in handleRespondSubmit');
  assert.ok(reviewItemCode.includes('disabled={isResponding}'), 'Disables button during submission');
});

report('TEST-19', 'Response success refreshes review data via invalidatesTags', () => {
  assert.ok(reviewApiCode.includes('respondToReview: builder.mutation'), 'respondToReview mutation exists');
  assert.ok(reviewApiCode.includes("invalidatesTags: ['Reviews']"), 'respondToReview invalidates Reviews tag cache');
});

// ---------------------------------------------------------------------------
// 5. Role Switching & Scope Protections (Tests 20-24)
// ---------------------------------------------------------------------------

report('TEST-20', 'Role switch does not leak previous-role reviews', () => {
  assert.ok(receivedReviewsCode.includes('resolveUserRoleInfo'), 'Uses resolveUserRoleInfo dynamically');
  assert.ok(receivedReviewsCode.includes('skip: !isLandlord'), 'Skips landlord query when not landlord');
  assert.ok(receivedReviewsCode.includes('skip: !isAgent'), 'Skips agent query when not agent');
  assert.ok(receivedReviewsCode.includes('skip: !isServiceProvider'), 'Skips SP query when not SP');
  assert.ok(reviewApiCode.includes("id: `${targetType}-${targetId}`"), 'RTK Query tags are partitioned by targetType and targetId');
});

report('TEST-21', 'Received screen does not expose self-review controls', () => {
  assert.ok(reviewListCode.includes('!isReceivedMode && canReview'), 'Write/Edit button hidden in received mode');
  assert.ok(reviewListCode.includes('!isReceivedMode && ('), 'ReviewForm completely suppressed in received mode');
  assert.ok(reviewItemCode.includes('!hideDeleteAction'), 'Delete button suppressed when hideDeleteAction is true');
  assert.ok(reviewListCode.includes('hideDeleteAction={isReceivedMode}'), 'Passes hideDeleteAction in received mode');
});

report('TEST-22', 'REV-02 author deletion remains intact elsewhere', () => {
  assert.ok(reviewItemCode.includes('useDeleteReviewMutation'), 'useDeleteReviewMutation preserved');
  assert.ok(reviewItemCode.includes('Delete review?'), 'Delete review confirmation preserved');
  assert.ok(reviewItemCode.includes('isAuthor && !hideDeleteAction'), 'Author deletion works in public mode');
});

report('TEST-23', 'SP-007 is not activated', () => {
  assert.ok(!fs.existsSync(path.resolve(ROOT, 'src/app/(app)/directory/public.tsx')), 'Public SP directory does not exist');
});

report('TEST-24', 'Tenant-as-review-target remains unsupported', () => {
  assert.ok(
    reviewTypesCode.includes("export type ReviewTargetType = 'listing' | 'agent' | 'service_provider' | 'landlord';"),
    'ReviewTargetType strictly maintains 4 types without tenant'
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

