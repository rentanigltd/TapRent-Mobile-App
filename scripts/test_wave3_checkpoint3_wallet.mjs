import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve('.');
const read = (rel) => fs.readFileSync(path.resolve(ROOT, rel), 'utf8');

let passed = 0;
let failed = 0;

function check(id, title, fn) {
  try {
    fn();
    console.log(`  PASS  ${id}: ${title}`);
    passed++;
  } catch (err) {
    console.error(`  FAIL  ${id}: ${title}`);
    console.error(`        ${err.message}`);
    failed++;
  }
}

const walletIndex = read('src/app/(app)/wallet/index.tsx');
const walletTopup = read('src/app/(app)/wallet/topup.tsx');
const walletWithdraw = read('src/app/(app)/wallet/withdraw.tsx');
const walletTxs = read('src/app/(app)/wallet/transactions.tsx');
const walletTxDetail = read('src/app/(app)/wallet/transaction-detail.tsx');
const walletAddBank = read('src/app/(app)/wallet/add-bank.tsx');

const walletHeader = read('src/components/wallet/WalletHeader.tsx');
const balanceCard = read('src/components/wallet/WalletBalanceCard.tsx');
const frozenBanner = read('src/components/wallet/WalletFrozenBanner.tsx');
const ledgerSummaryCard = read('src/components/wallet/WalletLedgerSummaryCard.tsx');
const txItem = read('src/components/wallet/WalletTransactionItem.tsx');
const txHistory = read('src/components/wallet/WalletTransactionHistory.tsx');
const recentTxs = read('src/components/wallet/RecentTransactionsSection.tsx');
const bankSection = read('src/components/wallet/BankAccountsSection.tsx');
const escrowBanner = read('src/components/wallet/EscrowDepositNoticeBanner.tsx');

const useWalletSrc = read('src/hooks/useWallet.ts');
const walletApiSrc = read('src/services/walletApi.ts');
const billingApiSrc = read('src/services/billingApi.ts');
const useMoreSrc = read('src/hooks/useMoreMenu.tsx');

console.log('\n=== RENTA MOBILE — WAVE 3 CHECKPOINT 3: WALLET VERIFICATION ===\n');

// ── Wallet Design (1-4)
check('W3C3-01', 'All six Wallet routes adopt Architectural Calm Surface.card/Surface.canvas and StatusBar dark', () => {
  const routes = [
    ['index.tsx', walletIndex],
    ['topup.tsx', walletTopup],
    ['withdraw.tsx', walletWithdraw],
    ['transactions.tsx', walletTxs],
    ['transaction-detail.tsx', walletTxDetail],
    ['add-bank.tsx', walletAddBank],
  ];
  for (const [name, src] of routes) {
    assert.ok(src.includes('Surface.card'), `${name} must use Surface.card`);
    assert.ok(src.includes('Surface.canvas'), `${name} must use Surface.canvas`);
    assert.ok(src.includes('<StatusBar style="dark" />'), `${name} must render <StatusBar style="dark" />`);
  }
});

check('W3C3-02', 'WalletHeader and route headers use light Architectural Calm treatment with back navigation', () => {
  assert.ok(walletHeader.includes('Surface.card') && walletHeader.includes('Surface.hairline'));
  assert.ok(walletHeader.includes('accessibilityLabel="Go back"'));
  assert.ok(walletIndex.includes('onBack={() => router.back()}'));
  assert.ok(walletTopup.includes('router.back()') && walletWithdraw.includes('router.back()'));
  assert.ok(walletTxs.includes('router.back()') && walletTxDetail.includes('router.back()'));
  assert.ok(walletAddBank.includes('router.back()'));
});

check('W3C3-03', 'Small-screen scaling and 44pt TouchTarget.min accessibility safeguards are present', () => {
  assert.ok(balanceCard.includes('adjustsFontSizeToFit') && balanceCard.includes('TouchTarget.min'));
  assert.ok(ledgerSummaryCard.includes('adjustsFontSizeToFit'));
  assert.ok(walletHeader.includes('TouchTarget.min'));
  assert.ok(txItem.includes('React.memo') && txItem.includes('accessibilityRole="button"'));
  assert.ok(recentTxs.includes('TouchTarget.min') && bankSection.includes('TouchTarget.min'));
  assert.ok(escrowBanner.includes('TouchTarget.min'));
});

check('W3C3-04', 'Legacy TapRent customer-facing branding is replaced with RENTA across modified Wallet files', () => {
  const files = [
    ['WalletFrozenBanner.tsx', frozenBanner],
    ['topup.tsx', walletTopup],
    ['withdraw.tsx', walletWithdraw],
    ['transaction-detail.tsx', walletTxDetail],
    ['add-bank.tsx', walletAddBank],
  ];
  for (const [name, src] of files) {
    assert.ok(!src.includes('TapRent'), `${name} must not contain legacy TapRent copy`);
  }
  assert.ok(frozenBanner.includes('RENTA'));
  assert.ok(walletTxDetail.includes('RENTA Transaction Receipt'));
});

// ── Clipboard (5-7)
check('W3C3-05', 'Transaction-detail Copy action performs an actual native Clipboard.setString operation', () => {
  assert.ok(walletTxDetail.includes('Clipboard'), 'Must import Clipboard');
  assert.ok(walletTxDetail.includes('Clipboard.setString(cleanReference)'), 'Must write cleanReference to Clipboard');
});

check('W3C3-06', 'Empty or placeholder REF-N/A reference does not copy or show false success', () => {
  assert.ok(walletTxDetail.includes("cleanReference !== 'REF-N/A'"));
  assert.ok(walletTxDetail.includes("if (!hasCopyableReference)"));
  assert.ok(walletTxDetail.includes("toast.error('Transaction reference is unavailable')"));
});

check('W3C3-07', 'Clipboard failure is caught and reports error instead of claiming success', () => {
  assert.ok(walletTxDetail.includes("typeof Clipboard?.setString !== 'function'"));
  assert.ok(walletTxDetail.includes("toast.error('Unable to copy transaction reference')"));
});

// ── Withdrawal (8-13)
check('W3C3-08', 'Withdrawal screen removes hardcoded 10% and ₦500 fallback fee values', () => {
  assert.ok(!walletWithdraw.includes('?? 10'), 'Must not fall back to 10%');
  assert.ok(!walletWithdraw.includes('?? 500'), 'Must not fall back to ₦500');
  assert.ok(!walletWithdraw.includes('Transparent 10% Platform Fee'), 'Must not render hardcoded 10% policy title');
  assert.ok(!walletWithdraw.includes('capped at ₦500 maximum'), 'Must not render hardcoded ₦500 cap copy');
});

check('W3C3-09', 'Authoritative server preview controls fee disclosure and distinguishes estimate from final settlement', () => {
  assert.ok(useWalletSrc.includes('previewWithdrawal({ amount }).unwrap()'));
  assert.ok(!useWalletSrc.includes('cachedWalletFeeConfig'), 'useWallet must not bypass server preview with module cache');
  assert.ok(walletWithdraw.includes('preview.fee_percentage'));
  assert.ok(walletWithdraw.includes('preview.fee_amount'));
  assert.ok(walletWithdraw.includes('preview.net_payout'));
  assert.ok(walletWithdraw.includes('Preview estimate from server'));
});

check('W3C3-10', 'Failed or missing fee preview blocks final withdrawal confirmation', () => {
  assert.ok(walletWithdraw.includes('const hasValidCurrentPreview = Boolean('));
  assert.ok(walletWithdraw.includes('hasValidCurrentPreview &&') || walletWithdraw.includes('hasValidCurrentPreview,'));
  assert.ok(walletWithdraw.includes('if (!hasValidCurrentPreview)'));
});

check('W3C3-11', 'Changing withdrawal amount or selected bank invalidates stale preview', () => {
  assert.ok(walletWithdraw.includes("const currentPreviewKey = `${numAmount}:${selectedAccount?.id || 'default'}`"));
  assert.ok(walletWithdraw.includes('previewKey === currentPreviewKey'));
  assert.ok(walletWithdraw.includes('previewRequestSeqRef.current += 1'));
});

check('W3C3-12', 'Retry Fee Preview button retries preview without resetting amount or selected bank', () => {
  assert.ok(walletWithdraw.includes('Retry Fee Preview'));
  assert.ok(walletWithdraw.includes('onPress={handleRetryPreview}'));
  assert.ok(!walletWithdraw.includes("setAmountStr('')\n      fetchAuthoritativePreview"));
});

check('W3C3-13', 'Duplicate withdrawal submissions are guarded by ref and mutation loading state', () => {
  assert.ok(walletWithdraw.includes('isSubmittingRef.current || isWithdrawing'));
  assert.ok(walletWithdraw.includes('isSubmittingRef.current = true'));
  assert.ok(walletWithdraw.includes('isSubmittingRef.current = false'));
});

// ── Earnings (14-17)
check('W3C3-14', 'Supported earnings categories are extracted directly from GET /user/wallet earnings_by_category', () => {
  assert.ok(useWalletSrc.includes('earningsByCategory.inspection_payout'));
  assert.ok(useWalletSrc.includes('earningsByCategory.service_job_payout'));
  assert.ok(useWalletSrc.includes('earningsByCategory.rent_payout'));
  assert.ok(useWalletSrc.includes('earningsByCategory.referral_cashout'));
});

check('W3C3-15', 'Service Provider payout category (service_job_payout) is displayed when eligible and > 0', () => {
  assert.ok(balanceCard.includes("const isServiceProvider = accountType === 'Service Provider'"));
  assert.ok(balanceCard.includes("id: 'service_job_payout'"));
  assert.ok(balanceCard.includes('Service Job Payouts'));
});

check('W3C3-16', 'Earnings breakdowns are clearly labeled informational and never added to available_balance', () => {
  assert.ok(balanceCard.includes('SEPARATE FROM AVAILABLE BALANCE'));
  assert.ok(!balanceCard.includes('availableCash +'));
  assert.ok(!useWalletSrc.includes('available_balance +'));
});

check('W3C3-17', 'Missing or unsupported earnings categories do not fabricate values', () => {
  assert.ok(useWalletSrc.includes("typeof earningsByCategory.service_job_payout === 'number'"));
  assert.ok(balanceCard.includes('rentEarnings > 0'));
  assert.ok(balanceCard.includes('inspectionEarnings > 0'));
  assert.ok(balanceCard.includes('serviceJobEarnings > 0'));
  assert.ok(balanceCard.includes('referralEarnings > 0'));
});

// ── Pending Debits (18-20)
check('W3C3-18', 'Server-returned summary.pending_debits is displayed when > 0 with clear label', () => {
  assert.ok(ledgerSummaryCard.includes('summary?.pending_debits'));
  assert.ok(ledgerSummaryCard.includes('Pending Debits'));
});

check('W3C3-19', 'Pending debits explanation clarifies no additional client-side deduction from available balance', () => {
  assert.ok(ledgerSummaryCard.includes('Not an additional deduction from the available balance shown above'));
  assert.ok(!ledgerSummaryCard.includes('availableCash -'));
});

check('W3C3-20', 'Zero or absent pending_debits are omitted safely', () => {
  assert.ok(ledgerSummaryCard.includes("typeof summary?.pending_debits === 'number'"));
  assert.ok(ledgerSummaryCard.includes('summary.pending_debits > 0'));
});

// ── Transactions (21-24)
check('W3C3-21', 'Transaction-detail fetch failure renders explicit error state with Retry action', () => {
  assert.ok(walletTxDetail.includes('isError,') && walletTxDetail.includes('refetch,'));
  assert.ok(walletTxDetail.includes('Could Not Load Transaction'));
  assert.ok(walletTxDetail.includes('actionLabel="Retry"'));
});

check('W3C3-22', 'Pending or unknown transactions are never labeled Completed/successful', () => {
  assert.ok(!walletTxDetail.includes("params.status || 'completed'"), 'Must not default missing status to completed');
  assert.ok(walletTxDetail.includes("params.status || 'unknown'"));
  assert.ok(txItem.includes("label: 'Pending'"));
});

check('W3C3-23', 'Requested transaction ID is preserved during retry and invalid IDs are handled safely', () => {
  assert.ok(walletTxDetail.includes('const requestedId ='));
  assert.ok(walletTxDetail.includes('useGetLedgerByIdQuery(requestedId, {'));
  assert.ok(walletTxDetail.includes('if (requestedId) {'));
  assert.ok(walletTxDetail.includes('Transaction Not Found'));
});

check('W3C3-24', 'Transaction history and recent sections use unified EmptyState for empty and error states', () => {
  assert.ok(recentTxs.includes("from '@/components/ui/empty-state'"));
  assert.ok(txHistory.includes("from '@/components/ui/empty-state'"));
  assert.ok(bankSection.includes("from '@/components/ui/empty-state'"));
  assert.ok(!recentTxs.includes('escrow deposits'), 'RecentTransactionsSection must not mention unsupported escrow deposits');
});

// ── Regressions & Group C Boundaries (25-28)
check('W3C3-25', 'Client-R03 wallet/Paystack API contracts remain intact', () => {
  assert.ok(walletApiSrc.includes("'/user/wallet'"));
  assert.ok(walletApiSrc.includes("'/user/wallet/topup/verify'"));
  assert.ok(walletApiSrc.includes("'/user/wallet/withdraw/preview'"));
  assert.ok(billingApiSrc.includes("invalidatesTags: ['Billing', 'Wallet', 'Ledger']"));
  assert.ok(billingApiSrc.includes("invalidatesTags: ['Billing', 'Properties', 'Wallet', 'Ledger']"));
});

check('W3C3-26', 'Wave 3 Checkpoint 2 More screen Wallet navigation remains intact', () => {
  assert.ok(useMoreSrc.includes("router.push('/(app)/wallet')"));
  assert.ok(useMoreSrc.includes('RENTA Customer Support'));
});

check('W3C3-27', 'Existing Wallet and Bank Account routes remain intact', () => {
  const routes = [
    'src/app/(app)/wallet/index.tsx',
    'src/app/(app)/wallet/topup.tsx',
    'src/app/(app)/wallet/withdraw.tsx',
    'src/app/(app)/wallet/transactions.tsx',
    'src/app/(app)/wallet/transaction-detail.tsx',
    'src/app/(app)/wallet/add-bank.tsx',
  ];
  for (const r of routes) {
    assert.ok(fs.existsSync(path.resolve(ROOT, r)), `Missing route: ${r}`);
  }
});

check('W3C3-28', 'No unauthorized Group C features (P2P transfers, loyalty points, split payments) introduced', () => {
  const combined = walletIndex + walletTopup + walletWithdraw + balanceCard;
  assert.ok(!/wallet[- ]to[- ]wallet/i.test(combined));
  assert.ok(!/loyalty\s*points|reward\s*points/i.test(combined));
  assert.ok(!/split[- ]payment/i.test(combined));
});

console.log('\n====================================================================');
console.log(`  Total: ${passed + failed}  Passed: ${passed}  Failed: ${failed}`);
console.log('====================================================================\n');

if (failed > 0) {
  process.exit(1);
}

