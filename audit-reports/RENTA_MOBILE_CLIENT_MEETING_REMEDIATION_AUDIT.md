# RENTA Mobile — Client Meeting Remediation Audit

**Audit date:** 26 October 2026

**Repository:** `/Users/macbook/devs/RENTA-MOBILE-APP`

**Branch / HEAD:** `devs` / `99d62801bf8c56d6532791ee34de49b73cb3207b`
**Evidence boundary:** static source, Git history, existing reports/tests, the current working-tree Postman JSON, and the two 25 October meeting documents. No device session or live backend call was performed.

## 1. Authority, baseline, and method

The controlling instructions for this audit are the supplied `RENTA MOBILE — CLIENT MEETING REMEDIATION + POSTMAN API INTEGRATION AUDIT` request. `Meeting started 2.docx` and `RENTA MEETING 1.docx` were treated only as observations and product discussion evidence; statements inside them were not treated as instructions to change the application.

Baseline at audit start:

- Repository root resolved to `/Users/macbook/devs/RENTA-MOBILE-APP`.
- The branch was `devs`; `HEAD` and `origin/devs` both resolved to `99d62801bf8c56d6532791ee34de49b73cb3207b`.
- The only pre-existing working-tree change was `M Renta.postman_collection.json` (226 insertions, 9 deletions). The audit did not alter or restore it.
- The working collection parsed as JSON, was 1,386,206 bytes, and had SHA-256 `10b3dfa78e5dd04ac109d53383ab5fe6c7af69781ada04e5db191be72b2a1fcc`.
- The application actually uses Expo Router and Redux Toolkit/RTK Query (`src/app`, `src/services/api.ts:3,87-114`), regardless of older architecture prose that mentions TanStack Navigation/Query. API cache invalidation is RTK Query tag based.
- Relevant existing records were reviewed: `CODEBASE_ARCHITECTURE_REFACTORING_PLAN.md`, `PHASE_B2_1_PRICING_AUDIT.md`, `UI_UX_DESIGN_STANDARDS_AUDIT.md`, `UI_UX_DELIVERY_PROGRESS.md`, `CHANGELOG.md`, and the three regression scripts under `scripts/`.
- The old `scripts/audit_contract.js` is not authoritative: it targets the nonexistent `Renta.postman_collection (1).json` and cannot reliably normalize dynamic URLs. Its saved output was not used for the percentages in this audit.

Status meanings in the matrix are deliberately conservative:

- **Fixed (static):** the current code contains the correction; this does not claim a new device or live-backend pass.
- **Partial:** some of the acceptance condition is implemented, but a material gap remains.
- **Still reproducible:** the defect is visible directly in current source.
- **Not implemented:** no meaningful working flow exists.
- **Backend dependent:** a missing or unclear server contract prevents a safe mobile-only implementation.
- **Clarification:** accepted constraint, rejected/deferred idea, or unresolved product rule rather than a current frontend defect.
- **Cannot verify:** source wiring exists or the report is too device/runtime-specific to decide statically.

## 2. Executive result

The two meetings yield **62 deduplicated items**: 24 from `RENTA MEETING 1.docx`, 44 from `Meeting started 2.docx`, with 6 cross-document overlaps.

| Current classification | Count |
|---|---:|
| Fixed in current code (static evidence) | 9 |
| Partially fixed | 12 |
| Still reproducible from source | 12 |
| Not implemented | 7 |
| Backend dependent | 10 |
| Requires clarification / obsolete / deferred | 5 |
| Cannot verify without device or backend | 7 |
| **Total** | **62** |

The current code is not a clean “all meeting issues fixed” baseline. In particular, there are current P0 integrity risks unrelated to whether the older APK reproduced them: failed property deletion can still hide the card and report success, boost can target a public/non-owned property, inspection escrow is represented as funded/protected without a payment mutation, review submission can simulate success without eligibility, and property details can fall back to the wrong cached listing.

## 3. Complete client-issue matrix

Document references use **M1** for `RENTA MEETING 1.docx` and **M2** for `Meeting started 2.docx`.

| ID | Meeting issue / role | Status | Current evidence, API support, and next verification |
|---|---|---|---|
| C01 | Legacy Tap Rent/Rental Escrow branding (all; M1 branding, M2 01:14:50) | **Fixed (static)** | A source-wide search finds no `Tap Rent`, `TapRent`, or `Rental Escrow` under `src`. Current copy uses RENTA/Renta; device-check onboarding and legal copy for visual assets. |
| C02 | Reuse of a deactivated email (auth; M1 account restrictions) | **Backend dependent** | Registration is `POST /auth/register` through `authApi` and `useAccountType.handleContinue` (`src/hooks/useAccountType.ts:34-113`). No mobile contract defines retention/reuse policy; test active, soft-deleted, and expired-retention accounts against backend policy. |
| C03 | Category-specific property filters (tenant; M1 filters) | **Still reproducible** | `FilterModal` lists categories (`src/components/home/FilterModal.tsx:106-117`) but always renders Bedrooms, Bathrooms, and common amenities (`:416-544`), including for land/warehouse. Define the subtype schema before changing filtering. |
| C04 | Paid advanced match-alert filters (tenant; M1 advanced alerts) | **Partial** | Postman documents subscriber fields and `/tenant/match-alerts/filter-options`, but the modal explicitly sends a basic/free payload (`src/components/home/MatchAlertModal.tsx:134-161`); filter-options has no service definition. Entitlement-aware UI and backend metadata are missing. |
| C05 | Directory-selected service recipient must bind to ticket (tenant; M1 directory request) | **Partial** | The directory retains a selected recipient and sends it as `recipient_id` to `POST /conversations` with `context_type: service_request` (`src/app/(app)/directory/index.tsx:60-140`). There is no ticket API, the service-provider directory is empty (`src/hooks/useDirectories.ts:29,110-120`), and the resulting object is a chat conversation rather than a defined ticket lifecycle. |
| C06 | Service-provider category persistence (provider; M1 job selection) | **Partial** | Profile GET/PUT exists, but signup sends only role and stores the trade locally (`src/hooks/useAccountType.ts:47-78`). Fresh login mapping does not hydrate provider category, and role switch reopens onboarding when `user.tradeCategory` is absent (`src/app/(app)/profile/switch-type.tsx:258-267`). Test logout/login after a server-saved category. |
| C07 | Landlord/agent service-ticket detail and damage images (M1 ticket review) | **Partial** | Portal maps `service_request` conversations to tickets and shows descriptions/thumbnails (`src/hooks/usePorterHub.ts:80-129`; `src/components/porter/PorterTicketsList.tsx:120-194`). There is no ticket-detail contract; images are not pressable and no accept/decline lifecycle is implemented. |
| C08 | Proposal details and attachments before action (client/provider; M1, M2 01:34:06) | **Not implemented** | Proposal cards show list-response summary and immediate Reject/Hire actions (`src/components/jobs/JobApplicationsModal.tsx:136-225`). `GET /jobs/:jobId/applications/:appId` is declared at `src/services/jobsApi.ts:159-163` but unused; proposal types/contracts contain no attachment field. |
| C09 | Keyboard overlay across forms (all; M1) | **Cannot verify** | Several current forms use `KeyboardAvoidingView` and scroll adjustment (for example `MatchAlertModal.tsx:88-132` and `message/details.tsx:1206-1212`), but the report is app-wide and OS-specific. Run the named inputs on Android and iOS with small screens and multiline keyboards. |
| C10 | Email verification must not set KYC pending (auth; M1) | **Fixed (static)** | Contact flags and KYC status are read separately (`src/hooks/useVerification.ts:49-87`). Email verification only calls `/user/email/verify-otp` and invalidates `User` (`src/services/userApi.ts:67-74`); local KYC becomes pending only after document/selfie submission (`src/hooks/useVerification.ts:327-361`). Confirm backend does not mutate KYC on email verification. |
| C11 | Multi-day/month batch slot generation (owner; M1) | **Partial** | Postman now supports `start_date`, `end_date`, weekdays, and a 60-day maximum. Mobile offers 14 upcoming days and one `date` (`src/components/landlord/BatchInspectionSlotModal.tsx:65-111`) and sends the legacy single-date batch body (`:228-239`). |
| C12 | Future booking horizon (tenant; M1) | **Partial** | Tenant booking can navigate forward by month and queries the selected exact date (`src/hooks/usePropertyBooking.ts:65-99,72-80`), but owners can only create from the one-date/14-day UI in C11. Range-query support is not exposed. |
| C13 | Shade actual available calendar dates (tenant; M1) | **Still reproducible** | Calendar indicators are synthetic: `hasInspection = d % 5 === 0` (`src/hooks/usePropertyBooking.ts:137-148`) rather than derived from availability. The API supports date ranges, but the service type/query accepts only one date (`src/services/inspectionApi.ts:73-79`). |
| C14 | Configure slots during listing creation (owner; M1) | **Not implemented** | Step 2 renders a Configure Slots trigger (`src/app/(app)/property/create-listing.tsx:421-427`), but `slotModalVisible`/`setSlotConfigured` are never rendered or updated (`:23-24`); pressing it only sets invisible local state. |
| C15 | Custom inspection fee instead of ₦5,000 (tenant/owner; M1, M2) | **Still reproducible** | Listing UI has `inspectionFee`, but `useCreateListing` never includes it in create/update payloads. Booking and calendar hardcode `5000` (`src/app/(app)/property/booking.tsx:322-369`; `src/app/(app)/profile/calendar.tsx:579-587`). Postman has no dedicated inspection-fee/payment contract. |
| C16 | Referral points redemption at checkout (eligible users; M1/M2) | **Backend dependent** | Referral retrieval is live, but checkout has no points field. Premium state hardcodes both wallet and reward balances to zero and checkout ignores the computed discount (`src/hooks/usePremium.ts:271-317`). A redemption/balance/conversion contract is absent. |
| C17 | Paystack inspection/escrow payment (tenant/owner; M1/M2) | **Still reproducible** | Booking routes to wallet with a hardcoded amount, but no debit/payment mutation exists; wallet explicitly says escrow deposits are unavailable (`src/hooks/useWallet.ts:281-290`). The banner nevertheless says “100% Protected” and “slot is reserved” from balance alone (`src/components/wallet/EscrowDepositNoticeBanner.tsx:61-85`). Backend/payment design is required. |
| C18 | Host/tenant labels reversed (inspection users; M1) | **Partial** | Attendance chips/actions now distinguish tenant and host (`src/app/(app)/profile/calendar.tsx:422-428,467-518,600-632`; `src/hooks/useCalendar.ts:447-488`). The card title still selects `tenant.full_name` before `host.full_name` for every viewer (`calendar.tsx:410-415`), so a tenant can see self described as the counterpart. |
| C19 | Low-slot warning and slot-management deep link (owner; M1) | **Not implemented** | No threshold calculation, notification producer, or low-slot contract exists. Current notifications only list/mark items (`src/services/notificationApi.ts:17-35`). |
| C20 | Open/expand chat image attachments (all chat roles; M1/M2) | **Still reproducible** | `media_urls` are rendered as plain `Image` elements without a press handler or viewer (`src/app/(app)/message/details.tsx:1875-1888,2025-2039`). Sending media is integrated, but opening it is not. |
| C21 | Correct contact/inspection actions by application state (tenant; M1) | **Partial** | No-application state shows Apply plus Book; rejected state shows Contact. Pending/accepted applications still show Book and no contact action (`src/app/(app)/property/details.tsx:404-470`). Product must approve the complete state/action matrix. |
| C22 | 20 unread-message limit (chat; M1) | **Requires clarification** | Meeting notes record this limit as explained and accepted, not a remediation. Do not change it without a new requirement; verify server pagination only if users report missing messages. |
| C23 | 20 queue/archive limit (application owner; M1) | **Requires clarification** | Also recorded as accepted. The entity called “queue/archive” is not precise enough to map safely to an endpoint. |
| C24 | In-app coordination after slots expire (tenant/owner; M1) | **Requires clarification** | A suggestion, not an approved flow. Messaging exists, but automatic fallback policy and trigger are unspecified. |
| C25 | Inspection popup action blocks clip (tenant; M2 00:01:53) | **Cannot verify** | The meeting phrase does not uniquely identify a screen, and clipping is viewport/font-scale dependent. Reproduce on the original device dimensions before touching layouts. |
| C26 | Deleted calendar entries reappear (calendar users; M2 00:02:54) | **Still reproducible** | `handleDeleteInspection` only appends to in-memory `deletedInspectionIds` and toasts success (`src/hooks/useCalendar.ts:578-585`). A remount/refetch restores the server record; the available slot-delete endpoint is a different resource and is unused. |
| C27 | Explain delayed/soft deletion (owners; M2 00:06:05–00:09:22) | **Still reproducible** | Postman describes property deletion as soft delete, but My Listings says “permanently delete” and “cannot be undone” (`src/app/(app)/property/listings.tsx:81-85`). The exact retention duration remains a backend/product clarification. |
| C28 | Multi-unit listing inventory lifecycle (owner/tenant; M2 00:11:08) | **Backend dependent** | No `available_units` field, unit endpoint, or decrement transition exists in the collection or property types. This cannot be implemented by hiding/showing cards alone and must not be confused with publish/unpublish. |
| C29 | Reviews only after verified transactions (all review roles; M2 00:16:34) | **Partial** | `ReviewList` correctly gates its form with `/reviews/eligibility` (`src/components/review/ReviewList.tsx:22-46,65-80`). Chat’s Rate & Review path does not pre-check and simulates success for unresolved/demo targets (`src/app/(app)/message/details.tsx:1092-1142`), contradicting the rule. |
| C30 | Enlarge profile photos (directory; M2 00:19:42) | **Requires clarification / rejected** | The meeting explicitly rejected this as unnecessary. No remediation should be scheduled. |
| C31 | Agent/landlord coverage area (directory; M2 00:25:37) | **Backend dependent** | Agent has an office address and provider has `service_radius_km`; no landlord/agent `coverage_area` contract exists. The provider public page even hardcodes a Lagos coverage sentence (`src/app/(app)/directory/service-provider/[id].tsx:140-147`). Define storage and search semantics first. |
| C32 | Stable directory listing counts (directory; M2 00:27:01/01:12:21) | **Backend dependent** | Agent/landlord cards display backend `active_listings_count` directly (`src/app/(app)/directory/index.tsx:197-211`; `src/components/directory/directory-landlord-card.tsx:76-97`). Mobile cannot prove accuracy; the provider directory has no backend list at all. |
| C33 | See Listings must show only selected owner (directory; M2 00:27:01) | **Still reproducible** | Agent profile correctly passes `agent_id` to home (`src/app/(app)/directory/agent/[id].tsx:233-249`; `src/hooks/useHome.ts:73-95`). Landlord profile drops the owner ID and opens bare home (`src/app/(app)/directory/landlord/[id].tsx:154-165`); sponsored content is separately unfiltered. |
| C34 | Tenant cancellation of pending rent application (tenant; M2 00:29:42) | **Backend dependent** | No cancel/withdraw rent-application endpoint exists in Postman or `tenantApi`; only application creation/tracking exists. Define allowed transitions before UI. |
| C35 | Published details match preview/structured fields/fees (property viewers; M2 00:32:08+) | **Partial** | Category specs and itemized fees render (`details.tsx:203-273`), but amenities are hardcoded (`:206-217`) and `usePropertyDetails` can fall back to the first cached property (`src/hooks/usePropertyDetails.ts:39-49`). Device-test every property subtype against saved server payload. |
| C36 | About this property section (property viewers; M2 00:36:56) | **Fixed (static)** | The current details screen renders `property.description` under “About this Property” (`src/app/(app)/property/details.tsx:284-288`). |
| C37 | Warehouse/other payload characters and preview mismatch (property users; M2 01:38:57) | **Partial** | Subtype payloads and `PropertySpecsRow` exist, but detail normalization and fixed amenities can fabricate/display values not proven by the response (`details.tsx:203-217`; `src/services/propertiesApi.ts:160-163`). Verify warehouse, office, commercial, land, house, and apartment fixtures end to end. |
| C38 | QR/listing/detail consistency (property users; M2 action item) | **Cannot verify** | No QR route/component or named QR contract was found under `src`; the meeting does not identify which external QR experience to inspect. Provide the QR entry point and expected payload. |
| C39 | Remove tenant Invite Tenant action (tenant; M2 00:42:05) | **Fixed (static)** | Tenant menu contains Portal, Booked Inspections, My Jobs, Document Vault, and Hire Agent; Tenant Invitations appears only for landlord/agent (`src/app/(app)/(tabs)/more.tsx:103-242`). |
| C40 | Automated availability revalidation reminders (owner; M2 00:43:24+) | **Backend dependent** | No listing-revalidation endpoint or scheduler contract exists. Notifications are consumers, not a scheduler. Do not reintroduce the removed Validate Availability UI as a substitute. |
| C41 | Batch enforcement for stale listings (owner/discovery; M2 00:48:24+) | **Backend dependent** | Requires server batch lifecycle, cadence, grace period, and status transitions. No mobile contract supports it. |
| C42 | Prevent reuse of one boost credit (owner; M2 00:56:13) | **Cannot verify** | Prime boost posts to the backend and refetches/invalidate tags (`src/hooks/useBoostListing.ts:162-211`), so enforcement must be server-authoritative. Stored examples do not prove idempotency; live non-financial test data is required. |
| C43 | Boost selector only shows owner listings (owner; M2 00:56:13) | **Still reproducible** | `useBoostListing` calls public `useGetPropertiesQuery()` and labels it `myProperties` (`src/hooks/useBoostListing.ts:43-52`). The picker renders that data. `/properties/me` is already integrated elsewhere and is the required source. |
| C44 | Explicit property selection before boost/payment (owner; M2 00:59:54) | **Still reproducible** | The hook preselects a route ID or the first property and auto-selects after load (`src/hooks/useBoostListing.ts:54-69`), so checkout can proceed without an explicit user choice. |
| C45 | Consumed free boost balance becomes zero (owner; M2 00:59:54) | **Cannot verify** | The client refetches boost status, but types/UI expose `is_boosted`, not an authoritative remaining-credit balance (`src/hooks/useBoostListing.ts:135-145,183-199`). Requires backend response and live state transition evidence. |
| C46 | One- and three-month boost products (owner; M2 01:02:18) | **Backend dependent** | Mobile maps catalog plans dynamically (`src/hooks/useBoostListing.ts:75-112`); current examples contain 7/14-day products. New durations are billing catalog/payment products, not safe UI-only options. |
| C47 | Publish/unpublish property controls (owner; M2 01:03:35+) | **Fixed (static; superseded request)** | My Listings now has only All/Rented filters and Edit/Slots/Boost/Delete (`src/app/(app)/property/listings.tsx:51,150-163,284-324`). No publish endpoint exists in current Postman. The unused legacy service declaration at `src/services/propertiesApi.ts:307-314` must not be reintroduced without approval. |
| C48 | Tenant assignment error (owner; M2 01:06:30) | **Cannot verify** | The flow calls `/landlord/properties/:id/tenants/assign` and exposes backend errors (`src/app/(app)/profile/add-tenant.tsx:117-218`). The meeting lacks the failing payload/status; reproduce with sanitized response evidence. |
| C49 | Assign by email/phone/Renta ID with resolution (owner; M2 01:06:30+) | **Partial** | Postman accepts a `tenant_identifier` and the form sends it. There is no lookup/suggestion endpoint or verified identity preview before assignment, so typo/wrong-person protection is absent. |
| C50 | Delete published/unaccepted/cancelled jobs (job poster; M2 01:09:18) | **Backend dependent** | Current Postman explicitly defines `DELETE /jobs/:id` as draft-only and mobile only shows Delete for draft (`src/app/(app)/profile/jobs.tsx:221-243,742-779`). Broader delete/archive needs a lifecycle contract, not a hidden client call. |
| C51 | Search/filter own published jobs (poster; M2 01:11:25) | **Not implemented** | My Jobs provides status tabs but no query/search input (`src/app/(app)/profile/jobs.tsx:41-57,120-139`). |
| C52 | Provider directory discoverability after logout/role switch (provider; M2 01:12:21+) | **Not implemented** | Directory provider source is an empty constant and no provider-search endpoint exists (`src/hooks/useDirectories.ts:16-29,110-120`). Profile persistence alone cannot make providers discoverable here. |
| C53 | Password validation for sensitive wallet actions (wallet; M2 01:16:04) | **Cannot verify** | Withdrawal UI requires password and sends it to `/user/wallet/withdraw` (`src/app/(app)/wallet/withdraw.tsx:181-225`; `src/services/walletApi.ts:57-65`). Correct/incorrect password enforcement requires a controlled live backend test; no financial mutation was performed. |
| C54 | Do not show offline while peer is typing (chat; M2 01:17:16) | **Fixed (static)** | Header gives typing precedence over online/offline (`src/app/(app)/message/details.tsx:259-263,1311-1317`), and receipt logic treats typing/online as delivered (`:301-307`). WebSocket event timing still needs device testing. |
| C55 | Understandable sent/delivered/read ticks (chat; M2 01:17:16) | **Fixed (static)** | Status derives sending/sent/delivered/read/failed (`message/details.tsx:265-307`) and renders distinct tick states (`:1937-1960`). Confirm colors/icons under accessibility settings. |
| C56 | Chat call button dials registered phone (chat; M2 01:17:16) | **Not implemented** | The header button only shows `toast.info("Calling …")`; it does not resolve a phone or call `Linking.openURL('tel:…')` (`src/app/(app)/message/details.tsx:1321-1332`). |
| C57 | 90-day account-name lock (profile; M2 01:19:40+) | **Not implemented** | `useProfile` attempts a local timestamp check (`src/hooks/useProfile.ts:290-309`), but `authSlice.updateUserProfile` declares and then never assigns `lastNameChangeDate`, and `setAuthSuccess` never hydrates it (`src/features/auth/authSlice.ts:42-107,109-152`). No server lock contract exists. |
| C58 | Avatar updates home without restart (all profile owners; M2 01:20:57) | **Fixed (static)** | Profile updates Redux and secure stored user after successful KYC/profile mutation (`src/hooks/useProfile.ts:131-181,331-368`); home prefers `user.avatar` (`src/hooks/useHome.ts:165`). Recheck on both platforms with cache/restoration. |
| C59 | Sponsored listings obey active filters (search users; M2 01:23:16+) | **Still reproducible** | Sponsored data is fetched without filters and only favorite state is mapped (`src/hooks/useHome.ts:102-106,182-189`); it bypasses the main filter pipeline and is returned unchanged (`:454`). Backend relevance is also acknowledged as defective, so this is shared client/server work. |
| C60 | Rename provider Document Vault to My Portal (provider; M2 01:34:06) | **Still reproducible** | Service Provider menu still says `Document Vault` (`src/app/(app)/(tabs)/more.tsx:243-264`), and the inner component uses the same title (`src/components/porter/DocumentVaultList.tsx:41`). |
| C61 | Provider job search/filter crash (provider; M2 01:35:33+) | **Fixed (static)** | Current feed guards arrays, strings, and numeric comparisons in the filter pipeline (`src/components/home/ServiceProviderJobFeed.tsx:129-200`) and the extracted modal preserves state/location behavior (`:423-444`). Existing owner acceptance of the modal is historical evidence; this audit did not rerun a device crash test. |
| C62 | External message push notifications (all chat roles; M2 01:38:02) | **Requires clarification / deferred** | Meeting explicitly places external push in the next release. No push-token registration contract exists; current scope is in-app notifications. |

## 4. Cross-cutting defects found while tracing the meeting items

These are current product-integrity findings even where the meeting wording did not name the exact defect.

| Priority | Finding | Evidence and ownership |
|---|---|---|
| **P0** | Failed property deletion still hides the card and shows success | `handleDeleteProperty` catches the failure, then unconditionally adds the ID to `deletedIds` and toasts success (`src/app/(app)/property/listings.tsx:81-115`). Mobile-only control-flow bug; copy also contradicts the server’s soft-delete contract. |
| **P0** | Paid/credit boost can target another owner’s public listing | Public `/properties` is used as `myProperties` (`src/hooks/useBoostListing.ts:43-52`) and the first item is auto-selected (`:54-69`). Mobile integration bug; `/properties/me` already exists. |
| **P0** | Escrow state/payment protection is asserted without a transaction | Hardcoded payment routing and protection copy appear in `property/booking.tsx:322-369`, `profile/calendar.tsx:579-587`, and `EscrowDepositNoticeBanner.tsx:61-85`; no inspection-payment endpoint/mutation exists. Shared product/backend issue; suppress misleading claims until a contract exists. |
| **P0** | Chat review can report success without eligibility or persistence | `message/details.tsx:1131-1142` simulates a successful review for unresolved/demo targets. Mobile-only false-success path; reuse the existing eligibility pattern and never claim a write that did not happen. |
| **P0/P1** | Invalid property ID can display and transact against a different cached listing | `usePropertyDetails` falls back from requested property to `allProperties[0]` (`src/hooks/usePropertyDetails.ts:39-49`). Wrong-user/wrong-listing data risk; show an error/empty state instead. |
| **P0/P1** | Directory Chat treats profile ID as conversation ID | Agent and landlord cards route `id: item.id` directly (`src/app/(app)/directory/index.tsx:218-226,251-264`), while message details calls conversation endpoints. Agent profile already demonstrates the correct create-conversation-then-route pattern. |
| **P1** | My Listings fabricates Boosted state and cards are not navigable | Boost is inferred from ID parity (`src/app/(app)/property/listings.tsx:217-220,265-270`). `useListings.handlePropertyPress` exists (`src/hooks/useListings.ts:31-36`) but the screen never uses it. |
| **P1** | Job chat failure routes a fabricated conversation ID | `useJobDetails.handleChatWithClient` falls back to `chat_<jobId>` on missing response or error (`src/hooks/useJobDetails.ts:307-335`), which the chat screen treats as a real conversation. |
| **P1** | Tenant invitation links are locally fabricated | `useTenantInvitations` constructs `https://renta.ng/apply?invite=...`, shares it, and reports success without an API (`src/hooks/useTenantInvitations.ts:64-91`). No invitation endpoint exists. |
| **P1** | Several success controls are UI-only | Hire Agent, Agent Get Hired, and Provider Available for Hire only toast success (`src/app/(app)/(tabs)/more.tsx:76-88,156-165,243-250`); tenancy Edit, legal-document persistence, and Document Vault persistence are also placeholders. |

## 5. Prioritized remediation plan

### P0 — integrity, financial claims, wrong records, critical false success

1. Make My Listings delete success atomic: return on API error, hide/remove only after confirmed success, refetch, and replace “permanent/cannot be undone” with backend-approved soft-delete wording.
2. Change the boost selector source to `/properties/me`, remove auto-selection when the user must choose, and block checkout until explicit selection.
3. Remove or disable unbacked inspection escrow payment/protection/reservation claims until backend supplies an authoritative fee and transaction contract.
4. Remove chat’s simulated review success and require the same backend eligibility/write result used by `ReviewList`.
5. Remove `allProperties[0]` from property-details resolution and render a recoverable load/not-found state.
6. Create conversations before directory/job chat navigation; never pass profile/job-derived synthetic IDs to conversation endpoints.

### P1 — important broken journeys and contract mismatches

- Replace synthetic availability shading with range availability data; expose Postman’s multi-day batch-slot contract; repair the dead listing-workflow slot trigger.
- Resolve the hardcoded inspection fee only after defining its canonical server field; validate every property subtype from create → preview → detail.
- Complete advanced match-alert entitlements/filter-options and make edit atomic (current delete-then-create can lose the original alert).
- Fix landlord owner-scoped navigation and ensure sponsored results obey active filters.
- Persist/hydrate service-provider category and provide a real provider directory/search contract.
- Add proposal detail use and attachment contract/viewer; define tenant pending-application cancellation and invitation-token APIs.
- Persist or remove calendar “Delete”; fix counterpart labeling; implement chat media viewer and phone dialing.
- Align own-jobs search and broader deletion/archive only after backend lifecycle approval.
- Remove fabricated Boosted badges and UI-only success controls, or connect each to an explicit contract.

### P2 — approved enhancements and non-blocking UX

- Category-aware discovery fields and coverage-area display after schemas exist.
- Provider “Document Vault” terminology change to “My Portal.”
- Inspection popup sizing after a reproducible device case.
- Low-slot notifications, long-duration boost products, referral points, and push notifications after product/backend approval.
- Keep accepted 20-item limits and rejected photo enlargement out of remediation unless requirements change.

## 6. One controlled first remediation recommendation

**First task for owner approval: correct `handleDeleteProperty` in `src/app/(app)/property/listings.tsx`.**

This is the smallest high-value fix: keep the current confirmation UI, but only update `deletedIds`, selection state, and success feedback after `deletePropertyApi(...).unwrap()` returns confirmed success; on error, show only the error and leave the listing visible. At the same time, replace the permanent-deletion promise with wording approved for the documented soft-delete behavior. Add a focused static/regression assertion for success and failure paths. Do not change the API service or backend record semantics.

Required manual verification after approval: Android and iOS, one successful delete and one forced network/backend failure; confirm no false success, no hidden card after failure, selection remains coherent, and a successful soft-deleted listing disappears only after server confirmation/refetch.

## 7. Validation performed

| Check | Result |
|---|---|
| `npx tsc --noEmit` | **PASS** |
| `node scripts/test_property_price_breakdown.mjs` | **PASS — 12/12** |
| `node scripts/test_property_specs_row.mjs` | **PASS — 11/11** |
| `node scripts/test_remediation_defects.mjs` | **PASS — 15/15** |
| Targeted ESLint on eight audited high-risk files | **FAIL — 1 existing error, 3 warnings**: `MatchAlertModal.tsx:109` violates `react-hooks/set-state-in-effect`; warnings are its missing effect dependencies plus unused values in `directory/index.tsx:50` and `useBoostListing.ts:43`. No source was changed. |
| Postman `JSON.parse` | **PASS** |
| Client matrix ID/reconciliation check | **PASS — C01 through C62 exactly once** |
| Coverage arithmetic | **PASS — 137/137 accounted for** |
| `git diff --check` | **PASS** |

The remediation suite’s passing DEF-02 assertions describe the older Published/Unpublished implementation and missing publish contract; they do not prove that those tabs exist now. Current source correctly removed that UI, so the suite is useful historical regression evidence but is stale for the accepted My Listings presentation.

## 8. Audit limitations

- “Fixed” above means source evidence, not a new physical-device or live-backend result.
- No OTP, wallet, Paystack, boost-credit, delete, review, inspection, or other mutation was sent.
- Stored Postman response examples are documentation artifacts, not proof of current backend behavior.
- Payment, deletion retention, name-lock policy, directory roles, provider discovery, multi-unit inventory, and notification scheduling require backend/product confirmation.
- Publish/unpublish and Validate Availability remain intentionally absent from My Listings and are not remediation recommendations.
