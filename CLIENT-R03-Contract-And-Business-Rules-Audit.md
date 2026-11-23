# RENTA MOBILE — CLIENT-R03 Contract & Business Rules Audit
## Boost Credits, Subscription Cancellation, Wallet Checkout & Inspection Fee Transparency

**Repository:** `/Users/macbook/devs/RENTA-MOBILE-APP`  
**Branch:** `devs`  
**Phase:** Client-R03 (Audit Phase Only — **Zero Source Code Modified**)  
**Scope:** M-06, M-07, M-08, M-15  
**Date:** 2026-11-22

---

## 0. Read-Only Git Safety Inventory & Source References

### Git Snapshot (Read-Only — Zero Mutations)
- **Branch:** `devs`
- **HEAD:** `51649505796d7e2d1086456d8e2afaf2c7f9b87d`
- **Staged files:** None (`0`)
- **Unstaged files:** None (`0`)
- **Untracked files:** `CLIENT-R03-Contract-And-Business-Rules-Audit.md` (this audit report only)

### Authoritative Sources Audited
- `client-report.md` (verbatim client feedback)
- `TapRent.postman_collection.json` (backend API contract)
- `RENTA_ANTIGRAVITY_MASTER_TASKS.md` *(Note: `ANTIGRAVITY_MASTER_TASKS.md` does not exist at repo root; `RENTA_ANTIGRAVITY_MASTER_TASKS.md` was checked and does not list M-06/M-07/M-08/M-15 identifiers — flagged as an evidence gap)*
- Existing mobile billing, boost, wallet, subscription, and inspection code (`src/services/billingApi.ts`, `src/services/walletApi.ts`, `src/services/inspectionApi.ts`, `src/types/billing.ts`, `src/types/wallet.ts`, `src/hooks/useBoostListing.ts`, `src/hooks/useSubscriptions.ts`, `src/hooks/usePremium.ts`, `src/hooks/usePropertyBooking.ts`, `src/app/(app)/property/boost.tsx`, `src/app/(app)/profile/premium.tsx`, `src/app/(app)/property/booking.tsx`)

### Classification Summary

| Item | Scope | Classification | Summary |
|---|---|---|---|
| **M-06** | Prime Boost Credit Exhaustion | **READY** *(pending 1 backend field confirmation)* | Endpoint exists (`POST /properties/:id/boost/prime`, `GET /billing/entitlements`). Mobile never reads boost credit balance, hardcodes `"7 days"` / `"1 Credit"`, and dumps raw errors. |
| **M-07** | Subscription Cancellation & Refund Disclosure | **BLOCKED — Business policy not approved** *(+ backend behavior gap)* | Cancel endpoint exists (`POST /billing/subscriptions/:id/cancel`), but client requests immediate halt + refund form while backend/UI currently run to period end and no refund-request endpoint exists. |
| **M-08** | Wallet & Accumulated Points at Checkout | **PARTIALLY READY / BLOCKED — Backend contract missing** | **NGN Wallet checkout:** **READY** (`payment_method: "wallet"` is documented on `/billing/checkout` & `/properties/:id/boost/checkout`, but mobile reads wrong JSON path and hardcodes `0`). **Accumulated Points & Split Payment:** **BLOCKED — Backend contract missing** (no points balance, conversion, or split-payment API exists). |
| **M-15** | Inspection Platform Fee Transparency | **READY** *(pending policy wording approval)* | `GET /billing/entitlements` returns `inspection_fee.freemium_rules` (`platform_percentage`, `min_fee_ngn`). Mobile shows zero platform-fee deduction notice to landlords/agents and no pre-confirmation breakdown/refund notice to tenants. |

---

## 1. M-06 — Prime Boost Credit Exhaustion

**Classification:** **`READY — Contract and business rules confirmed`** *(with 1 confirmation question on which entitlement entry holds Prime boost credits)*

### 1.1 Client-Reported Issue
From `client-report.md` (line 19):
> *"Boosting: I used my free boosting credit already, therefore, I need to get a pop-up message that reminds me that I only have 1 free boosting attached to my prime subscription."*

### 1.2 Existing Mobile Behavior
- [src/hooks/useBoostListing.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useBoostListing.ts) and [src/app/(app)/property/boost.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/boost.tsx):
  - Checks only `isPrimeUser` (`selectIsPrimeUser || userProfileRes?.data?.is_prime_user`).
  - **Never queries `GET /billing/entitlements` or `GET /billing/subscriptions`** to check remaining boost credits (`units_balance`).
  - **Hardcodes** `"₦0 / 1 Credit"`, `"for 7 days at ₦0"`, and `"Apply Prime Boost (7 Days)"` in `boost.tsx` (lines 186, 190, 224) and `useBoostListing.ts` (line 204), even after the user has already exhausted their credit.
  - When `POST /properties/:id/boost/prime` fails, it displays a generic `"Prime Boost Error"` modal with raw `err?.data?.error` without distinguishing credit exhaustion from ownership/network errors or refreshing entitlement state.

### 1.3 Exact Documented Backend Endpoints
1. `POST {{apiUrl}}/properties/{{property_id}}/boost/prime`
   - Postman description: *"1. Validates property ownership or assigned agent authority. 2. Atomically decrements 1 credit. 3. Activates a 7-day featured boost on the property with zero checkout charge."*
2. `GET {{apiUrl}}/billing/entitlements`
3. `GET {{apiUrl}}/properties/{{property_id}}/boost`

### 1.4 Request / Response Schema
- **`POST /properties/:property_id/boost/prime`**
  - Request: Empty body (Bearer auth).
  - Error 403: `{ "success": false, "error": "Only the property owner or assigned agent can boost this listing" }`
  - Error 400: `{ "success": false, "error": "active Prime Access subscription required to use boost credits" }`
  - *(Note: Postman does not include a 200 success sample or the exact 400/403 string returned when `units_balance === 0`.)*
- **`GET /billing/entitlements`**
  - Response 200 (`listing_boost` entry):
    ```json
    {
      "service_code": "listing_boost",
      "service_name": "Listing Booster",
      "is_monetized": true,
      "has_access": false,
      "status": "expired",
      "days_remaining": 0,
      "units_balance": 0,
      "freemium_rules": {}
    }
    ```

### 1.5 Confirmed Root Cause or Evidence Gap
- **Confirmed Root Cause (Mobile):** `useBoostListing.ts` ignores `GET /billing/entitlements` completely, hardcodes Prime benefit copy (`1 Credit` / `7 Days`), allows tapping **Apply Prime Boost** with 0 credits, and does not map exhausted-credit rejections into clear user-facing guidance.
- **Evidence Gap:** Postman's sample `GET /billing/entitlements` does not show an active Prime user's payload, so we must confirm whether Prime boost credits appear under `listing_boost.units_balance`, `prime_access.units_balance`, or only via `POST /properties/:id/boost/prime` error response.

### 1.6 Proposed UX
- Query `GET /billing/entitlements` in `useBoostListing.ts` and display the authoritative remaining credit count (when returned by backend) rather than hardcoded `"1 Credit"` or `"7 Days"`.
- If authoritative credits are `0` (exhausted) OR backend rejects `POST /properties/:id/boost/prime` with an exhausted-credit error:
  - Disable/replace the Prime Boost CTA with an exhausted-credit state and show a clear modal informing the user that their Prime boost credit(s) have been used and inviting them to select a paid boost package below.
- After any Prime boost attempt (success or failure), refetch `getEntitlements` and `getPropertyBoostStatus`.
- Never execute a boost when backend denies entitlement or when the property is already boosted.

### 1.7 Financial / Business-Rule Dependencies
- Exact authoritative source of remaining Prime boost credits (`listing_boost.units_balance` vs. `prime_access.units_balance`).
- Do not hardcode credit allowance (`1`) or boost duration (`7 days`) unless returned by backend or explicitly approved as fallback copy.

### 1.8 Risk Level
- **Low–Medium** (no direct payment charge on `/boost/prime`, but stale state could confuse Prime subscribers or trigger failed API calls).

### 1.9 Recommended Implementation
- Wire `useGetEntitlementsQuery()` into `useBoostListing.ts`, derive remaining boost credits from authoritative entitlement data, remove hardcoded credit/duration assumptions, add clear exhausted-credit modal & disabled state, and refresh entitlements on completion/error.

### 1.10 Approval Questions (M-06)
1. **Backend field confirmation:** For an active Prime subscriber, does `GET /billing/entitlements` report remaining Prime boost credits in `listing_boost.units_balance`, `prime_access.units_balance`, or another field?
2. **Copy approval:** When credits are exhausted, do you approve:
   > *"You have used all available Prime boost credits for your current billing period. To boost another listing now, please choose one of the boost packages below."*

---

## 2. M-07 — Subscription Cancellation & Refund Disclosure

**Classification:** **`BLOCKED — Business policy not approved`** *(+ backend behavior & refund-form contract gap)*

### 2.1 Client-Reported Issue
From `client-report.md` (lines 21–22):
> *"Canceling subscription should have a refund rule tip/pop-up message. Currently, canceled sub continue to run instead of halting the service with option to submit refund request form to support center."*  
> *"No refund for pay as you go services, while other subscription may get refund approval upon review and manual approval by a support agent. Qualify refund with attract prorated charges plus refund process fee."*

### 2.2 Existing Mobile Behavior
- [src/app/(app)/profile/premium.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/premium.tsx) (lines 186–207) and [src/hooks/useSubscriptions.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useSubscriptions.ts) (lines 125–165):
  - Displays a **Cancel** button on active recurring subscriptions (`GET /billing/subscriptions`).
  - Confirmation modal currently says:
    > *"Are you sure you want to cancel this recurring subscription? You will retain access until the end of your current period."*
  - Shows **zero refund policy disclosure** and **no link/action to contact support**.
  - On cancellation error (`useSubscriptions.ts:148, 160`), the error modal title erroneously says `"Subscription Cancelled"` even when cancellation **failed**!
  - Calls `POST /billing/subscriptions/:id/cancel` with `{ reason: 'User requested cancellation' }`.

### 2.3 Exact Documented Backend Endpoints
1. `GET {{apiUrl}}/billing/subscriptions`
2. `POST {{apiUrl}}/billing/subscriptions/{{demo_subscription_id}}/cancel`

### 2.4 Request / Response Schema
- **`POST /billing/subscriptions/:id/cancel`**
  - Request: `{ "reason": "string (optional)" }`
  - Response (Postman only documents 404): `{ "success": false, "error": "Subscription not found" }`
  - **Missing from Postman:**
    - 200 success payload (does not confirm whether backend returns `effective_end_date`, `valid_until`, `cancelled_at`, or sets `status: "cancelled"` immediately vs. `cancel_at_period_end: true`).
    - No refund request endpoint (`POST /billing/refunds` or similar) exists in Postman.

### 2.5 Confirmed Root Cause or Evidence Gap
1. **Backend vs. Client Policy Mismatch:** Client explicitly states *"Currently, canceled sub continue to run instead of halting the service"*, which is a **backend cancellation behavior** — mobile cannot halt server-side entitlements on its own.
2. **Missing Refund Endpoint:** There is no backend refund-request form API in Postman.
3. **Unapproved User-Facing Policy Copy & Support Contact:** Mobile cannot state refund eligibility, prorated calculation rules, refund processing fee amounts, or support contact details without explicit owner approval.
4. **Confirmed Mobile Bug (Ready to fix once copy is approved):** Error modal title in `useSubscriptions.ts:148,160` displays `"Subscription Cancelled"` on failure instead of `"Cancellation Failed"`.

### 2.6 Proposed UX
- Before calling `POST /billing/subscriptions/:id/cancel`, show a structured **Cancel Subscription & Refund Policy** confirmation modal displaying:
  - Plan name and authoritative end date (if provided by backend).
  - Approved cancellation effect (matching actual backend behavior — do NOT claim immediate halt if backend keeps access until period end, or vice versa).
  - Approved refund disclosure summary (pay-as-you-go non-refundable; eligible subscriptions subject to support review, prorated usage, and applicable processing fee — without guaranteeing refunds).
  - Optional cancellation reason input and a secondary action to **Contact Support** (via the approved support channel) after cancellation.
- Fix the failed-cancellation modal title to `"Cancellation Failed"` with clear retry guidance.

### 2.7 Financial / Business-Rule Dependencies
- Backend confirmation: Does `POST /billing/subscriptions/:id/cancel` currently cancel **at period end** or **immediately**? Will backend be changed to immediate halt before Client-R03?
- Approved refund disclosure copy (exact wording).
- Authoritative support channel for refund requests (existing in-app Support Chat `cnv_support`, email address, or future backend refund form).

### 2.8 Risk Level
- **High** (legal/financial disclosure risk if mobile misstates cancellation timing or refund eligibility).

### 2.9 Recommended Implementation
- **Hold implementation** until the project owner answers the 3 approval questions below. Once approved, implement the disclosure modal, fix the failed-cancellation error title, and wire the approved support contact path without fabricating a refund API.

### 2.10 Approval Questions (M-07)
1. **Cancellation timing:** Does `POST /billing/subscriptions/:id/cancel` currently keep access until period end or revoke access immediately? Should mobile copy reflect **current** backend behavior (period-end) until backend changes?
2. **Approved disclosure wording:** Do you approve this pre-cancellation disclosure (adjusted for Q1):
   > *"Pay-as-you-go services are non-refundable. Other subscriptions may be eligible for a partial refund subject to manual review and approval by TapRent Support, less prorated usage and applicable processing fees. Submitting a cancellation does not guarantee a refund."*
3. **Support channel:** Where should the **"Contact Support for Refund Review"** action route? (e.g., existing in-app TapRent Customer Support chat, or an official support email address you provide?)

---

## 3. M-08 — Wallet & Accumulated Points at Checkout

**Classification:**
- **NGN Wallet Balance at Checkout:** **`READY — Contract and business rules confirmed`** *(pending confirmation of the 200 wallet-checkout response shape)*
- **Accumulated Points / Reward Points & Split Payment:** **`BLOCKED — Backend contract missing`**

### 3.1 Client-Reported Issue
From `client-report.md` (line 23):
> *"No option to use my accumulated points when checking out"*

### 3.2 Existing Mobile Behavior
Three separate checkout flows exist in mobile, and **all three are broken or inconsistent** for wallet/points:
1. **Subscriptions Checkout ([src/hooks/useSubscriptions.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useSubscriptions.ts), lines 185–265):**
   - Calls `useGetWalletQuery()`, **BUT** reads `walletData?.balance_amount ?? walletData?.balance ?? 0` (line 186).
   - Because `GET /user/wallet` actually returns `data.wallet.available_balance`, `walletBalance` is **ALWAYS `0`**, so the **"Pay with Wallet"** prompt is **never shown**!
   - Also sends an undocumented field `use_wallet_points: paymentMethod === 'wallet'` (line 198) and misleadingly says `"activated using your wallet points!"` (line 220) even though wallet is NGN currency, not points.
2. **Property Boost Checkout ([src/hooks/useBoostListing.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useBoostListing.ts), lines 254–329):**
   - Never queries `GET /user/wallet` and never offers `payment_method: "wallet"` — always defaults to Paystack.
3. **Legacy Premium Hook ([src/hooks/usePremium.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/usePremium.ts), lines 271–308):**
   - Hardcodes `const walletCashBalance = 0; const userRewardPoints = 0;` and blocks wallet selection with a toast: `"Wallet payments are temporarily unavailable. Please pay with card via Paystack."`

### 3.3 Exact Documented Backend Endpoints
1. `GET {{apiUrl}}/user/wallet` — returns NGN wallet balances (`available_balance`, `pending_balance`, `escrow_balance`, `is_frozen`, `currency: "NGN"`).
2. `POST {{apiUrl}}/billing/checkout` — **explicitly documents `"payment_method": "wallet"`**.
3. `POST {{apiUrl}}/properties/{{property_id}}/boost/checkout` — **explicitly documents `"payment_method": "wallet"`**.
4. `GET {{apiUrl}}/user/referrals` — returns referral earnings in **`NGN`** (`total_reward_disbursed`, `currency: "NGN"`), which disburse into the NGN wallet (`earnings_by_category.referral_cashout`).
5. **Searched entire `TapRent.postman_collection.json` for `points`, `reward_points`, `use_wallet_points`, `split_payment`:** **ZERO endpoints exist.**

### 3.4 Request / Response Schema
- **`GET /user/wallet`** (200):
  ```json
  {
    "success": true,
    "data": {
      "wallet": {
        "currency": "NGN",
        "available_balance": 1000,
        "pending_balance": 0,
        "escrow_balance": 0,
        "is_frozen": false
      },
      "earnings_by_category": {
        "inspection_payout": 0,
        "referral_cashout": 0,
        "rent_payout": 0,
        "service_job_payout": 0
      }
    }
  }
  ```
- **`POST /billing/checkout`**:
  ```json
  {
    "plan_id": "pln_ma_monthly_01",
    "state": "Lagos",
    "payment_method": "wallet",
    "redirect_url": "https://app.renta.ng/billing/callback"
  }
  ```
  *(Postman comment: `"if omitted, paystack is the default but wallet is to use in-app balance"`)*
- **`POST /properties/:property_id/boost/checkout`**:
  ```json
  {
    "plan_id": "{{boost_plan_id}}",
    "payment_method": "wallet",
    "state": "{{state}}"
  }
  ```
  *(Note: Postman only shows a Paystack 201 sample for `/billing/checkout` and a 403 sample for `/boost/checkout`; it does not show the 200/201 JSON payload when `payment_method: "wallet"` succeeds or the exact error when balance is insufficient or wallet is frozen.)*

### 3.5 Confirmed Root Cause or Evidence Gap
- **Part A (NGN Wallet Checkout — Confirmed Mobile Bug):** Mobile reads the wrong field (`balance_amount` instead of `wallet.available_balance`) in `useSubscriptions.ts`, omits wallet checkout in `useBoostListing.ts`, and sends undocumented `use_wallet_points`.
- **Part B (Accumulated Points & Split Payment — Backend Contract Missing):** There is **no** points system, points balance API, points-to-NGN conversion rate, or split-payment contract in the backend. Mobile MUST NOT treat Naira wallet balance and "points" as interchangeable or invent a points conversion.

### 3.6 Proposed UX
- **For NGN Wallet Checkout (if approved):**
  - Read authoritative `wallet.available_balance` and `wallet.is_frozen` from `GET /user/wallet`.
  - Display clearly as **Wallet Balance (₦X,XXX)** — never call it "points".
  - Offer **Pay with Wallet (₦X,XXX available)** vs. **Pay with Paystack** on both Subscriptions checkout (`/billing/checkout`) and Property Boost checkout (`/properties/:id/boost/checkout`), disabling Wallet if `is_frozen === true` or `available_balance < planPrice` (showing clear *"Insufficient wallet balance"* hint).
  - Never deduct balance locally; wait for authoritative backend response and refetch `getWallet`, `getLedger`, `getEntitlements`, and `getPropertyBoostStatus`.
  - Remove undocumented `use_wallet_points` payload field.
- **For Accumulated Points / Split Payment:**
  - Keep **BLOCKED** — do not render fake `0 pts` UI or imply points checkout is available until backend provides a points contract.

### 3.7 Financial / Business-Rule Dependencies
- Backend confirmation of the exact 200/201 response payload when `payment_method: "wallet"` succeeds on `POST /billing/checkout` and `POST /properties/:id/boost/checkout` (e.g., does it return `status: "completed"` / `paid: true` without `authorization_url`?).
- Confirmation whether the client's term *"accumulated points"* actually refers to **NGN Wallet / Referral Balance**, or a separate loyalty points feature not yet built on backend.

### 3.8 Risk Level
- **High** (direct monetary debit from user's real NGN wallet; must guarantee idempotency, no duplicate taps, frozen-wallet handling, and server-authoritative confirmation).

### 3.9 Recommended Implementation
- **Implement Part A (NGN Wallet Balance checkout)** only after owner confirms the wallet-checkout success response shape and approves wording. Keep **Part B (Points & Split Payment)** explicitly **BLOCKED — Backend contract missing**.

### 3.10 Approval Questions (M-08)
1. **Product clarification:** By *"accumulated points"*, does the client mean their **NGN Wallet / Referral Cashout balance** (`GET /user/wallet`), or a separate loyalty points system that does not exist on backend yet?
2. **Backend response confirmation:** When `payment_method: "wallet"` succeeds on `POST /billing/checkout` and `POST /properties/:id/boost/checkout`, what exact JSON fields confirm immediate completion (vs. returning `authorization_url`)?
3. **Scope approval:** Should we enable authoritative **NGN Wallet (`payment_method: "wallet"`)** checkout on **both** Subscriptions and Property Boost in Client-R03 while keeping points/split-payment **BLOCKED**?

---

## 4. M-15 — Inspection Platform Fee Transparency

**Classification:** **`READY — Contract and business rules confirmed`** *(pending approval of exact disclosure wording & refundability rule)*

### 4.1 Client-Reported Issue
From `client-report.md` (lines 14 & 116):
> *"Inspection deposit will always attract a platform fee which will be xyz % percent of the inspection total. This fee will be removed from the total before hitting the agent's account. (Allow fee setting on the admin dashboard)."*  
> *"Service fee will be deducted from the inspection fee once the inspection is completed. (That is, for every inspection fee deposited, the platform will impose a certain convenience fee for each transaction.) Ensure the admin can set this fee from the dashboard. (Notify the user of this fee when adding the price breakdown during the property listing.)"*

### 4.2 Existing Mobile Behavior
1. **Landlord / Agent Create & Edit Listing ([src/components/listing/step-two-features-form.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/listing/step-two-features-form.tsx)):**
   - Has an `Inspection Fee` numeric input (`line 1173`) with **zero notice** that a platform convenience fee will be deducted from the inspection payout upon completion.
2. **Tenant Inspection Booking ([src/app/(app)/property/booking.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/booking.tsx) & [src/hooks/usePropertyBooking.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/usePropertyBooking.ts)):**
   - Displays a badge `Fee: ₦X` (or `Free Inspection`) and button `Pay ₦X & Confirm Booking`.
   - When `POST /properties/:id/inspections` returns `authorization_url` + `payment_status: "pending_payment"`, it opens `PaystackCheckoutModal` and does **not** show booking confirmed until Paystack verification succeeds (good — preserves payment-status integrity!).
   - **Gap:** Has **no pre-confirmation fee summary card** explaining what the tenant is paying, that booking is only confirmed after Paystack payment completes, and when/how escrow release works. Also does not check `GET /billing/entitlements` for the authoritative `inspection_fee` platform fee rate.

### 4.3 Exact Documented Backend Endpoints
1. `GET {{apiUrl}}/billing/entitlements` — returns `service_code: "inspection_fee"` with `freemium_rules: { min_fee_ngn, platform_percentage }`.
2. `POST {{apiUrl}}/properties/:property_id/inspections` — creates booking (`status: "pending"`, `inspection_fee`, `payment_status: "pending_payment"`, `payment_reference`, `authorization_url`).
3. `POST {{apiUrl}}/inspections/{{booking_id}}/verify-payment` — verifies Paystack payment.

### 4.4 Request / Response Schema
- **`GET /billing/entitlements` (`inspection_fee` item, 200):**
  ```json
  {
    "service_code": "inspection_fee",
    "service_name": "Inspection Platform Fee",
    "is_monetized": true,
    "has_access": false,
    "status": "expired",
    "days_remaining": 0,
    "units_balance": 0,
    "freemium_rules": {
      "min_fee_ngn": 500,
      "platform_percentage": 10
    }
  }
  ```
- **`POST /properties/:property_id/inspections` (201):**
  ```json
  {
    "booking": {
      "id": "2d21d571-f5c0-4f1c-88f5-738548221e68",
      "status": "pending",
      "inspection_fee": 5000,
      "payment_status": "pending_payment",
      "payment_reference": "INS_20261027_B25FE0A963"
    }
  }
  ```
  *(Note: The booking response returns `inspection_fee` only; it does not return a separate `platform_fee_amount` or `host_net_payout` field.)*

### 4.5 Confirmed Root Cause or Evidence Gap
- **Confirmed Answers to Fee Questions:**
  - **Is a platform fee charged?** Yes (`inspection_fee` service in `GET /billing/entitlements` with `is_monetized: true`, `platform_percentage`, and `min_fee_ngn`).
  - **Which party pays it?** Deducted from the landlord/agent's inspection fee payout upon completion (client-report.md lines 14 & 116).
  - **When does it become payable?** Tenant deposits `property.inspection_fee` at booking via Paystack; platform convenience fee is deducted upon inspection completion/payout release.
  - **Does the amount vary?** Yes — admin-configurable percentage & minimum fee returned dynamically via `GET /billing/entitlements` (`freemium_rules.platform_percentage`, `freemium_rules.min_fee_ngn`).
  - **Is it refundable?** **Policy not yet documented in Postman** — requires owner approval before stating any refundability rule in the UI.

### 4.6 Proposed UX
1. **Landlord / Agent Listing Form (`step-two-features-form.tsx`):**
   - When `inspectionFee > 0`, fetch `GET /billing/entitlements` (`service_code === 'inspection_fee'`) and show a subtle, non-blocking disclosure banner under the Inspection Fee input using **only authoritative backend values**:
     - If backend returns `platform_percentage` (and optional `min_fee_ngn`): *"Platform convenience fee ({platform_percentage}%, min ₦{min_fee_ngn}) is deducted from the inspection fee upon completion before payout to your wallet."*
     - If unavailable/offline: *"An applicable platform convenience fee is deducted from the inspection fee upon completion before payout to your wallet."* (Never hardcode `10%` or `₦500`.)
2. **Tenant Booking Screen (`booking.tsx`):**
   - When `inspectionFeeNum > 0`, render a clean **Pre-Confirmation Fee Summary** above the Pay & Confirm button showing:
     - Inspection Fee: `₦{inspectionFeeNum.toLocaleString()}`
     - Payment Timing: *"Payable via Paystack to confirm your booking. Booking is not confirmed until payment succeeds."*
     - Escrow & Refund Note: Using owner-approved wording only.
   - Preserve REM-04 inspection availability and T24 Configure Slots untouched.

### 4.7 Financial / Business-Rule Dependencies
- Confirmation that `inspection_fee.freemium_rules` (`platform_percentage`, `min_fee_ngn`) from `GET /billing/entitlements` is the authoritative source for the admin-configured platform fee.
- Owner-approved refundability wording for inspection deposits on tenant cancellation / host no-show.

### 4.8 Risk Level
- **Medium** (financial transparency on both host listing creation and tenant checkout; low technical risk because no payment mutation logic is changed).

### 4.9 Recommended Implementation
- Add authoritative backend-driven platform fee disclosure to `step-two-features-form.tsx` (host side) and pre-confirmation fee/escrow summary to `booking.tsx` (tenant side), strictly reading `platform_percentage` and `min_fee_ngn` from `GET /billing/entitlements` with zero hardcoded rates.

### 4.10 Approval Questions (M-15)
1. **Authoritative rate source:** Confirm that `GET /billing/entitlements` (`service_code: "inspection_fee"` → `freemium_rules.platform_percentage` & `freemium_rules.min_fee_ngn`) is the authoritative source to display to landlords/agents.
2. **Host-side disclosure copy:** Do you approve:
   > *"A {platform_percentage}% platform convenience fee (minimum ₦{min_fee_ngn}) is deducted from your inspection fee upon completion before payout to your wallet."*
3. **Tenant-side refund/escrow copy:** What approved wording should appear on the tenant booking pre-confirmation summary regarding escrow and cancellation/refundability?

---

## 5. Approval Checkpoint — Action Required Before Any Code Changes

Per Client-R03 governance, **no source code has been modified**. Please review and reply with your decisions on:

1. **M-06:** Confirm Prime boost credit field (`listing_boost.units_balance` vs. `prime_access.units_balance`) and approve exhausted-credit copy.
2. **M-07:** Confirm current backend cancellation timing (period-end vs. immediate), approve refund disclosure copy, and specify the support channel (or confirm M-07 stays deferred/blocked).
3. **M-08:** Confirm whether to implement **NGN Wallet (`payment_method: "wallet"`)** checkout now (and confirm the wallet success response shape) while keeping **Accumulated Points / Split Payment** `BLOCKED — Backend contract missing`.
4. **M-15:** Confirm `inspection_fee.freemium_rules` as the authoritative rate source and approve the host & tenant pre-confirmation disclosure copy.

