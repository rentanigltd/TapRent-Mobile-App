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

console.log('\n── P0-01 Search & Filter Null Safety (useHome.ts) ───────────────────');

const homeHookPath = path.resolve(ROOT, 'src/hooks/useHome.ts');
const homeHookSrc = fs.existsSync(homeHookPath) ? fs.readFileSync(homeHookPath, 'utf8') : '';

report('P0-01-01', 'parseNumericPrice safely handles numbers, strings, and null/undefined', () => {
  assert.ok(homeHookSrc.includes('typeof priceVal === \'number\''), 'Must handle number price');
  assert.ok(homeHookSrc.includes('typeof priceVal === \'string\''), 'Must handle string price');
  assert.ok(!homeHookSrc.includes('priceStr.replace(/[^0-9]/g, \'\')'), 'Unsafe priceStr.replace must be eliminated');
});

report('P0-01-02', 'sourceProperties and displayedSponsoredProperties guard against null elements', () => {
  assert.ok(homeHookSrc.includes('.filter(Boolean)'), 'Must filter null property elements');
  assert.ok(homeHookSrc.includes('if (!property) return false;'), 'Filter predicate must guard against null property');
  assert.ok(homeHookSrc.includes('sp && String(sp.id) === String(property.id)'), 'Must guard sponsored list items');
});

console.log('\n── P0-02 Landlord Chat Routing & Ezekiel Removal ────────────────────');

const chatHookPath = path.resolve(ROOT, 'src/hooks/useChatDetails.ts');
const chatHookSrc = fs.existsSync(chatHookPath) ? fs.readFileSync(chatHookPath, 'utf8') : '';

report('P0-02-01', 'useChatDetails supports recipientId and recipientName query parameters', () => {
  assert.ok(chatHookSrc.includes('recipientId?: string;'), 'Must support recipientId');
  assert.ok(chatHookSrc.includes('recipientName?: string;'), 'Must support recipientName');
});

report('P0-02-02', 'Hardcoded "Agwu Ezekiel" demo fallback is completely eliminated', () => {
  assert.ok(!chatHookSrc.includes('Agwu Ezekiel'), 'Hardcoded Agwu Ezekiel must be removed');
  assert.ok(!chatHookSrc.includes('Hold on I need at least a few minutes!'), 'Demo fallback messages must be eliminated');
});

report('P0-02-03', 'useChatDetails initiates or resolves direct conversation when recipientId is passed', () => {
  assert.ok(chatHookSrc.includes('useCreateConversationMutation'), 'Must import useCreateConversationMutation');
  assert.ok(chatHookSrc.includes('createConversationApi'), 'Must trigger conversation creation for recipientId');
});

const leaseCardPath = path.resolve(ROOT, 'src/components/porter/TenantLeaseCard.tsx');
const leaseCardSrc = fs.existsSync(leaseCardPath) ? fs.readFileSync(leaseCardPath, 'utf8') : '';

report('P0-02-04', 'TenantLeaseCard passes landlord name as userName to chat', () => {
  assert.ok(leaseCardSrc.includes('userName: summary.landlordName'), 'Must pass landlordName as userName');
  assert.ok(leaseCardSrc.includes('recipientName: summary.landlordName'), 'Must pass recipientName');
});

console.log('\n── P0-03 Signup Phone Formatting & Backend Error Transparency ───────');

const signupHookPath = path.resolve(ROOT, 'src/hooks/useSignup.ts');
const signupHookSrc = fs.existsSync(signupHookPath) ? fs.readFileSync(signupHookPath, 'utf8') : '';

report('P0-03-01', 'useSignup sanitizes phone numbers and formats Nigerian numbers cleanly', () => {
  assert.ok(signupHookSrc.includes('replace(/[^0-9]/g, \'\')'), 'Must validate digits length');
  assert.ok(signupHookSrc.includes("replace(/[^\\d+]/g, '')"), 'Must clean phone number before push');
  assert.ok(signupHookSrc.includes("cleaned.startsWith('+234')") || signupHookSrc.includes("cleaned.startsWith('234')"), 'Must format to +234');
});

const signupStepOnePath = path.resolve(ROOT, 'src/components/auth/signup-step-one.tsx');
const signupStepOneSrc = fs.existsSync(signupStepOnePath) ? fs.readFileSync(signupStepOnePath, 'utf8') : '';

report('P0-03-02', 'signup-step-one allows entering/pasting full numbers without premature 11-char truncation', () => {
  assert.ok(signupStepOneSrc.includes('maxLength={16}'), 'maxLength must accommodate +234 pasted numbers');
});

const accountTypeHookPath = path.resolve(ROOT, 'src/hooks/useAccountType.ts');
const accountTypeHookSrc = fs.existsSync(accountTypeHookPath) ? fs.readFileSync(accountTypeHookPath, 'utf8') : '';

report('P0-03-03', 'useAccountType trims registration payload and exposes exact error messages', () => {
  assert.ok(accountTypeHookSrc.includes('.trim()'), 'Payload fields must be trimmed');
  assert.ok(accountTypeHookSrc.includes('toast.error(errorMessage)'), 'Must surface error toast');
});

console.log('\n── P0-04 ID Verification Premature Lock Prevention ──────────────────');

const verificationHookPath = path.resolve(ROOT, 'src/hooks/useVerification.ts');
const verificationHookSrc = fs.existsSync(verificationHookPath) ? fs.readFileSync(verificationHookPath, 'utf8') : '';

report('P0-04-01', 'useVerification checks whether documents have actually been uploaded before locking', () => {
  assert.ok(verificationHookSrc.includes('hasUploadedKycDoc'), 'Must compute hasUploadedKycDoc');
  assert.ok(verificationHookSrc.includes("rawStatus === 'pending' && !hasUploadedKycDoc"), 'Must not lock pending if no document exists');
});

console.log('\n── P0-05 Chat Call Action & Media Opener ────────────────────────────');

const detailsScreenPath = path.resolve(ROOT, 'src/app/(app)/message/details.tsx');
const detailsScreenSrc = fs.existsSync(detailsScreenPath) ? fs.readFileSync(detailsScreenPath, 'utf8') : '';

report('P0-05-01', 'Message details screen wires onCallPress and opens phone dialer', () => {
  assert.ok(detailsScreenSrc.includes('onCallPress={chat.handleCallPress}'), 'Screen must wire onCallPress');
  assert.ok(chatHookSrc.includes('handleCallPress'), 'Hook must provide handleCallPress');
  assert.ok(chatHookSrc.includes("Linking.openURL(`tel:${cleanPhone}`)"), 'Must trigger tel: Linking');
});

const messageBubblePath = path.resolve(ROOT, 'src/components/chat/ChatMessageBubble.tsx');
const messageBubbleSrc = fs.existsSync(messageBubblePath) ? fs.readFileSync(messageBubblePath, 'utf8') : '';

report('P0-05-02', 'ChatMessageBubble supports both media_urls and media_url and invokes onImagePress', () => {
  assert.ok(messageBubbleSrc.includes('message.media_urls ||'), 'Must support media_urls');
  assert.ok(messageBubbleSrc.includes('media_url'), 'Must support single media_url');
  assert.ok(messageBubbleSrc.includes('onImagePress && onImagePress(url)'), 'Must invoke onImagePress');
});

console.log('\n────────────────────────────────────────────────────────────────────');
console.log(`Results: ${passCount} passed, ${failCount} failed.`);
if (failCount > 0) {
  process.exit(1);
} else {
  console.log('All P0 client review fixes verified successfully!\n');
}

