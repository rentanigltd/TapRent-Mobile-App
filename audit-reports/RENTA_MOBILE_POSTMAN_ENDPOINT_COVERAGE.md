# RENTA Mobile — Non-Admin Postman Endpoint Coverage

**Audit date:** 26 October 2026

**Collection audited:** current working-tree `Renta.postman_collection.json`

**Collection SHA-256:** `10b3dfa78e5dd04ac109d53383ab5fe6c7af69781ada04e5db191be72b2a1fcc`
**Verification level:** static source/contract trace only; no Postman requests or live financial/destructive mutations were executed.

## 1. Counting method and reconciliation

The JSON was parsed recursively. Every nested object containing `request` was counted. Contract identity is HTTP method plus query-stripped path; `{{variables}}` and named path variables are normalized to semantic path parameters. Admin-only means an `/admin` URL or a request located in an explicit ADMIN folder. Shared role routes remain in mobile scope.

| Classification | Request nodes | Unique executable contracts |
|---|---:|---:|
| Admin-only, excluded from every mobile metric | 32 | 30 |
| Clearly mobile-role relevant | 152 | 137 |
| Ambiguous/non-mobile-role, excluded from percentage | 3 | 3 |
| **Collection total** | **187** | **170 executable + 1 invalid blank request** |

Reconciliation:

- `187 = 32 admin + 152 clearly mobile + 3 ambiguous`.
- `187 = 170 unique executable contracts + 16 duplicate/example entries + 1 blank invalid admin request`.
- Non-admin has 155 request nodes, 140 unique contracts, and 15 duplicate/example extras.
- The coverage denominator is **137 unique clearly mobile contracts**. It does not include admin routes, examples duplicated under multiple folders, the Paystack webhook, health, or the unclear “all users subscriptions” route.

The three excluded ambiguous contracts are:

- `POST /webhooks/paystack`: server-to-server callback, despite being filed under Client; it incorrectly inherits collection bearer auth.
- `GET /billing/subscriptions`: named “Get All Users Subscription,” so current-user versus privileged scope is unclear.
- `GET /health`: operational health endpoint, not a user workflow.

An ADMIN Review Management “Unflag” item has no URL and is the one invalid blank request. It is excluded.

## 2. Evidence-based mobile coverage

“Fully integrated” here means a service definition has a meaningful mobile call site, trigger, request/response handling, and visible result in static code. It does **not** mean the live backend returned success.

| Mutually exclusive category | Unique contracts | Percent of 137 | Interpretation |
|---|---:|---:|---|
| Fully integrated in code | 104 | 75.9% | Complete static wiring for the documented contract |
| Partially integrated | 16 | 11.7% | Meaningful call site exists, but documented fields, trigger, state, or visible handling is incomplete |
| Service only / unused | 13 | 9.5% | RTK Query declaration exists but no meaningful app call site |
| UI only / mock | 0 | 0.0% | No collection contract belongs in this category; UI-only behaviors are inventoried separately |
| Missing | 1 | 0.7% | Collection contract has no mobile service definition |
| Incorrect integration | 1 | 0.7% | Contract exists, but a critical caller uses it for the wrong scope |
| Needs backend clarification | 2 | 1.5% | Role or response/filter responsibility is not sufficiently defined |
| **Total** | **137** | **100.0%** | |

Additional useful measures:

- **Declaration coverage:** 136/137 = **99.3%** have at least one matching mobile service definition.
- **Meaningful call-site coverage:** 123/137 = **89.8%** have at least one call site, including partial/incorrect/clarification cases.
- **Strict full-integration coverage:** 104/137 = **75.9%**.
- The gap between 99.3% declaration coverage and 75.9% strict coverage is why generated hooks alone must not be reported as implementation.

## 3. Shared transport, authentication, cache, and error behavior

All API slices inject into one RTK Query base (`src/services/api.ts:87-114`). The base URL comes from `EXPO_PUBLIC_BASE_URL`; bearer auth is prepared from Redux (`:5-17`). On a non-auth 401, the base query calls `POST /auth/refresh`, persists returned tokens/user, and retries; otherwise it clears session/cache (`:20-84`). There is no refresh mutex, so simultaneous 401s can cause parallel refresh attempts.

Cache ownership is tag-based (`Properties`, `Favorites`, `User`, `Inspections`, `Conversations`, `Billing`, `Jobs`, `Wallet`, and others at `api.ts:90-112`). Individual services generally invalidate their domain tag after mutations. Screens also use explicit focus/pull refresh in high-value lists, including My Listings, Calendar, My Jobs, Wallet, and Directory. Skip behavior is usually role/ID/visibility based; notable examples are favorites skipped without a user (`src/hooks/useHome.ts:111-114`), public profile calls skipped without owner ID (`src/hooks/usePropertyDetails.ts:78-83`), and proposal loading skipped unless a job and modal are active (`src/components/jobs/JobApplicationsModal.tsx:43-48`).

Postman auth hygiene does not mirror public access correctly: 182/187 nodes inherit root bearer and five explicitly declare bearer; there are no `noauth` overrides, including requests titled Public. The collection also defines neither a usable `apiUrl`/`baseUrl` value nor populated tokens, so it is documentation, not a self-running live test environment.

## 4. Complete mobile endpoint trace matrix

Each row enumerates every unique contract in that family. “Trace” records service → principal consumer/trigger → response-visible behavior. Line ranges identify the implementation owner; individual non-full contracts are expanded in section 5.

| Domain and all contracts | Trace and runtime behavior | Coverage allocation |
|---|---|---:|
| **Auth/onboarding/session (12):** `POST /auth/email/send-otp`; `POST /auth/email/verify-otp`; `POST /auth/phone/send-otp`; `POST /auth/phone/verify-otp`; `POST /auth/forgot-password`; `POST /auth/forgot-password/verify-otp`; `POST /auth/reset-password`; `POST /auth/register`; `POST /auth/login`; `POST /auth/logout`; `POST /auth/refresh`; `POST /auth/restore-account` | `src/services/authApi.ts:25-119` and central refresh at `src/services/api.ts:20-84`. Login/restore are button submissions in `src/app/(auth)/welcome.tsx`; registration is `useAccountType.handleContinue` (`src/hooks/useAccountType.ts:34-113`); forgot/OTP/reset are auth form submissions. Success persists SecureStore/Redux and navigates; forms show modal/toast errors and loading. Public email OTP hooks have no consumer. | 10 full; 2 service-only |
| **Authenticated profile/account/referral (9):** `POST /user/email/send-otp`; `POST /user/email/verify-otp`; `POST /user/phone/send-otp`; `POST /user/phone/verify-otp`; `GET /user/profile`; `PATCH /user/profile`; `POST /user/switch-role`; `GET /user/referrals`; `DELETE /user/account` | `src/services/userApi.ts:17-99` → `useVerification`, `useProfile`, switch-type, referrals, and settings/delete flows. Profile reads run on mounted authenticated screens; OTP/name/avatar/KYC/switch/delete are explicit submissions. `User`/`Auth` tags refetch data. KYC/avatar response is consumed, but generic name/phone semantics and 90-day enforcement do not match a firm contract. | 8 full; 1 partial |
| **Wallet, ledger, and banks (13):** `GET /user/ledger`; `GET /user/ledger/summary`; `GET /user/ledger/:id`; `GET /banks`; `POST /user/bank-accounts`; `GET /user/bank-accounts`; `PATCH /user/bank-accounts/:id/default`; `DELETE /user/bank-accounts/:id`; `GET /user/wallet`; `POST /user/wallet/topup`; `POST /user/wallet/topup/verify`; `POST /user/wallet/withdraw/preview`; `POST /user/wallet/withdraw` | `walletApi.ts`, `bankApi.ts` → `useWallet`, `useBankAccounts` → wallet/index, transactions, detail, top-up, withdrawal, bank screens. Queries run on screen mount/pull refresh; mutations are form/button submissions. Tags refresh Wallet/Ledger/Banks. Loading, unavailable, frozen, validation, and backend errors are visible. Withdrawal includes password (`wallet/withdraw.tsx:181-225`). Static wiring is complete; no financial request was live-tested. | 13 full |
| **Favorites (4):** `GET /user/favorites`; `GET /properties/:id/favorite`; `POST /properties/:id/favorite`; `DELETE /properties/:id/favorite` | `src/services/propertiesApi.ts:227-263` → Home, Favourites, and Property Details. List loads on screen/mount; add/remove are optimistic button actions with rollback on error (`src/hooks/useHome.ts:401-423`; `src/hooks/usePropertyDetails.ts:141-161`). The dedicated per-property status query is declared but unused. | 3 full; 1 service-only |
| **Tenant profile/tenancy (5):** `PUT /tenant/profile`; `GET /tenant/profile`; `POST /properties/:id/apply`; `GET /tenant/tenancies/active`; `GET /tenant/applications` | `src/services/tenantApi.ts:8-43` → profile/verification, `usePropertyDetails.handleApplyRent`, Porter hub, TenantLease/Application views. Queries use role skips; Apply is a confirmation/form action, refetches applications, and changes action state. Empty/loading/error states exist in their screens. No pending-application cancellation contract exists, but that absent feature is not counted as a defect in these five contracts. | 5 full |
| **Match alerts (5):** `POST /tenant/match-alerts`; `GET /tenant/match-alerts`; `PATCH /tenant/match-alerts/:id/toggle`; `DELETE /tenant/match-alerts/:id`; `GET /tenant/match-alerts/filter-options` | `src/services/matchAlertApi.ts:7-35` → MatchAlertModal and `tenant/match-alerts.tsx`. List loads on screen; create/delete/toggle are explicit actions with MatchAlerts invalidation. Create only sends the basic subset (`MatchAlertModal.tsx:134-161`), edit is destructive delete-then-create, and filter-options is absent. | 3 full; 1 partial; 1 missing |
| **Landlord tenancy/profile/dashboard (11):** `GET /landlord/applications`; `GET /landlord/applications/:id`; `GET /landlord/tenants`; `GET /landlord/properties/:id/tenants/history`; `POST /landlord/applications/:id/accept`; `POST /landlord/applications/:id/reject`; `POST /landlord/tenancies/:id/terminate`; `POST /landlord/properties/:id/tenants/assign`; `GET /landlord/profile`; `PUT /landlord/profile`; `GET /landlord/dashboard` | `src/services/landlordApi.ts:19-115` → Porter hub, invitations/applications, add-tenant, profile/switch flows. Lists/dashboard load with role skips and pull refresh; accept/reject/terminate/assign/update are user actions with Landlord invalidation and modals. Assignment accepts a raw identifier but does not resolve/preview identity. Application detail, history, and own-profile GET hooks have no call site. | 7 full; 1 partial; 3 service-only |
| **Directory/agent/public profiles (6):** `GET /landlords/search`; `GET /landlords/:id`; `GET /agent/profile`; `GET /agents/:id`; `GET /agents`; `PUT /agent/profile` | `landlordApi.ts:135-158`, `agentApi.ts:8-42` → `useDirectories`, public landlord/agent screens, `useProfile`. Search fires on directory mount and typing; public profiles fire by route ID; profile update is an explicit save. Loading/empty/error handling is present. Landlord search is called for all directory visitors although Postman labels it Agent/Admin protected, so role scope needs clarification. | 5 full; 1 clarification |
| **Properties/listings/prime (8):** `POST /properties`; `GET /properties`; `PATCH /properties/:id`; `GET /properties/:id`; `GET /properties/me`; `GET /properties/sponsored`; `POST /properties/:id/boost/prime`; `DELETE /properties/:id` | `src/services/propertiesApi.ts:197-330` plus prime in billing service → `useCreateListing`, `useHome`, `usePropertyDetails`, `useListings`, boost, My Listings. Create/update/delete/prime are explicit actions; list/detail/own/sponsored load on mount/focus. Properties tags invalidate after writes. Public list is incorrectly reused by the paid boost picker; sponsored relevance is split between backend and an unfiltered client section; prime credit balance is not authoritative in UI. | 5 full; 1 partial; 1 incorrect; 1 clarification |
| **Inspection slots/bookings/inventory (14):** `POST /properties/:id/inspection-slots/batch`; `POST /properties/:id/inspection-slots`; `GET /inspections/:id`; `GET /inspections`; `PATCH /inspections/:id/status`; `POST /inspections/:id/cancel`; `DELETE /inspection-slots/:id`; `POST /properties/:id/inspections`; `GET /properties/:id/inspection-availability`; `POST /inspections/:id/reschedule`; `POST /inspections/:id/confirm-tenant`; `POST /inspections/:id/confirm-host`; `GET /inspections/:id/inventory-log`; `POST /inspections/:id/inventory-log` | `inspectionApi.ts:18-141` and landlord batch endpoint → BatchInspectionSlotModal, `usePropertyBooking`, `useCalendar`, booking/calendar/post-inspection. Queries run by screen/selected date/booking ID; writes are modal/button/form actions and invalidate Inspections. Batch uses only legacy one-date payload, calendar removal overlays local state on `GET /inspections`, and availability accepts one date while UI fabricates shaded days. Slot DELETE has no call site. | 10 full; 3 partial; 1 service-only |
| **Notifications (3):** `GET /notifications`; `PATCH /notifications/:id/read`; `PATCH /notifications/read-all` | `src/services/notificationApi.ts:17-35` → notifications list/detail. List loads and refreshes; tapping marks one read and navigates. Mark-all is declared/exported but no UI calls it. | 2 full; 1 service-only |
| **Service-provider profile/trial (3):** `GET /service-provider/profile`; `PUT /service-provider/profile`; `POST /service-provider/trial/claim` | `serviceProviderApi.ts:7-28` → `useProfile`, switch-type onboarding, job detail/free-trial action. GET loads by role; PUT/claim are explicit submissions and invalidate provider/user state. Signup does not persist category server-side and fresh login does not hydrate it, making PUT integration incomplete across the lifecycle. | 2 full; 1 partial |
| **Jobs and applications (19):** `POST /jobs`; `GET /jobs`; `GET /jobs/:id`; `PATCH /jobs/:id`; `GET /user/jobs`; `DELETE /jobs/:id`; `POST /jobs/:id/publish`; `POST /jobs/:id/close-applications`; `POST /jobs/:id/start`; `POST /jobs/:id/complete`; `POST /jobs/:id/cancel`; `GET /jobs/:id/events`; `POST /jobs/:id/applications`; `GET /jobs/:id/applications`; `GET /jobs/:id/applications/:id`; `GET /user/job-applications`; `POST /jobs/:id/applications/:id/accept`; `POST /jobs/:id/applications/:id/reject`; `POST /jobs/:id/applications/:id/withdraw` | `src/services/jobsApi.ts:25-196` → ServiceProviderJobFeed, `useJobDetails`, post-job, My Jobs, proposal/audit modals. Lists mount/focus; filters type/apply; lifecycle/proposal actions are buttons/forms with Jobs invalidation and refetch. Public feed sends only `status=published` then filters a possibly paginated response client-side (`ServiceProviderJobFeed.tsx:65,129-200`). Start is exposed from an already `in_progress` card (`profile/jobs.tsx:792-803`). Specific proposal detail is unused. | 16 full; 2 partial; 1 service-only |
| **Reports (2):** `POST /reports`; `GET /user/reports` | `src/services/reportApi.ts:6-50` → property/chat report modals and report history. Submit is a validated modal action; history loads on screen. Reports tags invalidate after submit; success/error feedback is visible. | 2 full |
| **Chat (8):** `POST /conversations`; `GET /conversations`; `GET /conversations/:id`; `GET /conversations/:id/messages`; `POST /conversations/:id/messages`; `PATCH /conversations/:id/messages/:id`; `DELETE /conversations/:id/messages/:id`; `POST /conversations/:id/read` | `src/services/chatApi.ts:41-151` → inbox, message details, property/job/directory/service-request entry points. Lists/history/detail load on mount and reconnect; send/delete/read are explicit/realtime actions with Conversations tags and optimistic/local status. Some directory/job callers bypass conversation creation with invalid IDs; received media cannot be opened. Edit-message hook has no call site. | 5 full; 2 partial; 1 service-only |
| **Billing/boost/subscription (7):** `GET /billing/catalog`; `GET /billing/entitlements`; `GET /billing/services/job_plug/access`; `POST /billing/checkout`; `GET /properties/:id/boost`; `POST /properties/:id/boost/checkout`; `POST /billing/subscriptions/:id/cancel` | `src/services/billingApi.ts:22-101` → `usePremium`, `useBoostListing`, My Jobs entitlement gate, Paystack checkout modal. Catalog/entitlements/status load on mount/selection; checkout/cancel are explicit confirmation actions and invalidate Billing/Properties. Catalog has hardcoded fallbacks, general checkout ignores points/wallet state, boost status lacks clear credit balance, and boost checkout inherits the wrong property source. Per-service access hook is unused. | 2 full; 4 partial; 1 service-only |
| **Reviews (8):** `GET /reviews/:targetType/:targetId`; `GET /reviews/:reviewId`; `GET /reviews/eligibility`; `PATCH /reviews/:reviewId`; `POST /reviews`; `DELETE /reviews/:reviewId`; `POST /reviews/:reviewId/flag`; `POST /reviews/:reviewId/response` | `src/services/reviewApi.ts:17-92` → `ReviewList`, `ReviewForm`, `ReviewItem`, and chat rating. Lists/eligibility load by target; create/update/flag/respond are user actions and invalidate Reviews. Detail and delete hooks have no call site. Note: chat’s simulated success is a UI-only bypass, not evidence that `POST /reviews` itself is missing. | 6 full; 2 service-only |

The row totals reconcile exactly to the 137-contract denominator.

## 5. Exact non-full contract ledger

### 5.1 Partially integrated (16)

| Contract | Service → hook → consumer/trigger | Missing or unsafe part |
|---|---|---|
| `PATCH /user/profile` | `userApi.updateGeneralKyc` → `useProfile.handleSaveProfile` / `useVerification.handleConfirmSelfie` | KYC/avatar is valid, but name/phone and 90-day semantics are not documented/enforced consistently; phone is copied locally without being sent. |
| `POST /tenant/match-alerts` | `matchAlertApi.createMatchAlert` → `MatchAlertModal.handleSaveAlert` | Subscriber amenities/features are omitted; edit is delete-then-create and can lose/duplicate an alert. |
| `POST /landlord/properties/:id/tenants/assign` | `landlordApi.assignTenantToProperty` → add-tenant submit | Raw email/phone/ID is accepted but not resolved or previewed before assignment. |
| `POST /properties/:id/boost/prime` | billing mutation → `useBoostListing.handleApplyPrimeBoost` | Refetch/invalidation exists, but remaining/free-credit state and consumption cannot be represented authoritatively. |
| `POST /properties/:id/inspection-slots/batch` | landlord mutation → `BatchInspectionSlotModal` submit | Sends legacy `date`, not documented range/weekend/weekday fields. |
| `GET /inspections` | `inspectionApi.getInspections` → `useCalendar` mount/refetch | UI “Delete” only hides IDs in memory; subsequent mount restores records and misrepresents persistence. |
| `GET /properties/:id/inspection-availability` | inspection query → `usePropertyBooking` selected-day query / calendar reschedule | Service supports only one date; range/status/limit contract is unavailable and calendar shading is synthetic. |
| `PUT /service-provider/profile` | provider mutation → switch-type/profile save | Works when explicitly invoked, but signup/login do not persist/hydrate category reliably across sessions. |
| `GET /jobs` | `jobsApi.getJobs` → ServiceProviderJobFeed mount | Only `status=published` is sent; keyword/location/budget filters run over the returned client page instead of server filtering/pagination. |
| `POST /jobs/:id/start` | jobs mutation → My Jobs button | Button is rendered for `in_progress`, so lifecycle trigger can be redundant or invalid; verify expected pre-start state. |
| `POST /conversations` | `chatApi.createConversation` → property/profile/service/job handlers | Correct in several profiles, but directory cards bypass it and job chat fabricates an ID on failure. |
| `POST /conversations/:id/messages` | chat mutation → message composer/media send | Upload/send is wired; received `media_urls` have no open/preview action and runtime response shapes use broad `any`. |
| `GET /billing/catalog` | billing query → premium/boost mount | Dynamic catalog is consumed, but premium retains hardcoded fallback products/claims; 1/3-month products are absent from current backend examples. |
| `POST /billing/checkout` | billing mutation → `usePremium.handleConfirmPayment` | Checkout is card-only; wallet/points UI state is zero/static and discount is not included in payload. |
| `GET /properties/:id/boost` | billing query → boost selected-property lifecycle | Polls `is_boosted`, but does not expose a reliable remaining Prime-credit balance/consumed indicator. |
| `POST /properties/:id/boost/checkout` | billing mutation → boost Apply button | Checkout mechanics exist, but selected property originates from the public listing set and can be implicitly selected. |

### 5.2 Service only / unused (13)

| Contract | Declaration | Evidence |
|---|---|---|
| `POST /auth/email/send-otp` | `src/services/authApi.ts:59-65` | `useSendPublicEmailOtpMutation` has no source consumer. |
| `POST /auth/email/verify-otp` | `src/services/authApi.ts:67-73` | `useVerifyPublicEmailOtpMutation` has no source consumer. |
| `GET /properties/:id/favorite` | `src/services/propertiesApi.ts:244-247` | Per-property status hook unused; list state is used instead. |
| `GET /landlord/applications/:id` | `src/services/landlordApi.ts:43-46` | Detail hook unused. |
| `GET /landlord/properties/:id/tenants/history` | `src/services/landlordApi.ts:70-73` | History hook unused. |
| `GET /landlord/profile` | `src/services/landlordApi.ts:19-22` | Own-landlord-profile hook unused. |
| `DELETE /inspection-slots/:id` | `src/services/inspectionApi.ts:65-70` | Delete-slot hook unused; calendar delete is unrelated local state. |
| `PATCH /notifications/read-all` | `src/services/notificationApi.ts:30-35` | Mark-all hook unused. |
| `GET /jobs/:id/applications/:id` | `src/services/jobsApi.ts:159-163` | Proposal detail hook unused. |
| `PATCH /conversations/:id/messages/:id` | `src/services/chatApi.ts:122-130` | Edit-message hook unused. |
| `GET /billing/services/job_plug/access` | `src/services/billingApi.ts:37-40` | Dedicated access hook unused; general entitlements are used. |
| `GET /reviews/:reviewId` | `src/services/reviewApi.ts:26-32` | Review-by-ID hook unused. |
| `DELETE /reviews/:reviewId` | `src/services/reviewApi.ts:65-72` | Delete-review hook unused. |

`useUpdateActiveRoleMutation` is also unused, but it shares the already-used `PATCH /user/profile` method/path and therefore is not a fourteenth unique contract. Duplicate implementations also exist for tenant profile, inspection-slot creation, and application details; they do not increase the unique denominator.

### 5.3 Missing (1)

| Contract | Contract capability | Gap |
|---|---|---|
| `GET /tenant/match-alerts/filter-options` | Dynamic filter metadata for match alerts | No service endpoint, hook, or consumer exists; the modal hardcodes categories. |

### 5.4 Incorrect integration (1)

| Contract | Correct use and incorrect use | Impact |
|---|---|---|
| `GET /properties` | Correctly supplies public discovery in `useHome`; incorrectly supplies `useBoostListing.myProperties` (`src/hooks/useBoostListing.ts:43-52`) | A monetized boost action can be prepared against a listing the current user does not own. Use `GET /properties/me` for the picker. |

### 5.5 Needs backend clarification (2)

| Contract | Ambiguity |
|---|---|
| `GET /landlords/search` | Postman describes Agent/Admin protection, while `useDirectories` calls it for every directory visitor (`src/hooks/useDirectories.ts:68-77`). Confirm intended mobile roles and error/empty behavior. |
| `GET /properties/sponsored` | Client receives and displays an unfiltered sponsored set while meeting notes say relevance filtering is a backend defect (`src/hooks/useHome.ts:102-106,182-189`). Define supported query filters and whether relevance is server-, client-, or jointly enforced. |

## 6. UI-only, mocked, fallback, and wrong-route behavior outside the 137-contract denominator

These behaviors have no distinct Postman contract to score, but they materially affect product readiness:

| Surface | Evidence | Classification |
|---|---|---|
| Service-provider directory | Empty `DEFAULT_SERVICE_PROVIDERS` array (`src/hooks/useDirectories.ts:16-29,110-120`) | Missing backend search/list contract |
| Job alert Activate | Toast-only placeholder (`src/components/home/ServiceProviderJobFeed.tsx:220-225,450-550`) | UI-only/mock |
| Hire Agent / Get Hired / Available for Hire | Success toasts without mutation (`src/app/(app)/(tabs)/more.tsx:76-88,156-165,243-250`) | UI-only/mock |
| Tenant invitation | Fabricated share URL and success (`src/hooks/useTenantInvitations.ts:64-91`) | UI-only/mock; missing token contract |
| Portal tenancy Edit | Closes modal and reports success (`src/app/(app)/profile/porter.tsx:181-186`) | UI-only/mock |
| Legal document / Document Vault persistence | Explicit pending-backend behavior (`src/app/(app)/profile/portal.tsx:223`; `src/components/porter/DocumentVaultList.tsx:63-76`) | UI-only/mock |
| Calendar Remove Record | In-memory hide only (`src/hooks/useCalendar.ts:578-585`) | Local-only, misleading persistence |
| Booking calendar dots | `day % 5` synthetic shading (`src/hooks/usePropertyBooking.ts:137-148`) | Mock data |
| My Listings Boosted badge | ID substring/parity (`src/app/(app)/property/listings.tsx:217-220`) | Mock state |
| Chat review unresolved target | Simulated success (`src/app/(app)/message/details.tsx:1131-1142`) | False-success mock |
| Inspection escrow | Hardcoded ₦5,000 and balance-only “protected/reserved” claim | Unbacked financial UI; no payment contract |
| Directory Chat | Profile ID routed as conversation ID (`directory/index.tsx:218-226,251-264`) | Wrong identifier/path orchestration |
| Job chat fallback | `chat_<jobId>` routed as real conversation (`src/hooks/useJobDetails.ts:307-335`) | Invalid fallback |
| Property details fallback | First cached property used when requested data is absent (`src/hooks/usePropertyDetails.ts:39-49`) | Wrong-record fallback |
| Provider public profile | Hardcoded coverage, completed jobs, and response time (`src/app/(app)/directory/service-provider/[id].tsx:119-159`) | Static/demo presentation |

An additional mobile service exists without a current Postman contract: `PATCH /properties/:id/publish` (`src/services/propertiesApi.ts:307-314`). Its hook is unused and My Listings correctly has no publish/unpublish control. It must remain dormant unless backend/product explicitly restores the feature.

## 7. Duplicate requests, examples, and collection quality

There are 12 duplicate contract groups and 16 request entries beyond the first:

| Contract | Entries | Reason |
|---|---:|---|
| `POST /tenant/match-alerts` | 2 | Free and subscriber payload examples |
| `POST /properties/:id/inspection-slots/batch` | 2 | Legacy single-date and current range examples |
| `POST /properties` | 5 | Default/apartment, land, commercial, office, warehouse examples |
| `GET /properties` | 2 | Public feed and owner-filter example |
| `GET /inspections/:id` | 2 | Booking/inspection ID naming variants |
| `POST /inspections/:id/cancel` | 2 | Host and tenant folder examples |
| `GET /service-provider/profile` | 2 | Duplicate profile requests |
| `POST /jobs` | 2 | Draft and immediate-publish examples |
| `POST /reports` | 2 | Property and user/agent report examples |
| `POST /conversations` | 3 | Property, agent, and service contexts |
| `GET /billing/catalog` | 2 | State-specific and fallback examples |
| `POST /admin/service-providers/:id/review` | 2 | Admin approve/reject examples; excluded |

Other collection-quality findings:

- 182/187 request nodes contain 335 stored response examples. Non-admin has examples on 150/155 nodes (273 examples). These are static artifacts, not live verification.
- Missing examples: public email OTP send/verify, authenticated phone OTP send/verify, and mark-one-notification-read.
- Forty raw bodies contain `//` comments and are not strict executable JSON without cleanup.
- The current collection differs from `HEAD` by 226 insertions/9 deletions, mainly documentation/examples for referral registration, withdrawal, multi-day slots, availability, referrals, and avatar data. Both versions still contain 187 request nodes; the only method/path representation change is availability adding `?limit=20`.
- Stored example PII/IDs were intentionally not reproduced in this report.

## 8. Meeting/API cross-reference

| Capability | Contract position | Current mobile position |
|---|---|---|
| Advanced match alerts | Advanced fields and filter-options present | Basic create only; filter-options missing |
| Owner-scoped listings | `GET /properties?owner_id=…` and `GET /properties/me` present | Agent filtering works; landlord navigation drops ID; boost uses public list |
| Tenant assignment identifiers | `tenant_identifier` supports email/phone/user ID | Sent, but no resolution/suggestion preview |
| Multi-day inspection slots | Range/weekend/weekday body present, max 60 days | Mobile sends legacy one-date body |
| Availability ranges | Date/range/status/limit documented | Mobile queries one date and fabricates calendar dots |
| Proposal detail | Present | Service-only; no detail view/attachments |
| Review eligibility | Present | Correct in ReviewList; bypassed by chat modal |
| Message media | `media_urls` present | Send/render works; opening/expansion absent |
| Catalog/checkout/boost | Present | Core calls exist; ownership, points, duration, and credit gaps remain |
| Publish/unpublish property | **Absent** | UI correctly removed; one dormant service declaration remains |
| Listing revalidation | **Absent** | No mobile control; backend scheduler/contract required |
| Multi-unit inventory | **Absent** | Not implemented; backend lifecycle required |
| Pending rent-application cancellation | **Absent** | Not implemented |
| Tenant invitation token | **Absent** | Current UI fabricates a link |
| Agent/landlord coverage area | **Absent** | Cannot persist/search reliably |
| Chat phone call / typing REST contract | **Absent** | Call is toast-only; typing/presence comes from WebSocket |
| Push-token registration | **Absent** | External push correctly remains deferred |
| Referral points redemption | **Absent** | Premium points are static zero |
| Inspection payment/custom fee | **Absent** | Hardcoded/unbacked UI remains |
| Published job deletion | **Absent**; DELETE is draft-only | Mobile correctly restricts delete to draft |
| Server name lock | **Absent** | Client-only attempt is ineffective |

## 9. Validation and verification levels

Audit checks completed:

- `npx tsc --noEmit`: **PASS**.
- Pricing regression: **PASS, 12/12**.
- PropertySpecsRow regression: **PASS, 11/11**.
- Historical four-defect remediation regression: **PASS, 15/15**. Its Publish/Unpublish fixture is stale relative to the intentionally removed My Listings UI and is not endpoint-live proof.
- Current Postman JSON parse: **PASS**.
- Coverage arithmetic: **PASS, 137/137 mutually exclusively classified**.
- `git diff --check`: **PASS**.
- Targeted ESLint on eight audited source hotspots: **FAIL with one pre-existing error and three warnings**. The error is `react-hooks/set-state-in-effect` at `src/components/home/MatchAlertModal.tsx:109`; warnings are missing effect dependencies there and unused values at `src/app/(app)/directory/index.tsx:50` and `src/hooks/useBoostListing.ts:43`. The audit did not modify those files.

Verification levels:

- **Static-code verified:** counts, service declarations, call sites, triggers, payload construction, skip/refetch/tag behavior, fallbacks, and visible branches described above.
- **Automated-test verified:** only the test commands listed in the audit handoff after they are run; existing regression suites cover pricing, PropertySpecsRow, and four historical defects, not all 137 contracts.
- **Physical-device verified:** none by this audit. Prior owner acceptance recorded elsewhere is historical evidence and was not re-performed.
- **Live-backend verified:** none. Stored Postman examples do not count. OTP, delete, wallet, checkout, boost, inspection, assignment, review, and account mutations were not executed.

Before calling a partial/full static route production-verified, perform role-specific device tests with sanitized test accounts, capture request/response status and visible outcome, and use non-financial sandbox data for payment-related flows. Backend owners must first clarify escrow, deletion retention, name lock, provider discovery, multi-unit inventory, invitation tokens, application cancellation, sponsored filtering, and long-duration products.
