# RENTA MOBILE — CLIENT-R01 IMPLEMENTATION REPORT
## Listing Data Integrity, Ratings Accuracy & Service Provider Identity

**Date:** November 22, 2026  
**Repository:** `/Users/macbook/devs/RENTA-MOBILE-APP`  
**Phase:** Client-R01 (`M-03`, `M-04`, `M-09`, `M-10` implementation; `M-11` investigation only)  
**Acceptance Status:** **ACCEPTED — OWNER DEVICE QA PASSED (10/10)** *(with minor QA-09 chat header `userName` fix applied and verified)*

---

## 1. Git Safety Record (Read-Only Inspection Only)

No Git mutation commands (`add`, `commit`, `reset`, `revert`, `restore`, `checkout`, `switch`, `stash`, `clean`, `pull`, `fetch`, `push`, `merge`, `rebase`, `cherry-pick`, `tag`) were executed. All changes remain unstaged and uncommitted.

### Initial Snapshot (Before Client-R01)
- **Branch:** `devs`
- **HEAD:** `b8acf7f378a23b2df7ad368ae349e1e53fd35a1b`
- **Staged changes:** None
- **Unstaged changes (preserved):** `M TapRent.postman_collection.json`
- **Untracked files:** None

### Final Snapshot (After Client-R01)
- **Branch:** `devs` (unchanged)
- **HEAD:** `b8acf7f378a23b2df7ad368ae349e1e53fd35a1b` (unchanged)
- **Staged changes:** None
- **Unstaged modified files (10 Client-R01 + 1 pre-existing):**
  - `M TapRent.postman_collection.json` *(pre-existing, untouched)*
  - `M src/app/(app)/directory/agent/[id].tsx`
  - `M src/app/(app)/directory/service-provider/[id].tsx`
  - `M src/components/directory/DirectoryAgentCard.tsx`
  - `M src/components/directory/DirectoryListContent.tsx`
  - `M src/components/directory/DirectoryServiceProviderCard.tsx`
  - `M src/components/listing/step-one-location-form.tsx`
  - `M src/hooks/useCreateListing.ts`
  - `M src/hooks/useDirectories.ts`
  - `M src/hooks/useDirectoryScreen.ts`
  - `M src/hooks/useServiceRequest.ts`
- **Untracked new files:**
  - `?? src/utils/listingSubtypes.ts`
  - `?? scripts/test_client_r01.mjs`
  - `?? CLIENT-R01-Implementation-Report.md`

### Source Document & Evidence Gap Disclosure
- `ANTIGRAVITY_MASTER_TASKS.md` does not exist at the repository root; the workspace contains `RENTA_ANTIGRAVITY_MASTER_TASKS.md` (50,867 bytes).
- Backend source code is not present in this workspace; backend contracts were verified from `TapRent.postman_collection.json`.
- REM-03 ticket workflows, SP-007 public directory API invention, and Legal Practitioner Admin workflows were strictly excluded and untouched.

---

## 2. Contract & Root-Cause Evidence + Minimal Fixes

### M-03 — Listing Category Reset (`Hotel / Entertainment` → `Retail Shop`)
- **Confirmed Root Cause (Dual Defect in Create & Edit):**
  1. In `src/components/listing/step-one-location-form.tsx:112-120`, selecting `"Hospitality / Hotel Facility"` (or `"Event Center / Hall"`, `"Restaurant & Bar Space"`, etc.) called `setCategory(...)` only, without syncing `commercialType` or `subtype`. Consequently, `useCreateListing.ts:340` kept `commercialType` at its initial default `"retail_shop"` during **create** (`POST /properties`).
  2. In `src/hooks/useCreateListing.ts:383-488`, **edit mode hydration** never populated `commercialType`, `officeType`, or `warehouseType` from `propertyToEdit.details`, causing `PATCH /properties/:id` (`line 1134`) to silently overwrite `commercial_type` back to `"retail_shop"`.
- **Minimal Client Fix:**
  - Added pure bidirectional mapping helper [src/utils/listingSubtypes.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/utils/listingSubtypes.ts) mapping UI subtype labels ↔ exact backend enums (`hotel_hospitality`, `event_center`, `restaurant_bar`, `retail_shop`, etc.) while **preserving any unknown/custom backend enum verbatim** without silent fallback to `retail_shop`.
  - Updated [src/hooks/useCreateListing.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useCreateListing.ts) to hydrate `commercialType`, `officeType`, `warehouseType`, `zoning`, and display `category` from `propertyToEdit.details` in edit mode, sync `handleSelectCategory` to the exact backend enum during creation/editing, and serialize `resolveBackendSubtype("commercial", category) || commercialType || subtype || "retail_shop"`.
  - Updated [src/components/listing/step-one-location-form.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/listing/step-one-location-form.tsx) to include unknown backend categories safely in the rendered chip list without overwriting them.

### M-04 — Incorrect Five-Star & Fabricated 4.9 Ratings
- **Confirmed Root Cause (Client Fallbacks + Backend Default `rating: 5` When `total_reviews: 0`):**
  1. Hardcoded `|| 5.0` fallbacks in `directory/agent/[id].tsx:44,54`, `DirectoryAgentCard.tsx:36`, and `useDirectories.ts:155,182`.
  2. Hardcoded `: 4.9` fallback in `directory/service-provider/[id].tsx:68`.
  3. Postman `GET /service-providers/{{artisan_user_id}}` confirms the backend can return `"rating": 5, "total_reviews": 0` for unrated providers.
- **Minimal Client Fix:**
  - Removed all hardcoded `5.0` and `4.9` fallbacks across [directory/agent/[id].tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/directory/agent/[id].tsx), [DirectoryAgentCard.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/directory/DirectoryAgentCard.tsx), [directory/service-provider/[id].tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/directory/service-provider/[id].tsx), [DirectoryServiceProviderCard.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/directory/DirectoryServiceProviderCard.tsx), and [useDirectories.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useDirectories.ts).
  - Enforced zero-review neutrality: when `total_reviews === 0` or `rating <= 0`/missing, ratings resolve to `null` and display **`Not rated yet`** with a neutral star icon.

### M-09 — Duplicate Service Provider Identity
- **Confirmed Root Cause (Category 3 & 4 — Frontend List Self-Duplication via `profile.id` vs `user_id` Mismatch):**
  - Postman `GET /service-providers` returns both `id` (Service Provider **profile** UUID, e.g. `624ca6ec-...`) and `user_id` (**user** UUID, e.g. `01a0832e-...`).
  - `src/hooks/useDirectories.ts:148-196` indexed `apiSpList` only by `item.id` (discarding `item.user_id`), then checked `seenIds.has(currentUser.id)` (the user UUID). Because `profile.id !== user.id`, the current Service Provider user was always prepended a second time.
- **Minimal Client Fix:**
  - Updated [src/hooks/useDirectories.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useDirectories.ts) to preserve `user_id` on `PublicServiceProviderProfile`, track both `seenIds` (profile & canonical IDs) and `seenUserIds`, and check both `myUserId` and `myProfileId` before prepending the current user's profile. Unrelated backend accounts are never deleted or masked.

### M-10 — Direct Artisan Service Request Failure
- **Confirmed Root Cause (Profile UUID Sent as `recipient_id` to `POST /conversations`):**
  1. `DirectoryListContent.tsx:158` passed `item.id` (the Service Provider **profile** UUID) to `onRequestService`, which `useDirectoryScreen.ts:88` sent directly as `recipient_id` in `POST /conversations`, failing backend user lookup with `"Failed to submit service request."`.
  2. `directory/service-provider/[id].tsx:86` passed `providerId` (route param) without `recipientId: providerData?.user_id`, and `useServiceRequest.ts:113` prioritized `params.providerId` ahead of `params.recipientId`.
- **Minimal Client Fix:**
  - [DirectoryListContent.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/directory/DirectoryListContent.tsx): passes `item.user_id || ''` to `onRequestService`.
  - [useDirectoryScreen.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useDirectoryScreen.ts): validates non-empty `user_id` before opening the modal, passes `id: sp.user_id || sp.id` and `userId: sp.user_id || ''` on profile navigation, keeps modal input intact on error, and surfaces `err?.data?.error || err?.data?.message || err?.message`.
  - [directory/service-provider/[id].tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/directory/service-provider/[id].tsx): resolves `recipientUserId = providerData?.user_id || params.userId` and forwards `recipientId: recipientUserId` to `service-request.tsx`.
  - [useServiceRequest.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useServiceRequest.ts): prioritizes `params.recipientId` (user UUID) strictly ahead of `params.providerId`, preserving all user form input on error.

---

## 3. M-11 Investigation Findings (INVESTIGATION ONLY — NO FIXES IMPLEMENTED)

Direct inspection of `src/app/(app)/profile/jobs.tsx` and `TapRent.postman_collection.json` identified a **mixed mobile + backend defect** across 4 findings:

1. **`"All"` Tab Omits Received Direct Requests (Mobile Defect):**
   - `jobs.tsx:645-663` renders `receivedRequests` (`context_type === 'service_request'` conversations from `GET /conversations`) **only** when `activeTab === 'received'`. When `activeTab === 'all'`, it renders only `filteredProposals` (`GET /service-provider/applications`), displaying `"No Proposals Found"` even when received requests exist.
2. **Invalid Participant Lookup & Fabricated Fallback ID (Mobile Defect):**
   - `jobs.tsx:108-112` searches `c.participants?.find((p: any) => p.id !== user?.id)`. In Postman `GET /conversations`, participants use **`p.user_id`** and **`p.profile.full_name`** (not `p.id` or `p.name`), causing `recipientId` to fall back to a fabricated **`usr_${c.id}`**.
3. **Accept / Decline Calls Wrong Endpoint With Fabricated ID & Ephemeral State (Mixed Mobile + Backend Gap):**
   - `jobs.tsx:338-368` (`handleAcceptReceivedRequest` / `handleRejectReceivedRequest`) calls `POST /conversations` with `recipient_id: req.recipientId` (often fabricated `usr_${c.id}`) and stores the status only in local React `useState` (`requestStatuses`), which resets on screen reload.
   - In Postman, `POST /jobs/:id/applications/:appId/accept` and `/reject` are **Job Owner only** for formal job applications; **no backend status-transition endpoint exists** for an artisan to accept/decline a direct `service_request` conversation.
4. **Domain Conflation (Design/Contract Clarification Needed):**
   - `"My Proposals"` mixes two separate workflows: (a) formal proposals submitted by an artisan (`GET /service-provider/applications`, where the *client* accepts/rejects) and (b) direct service requests received via chat (`context_type === 'service_request'`).

**Scoped Remediation Recommendation (Deferred to Next Phase):**
- **Mobile:** Fix participant resolution to use `p.user_id` / `p.profile.full_name` (removing fabricated `usr_${c.id}`), include `receivedRequests` in the `"All"` tab (or label tabs distinctly as `"My Bids"` vs `"Direct Requests"`), and send replies via `POST /conversations/:conversationId/messages` instead of `POST /conversations`.
- **Backend (if persistent Accept/Decline status is required):** Confirm whether a dedicated endpoint (e.g. `POST /service-requests/:id/accept|decline`) will be provided, or if direct service requests remain chat-only threads.

---

## 4. Automated Verification Results

| Command | Exit Code | Result |
|---|---:|---|
| `npx tsc --noEmit --incremental false` | `0` | **PASS** (0 TypeScript errors) |
| `node scripts/test_client_r01.mjs` | `0` | **PASS** (15 passed, 0 failed — M-03, M-04, M-09, M-10) |
| `node scripts/test_phase2_client_fixes.mjs` | `0` | **PASS** (10 passed, 0 failed — existing regressions) |
| `git diff --check` | `0` | **PASS** (0 whitespace/conflict issues) |

---

## 5. Manual QA Checklist (For Project Owner Execution)

| # | Test Group | Verification Steps | Result |
|---:|---|---|---|
| **1** | **Hotel listing category survives save/reload** | Create a Commercial listing choosing `"Hospitality / Hotel Facility"`, publish, reload My Listings, open Edit, save without changing type, reload and verify it remains Hotel/Hospitality (never Retail Shop). | `PASS` |
| **2** | **Entertainment / Event Center category survives save/reload** | Create/edit a Commercial listing with `"Event Center / Hall"` or `"Restaurant & Bar Space"`, save, reload, reopen Edit, save again, and confirm category persists. | `PASS` |
| **3** | **Retail Shop remains unchanged** | Create/edit a `"Commercial Retail Shop"` listing and confirm it saves and reloads as Retail Shop cleanly. | `PASS` |
| **4** | **Unrated property/provider shows no fabricated rating** | Open an Agent and a Service Provider with 0 reviews in Directory and Profile detail; verify neutral `"Not rated yet"` is shown (no `5.0` or `4.9`). | `PASS` |
| **5** | **Rated profile displays correct backend rating** | Open a reviewed Agent/Service Provider (e.g. 4.0 average) and verify the real backend average displays accurately. | `PASS` |
| **6** | **Service Provider registration/profile does not duplicate** | Log in as an approved Service Provider, open Directory → Service Providers, and verify your account appears once (no duplicate card). | `PASS` |
| **7** | **Role switching does not create another provider profile** | Switch role away from Service Provider and back, refresh Directory, and verify no duplicate Service Provider entry appears. | `PASS` |
| **8** | **Direct service request reaches intended provider** | From Directory card AND from Provider Profile detail, tap `"Request Service"`, fill in details, submit, and confirm backend creates conversation with the artisan's real user account and opens chat. | `PASS` |
| **9** | **Failed request preserves inputs and allows retry** | Simulate a failed request (e.g. offline/network error) and verify typed title/description/address remain preserved with an actionable error message for retry. *(Owner noted chat header showed trade label instead of provider name on redirect — fixed in `useServiceRequest.ts` to pass `params.providerName` / API `recipient.full_name`.)* | `PASS (fixed header name)` |
| **10** | **Existing listing, reviews & Service Provider journeys intact** | Verify inspection slot booking, property reviews, and job feed navigation continue working without regression. | `PASS` |

---

## 6. Outstanding Backend Questions

1. **M-04 (Default Backend `rating: 5` on Zero Reviews):** Postman `GET /service-providers/:id` returns `"rating": 5, "total_reviews": 0`. Mobile now guards on `total_reviews > 0`, but can backend return `rating: 0` or `null` when `total_reviews === 0`?
2. **M-09 (Backend Duplicate Check):** If two distinct backend rows exist for the same user in `GET /service-providers` with different `user_id`s, confirm whether there are duplicate test user accounts in the staging database.
3. **M-11 (Direct Service Request Accept/Decline):** Should direct `service_request` conversations have a dedicated backend accept/decline status endpoint, or should artisans respond purely via chat messages?

---

## 7. Acceptance Recommendation

- **Automated Checks:** All static, TypeScript, focused Client-R01 (15/15), and regression (10/10) checks passed with exit code `0`.
- **Owner Manual QA:** **10/10 Test Groups PASSED** on physical device. The single observation on QA-09 (`useServiceRequest.ts` passing `tradeLabel` as `userName` when redirecting to chat) has been resolved to pass the provider's actual name (`params.providerName` / API `recipient.full_name`).
- **Final Status:** **CLIENT-R01 ACCEPTED.** All changes remain unstaged and uncommitted per Git safety rules.

