# RENTA MOBILE — WAVE 3 / CHECKPOINT 3
## Wallet Screen Audit, UX Assessment & Implementation Plan

**Project:** RENTA Mobile / TapRent  
**Repository:** `/Users/macbook/devs/RENTA-MOBILE-APP`  
**Milestone:** Wave 3 — Checkpoint 3 (Wallet)  
**Mode:** READ-ONLY AUDIT AND IMPLEMENTATION PLANNING  
**Implementation Authorization:** NOT GRANTED (Awaiting Owner Approval)  
**Audit Date:** 2026-11-23  

---

## 1. Executive Summary

A read-only source, API contract, Postman schema, and UX audit of the RENTA Mobile Wallet experience was completed across all four mobile roles (`Tenant`, `Landlord`, `Agent`, `Service Provider`).

### Key Conclusions
1. **Financial Core Is Live & Server-Authoritative:** Unlike the older October 2026 Phase 2B-2 snapshot (`scratch/API_GAP_PHASE2B2_WALLET_CONTRACT_AUDIT.md`), the current `TapRent.postman_collection.json` and `src/services/walletApi.ts` / `bankApi.ts` / `billingApi.ts` implement full server-authoritative NGN Wallet, Ledger, Settlement Bank Account, Paystack Top-Up + Verification, Withdrawal Fee Preview + Password-Authorized Withdrawal, and `payment_method: "wallet" | "paystack"` billing checkout contracts. Client-R03 (`M-06`, `M-07`, `M-08`, `M-15`) passes `13/13` automated checks.
2. **Severe Visual Break from Wave 3 Architectural Calm:** Navigating from the accepted light Architectural Calm `More` screen (`Surface.card` + `Surface.canvas`) into **any** of the 6 Wallet routes (`index.tsx`, `topup.tsx`, `withdraw.tsx`, `transactions.tsx`, `transaction-detail.tsx`, `add-bank.tsx`) hits legacy dark `#0F3D26` (`Palette.primary.darkGreen`) headers, white header icons without `<StatusBar style="dark" />` alignment, heavy hero card shadows, and ad-hoc empty/error cards.
3. **Concrete Frontend UX & Truthfulness Defects Found:**
   - **P1 — Fake Clipboard Copy (`transaction-detail.tsx:124-126`):** Tapping the Transaction Reference fires `toast.success('Transaction reference copied')` without importing or calling any Clipboard API.
   - **P1 — Hardcoded Withdrawal Fee Fallback (`withdraw.tsx:124-126, 545-547`):** Falls back to `10%` / `₦500` and renders hardcoded `"Transparent 10% Platform Fee... capped at ₦500 maximum"` when the fee preview has not loaded or fails, conflicting with dynamic admin-configurable `POST /user/wallet/withdraw/preview` rules.
   - **P1 — Role-Specific Earnings Blind Spot (`WalletBalanceCard.tsx:126-133`):** `GET /user/wallet` already returns `earnings_by_category` (`inspection_payout`, `referral_cashout`, `rent_payout`, `service_job_payout`), yet `WalletBalanceCard` only surfaces `inspection_payout` for Landlords/Agents—hiding `service_job_payout` from Service Providers and `rent_payout` / `referral_cashout` from eligible users.
   - **P2 — Legacy `TapRent` Copy:** User-facing text in `WalletFrozenBanner.tsx:11`, `topup.tsx:117`, `withdraw.tsx:285`, and `transaction-detail.tsx:130, 309` still references `"TapRent"` instead of `"RENTA"`.
   - **P2 — Sub-44pt Touch Targets & Narrow-Screen Risk:** Multiple action buttons (`topup.tsx:239`, `withdraw.tsx:766`, `transactions.tsx:114`, `transaction-detail.tsx:352`, `RecentTransactionsSection.tsx:153`, `BankAccountsSection.tsx:201, 422, 440`) fall below `TouchTarget.min` (`44×44`), and `WalletBalanceCard` large NGN amounts lack `adjustsFontSizeToFit` / `numberOfLines={1}` protection.
   - **P2 — Unnecessary Dead Modal Code:** Five legacy modal components (`TopUpModal`, `WithdrawModal`, `AddBankAccountModal`, `TransactionDetailModal`, `WalletFeePolicyCard`) and unused modal states in `useWallet.ts` are no longer mounted by `wallet/index.tsx` (which uses dedicated Expo Router screens).

**Recommendation:** Execute a tightly scoped, frontend-only **Group A** + existing-backend **Group B** Wallet refinement across the active Wallet screens and components, leaving all financial API payloads, billing checkout flows, and Client-R03 contracts strictly untouched.

---

## 2. Initial Git Safety Snapshot

Recorded prior to audit via read-only Git commands (`git branch --show-current`, `git rev-parse HEAD`, `git status --short`, `git diff --cached --stat`, `git diff --stat`):

- **Current Branch:** `dev-v2`
- **Full HEAD SHA:** `e7a5150dafd8724f7a2ea5c76c1e395f07dd6ab8`
- **Staged Changes:** None (`git diff --cached --stat` empty)
- **Unstaged Changes (Pre-existing Wave 3 Checkpoint 2 More work in working tree):**
  - `M src/app/(app)/(tabs)/more.tsx`
  - `M src/components/more/MoreHeader.tsx`
  - `M src/components/more/MoreMenuItemRow.tsx`
  - `M src/components/more/MoreMenuSection.tsx`
  - `M src/components/more/MoreProfileCard.tsx`
  - `M src/components/more/index.ts`
  - `M src/hooks/useMoreMenu.tsx`
- **Untracked Files (Pre-existing Wave 3 Checkpoint 2 component):**
  - `?? src/components/more/MoreQuickActions.tsx`
- **Git Mutations Performed:** Zero.

---

## 3. Current Wallet Architecture & Source-File Map

### A. Entry Points from `More`
- `src/hooks/useMoreMenu.tsx` (`L140-142`, `L155-240`, `L400-404`): Routes `handleWalletPress`, role-specific `MoreQuickActions` (`qa-wallet`), and `Account & Identity` (`My Wallet`) to `/(app)/wallet`.
- `src/components/more/MoreProfileCard.tsx` (`L61-75`): `44×44` circular wallet icon button calls `onPressWallet` → `/(app)/wallet`.

### B. Active Expo Router Wallet Screens (`src/app/(app)/wallet/`)

| File | Lines | Purpose & User-Visible Behavior | Loading / Empty / Error States |
| :--- | :---: | :--- | :--- |
| `src/app/(app)/wallet/index.tsx` | `1-133` | Main Wallet dashboard: `WalletHeader`, conditional `WalletFrozenBanner`, conditional `EscrowDepositNoticeBanner`, `WalletBalanceCard`, `WalletLedgerSummaryCard`, `BankAccountsSection`, `RecentTransactionsSection` (latest 3). Pull-to-refresh enabled. | Delegates loading/error/empty states to child cards; `isRefreshing` ties all 4 queries together. |
| `src/app/(app)/wallet/topup.tsx` | `1-397` | Wallet funding via Paystack: preset NGN chips (`₦1,000`–`₦20,000`), custom amount input (`₦100`–`₦5,000,000`), calls `POST /user/wallet/topup`, opens `PaystackCheckoutModal`, verifies via `POST /user/wallet/topup/verify`. | Frozen banner + disabled CTA; inline validation error box; loading spinner in CTA; Paystack WebView backoff verification (`verifying` / `success` / `pending_sync`). |
| `src/app/(app)/wallet/withdraw.tsx` | `1-1417` | Payout disbursement screen: available balance hero, bank account picker modal, amount input + `25/50/75/100%` chips, fee preview breakdown, account password authorization, calls `POST /user/wallet/withdraw`. | Frozen banner + disabled form; no-bank CTA to `add-bank`; inline error box; fee preview loading indicator (falls back to hardcoded `10% / ₦500` if fetch fails). |
| `src/app/(app)/wallet/transactions.tsx` | `1-147` | Full paginated ledger screen: `WalletLedgerSummaryCard` + `WalletTransactionHistory` (`All`/`In`/`Out` client filter on current page + Prev/Next server pagination). | Delegates loading/error/empty/retry states to `WalletTransactionHistory`; pull-to-refresh + header refresh button. |
| `src/app/(app)/wallet/transaction-detail.tsx` | `1-565` | Receipt/audit view for a single transaction: fetches fresh record via `GET /user/ledger/:id` (with route-param fallback), displays gross/fee/net breakdown, reference copy (broken—no clipboard write), and OS `Share.share` receipt. | Inline loading row when fetching without `params.amount`; no explicit error/retry state if `GET /user/ledger/:id` fails without params. |
| `src/app/(app)/wallet/add-bank.tsx` | `1-739` | Settlement bank linking: searchable bank picker (`GET /banks`), 10-digit NUBAN input, `is_default` checkbox, submits `POST /user/bank-accounts`. | Bank list loading/error/retry; inline form validation & API error banner; submit spinner. |

### C. Active Wallet UI Components (`src/components/wallet/`)

| File | Lines | Purpose | Notable Findings |
| :--- | :---: | :--- | :--- |
| `WalletHeader.tsx` | `1-83` | Dark `#0F3D26` header with Back button, `"My Wallet"` title, and gold `"Prime"` shortcut (`/(app)/profile/premium`). | Dark header clashes with light `More` screen; Prime pill lacks `44pt` min height. |
| `WalletBalanceCard.tsx` | `1-363` | Dark `#0F3D26` hero card with hide/show eye toggle (`44×44`), `₦` available balance, optional sub-pills (`Pending`, `Escrow`, Landlord/Agent `Inspection`), `Active Wallet`/`Frozen` pill, and `Top-Up Balance` + `Withdraw Funds` buttons. | Large balances can overflow on narrow widths; ignores `service_job_payout` for Service Providers; buttons lack `minHeight: 44` guarantee on dynamic font scaling. |
| `WalletFrozenBanner.tsx` | `1-57` | Red alert banner rendered when `wallet.is_frozen === true`. | Contains legacy `"TapRent support"` copy (`L11`); no direct CTA to open RENTA Customer Support. |
| `WalletLedgerSummaryCard.tsx` | `1-109` | 2-column card showing `Total Inflow` (`+₦...`) and `Total Outflow` (`-₦...`) from `GET /user/ledger/summary`. Hidden when both are `0`. | Uses legacy `Palette.neutrals.border` + drop shadow; hides `pending_debits` even though backend returns it; large amounts can wrap awkwardly. |
| `BankAccountsSection.tsx` | `1-458` | Lists linked settlement bank accounts (`masked_account_number`, `Default`/`Verified` badges, `Make Default`, `Remove`) + `+ Add` button. | Clean CRUD; `Add`, `Make Default`, `Remove` buttons are below `44pt` touch height; card shadows & legacy mint badges clash with Architectural Calm. |
| `RecentTransactionsSection.tsx` | `1-253` | Dashboard card showing latest 3 transactions + `See All` button (`/(app)/wallet/transactions`). | Custom loading/error/empty cards instead of unified `EmptyState`; `See All` button below `44pt`; empty copy mentions `"escrow deposits"` even though direct wallet escrow deposits are disabled (`useWallet.ts:287`). |
| `WalletTransactionHistory.tsx` | `1-370` | Full ledger list with `All`/`In`/`Out` filter tabs and `Previous` / `Next` pagination bar. | Filter chips (`paddingVertical: 4`) are far below `44pt` touch target; `All/In/Out` filters only the current 20-item page without indicating page-scoped filtering. |
| `WalletTransactionItem.tsx` | `1-188` | Individual transaction row: direction icon, narration/category, date + truncated reference, optional fee line, signed amount, and status pill (`Completed`/`Pending`/`Failed`). | Not wrapped in `React.memo`; lacks `accessibilityRole`/`accessibilityLabel`; uses `toLocaleDateString` without time or invalid-date guard. |
| `EscrowDepositNoticeBanner.tsx` | `1-222` | Dismissible banner shown only when Wallet is opened with `params.type === 'escrow_deposit'`, clarifying inspection bookings are tracked in Calendar and do not require direct wallet escrow deposits. | Legacy mint card (`Palette.primary.paleGreen` + `1.5px #A7F3D0`); close button is `28×28` (`< 44pt`). |

### D. Unused / Legacy Components (Not Mounted by Any Screen)
Confirmed via `grep` across `src/`:
- `TopUpModal.tsx`, `WithdrawModal.tsx`, `AddBankAccountModal.tsx`, `TransactionDetailModal.tsx`, `WalletFeePolicyCard.tsx` (only referenced in `src/components/wallet/index.ts` barrel).
- `useWallet.ts` also retains unused modal visibility states (`isTopUpModalVisible`, `isWithdrawModalVisible`, `isAddBankModalVisible`, `isTxDetailVisible`, `isEscrowModalVisible`, `rewardPoints: null`).

### E. Hooks, Services & Types
- `src/hooks/useWallet.ts` (`L1-353`): Orchestrates `getWallet`, `getLedger`, `getLedgerSummary`, `getUserBankAccounts`, `topupWallet`, `verifyTopup`, `previewWithdrawal`, `withdraw`.
- `src/hooks/useBankAccounts.ts`: Orchestrates `bankApi` CRUD & default bank selection.
- `src/services/walletApi.ts` (`L1-100`): 8 RTK Query endpoints with `Wallet` / `Ledger` cache tags.
- `src/services/bankApi.ts` (`L1-55`): 5 RTK Query endpoints with `Banks` / `BankAccounts` cache tags.
- `src/services/billingApi.ts` (`L1-118`): Billing catalog, entitlements, subscriptions, and wallet/Paystack checkout endpoints (`invalidatesTags: ['Billing', 'Wallet', 'Ledger']`).
- `src/types/wallet.ts` (`L1-100`) & `src/types/billing.ts` (`L1-131`) & `src/utils/billingHelpers.ts` (`L1-197`).

---

## 4. Backend Endpoint & Response-Field Inventory

Verified directly against `TapRent.postman_collection.json` and `src/services/*.ts`:

| Method & Endpoint | Postman Status | Request Payload | Authoritative Response Fields (`data`) | Used in App |
| :--- | :--- | :--- | :--- | :--- |
| `GET /user/wallet` | Documented (`200`) | None | `wallet: { id, user_id, currency, available_balance, pending_balance, escrow_balance, total_earned, total_withdrawn, total_topped_up, is_frozen, created_at, updated_at }`, `earnings_by_category: { inspection_payout, referral_cashout, rent_payout, service_job_payout }` | `useWallet`, `useBoostListing`, `useSubscriptions`, `usePremium` |
| `POST /user/wallet/topup` | Documented (`201`) | `{ amount: number }` | `{ reference, authorization_url, amount, currency }` | `useWallet` → `topup.tsx` |
| `POST /user/wallet/topup/verify` | Documented (`200`) | `{ reference: string }` | Updated `WalletData` (`id`, `available_balance`, `total_topped_up`, `is_frozen`, ...) | `useWallet` → `PaystackCheckoutModal` (`onVerifyEntitlement`) |
| `POST /user/wallet/withdraw/preview` | Documented (`200`) | `{ amount: number }` | `{ requested_amount, fee_percentage, fee_cap, fee_amount, net_payout, currency }` | `useWallet` → `withdraw.tsx` |
| `POST /user/wallet/withdraw` | Documented (`201`) | `{ amount: number, bank_account_id?: string, password: string }` | `{ transaction_id, transaction_reference, gross_amount, fee_amount, net_amount, currency, status: "pending", bank_name, masked_account_number }` | `useWallet` → `withdraw.tsx` |
| `GET /user/ledger` | Documented (`200`, `403` unverified) | `?page=&limit=` | `{ transactions: LedgerTransaction[], total, page, limit, total_pages }` | `useWallet` → `index.tsx`, `transactions.tsx` |
| `GET /user/ledger/summary` | Documented (`200`) | None | `{ user_id, currency, total_credits, total_debits, net_balance, pending_debits }` | `useWallet` → `WalletLedgerSummaryCard` |
| `GET /user/ledger/:id` | Documented (`200`, `404`) | Path `id` | `LedgerTransaction` (`id, transaction_reference, entry_type, transaction_category, amount, fee_amount, net_amount, currency, payment_method, source_entity_type, source_entity_id, status, narration, created_at`) | `transaction-detail.tsx` |
| `GET /banks` | Documented (`200`) | None | `SupportedBank[]` (`id, name, slug, code, currency, active, supports_transfer`) | `bankApi` → `add-bank.tsx` |
| `GET /user/bank-accounts` | Documented (`200`, `403` unverified) | None | `UserBankAccount[]` (`id, bank_name, bank_code, masked_account_number, account_name, is_default, is_verified`) | `bankApi` → `BankAccountsSection`, `withdraw.tsx` |
| `POST /user/bank-accounts` | Documented (`201`, `400`) | `{ account_number, bank_code, is_default? }` | `UserBankAccount` | `bankApi` → `add-bank.tsx` |
| `PATCH /user/bank-accounts/:id/default` | Documented (`200`, `404`) | Path `id` | `UserBankAccount` | `bankApi` → `BankAccountsSection` |
| `DELETE /user/bank-accounts/:id` | Documented (`200`, `404`) | Path `id` | `{ success, message }` | `bankApi` → `BankAccountsSection` |
| `POST /billing/checkout` | Documented (`201`) | `{ plan_id, state?, payment_method?: "wallet" \| "paystack", redirect_url? }` | Paystack: `{ reference, authorization_url, access_code, amount, currency, plan_name, service_code }`; Wallet: server-confirmed settlement | `billingApi` → `useSubscriptions`, `usePremium`, `useLegalDocBilling` |
| `POST /properties/:id/boost/checkout` | Documented (`201`, `403` non-owner/agent) | `{ plan_id, payment_method?: "wallet" \| "paystack", state? }` | Paystack checkout URL or server-confirmed wallet settlement | `billingApi` → `useBoostListing` |

### Separation of Financial Concepts (Verified — No Fabricated Totals)
- **Available Balance (`data.wallet.available_balance`):** Spendable/withdrawable NGN balance. Never summed client-side with `pending_balance` or `escrow_balance`.
- **Pending Balance (`data.wallet.pending_balance`):** Funds in transit/clearing; shown only as a separate pill when `> 0`.
- **Escrow Balance (`data.wallet.escrow_balance`):** Funds held in escrow; shown only as a separate pill when `> 0`.
- **Category Earnings (`data.earnings_by_category`):** Cumulative breakdown (`inspection_payout`, `referral_cashout`, `rent_payout`, `service_job_payout`), distinct from current liquid balance.
- **Ledger Summary (`GET /user/ledger/summary`):** `total_credits`, `total_debits`, `net_balance`, `pending_debits` — strictly separate from `available_balance`.
- **Checkout Initiation vs. Settlement Confirmation:**
  - Wallet top-ups (`topup.tsx`) use `PaystackCheckoutModal` with `onVerifyEntitlement={handleVerifyTopup}` calling `POST /user/wallet/topup/verify` before showing success.
  - Withdrawals (`POST /user/wallet/withdraw`) return `status: "pending"` from the backend; `useWallet.ts:249` truthfully toasts `"Withdrawal request submitted successfully!"` (not "funds delivered") and refreshes Wallet & Ledger.
  - Billing/Boost checkouts invalidate `['Billing', 'Wallet', 'Ledger']` tags and never deduct client-side balances.

---

## 5. Role-Based Wallet Behavior Matrix

Backend `/user/wallet`, `/user/ledger`, and `/user/bank-accounts` endpoints are user-scoped (available to all verified authenticated accounts regardless of persona; unverified email/phone returns `403 "Account verification required"`). Current vs. appropriate role behavior:

| Role | Balance Visibility | Supported Payment / Payout Actions | Earnings & Ledger Context | Current Gaps Identified |
| :--- | :--- | :--- | :--- | :--- |
| **Tenant** | Full NGN `available_balance`, `pending_balance`, `escrow_balance`, `is_frozen` | Top-Up via Paystack; pay for Match Alerts / Legal Docs / Premium via `payment_method: "wallet"`; Withdraw / link bank (if refund or referral cashout credited) | Top-ups, billing debits, referral cashouts (`referral_cashout`) | Empty-state copy mentions `"rental payouts, and escrow deposits"`, which is confusing for Tenants; `referral_cashout` is never surfaced when `> 0`. |
| **Landlord** | Full NGN balance + `inspection_payout` pill (when `> 0`) | Top-Up, Withdraw to verified NUBAN bank, Boost Listings / Premium / Legal Docs via `payment_method: "wallet"` | Inspection payouts, rent payouts (`rent_payout`), boosts, subscriptions, withdrawals | `rent_payout` is returned by `GET /user/wallet` (`earnings_by_category.rent_payout`) but not displayed even when `> 0`. |
| **Agent** | Full NGN balance + `inspection_payout` pill (when `> 0`) | Top-Up, Withdraw to verified NUBAN bank, Boost assigned listings / Premium / Legal Docs via `payment_method: "wallet"` | Inspection payouts, referral cashouts, boosts, withdrawals | Shares Landlord view (`isLandlordOrAgent`); `referral_cashout` not surfaced when `> 0`. |
| **Service Provider** | Full NGN balance (NO earnings pill currently shown) | Top-Up, Withdraw to verified NUBAN bank, Job Plug Pass / Premium via `payment_method: "wallet"` | Service job payouts (`service_job_payout`), Job Plug Pass debits, withdrawals | **Gap:** `earnings_by_category.service_job_payout` is already returned by `GET /user/wallet` but completely ignored in `useWallet.ts` & `WalletBalanceCard.tsx`. |

---

## 6. Existing Financial Behavior & Safety Assessment

| Client-R03 / Financial Safety Invariant | Current Status | Evidence |
| :--- | :---: | :--- |
| Server-authoritative NGN balance (`data.wallet.available_balance`) | **PASS** | `useWallet.ts:100`, `billingHelpers.ts:74-89` |
| Frozen-wallet gating (`is_frozen`) | **PASS** | Disables Top-Up & Withdraw buttons (`WalletBalanceCard.tsx:158, 170`), guards `handleOpenTopUp`, `handleProceedToCheckout`, `handleOpenWithdraw`, `handleExecuteWithdrawal`, `topup.tsx`, `withdraw.tsx` |
| Insufficient-balance protection | **PASS** | `withdraw.tsx:197-200`, `useBoostListing.ts`, `useSubscriptions.ts` |
| Wallet vs. Paystack payment selection (`payment_method`) | **PASS** | `billingApi.ts`, `types/billing.ts`, verified by `test_client_r03.mjs` `M-08` |
| Server-confirmed top-up settlement (`POST /user/wallet/topup/verify`) | **PASS** | `PaystackCheckoutModal` calls `onVerifyEntitlement={handleVerifyTopup}` with backoff polling before `onSuccess` |
| Entitlement & wallet cache refresh after checkout | **PASS** | `invalidatesTags: ['Billing', 'Wallet', 'Ledger']` in `billingApi.ts:50, 71` |
| No client-side balance deductions / fabricated points | **PASS** | Zero local balance mutations; `rewardPoints` is `null` and never rendered |
| Unverified account (`403`) handling on Ledger / Bank Accounts | **PARTIAL** | Postman documents `403 "Account verification required: please verify your email address or phone number to access this feature"` on `/user/ledger` and `/user/bank-accounts`, but `RecentTransactionsSection` & `BankAccountsSection` render generic network error copy instead of surfacing the backend error message when present. |

---

## 7. UX & Visual Design Findings (Prioritized by Severity)

### P1 — High Impact (Trust, Accuracy, Core Usability)
1. **Fake Copy-to-Clipboard in Transaction Detail (`transaction-detail.tsx:124-126`):** Clicking Reference displays `"Transaction reference copied"` toast without actually writing to the device clipboard. Fix with `expo-clipboard` (if installed) or `Share` / truthful UI—must verify `package.json` before choosing mechanism (no new dependencies without approval).
2. **Visual Jolt from Accepted Light `More` Screen to Dark `#0F3D26` Wallet Chrome:** All 6 Wallet routes (`index.tsx`, `topup.tsx`, `withdraw.tsx`, `transactions.tsx`, `transaction-detail.tsx`, `add-bank.tsx`) use `#0F3D26` headers with white text and no `<StatusBar style="dark" />` continuity, clashing with Wave 3 `More` (`Surface.card` + `Surface.hairline` + `Surface.canvas`).
3. **Hardcoded Withdrawal Fee Fallback (`withdraw.tsx:124-126, 545-547`):** Displays hardcoded `10%` / `₦500` when fee preview fails or hasn't returned. Should derive policy copy dynamically from `feeConfig` when loaded and show a neutral `"Withdrawal fees are calculated from live server rules"` message if unavailable.
4. **Missing Service Provider Earnings Pill (`WalletBalanceCard.tsx:126-133`):** `service_job_payout` from `GET /user/wallet` is never shown to Service Providers.

### P2 — Medium Impact (Architectural Calm Polish & Accessibility)
5. **Legacy `TapRent` Branding in Wallet Copy:** `WalletFrozenBanner.tsx:11`, `topup.tsx:117`, `withdraw.tsx:285`, and `transaction-detail.tsx:130, 309` still display `"TapRent"` instead of `"RENTA"`.
6. **Touch Target Compliance (`< 44×44`):** `See All` (`RecentTransactionsSection`), `Add` / `Make Default` / `Remove` (`BankAccountsSection`), `All/In/Out` filter chips (`WalletTransactionHistory`), close button (`EscrowDepositNoticeBanner`), and back/refresh buttons on sub-screens (`topup`, `withdraw`, `transactions`, `transaction-detail`, `add-bank`) do not enforce `TouchTarget.min` (`44×44`).
7. **Fragmented Empty / Loading / Error States:** `RecentTransactionsSection`, `WalletTransactionHistory`, and `BankAccountsSection` each duplicate custom loading/error/empty cards instead of reusing the unified Checkpoint 1 `EmptyState` component.
8. **Dynamic Type & Narrow-Screen Overflow Risk:** `WalletBalanceCard` balance figure (`fontSize: 34`) lacks `numberOfLines={1}` + `adjustsFontSizeToFit`, and `WalletLedgerSummaryCard` side-by-side totals lack `adjustsFontSizeToFit` / `flexShrink: 1`.
9. **Page-Scoped Filter Clarity (`WalletTransactionHistory.tsx:41-50`):** `All` / `In` / `Out` filters only the current 20-item page; when `totalLedgerPages > 1`, the subtitle should clearly note `"Showing page X of Y"` so users do not mistake page filtering for full-ledger filtering.
10. **Misleading Empty-State Copy (`RecentTransactionsSection.tsx:105`):** Mentions `"escrow deposits"` despite direct wallet escrow deposits being unsupported (`useWallet.ts:287`).

### P3 — Low Impact (Hygiene & Consistency)
11. **`WalletTransactionItem.tsx` Memoization & Accessibility:** Wrap in `React.memo` and add `accessibilityRole="button"` + descriptive `accessibilityLabel` (direction, title, amount, status).
12. **Dead Modal State Cleanup (Optional / Non-Breaking):** Five unused modal components in `src/components/wallet/` and unused modal states in `useWallet.ts` can remain untouched or be documented as deprecated without breaking barrel exports.

---

## 8. Group A — Frontend-Only Recommendations (Architectural Calm)

*Zero backend changes; zero API payload changes; zero Client-R03 checkout modifications.*

1. **Unified Light Architectural Calm Headers Across All 6 Wallet Routes:**
   - Replace dark `#0F3D26` headers in `WalletHeader.tsx`, `topup.tsx`, `withdraw.tsx`, `transactions.tsx`, `transaction-detail.tsx`, and `add-bank.tsx` with `Surface.card` + `1px Surface.hairline` bottom border, `Palette.neutrals.ink` title/back arrow, `<StatusBar style="dark" />`, and `TouchTarget.min` (`44×44`) icon buttons—creating seamless visual continuity from `More`.
   - Use `Surface.canvas` for scroll backgrounds across all 6 screens.
2. **Refined `WalletBalanceCard` (Calm Forest-Green Hero Card):**
   - Retain a refined, high-trust `Palette.primary.forestGreen` hero balance card (matching RENTA's brand anchor while removing harsh dark-green drop shadows), add `numberOfLines={1}` + `adjustsFontSizeToFit` + `minimumFontScale={0.7}` on NGN figures for narrow Android/iOS screens and Dynamic Type, ensure `minHeight: TouchTarget.min` on `Top-Up Balance` and `Withdraw Funds`, and keep the privacy eye toggle at `44×44`.
3. **Calm Surface Standardization for Cards & Lists:**
   - Upgrade `WalletLedgerSummaryCard`, `BankAccountsSection`, `RecentTransactionsSection`, `WalletTransactionHistory`, `WalletTransactionItem`, and `EscrowDepositNoticeBanner` to `Surface.card` + `1px Surface.hairline` + `Radii.lg` (removing heavy shadows and noisy mint borders).
   - Wrap `WalletTransactionItem` in `React.memo`, add accessibility labels, and guard date formatting against invalid timestamps.
4. **Unified Empty, Error & Retry States:**
   - Adopt the Checkpoint 1 `EmptyState` component in `RecentTransactionsSection`, `WalletTransactionHistory`, and `BankAccountsSection`.
   - Update empty-state copy to remove inaccurate `"escrow deposits"` wording and clarify page-scoped filtering on `WalletTransactionHistory`.
   - Surface backend `403` verification-required error messages truthfully when present on Ledger or Bank Account queries.
5. **Fix `TransactionDetailScreen` Copy Action & Standardise `RENTA` Branding:**
   - Fix `handleCopyReference` using an already-installed clipboard package (or fall back cleanly to `Share.share` if none is installed—no new dependency).
   - Standardise ordinary user-facing `"TapRent"` copy to `"RENTA"` in `WalletFrozenBanner`, `topup.tsx`, `withdraw.tsx`, and `transaction-detail.tsx`, and add a direct `"Contact Support"` action on `WalletFrozenBanner` opening `RENTA Customer Support` (`cnv_support`).
6. **Remove Hardcoded `10% / ₦500` Policy Fallback in `withdraw.tsx`:**
   - Display dynamic fee percentages/caps only when `feeConfig` is returned by `POST /user/wallet/withdraw/preview`; otherwise display neutral copy explaining that live fees are calculated by the server before confirmation.

---

## 9. Group B — Existing-Backend Integration Recommendations

*Uses fields already returned by deployed endpoints—zero new backend endpoints required.*

1. **Role-Relevant `earnings_by_category` Display (`GET /user/wallet`):**
   - **Contract:** `GET /user/wallet` already returns `data.earnings_by_category.{ inspection_payout, service_job_payout, rent_payout, referral_cashout }` (`src/types/wallet.ts:16-21`).
   - **Files:** `src/hooks/useWallet.ts`, `src/app/(app)/wallet/index.tsx`, `src/components/wallet/WalletBalanceCard.tsx`.
   - **Behavior:** Surface `service_job_payout` pill for Service Providers (when `> 0`), `inspection_payout` / `rent_payout` for Landlords & Agents (when `> 0`), and `referral_cashout` for any role (when `> 0`)—strictly labeled as category earnings and never combined with `available_balance`.
2. **Surface `pending_debits` in `WalletLedgerSummaryCard` (`GET /user/ledger/summary`):**
   - **Contract:** `GET /user/ledger/summary` already returns `data.pending_debits` (`src/types/wallet.ts:99`).
   - **Files:** `src/components/wallet/WalletLedgerSummaryCard.tsx`.
   - **Behavior:** Show a subtle `"Pending Outflow: ₦..."` footer row inside `WalletLedgerSummaryCard` only when `summary.pending_debits > 0`, giving immediate transparency for in-flight withdrawals.
3. **Graceful `GET /user/ledger/:id` Error/Retry State (`transaction-detail.tsx`):**
   - **Contract:** `useGetLedgerByIdQuery` already exists in `src/services/walletApi.ts:83-86`.
   - **Files:** `src/app/(app)/wallet/transaction-detail.tsx`.
   - **Behavior:** Capture `isError` and `refetch` from `useGetLedgerByIdQuery` so deep-linked or param-less visits that fail display a clean `EmptyState` retry view instead of `₦0` fallback data.

---

## 10. Group C — Backend-Dependent / Deferred Items (DO NOT IMPLEMENT)

| Capability | Missing Backend Contract | Status |
| :--- | :--- | :--- |
| Server-side ledger filtering (`?entry_type=credit\|debit`, `?category=`, date range, search) | `GET /user/ledger` only documents `page` and `limit` pagination parameters | Deferred |
| Wallet-to-wallet P2P transfers | No transfer endpoint documented in Postman | Deferred |
| Loyalty / reward points balance or redemption | No points balance or redemption endpoint; `rewardPoints` remains `null` | Deferred |
| Split payments (Wallet + Paystack partial checkout) | `POST /billing/checkout` and `POST /properties/:id/boost/checkout` accept a single `payment_method: "wallet" \| "paystack"` | Deferred |
| Self-service automated refunds or withdrawal cancellation | No refund or withdrawal-cancel endpoint documented | Deferred |
| Direct wallet inspection escrow deposits | Explicitly unsupported (`EscrowDepositNoticeBanner` & `useWallet.ts:287`) | Deferred |
| Role-gated wallet permissions (e.g., disabling withdrawals for Tenants at API level) | Backend enforces email/phone verification (`403`) rather than role-based wallet exclusion | Deferred |

---

## 11. Proposed Implementation Files & Exact Scope (For Owner Approval)

If approved, Wave 3 Checkpoint 3 implementation will touch **only** the following files:

- **Main Wallet & Sub-Screens (6 files):**
  - `src/app/(app)/wallet/index.tsx`
  - `src/app/(app)/wallet/topup.tsx`
  - `src/app/(app)/wallet/withdraw.tsx`
  - `src/app/(app)/wallet/transactions.tsx`
  - `src/app/(app)/wallet/transaction-detail.tsx`
  - `src/app/(app)/wallet/add-bank.tsx`
- **Active Wallet Components (9 files):**
  - `src/components/wallet/WalletHeader.tsx`
  - `src/components/wallet/WalletBalanceCard.tsx`
  - `src/components/wallet/WalletFrozenBanner.tsx`
  - `src/components/wallet/WalletLedgerSummaryCard.tsx`
  - `src/components/wallet/BankAccountsSection.tsx`
  - `src/components/wallet/RecentTransactionsSection.tsx`
  - `src/components/wallet/WalletTransactionHistory.tsx`
  - `src/components/wallet/WalletTransactionItem.tsx`
  - `src/components/wallet/EscrowDepositNoticeBanner.tsx`
- **Hook (1 file — read-only field exposure only, zero mutation changes):**
  - `src/hooks/useWallet.ts` (expose `serviceJobEarnings`, `rentEarnings`, `referralEarnings`, `ledgerErrorMessage`, `bankAccountsErrorMessage` from existing query responses; zero changes to API payloads, Paystack verification, or withdrawal execution).

**Explicitly Untouched:** `src/services/walletApi.ts`, `src/services/bankApi.ts`, `src/services/billingApi.ts`, `src/utils/billingHelpers.ts`, `src/hooks/useSubscriptions.ts`, `src/hooks/useBoostListing.ts`, `src/hooks/usePremium.ts`, `src/components/billing/PaystackCheckoutModal.tsx`, `More` & `Messages` modules, `package.json`.

---

## 12. Automated Audit Results

Executed non-mutating commands on `dev-v2` (`e7a5150dafd8724f7a2ea5c76c1e395f07dd6ab8`):

| Command | Exit Code | Result | Notes / Limitations |
| :--- | :---: | :---: | :--- |
| `npx tsc --noEmit --incremental false` | `0` | **PASS (0 errors)** | Full-project strict TypeScript baseline clean |
| `node scripts/test_client_r03.mjs` | `0` | **PASS (13 / 13)** | All M-06, M-07, M-08 (Wallet Checkout), and M-15 checks pass |
| `node scripts/test_more_refactor.mjs` | `0` | **PASS (21 / 21)** | Accepted Checkpoint 2 More module intact |
| `node scripts/test_t_ld02_billing_preflight.mjs` | `1` | **13 / 14 PASS (1 pre-existing FAIL)** | Pre-existing `TEST-07` (`Callback URL mismatch` in `useLegalDocBilling`); unrelated to Wallet |
| Read-only Wallet route & contract script | `0` | **PASS (Audit confirmed)** | All 6 routes present; confirmed absent Clipboard in `transaction-detail.tsx`, `TapRent` copy in 4 files, hardcoded `10% / ₦500` fallback in `withdraw.tsx` |
| Postman contract extraction (`TapRent.postman_collection.json`) | `0` | **PASS (20 endpoints inspected)** | Confirmed live schemas for Wallet, Ledger, Banks, and Billing Checkout |

*Limitation:* Static automated checks do not execute live Paystack charges, real bank transfers, or staging API calls; live payment verification remains a separate physical-device/staging QA step.

---

## 13. Regression Risks & Mitigation

1. **Risk:** Breaking Client-R03 wallet checkout (`M-08`) in Subscriptions or Boosts.  
   **Mitigation:** Do not modify `billingApi.ts`, `walletApi.ts`, `billingHelpers.ts`, `useSubscriptions.ts`, `useBoostListing.ts`, or `usePremium.ts`; re-run `scripts/test_client_r03.mjs` after every edit.
2. **Risk:** Breaking Paystack top-up callback interception or verification polling.  
   **Mitigation:** Keep `PaystackCheckoutModal`, `handleProceedToCheckout`, and `handleVerifyTopup` logic untouched; only update styling/copy in `topup.tsx`.
3. **Risk:** Introducing client-side fee calculation drift on `withdraw.tsx`.  
   **Mitigation:** Preserve `POST /user/wallet/withdraw/preview` as the single source of fee rules and remove only the hardcoded `10% / ₦500` fallback copy.
4. **Risk:** Regressing `More` → `Wallet` navigation or `More` refactor tests.  
   **Mitigation:** Do not touch `More` files; re-run `scripts/test_more_refactor.mjs`.

---

## 14. Suggested Automated QA Scenarios (Post-Implementation)

1. `npx tsc --noEmit --incremental false` (0 errors).
2. Targeted `npx eslint` across all modified Wallet files (0 errors, 0 warnings).
3. `node scripts/test_client_r03.mjs` (`13/13` PASS).
4. `node scripts/test_more_refactor.mjs` (`21/21` PASS) & `node scripts/test_message_refactor.mjs` (`29/29` PASS).
5. Dedicated Wallet Checkpoint 3 invariant script verifying:
   - Light Architectural Calm headers (`Surface.card`, `Surface.hairline`, `TouchTarget.min`) across all 6 Wallet routes.
   - Zero `"TapRent"` user-facing copy in modified Wallet files.
   - Zero hardcoded `10%` / `₦500` fallback policy copy in `withdraw.tsx`.
   - Real clipboard/share behavior in `transaction-detail.tsx`.
   - Role-specific `earnings_by_category` exposure (`service_job_payout`, `inspection_payout`, `rent_payout`, `referral_cashout`) without combining into `available_balance`.
   - `React.memo` on `WalletTransactionItem` and `EmptyState` integration.

---

## 15. Suggested Physical-Device / Simulator QA Checklist

- [ ] **Navigation Continuity:** Open `More` → tap Wallet icon on Profile Card and Quick Access `Wallet` tile; verify smooth light-to-light transition with legible dark status bar icons on iOS & Android.
- [ ] **Balance Privacy & Typography:** Toggle hide/show eye icon (`44×44`); verify large NGN balances (`₦10,000,000.00+`) scale cleanly without clipping on narrow Android screens and under iOS Dynamic Type.
- [ ] **Frozen Wallet State:** Verify `WalletFrozenBanner` displays `RENTA` branding, disables Top-Up & Withdraw actions, and opens `RENTA Customer Support` cleanly.
- [ ] **Role Views (Tenant, Landlord, Agent, Service Provider):** Verify role-relevant category earnings pills appear only when `> 0` and never alter `available_balance`.
- [ ] **Top-Up Flow (Staging/Test Card):** Verify preset/custom amounts, Paystack checkout modal, server verification (`POST /user/wallet/topup/verify`), and refreshed balance/ledger.
- [ ] **Withdrawal Flow:** Verify bank picker, live server fee preview, no hardcoded fee fallback when offline, password challenge, and `pending` status truthfulness.
- [ ] **Ledger & Transaction Detail:** Verify `All/In/Out` page filter clarity, pagination (`Previous`/`Next`), real clipboard copy of Transaction Reference, and `Share Receipt` with `RENTA` branding.
- [ ] **Bank Accounts & Unverified (`403`) State:** Verify add/set-default/remove bank account flows with masked NUBAN numbers and clear error/retry states.

---

## 16. Final Git Safety Snapshot

*(Verified immediately after creating `WAVE3-CHECKPOINT3-WALLET-AUDIT.md` — see audit completion summary below.)*

- **Branch:** `dev-v2` (unchanged)
- **HEAD SHA:** `e7a5150dafd8724f7a2ea5c76c1e395f07dd6ab8` (unchanged)
- **Application Source / Test Modifications:** Zero.
- **Only New File Created:** Untracked `WAVE3-CHECKPOINT3-WALLET-AUDIT.md`.

---

## 17. Explicit Approval Checkpoint

Implementation is **NOT STARTED**. Please review Sections 8–11 and confirm whether you approve:
- **Group A** (Architectural Calm UI continuity, `TouchTarget.min`, `EmptyState`, `RENTA` branding, real reference copy, dynamic withdrawal fee copy), and
- **Group B** (`earnings_by_category` role pills, `pending_debits` display, `getLedgerById` error/retry state),
while keeping **Group C** deferred and all Client-R03 checkout & API contracts untouched.

**FINAL STATUS:** `AUDIT COMPLETE — READY FOR IMPLEMENTATION APPROVAL`

