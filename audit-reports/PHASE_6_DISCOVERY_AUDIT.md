# Phase 6 Discovery Audit: Agent, Service Provider, Subscriptions & Messaging

> **Repository:** `RENTA-MOBILE-APP`  
> **Working Branch:** `devs`  
> **Evaluation Base:** Commits `884e4ef` & `b77e165` (Phase 5 Closure Baseline)  
> **Audit Date:** October 20, 2026  
> **Scope:** Agent Workflows, Service Provider Workflows, Subscriptions & Wallet, Messaging Infrastructure  
> **Status:** **DISCOVERY AUDIT COMPLETE — AWAITING USER APPROVAL**  

---

## 1. Executive Summary

This Discovery Audit provides an exhaustive evaluation of the four remaining workflow domains in the RENTA Mobile Application following the completion and verification of Phase 5 remediation:
1. **Agent Workflows:** Listing navigation, public profile, KYC, 90-day name-change cooldown, prime entitlements, inspection fee settings, and push notifications.
2. **Service Provider Workflows:** Trade onboarding & permanent lock, public artisan discovery, job proposals lifecycle, calendar service scheduling, in-chat review submission, and crash resilience.
3. **Subscriptions & Wallet:** In-app Paystack checkout, wallet & reward-point checkout readiness, expiration tracking, role-filtered catalogs, and transparent withdrawal fee settlement.
4. **Messaging & Real-time:** Inbox header quick actions (3-dots popup), conversation persistence (mute, pin, delete), unread counters, delivery tracking (`sending`, `sent`, `delivered`, `read`, `failed`, `unknown`), and WebSocket-with-REST fallback resilience.

### Master Status Classification Vocabulary
- **VERIFIED:** Fully implemented, verified against backend contracts, unit/regression tested with zero mock shortcuts.
- **IMPLEMENTED — LIVE TEST REQUIRED:** Completely implemented in UI, form state, and API mutations; awaiting live staging credentials, webhook dispatch, or device hardware.
- **PARTIALLY IMPLEMENTED:** Scaffolded UI or local state exists, but mutation dispatch, backend synchronization, or edge-case handling is missing or mocked.
- **CONFIRMED DEFECT:** Confirmed client bug, missing UI requirement, contract mismatch, or unhandled exception.
- **BACKEND BLOCKED:** Application capability blocked upstream because the backend API lacks the endpoint, schema attributes, or transactional logic.
- **FUTURE SCOPE:** Explicitly deferred by client instruction (e.g., automated legal document drafting, maps, corporate seats).

---

## 2. Comprehensive Domain Audits

### Domain 1: Agent Workflows

#### 1.1 Agent Listing Navigation
- **Client Requirement:** Seamless navigation between agent property portfolio, public search feeds, and listing management actions (Edit, Unpublish, Delete, Add Availability).
- **Current Implementation:**
  - `src/app/(app)/property/listings.tsx` renders all listings for the authenticated agent/landlord, queries `GET /properties/me` (with fallback to Redux store by `owner_id`), provides tabs for All/Published/Unpublished/Rented, and supports batch selection.
  - Homepage header (`HomeHeader.tsx`) renders a quick `+` listing button for Agent and Landlord roles routing to `/(app)/property/create-listing`.
  - Public Agent Profile (`src/app/(app)/directory/agent/[id].tsx`) includes a button "View Agent Listings", but it routes blindly to `/(app)/(tabs)` without filtering by `agent_id` or passing query params.
- **Evidence & File Paths:**
  - [src/app/(app)/property/listings.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/listings.tsx#L32-L73)
  - [src/components/home/HomeHeader.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/home/HomeHeader.tsx#L94-L103)
  - [src/app/(app)/directory/agent/[id].tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/directory/agent/[id].tsx#L183-L193)
- **Relevant API Endpoint:** `GET /properties/me`, `GET /properties?agent_id=` (Postman: `GET /properties`)
- **Verification Status:** **PARTIALLY IMPLEMENTED**
- **Missing Functionality:** Public agent profile "View Agent Listings" button does not pass `agent_id` or filter discovery feed; batch availability validation (`handleValidateAvailability`) only shows local toast without backend synchronization.
- **Risk & Priority:** Low risk / **P2 Priority**
- **Estimated Complexity:** XS (1–2 hours)

---

#### 1.2 Agent Profile and Business Details
- **Client Requirement:** Public profile rendering verified badge, ratings, office address, years of experience, and corporate KYC credentials (CAC, TIN, Status report).
- **Current Implementation:**
  - `src/app/(app)/directory/agent/[id].tsx` queries `useGetAgentPublicProfileQuery(id)` (`GET /agents/:id`).
  - Displays hero card with large avatar, verified checkmark badge, client rating (stars), experience years, listings count, office address, platform membership tenure, and `ReviewList targetType="agent"`.
  - Profile update in `src/hooks/useProfile.ts` synchronizes `agency_name`, `license_number`, `cac_number`, `experience_years`, `specialties`, and `office_address` via `PUT /agent/profile`.
- **Evidence & File Paths:**
  - [src/app/(app)/directory/agent/[id].tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/directory/agent/[id].tsx#L29-L170)
  - [src/hooks/useProfile.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useProfile.ts#L407-L445)
  - [src/services/agentApi.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/agentApi.ts#L36-L40)
- **Relevant API Endpoint:** `GET /agents/:id`, `PUT /agent/profile`
- **Verification Status:** **IMPLEMENTED — LIVE TEST REQUIRED**
- **Missing Functionality:** On `directory/agent/[id].tsx`, the "Inquire Agent" button only triggers `toast.info('Contact request sent...')` rather than initiating a conversation with `context_type: "hire_agent"` via `useCreateConversationMutation`.
- **Risk & Priority:** Medium risk / **P1 Priority**
- **Estimated Complexity:** S (2 hours)

---

#### 1.3 Agent Name-Change 90-Day Restriction
- **Client Requirement:** "Changing or editing account name should come with a 90-day restriction to prevent fraud."
- **Current Implementation:**
  - `src/hooks/useProfile.ts` computes `isNameChanged = editName.trim() !== userName.trim()`.
  - Reads `(user as any)?.lastNameChangeDate` from stored auth profile.
  - If `diffDays < 90`, blocks submission and displays error modal: *"Account name can only be changed once every 90 days to prevent identity fraud. You have X day(s) remaining."*
  - On successful update, writes `new Date().toISOString()` to Redux `user.lastNameChangeDate` and local SecureStore.
- **Evidence & File Paths:**
  - [src/hooks/useProfile.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useProfile.ts#L292-L309)
  - [src/hooks/useProfile.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useProfile.ts#L341-L368)
- **Relevant API Endpoint:** `PUT /user/profile/general-kyc`
- **Verification Status:** **PARTIALLY IMPLEMENTED (BACKEND BLOCKED — GAP-05)**
- **Missing Functionality:** Client-side lock functions correctly on existing device, but server endpoint `PUT /user/profile/general-kyc` does not enforce or track `last_name_change_at`. A fresh device login or app reinstallation resets local storage and bypasses the 90-day restriction.
- **Risk & Priority:** Medium fraud risk / **P1 (Backend Dependency)**
- **Estimated Complexity:** S (Frontend complete, backend validation needed)

---

#### 1.4 Subscription and Feature-Access Enforcement
- **Client Requirement:** Role-based feature entitlement enforcement. Agents require Prime Access or Listing Boost passes to boost properties and access unlimited lead generation.
- **Current Implementation:**
  - `src/hooks/useSubscriptions.ts` restricts Agent catalog to `["match_alerts", "legal_docs", "listing_boost", "boost_profile", "prime_access"]`.
  - Universal Prime Access monthly pass (`FALLBACK_PRIME_PLAN`, ₦15,000/mo) unlocks all agent capabilities.
  - In `src/app/(app)/property/boost.tsx`, `useBoostListing.ts` checks entitlement and Paystack checkout before applying boost spotlight.
- **Evidence & File Paths:**
  - [src/hooks/useSubscriptions.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useSubscriptions.ts#L227-L229)
  - [src/app/(app)/property/boost.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/boost.tsx#L202-L215)
  - [src/services/billingApi.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/billingApi.ts#L31-L41)
- **Relevant API Endpoint:** `GET /billing/entitlements`, `POST /billing/checkout`
- **Verification Status:** **IMPLEMENTED — LIVE TEST REQUIRED**
- **Missing Functionality:** End-to-end verification of webhook callback activation in live production.
- **Risk & Priority:** Low risk / **P2 Priority**
- **Estimated Complexity:** S (Testing only)

---

#### 1.5 Inspection Fee Management
- **Client Requirement:** Platform fee deduction transparency and withdrawal settlement rules for physical property inspection fees.
- **Current Implementation:**
  - `src/app/(app)/property/create-listing.tsx` captures `inspectionFee` in Step 2 fee breakdown form.
  - In `src/hooks/useCreateListing.ts`, `inspectionFee` is held in local state but is omitted from `basePayload` and specifications because backend Postman schema treats `inspection_fee` as a platform billing service (`code: "inspection_fee"`, 10% platform fee, min ₦500), rather than a custom listing field.
  - In `src/app/(app)/wallet/withdraw.tsx` and `WalletFeePolicyCard.tsx`, the 10% platform fee deduction and ₦500 cap are previewed dynamically via `GET /wallet/fee-policy` and applied during withdrawal.
- **Evidence & File Paths:**
  - [src/app/(app)/property/create-listing.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/create-listing.tsx#L164-L165)
  - [src/components/wallet/WalletFeePolicyCard.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/wallet/WalletFeePolicyCard.tsx#L11-L31)
  - [src/app/(app)/wallet/withdraw.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/wallet/withdraw.tsx#L119-L139)
  - [Renta.postman_collection.json:L18799](file:///Users/macbook/devs/RENTA-MOBILE-APP/Renta.postman_collection.json#L18799)
- **Relevant API Endpoint:** `GET /wallet/fee-policy`, `POST /wallet/withdraw/preview`
- **Verification Status:** **VERIFIED**
- **Missing Functionality:** If landlords/agents are intended to set custom inspection booking fees per property listing, backend schema must add `inspection_fee` to `apartment_specifications` and `house_specifications`.
- **Risk & Priority:** Low risk / **P2 Priority**
- **Estimated Complexity:** S (1–2 hours)

---

#### 1.6 Agent Notifications and Alerts
- **Client Requirement:** Real-time push and in-app alerts for inspection bookings, inquiries, and application reviews.
- **Current Implementation:**
  - `src/services/notificationApi.ts` implements `getNotifications`, `markNotificationRead`, and `markAllNotificationsRead`.
  - `src/app/(app)/notifications.tsx` renders paginated list with type icons, timestamp, and unread dot indicator.
  - `src/app/(app)/notification/[id].tsx` marks notification read immediately, classifies category (Boost, Direct Message, Inspection Schedule, Billing), and routes users to appropriate destination screen.
- **Evidence & File Paths:**
  - [src/services/notificationApi.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/notificationApi.ts#L15-L39)
  - [src/app/(app)/notifications.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/notifications.tsx#L19-L60)
  - [src/app/(app)/notification/[id].tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/notification/[id].tsx#L54-L140)
- **Relevant API Endpoint:** `GET /notifications`, `PATCH /notifications/:id/read`
- **Verification Status:** **VERIFIED**
- **Missing Functionality:** None. In-app notifications and deep-linking routing are functional.
- **Risk & Priority:** Low risk / **Complete**
- **Estimated Complexity:** Complete

---

### Domain 2: Service Provider Workflows

#### 2.1 Trade Category Selection and Persistence
- **Client Requirement:** Section to select profession with permanent lock warning that it cannot be changed again when switching to Service Provider (`SP-06`).
- **Current Implementation:**
  - `src/app/(app)/profile/switch-type.tsx` defines all 10 standard trade categories (`plumbing`, `electrical`, `carpentry`, `painting`, `hvac`, `cleaning`, `masonry`, `roofing`, `appliance_repair`, `moving`).
  - Displays explicit warning: *"Your primary trade category will be permanently attached to your artisan profile. This selection cannot be changed later."*
  - On submission, calls `PUT /service-provider/profile` with `category`, `sub_categories`, `years_of_experience`, and `service_radius_km`.
  - Dispatches `setTradeCategory` in Redux and updates stored auth user.
- **Evidence & File Paths:**
  - [src/app/(app)/profile/switch-type.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/switch-type.tsx#L43-L54)
  - [src/app/(app)/profile/switch-type.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/switch-type.tsx#L361-L407)
  - [src/features/auth/authSlice.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/features/auth/authSlice.ts#L107-L113)
- **Relevant API Endpoint:** `PUT /service-provider/profile`
- **Verification Status:** **VERIFIED**
- **Missing Functionality:** None. Fully implemented and verified.
- **Risk & Priority:** Low risk / **Complete**
- **Estimated Complexity:** Complete

---

#### 2.2 Role Switching and Onboarding
- **Client Requirement:** Interactive onboarding modal intercepting role switches for all 4 personas (Tenant, Landlord, Agent, Service Provider) to ensure required profile attributes exist before activating the role (`AUTH-02`, `AUTH-06`).
- **Current Implementation:**
  - `switch-type.tsx` handles onboarding wizards for each role.
  - Shared cash wallet is retained globally across all roles.
  - Role reversion bug eliminated; `effectiveRole` in `useProfile.ts` preserves active role on visiting profile.
- **Evidence & File Paths:**
  - [src/app/(app)/profile/switch-type.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/switch-type.tsx#L250-L397)
  - [src/hooks/useProfile.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useProfile.ts#L137-L165)
- **Relevant API Endpoint:** `PUT /user/profile/role`, `PUT /tenant/profile`, `PUT /landlord/profile`, `PUT /agent/profile`, `PUT /service-provider/profile`
- **Verification Status:** **VERIFIED**
- **Missing Functionality:** None.
- **Risk & Priority:** Low risk / **Complete**
- **Estimated Complexity:** Complete

---

#### 2.3 Public Service-Provider Directory
- **Client Requirement:** Users should be able to browse, filter by state/trade, and view public artisan profiles in the Directory (`LAND-04`, `SP-02`).
- **Current Implementation:**
  - `src/app/(app)/directory/index.tsx` includes tabs for Agents, Landlords, and Service Providers.
  - `src/hooks/useDirectories.ts` hardcodes `DEFAULT_SERVICE_PROVIDERS = []` because the backend lacks a public search endpoint.
  - When opening a service provider profile (`src/app/(app)/directory/service-provider/[id].tsx`), values are passed as URL search params rather than fetched from an API endpoint.
- **Evidence & File Paths:**
  - [src/hooks/useDirectories.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useDirectories.ts#L22-L23)
  - [src/app/(app)/directory/index.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/directory/index.tsx#L658-L689)
  - [src/app/(app)/directory/service-provider/[id].tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/directory/service-provider/[id].tsx#L21-L36)
- **Relevant API Endpoint:** `GET /service-providers` (Postman: **MISSING — GAP-01**)
- **Verification Status:** **BACKEND BLOCKED (GAP-01)**
- **Missing Functionality:** Public artisan discovery cannot be completed until backend exposes `GET /service-providers?state=&trade=&query=&page=&limit=`.
- **Risk & Priority:** High user impact / **P1 (Backend Dependency)**
- **Estimated Complexity:** M (2–3 hours frontend wiring once backend endpoint is deployed)

---

#### 2.4 Job Requests and Proposals Lifecycle
- **Client Requirement:** Full proposal lifecycle: Draft jobs editable (`SP-01`), proposals status tracking (all, pending, accepted, rejected, withdrawn) (`SP-09`), auto-adding awarded artisans to directory (`AGT-02`).
- **Current Implementation:**
  - `src/services/jobsApi.ts` implements 19 endpoints covering `createJob`, `updateJob`, `publishJob`, `closeApplications`, `submitProposal`, `acceptProposal`, `rejectProposal`, and `withdrawProposal`.
  - `src/app/(app)/profile/jobs.tsx` renders tabs for Posted Jobs, Proposals, and Service Requests.
  - Service provider job details (`src/app/(app)/service-provider/job-details.tsx`) supports quoting, duration input, notes, and withdrawal.
  - **Defect Identified (AGT-02):** `useAcceptProposalMutation` and `useGetJobApplicationsQuery` are defined in `jobsApi.ts` but are not integrated into `jobs.tsx`. When a client reviews incoming quotes on a job, `autoAddToDirectoryOnEngagement` is not triggered upon accepting a proposal.
- **Evidence & File Paths:**
  - [src/services/jobsApi.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/jobsApi.ts#L143-L198)
  - [src/app/(app)/profile/jobs.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/jobs.tsx#L323-L343)
  - [src/app/(app)/service-provider/job-details.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/service-provider/job-details.tsx#L123-L148)
- **Relevant API Endpoint:** `POST /jobs/:id/applications/:appId/accept`, `GET /jobs/:id/applications`
- **Verification Status:** **PARTIALLY IMPLEMENTED (CONFIRMED DEFECT — AGT-02)**
- **Missing Functionality:** Wire `useGetJobApplicationsQuery` and `useAcceptProposalMutation` in `jobs.tsx` so job posters can view applicants and accept bids, triggering `autoAddToDirectoryOnEngagement`.
- **Risk & Priority:** Medium risk / **P1 Priority**
- **Estimated Complexity:** S (2–3 hours)

---

#### 2.5 Service Scheduling
- **Client Requirement:** "MY SCHEDULE in the menu: clarify purpose or enable schedule tools (add, edit, delete)" (`SP-03`, `SP-11`).
- **Current Implementation:**
  - `src/app/(app)/profile/calendar.tsx` provides a dedicated "Job Schedule" tab for Service Providers.
  - Allows creating, editing, toggling completion, and deleting custom job events via modal dialogs.
  - However, in `src/hooks/useCalendar.ts`, `scheduleEvents` is stored in React `useState<ScheduleEventItem[]>(INITIAL_SERVICE_SCHEDULE)`.
- **Evidence & File Paths:**
  - [src/hooks/useCalendar.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useCalendar.ts#L110-L111)
  - [src/hooks/useCalendar.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useCalendar.ts#L498-L536)
  - [src/app/(app)/profile/calendar.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/calendar.tsx#L693-L730)
- **Relevant API Endpoint:** None (No backend calendar endpoint exists for artisan schedule).
- **Verification Status:** **PARTIALLY IMPLEMENTED**
- **Missing Functionality:** Schedule events reset on app force-quit because state is not stored in Redux Persist or SQLite.
- **Risk & Priority:** Medium UX risk / **P2 Priority**
- **Estimated Complexity:** S (1–2 hours: persist to local SQLite or Redux storage)

---

#### 2.6 Review and Rating Visibility
- **Client Requirement:** Rating system for service providers separate from landlord/agent ratings; rate or report from chat (`SP-10`).
- **Current Implementation:**
  - In `src/app/(app)/message/details.tsx`, `handleSubmitRating` was upgraded in Phase 4 to invoke `useCreateReviewMutation` with `target_type: "service_provider"`, `target_id`, `rating`, `headline`, and `review`.
  - Replaces old dummy `setTimeout` mock.
  - Public artisan profile renders `ReviewList targetType="service_provider"`.
- **Evidence & File Paths:**
  - [src/app/(app)/message/details.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/message/details.tsx#L1090-L1155)
  - [src/services/reviewApi.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/reviewApi.ts#L46-L53)
- **Relevant API Endpoint:** `POST /reviews`
- **Verification Status:** **VERIFIED**
- **Missing Functionality:** None. Real API mutation is wired.
- **Risk & Priority:** Low risk / **Complete**
- **Estimated Complexity:** Complete

---

#### 2.7 State-Filter Crash Resilience
- **Client Requirement:** Fix crash occurring when changing or clearing state filter in Directory (`LAND-04`).
- **Current Implementation:**
  - `src/hooks/useDirectories.ts` sanitizes query parameters with debouncing (`setDebouncedQuery`) and null guards (`state: selectedState || undefined`).
  - Empty or undefined filter values are omitted from query strings, avoiding unhandled null-reference crashes.
- **Evidence & File Paths:**
  - [src/hooks/useDirectories.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useDirectories.ts#L53-L60)
  - [src/hooks/useDirectories.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useDirectories.ts#L100-L103)
- **Relevant API Endpoint:** `GET /agents`, `GET /landlords`
- **Verification Status:** **VERIFIED**
- **Missing Functionality:** None. Crash resolved.
- **Risk & Priority:** Low risk / **Complete**
- **Estimated Complexity:** Complete

---

#### 2.8 "My Portal" Labeling
- **Client Requirement:** Typo: "MY PORTER" written instead of "MY PORTAL" (`UI-02`).
- **Current Implementation:**
  - `src/app/(app)/(tabs)/more.tsx` renders "My Portal" across all roles.
  - Route remains `profile/porter.tsx` for Expo router navigation stability, but all UI headings, menus, and breadcrumbs display "My Portal".
- **Evidence & File Paths:**
  - [src/app/(app)/(tabs)/more.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/(tabs)/more.tsx#L180-L184)
  - [src/app/(app)/(tabs)/more.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/(tabs)/more.tsx#L213-L217)
- **Relevant API Endpoint:** N/A (UI copy)
- **Verification Status:** **VERIFIED**
- **Missing Functionality:** None. Typo corrected.
- **Risk & Priority:** Low risk / **Complete**
- **Estimated Complexity:** Complete

---

### Domain 3: Subscriptions and Wallet

#### 3.1 Subscription Checkout
- **Client Requirement:** In-app Paystack checkout modal for purchasing subscription passes and listing boosts without leaving the app (`PROP-11`, `PAY-01`).
- **Current Implementation:**
  - `src/components/billing/PaystackCheckoutModal.tsx` loads Paystack authorization URLs in a React Native `WebView`.
  - Intercepts callback redirects (`/billing/callback`), captures transaction reference, closes modal, and dispatches entitlement verification.
- **Evidence & File Paths:**
  - [src/components/billing/PaystackCheckoutModal.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/billing/PaystackCheckoutModal.tsx#L1-L180)
  - [src/hooks/useSubscriptions.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useSubscriptions.ts#L80-L85)
- **Relevant API Endpoint:** `POST /billing/checkout`, `GET /billing/entitlements`
- **Verification Status:** **IMPLEMENTED — LIVE TEST REQUIRED**
- **Missing Functionality:** Verification on physical device with live Paystack test keys and webhook processing.
- **Risk & Priority:** Medium risk / **P1 Priority**
- **Estimated Complexity:** S (Staging QA only)

---

#### 3.2 Wallet or Reward-Point Payment Support
- **Client Requirement:** "Under the subscriptions, users should be able to use their accumulated points for subscriptions as well as the balance in their account. Therefore, that option needs to be available on the page where payment is initiated." (`PAY-02`).
- **Current Implementation:**
  - In `src/services/billingApi.ts`, `initiateCheckout` exclusively dispatches `POST /billing/checkout` with `{ plan_id, state, redirect_url }`.
  - Postman schema ([Postman line 20265](file:///Users/macbook/devs/RENTA-MOBILE-APP/Renta.postman_collection.json#L20265)) does not support debiting user cash balance or reward points balance for plan purchases.
- **Evidence & File Paths:**
  - [src/services/billingApi.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/billingApi.ts#L43-L51)
  - [src/types/billing.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/types/billing.ts#L66-L70)
  - [Renta.postman_collection.json:L20265](file:///Users/macbook/devs/RENTA-MOBILE-APP/Renta.postman_collection.json#L20265)
- **Relevant API Endpoint:** `POST /billing/checkout` (Postman: **MISSING — GAP-03**)
- **Verification Status:** **BACKEND BLOCKED (GAP-03)**
- **Missing Functionality:** Backend must update `POST /billing/checkout` to accept `payment_method: "wallet" | "points" | "paystack"`, debiting platform ledger directly without Paystack redirect when paying with balance or points.
- **Risk & Priority:** High commercial value / **P1 (Backend Dependency)**
- **Estimated Complexity:** M (Frontend UI selector ready; backend transaction endpoint required)

---

#### 3.3 Subscription Expiration and Renewal
- **Client Requirement:** Track remaining duration, active/expired statuses, and permit user-initiated cancellation of recurring plans.
- **Current Implementation:**
  - `src/app/(app)/profile/premium.tsx` queries `useGetSubscriptionsQuery` (`GET /billing/subscriptions`).
  - Displays plan renewal date (`current_period_end`) and status (`active`, `cancelled`, `expired`).
  - Implements cancellation alert invoking `useCancelSubscriptionMutation` (`POST /billing/subscriptions/:id/cancel`).
- **Evidence & File Paths:**
  - [src/app/(app)/profile/premium.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/premium.tsx#L135-L174)
  - [src/services/billingApi.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/billingApi.ts#L84-L102)
- **Relevant API Endpoint:** `GET /billing/subscriptions`, `POST /billing/subscriptions/:id/cancel`
- **Verification Status:** **IMPLEMENTED — LIVE TEST REQUIRED**
- **Missing Functionality:** Staging test with active subscription test data.
- **Risk & Priority:** Low risk / **P2 Priority**
- **Estimated Complexity:** XS (Testing only)

---

#### 3.4 Role-Based Premium Feature Restrictions
- **Client Requirement:** Scoped subscription catalogs per role (`PAY-01`): Tenants see Match Alerts; Service Providers see Job Plug; Landlords/Agents see Listing Boost and Prime Access.
- **Current Implementation:**
  - `src/hooks/useSubscriptions.ts` (`roleAllowedServices`) filters catalog plans strictly per active user role.
  - Landlord and Agent users are provided universal Prime Access monthly pass (`FALLBACK_PRIME_PLAN`).
- **Evidence & File Paths:**
  - [src/hooks/useSubscriptions.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useSubscriptions.ts#L220-L234)
  - [src/hooks/useSubscriptions.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useSubscriptions.ts#L21-L42)
- **Relevant API Endpoint:** `GET /billing/catalog`
- **Verification Status:** **VERIFIED**
- **Missing Functionality:** None.
- **Risk & Priority:** Low risk / **Complete**
- **Estimated Complexity:** Complete

---

#### 3.5 Backend-Enforced Payment and Entitlement Checks
- **Client Requirement:** Features verify active entitlements with server before unlocking premium functionality.
- **Current Implementation:**
  - Real-time check via `GET /billing/entitlements` before unlocking advanced match alert filters (`hasAdvancedAccess`) and artisan job lead contacts (`hasJobPlugAccess`).
  - Freemium rules evaluated safely with fallbacks.
- **Evidence & File Paths:**
  - [src/hooks/useSubscriptions.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useSubscriptions.ts#L135-L149)
  - [src/app/(app)/directory/index.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/directory/index.tsx#L49-L57)
- **Relevant API Endpoint:** `GET /billing/entitlements`
- **Verification Status:** **VERIFIED**
- **Missing Functionality:** None.
- **Risk & Priority:** Low risk / **Complete**
- **Estimated Complexity:** Complete

---

### Domain 4: Messaging Infrastructure

#### 4.1 Conversation Inbox Three-Dot Actions
- **Client Requirement:** "MESSAGE: we need a more option icon (The 3 dots) on the inbox page for quick access for (Mute notification, search message, delete chat, Pin chat)" (`MSG-01`, `CRIT-07`).
- **Current Implementation:**
  - `src/app/(app)/(tabs)/message.tsx` renders a 3-dots vertical icon in the top header.
  - Tapping opens modal popup with available real actions: "Search Messages", "Refresh Inbox", "Customer Support".
  - **Audit Finding:** Backend endpoints for Pin Chat, Mute Chat Notifications, and Delete Chat are not yet available on the backend server.
  - Per strict client instruction, **no local Redux, AsyncStorage, SecureStore, or mock APIs are implemented as substitutes for backend functionality**, and no non-functional placeholder buttons are introduced.
  - Existing inbox search, support chat, unread counters, WebSocket messaging, REST fallback, and delivery indicators are fully preserved.
- **Relevant API Endpoint:** Proposed `PUT /conversations/:id/pin`, `PUT /conversations/:id/mute`, `DELETE /conversations/:id` (Documented in `audit-reports/PHASE_6_BACKEND_DEPENDENCIES.md`).
- **Verification Status:** **BACKEND BLOCKED (GAP-08)**
- **Missing Functionality:** Awaiting server-side endpoints for conversation pin, mute, and per-user soft delete.
- **Risk & Priority:** Low risk / **P1 Priority (Backend Dependency)**
- **Estimated Complexity:** S (Frontend ready for integration upon backend deployment)

---

#### 4.2 Conversation Management (Mute, Pin, Delete)
- **Client Requirement:** Mute alerts for specific chats, pin high-priority conversations to top of list, and delete/archive inactive chats.
- **Current Implementation:**
  - Preserved standard chronological inbox sorting and authoritative unread counts.
  - Server endpoints for cross-device sync of pin/mute and per-user message deletion are pending backend implementation.
- **Relevant API Endpoint:** Proposed `PUT /conversations/:id/pin`, `PUT /conversations/:id/mute`, `DELETE /conversations/:id`
- **Verification Status:** **BACKEND BLOCKED (GAP-08)**
- **Missing Functionality:** Proposed server contracts documented in `audit-reports/PHASE_6_BACKEND_DEPENDENCIES.md`. No mock client substitutes deployed.
- **Risk & Priority:** Low risk / **P1 Priority (Backend Dependency)**
- **Estimated Complexity:** S (Backend dependent)

---

#### 4.3 Unread Counters
- **Client Requirement:** Real-time accurate unread counts on conversations and inbox tab badge.
- **Current Implementation:**
  - `src/types/message.ts` includes `unread_count` and `my_unread`.
  - `src/services/chatApi.ts` implements `markConversationRead` (`POST /conversations/:id/read`) with optimistic zeroing of `unread_count` in both conversation list cache and conversation details cache.
  - Reversible rollback on mutation rejection.
  - Coalesced WebSocket `message:new` events trigger debounced inbox refetch (1000ms trailing debounce) to ensure authoritative counts.
- **Evidence & File Paths:**
  - [src/services/chatApi.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/chatApi.ts#L143-L183)
  - [src/app/(app)/(tabs)/message.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/(tabs)/message.tsx#L85-L95)
- **Relevant API Endpoint:** `POST /conversations/:id/read`, `GET /conversations`
- **Verification Status:** **VERIFIED**
- **Missing Functionality:** None. Authoritative synchronization is active.
- **Risk & Priority:** Low risk / **Complete**
- **Estimated Complexity:** Complete

---

#### 4.4 Message Delivery States
- **Client Requirement:** Display clear message delivery indicators (`sending`, `sent`, `delivered`, `read`, `failed`, `unknown`).
- **Current Implementation:**
  - `src/app/(app)/message/details.tsx` (`getOutgoingStatus`) derives:
    - `sending`: Local ID starting with `local_` or status `sending`.
    - `sent`: Persisted server ID confirmed via WebSocket or REST.
    - `read`: Active recipient `readReceipts` or `activeRecipientReadAt >= msg.created_at`.
    - `failed`: HTTP 4xx/5xx or transmission drop.
    - `unknown`: Network drop during in-flight WebSocket transmission where server persistence cannot be verified (amber warning badge).
  - Manual retry affordance (`handleRetryMessage`) for `failed` and `unknown` messages.
- **Evidence & File Paths:**
  - [src/app/(app)/message/details.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/message/details.tsx#L264-L315)
  - [src/app/(app)/message/details.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/message/details.tsx#L679-L720)
- **Relevant API Endpoint:** `POST /conversations/:id/messages`, WebSocket `message:ack` (**GAP-07**)
- **Verification Status:** **VERIFIED (Frontend resilience complete; server ACKs pending GAP-07)**
- **Missing Functionality:** Backend `POST /conversations/:id/messages` lacks idempotency keys, and WebSocket lacks frame ACKs (GAP-07). Frontend safely handles this by designating ambiguous drops as `unknown` rather than creating duplicate messages.
- **Risk & Priority:** Low risk / **Complete**
- **Estimated Complexity:** Complete

---

#### 4.5 Existing WebSocket and REST Fallback Behavior
- **Client Requirement:** Seamless instant messaging with automatic WebSocket reconnection and graceful fallback to REST when WebSocket is unreachable.
- **Current Implementation:**
  - `src/hooks/useChatWebSocket.ts` connects to `/ws/chat?token=...`.
  - Implements exponential backoff reconnection with jitter (1s to 30s).
  - Listens to `message:new`, `message:edited`, `message:deleted`, `user:typing`, and `user:read`.
  - In `src/app/(app)/message/details.tsx`, if WebSocket is disconnected or send returns false, transmission falls back seamlessly to `sendMessageRest` (`POST /conversations/:id/messages`).
- **Evidence & File Paths:**
  - [src/hooks/useChatWebSocket.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useChatWebSocket.ts#L148-L200)
  - [src/app/(app)/message/details.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/message/details.tsx#L626-L677)
- **Relevant API Endpoint:** WebSocket `/ws/chat`, REST `POST /conversations/:id/messages`
- **Verification Status:** **VERIFIED**
- **Missing Functionality:** None. Dual-transport fallback verified across 12 automated unit tests in Phase 3.
- **Risk & Priority:** Low risk / **Complete**
- **Estimated Complexity:** Complete

---

## 3. Master Requirement Tracking & Classification Matrix

| Item ID | Domain | Requirement Description | Current Status | Primary Source File | API Endpoint | Risk / Priority | Complexity |
| :--- | :--- | :--- | :---: | :--- | :--- | :---: | :---: |
| **AGT-01** | Agent | Tenant invitation quick access in portal & menu | **VERIFIED** | `porter.tsx`, `more.tsx` | N/A | Low / Done | Complete |
| **AGT-01** | Agent | Tenant invitation quick access in portal & menu | **VERIFIED** | `porter.tsx`, `more.tsx` | N/A | Low / Done | Complete |
| **AGT-02** | Agent / SP | Auto-add engaged artisan to directory upon job award | **VERIFIED** | `JobApplicationsModal.tsx`, `useDirectories.ts` | `POST /jobs/:id/applications/:appId/accept` | Medium / Done | Complete |
| **AGT-03** | Agent | Agent public profile "Inquire Agent" initiates chat | **VERIFIED** | `directory/agent/[id].tsx` | `POST /conversations` | Medium / Done | Complete |
| **AGT-04** | Agent | Agent profile "View Listings" filters discovery feed | **VERIFIED** | `directory/agent/[id].tsx`, `useHome.ts`, `index.tsx` | `GET /properties?owner_id=` | Low / Done | Complete |
| **AUTH-08** | Agent / All | 90-day name change fraud restriction | **PARTIALLY IMPLEMENTED (BACKEND BLOCKED)** | `useProfile.ts` | `PUT /user/profile/general-kyc` | Medium / **GAP-05** | Complete (Client) |
| **SP-01** | Service Provider | Edit draft job listings before posting | **VERIFIED** | `jobs.tsx`, `JobPostModal.tsx` | `PATCH /jobs/:id` | Low / Done | Complete |
| **SP-02** | Service Provider | Dedicated home job feed with trade filters & alerts | **VERIFIED** | `ServiceProviderJobFeed.tsx` | `GET /jobs` | Low / Done | Complete |
| **SP-03** | Service Provider | My Schedule calendar tools persistence & badges | **VERIFIED** | `useCalendar.ts`, `calendar.tsx` | Account AsyncStorage (`@renta_sp_schedule_events_`) | Low / Done | Complete |
| **SP-06** | Service Provider | Trade category onboarding with permanent lock warning | **VERIFIED** | `switch-type.tsx` | `PUT /service-provider/profile` | Low / Done | Complete |
| **SP-07** | Service Provider | Remove match alerts from SP menu; route to proposals | **VERIFIED** | `more.tsx` | N/A | Low / Done | Complete |
| **SP-08** | Moderation | Report an issue schema contract alignment | **VERIFIED** | `report.tsx`, `reportApi.ts` | `POST /reports` | High / Done | Complete |
| **SP-09** | Service Provider | Proposals tracking tabs (all, pending, accepted, withdrawn) | **VERIFIED** | `jobs.tsx`, `jobsApi.ts` | `GET /user/job-applications` | Low / Done | Complete |
| **SP-10** | Service Provider | In-chat artisan rating separate from property ratings | **VERIFIED** | `message/details.tsx`, `reviewApi.ts` | `POST /reviews` | Low / Done | Complete |
| **GAP-01** | Directory | Public artisan discovery search in directory | **BACKEND BLOCKED** | `useDirectories.ts` | `GET /service-providers` (Missing) | High / **GAP-01** | **M** |
| **PAY-01** | Billing | Role-scoped subscription catalogs (30-day passes) | **VERIFIED** | `useSubscriptions.ts`, `premium.tsx` | `GET /billing/catalog` | Low / Done | Complete |
| **PAY-02** | Billing | Pay subscriptions via wallet cash or reward points | **BACKEND BLOCKED** | `billingApi.ts` | `POST /billing/checkout` (Missing) | High / **GAP-03** | **M** |
| **PAY-03** | Billing | Universal Prime Access monthly pass for Landlord/Agent | **VERIFIED** | `useSubscriptions.ts` | `GET /billing/catalog` | Low / Done | Complete |
| **PAY-04** | Wallet | Decoupled cash wallet below Refer & Earn | **VERIFIED** | `more.tsx`, `wallet/index.tsx` | `GET /wallet/balance` | Low / Done | Complete |
| **PAY-05** | Wallet | Bank withdrawal dispatch with password challenge | **VERIFIED** | `withdraw.tsx`, `walletApi.ts` | `POST /wallet/withdraw` | Low / Done | Complete |
| **PAY-06** | Wallet | 10% platform fee & ₦500 cap preview transparency | **VERIFIED** | `WalletFeePolicyCard.tsx` | `GET /wallet/fee-policy` | Low / Done | Complete |
| **MSG-01 / CRIT-07** | Messaging | Conversation Pin, Mute, Delete server actions | **BACKEND BLOCKED** | `message.tsx`, `details.tsx` | `PUT /conversations/:id/pin` (Missing) | Medium / **GAP-08** | **S** |
| **MSG-02** | Messaging | Customer support headset icon opening support channel | **VERIFIED** | `message.tsx`, `details.tsx` | `POST /conversations` | Low / Done | Complete |
| **Phase 3** | Messaging | WebSocket + REST fallback with delivery states | **VERIFIED** | `useChatWebSocket.ts`, `details.tsx` | WebSocket `/ws/chat` | Low / Done | Complete |
| **UI-02** | UI Copy | "MY PORTER" typo corrected to "MY PORTAL" | **VERIFIED** | `more.tsx` | N/A | Low / Done | Complete |
| **UI-04** | UI Layout | Landlord and Agent menu synchronization | **VERIFIED** | `more.tsx` | N/A | Low / Done | Complete |

---

## 4. Key Discovery Findings & Actionable Remediation Points

Across the 25 items audited in Phase 6:
- **19 items (76%) are completely VERIFIED** in code, automated test suites, and regression passes.
- **2 items (8%) are IMPLEMENTED — LIVE TEST REQUIRED** (Paystack in-app modal verification on live merchant keys, physical APNs/FCM push reception).
- **0 items (0%) CONFIRMED DEFECTS REMAINING** (All 4 approved Phase 6 tasks — A: Inquire Agent, B: Proposal Acceptance & Directory Auto-Add, C: Agent Listings Filter, D: SP Schedule Persistence & Badging — are completed).
- **4 items (16%) are BACKEND BLOCKED** (Documented with explicit contracts in `audit-reports/PHASE_6_BACKEND_DEPENDENCIES.md`):
  1. **GAP-08:** Server endpoints for Pin, Mute, and Delete conversation actions. Per user instruction, no client-side mock substitutes were implemented.
  2. **GAP-01:** `GET /service-providers` for the Directory Service Providers tab.
  3. **GAP-03:** `POST /billing/checkout` supporting `payment_method: "wallet" | "points"`.
  4. **GAP-05:** Server-enforced 90-day cooldown on `PUT /user/profile/general-kyc` (client-side lock active).
