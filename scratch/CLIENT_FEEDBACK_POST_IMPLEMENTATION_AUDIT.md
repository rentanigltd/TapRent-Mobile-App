# RENTA — POST-IMPLEMENTATION CLIENT FEEDBACK VERIFICATION AUDIT
**Document Version:** 1.0  
**Audit Date:** October 3, 2026  
**Auditor:** Antigravity AI Pair Programmer  
**Target Repository:** `c:\apps\RENTA-MOBILE-APP` (Branch `devs`)  
**Scope:** Client Testing Remarks & Tasks Remaining (APK 1 & APK 2 Milestone documented in `chat.md` lines 140–223)

---

## 1. Executive Summary

This verification audit strictly evaluates the implementation of client feedback from APK 1 & 2 testing across the mobile codebase against the authoritative backend contract in `Renta.postman_collection (2).json`, active mobile source code, and client requirements in `chat.md`.

No application source code was modified during this audit.

### Audit Result Breakdown (32 Detailed Requirements):
- **PASS:** 15
- **FAIL:** 7
- **PENDING:** 1
- **BACKEND BLOCKED:** 5 (Directly evaluated as blocked; 3 additional FAIL items are also blocked by missing backend contracts, yielding 8 total backend blockers)
- **CLARIFICATION REQUIRED:** 3
- **N/A:** 1
- **TOTAL AUDITED ITEMS:** 32

---

## 2. Detailed Verification Matrix

| # | Requirement | Source | Current Implementation | API/Endpoint | Postman Evidence | Backend Persistence | Status | Evidence / Issues Discovered |
|---|---|---|---|---|---|---|---|---|
| 1 | Match Alert "Upgrade Now" navigation & monetization | `chat.md:144` | Routes to `/profile/premium?serviceCode=match_alerts` | `GET /billing/catalog`, `POST /billing/checkout` | Confirmed: `pln_ma_monthly_01` (₦2,000) | Server-authoritative Paystack checkout | **PASS** | Correctly initiates checkout for Match Alerts. |
| 2 | Homepage "Category" dropdown filter (listed categories only) | `chat.md:145` | Dedicated modal in `FilterChips.tsx` with 9 listed categories | Client-side filter | N/A (Client Filter) | In-memory search state | **PASS** | Replaced Beds with listed category modal. |
| 3 | Host avatar displayed on property cards & details | `chat.md:149` | Profile avatar & name rendered in `PropertyCard` & `details.tsx` | `GET /properties` | Confirmed: `agent_contact` / `owner` | Server-persisted image URL | **PASS** | Host avatar correctly visible to tenants. |
| 4 | Free Match Alert limit feedback & upgrade modal | `chat.md:150` | Catches 403 / limit error and presents Upgrade modal | `POST /tenant/match-alerts` | Confirmed: `freemium_rules.free_alerts_limit: 1` | Enforced by backend | **PASS** | Handles limit reached and routes to upgrade. |
| 5 | Accepted Personal Identification Documents (4 types) | `chat.md:151` | Dropdown in `government-id-step.tsx` lists NIN, Passport, Driver's License, Voter's Card | `PATCH /user/profile` | Comment: `nin, bvn, international_passport, driver_license` | Server KYC update | **CLARIFICATION REQUIRED** | Mobile submits `voter_card`; Postman enum documentation does not mention `voter_card`. |
| 6 | Keyboard avoidance on inputs (Match Alert, Service Request, Portal) | `chat.md:152` | `<KeyboardAvoidingView>` and `keyboardShouldPersistTaps="handled"` added | Native UI | N/A | N/A | **PASS** | Screen shifts up; inputs remain accessible when keyboard opens. |
| 7 | Standard Nigerian State & LGA pickers | `chat.md:153, 212` | `<LocationPicker />` integrated in SP Job Feed, verification, listings | `locationApi.ts` | N/A (Standard LGA list) | Validated geographic strings | **PASS** | Replaced crash-prone free text with standard picker. |
| 8 | Document Vault restricted to received docs; Generator restricted | `chat.md:154-155` | More menu routes Tenants/SPs to `/profile/porter?tab=documents` | None | Missing: No Document Vault API | None (Hardcoded demo files) | **BACKEND BLOCKED** | Menu routes isolated, but Document Vault backend does not exist. Direct navigation to `/profile/portal` lacks role guard. |
| 9 | Remove Service Request from Tenant menu | `chat.md:156` | Removed from Tenant `roleItems` in `more.tsx` | Navigation | N/A | N/A | **PASS** | Accessible via My Portal tickets only. |
| 10 | Inspection lifecycle (Reschedule, Cancel, Inventory Log, Rating) | `chat.md:157, 180` | `useCalendar.ts` injects demo inspections; Reschedule & Inventory stored in local React state | `POST /inspections/:id/cancel`, `PATCH /inspections/:id/status` | `cancel` and `status` exist; Reschedule & Inventory do NOT exist | Status/Cancel persist for real records; Reschedule/Inventory lost | **FAIL** | Fabricates `INITIAL_DEMO_INSPECTIONS`. Reschedule & 1-10 inventory logs are fake local React state. |
| 11 | Inspection booking caution triangle button | `chat.md:158` | Made pressable in `booking.tsx`; opens Safety Terms modal | Native UI | N/A | N/A | **PASS** | Opens modal with safety advice; clean dismiss. |
| 12 | Single Monthly Subscription ("PREMIUM ACCESS" / "PRIME ACCESS") | `chat.md:161` | Not implemented | Missing | Missing: Not in Postman catalog | None | **BACKEND BLOCKED** | Backend catalog has no unified Prime/Premium access plan. |
| 13 | Role-specific subscriptions catalog | `chat.md:162-169` | `usePremium.ts` loads catalog for `job_plug`, `match_alerts`, `legal_docs`, `listing_boost` | `GET /billing/catalog` | Confirmed for 4 services | Real Paystack plans | **PASS** | Dynamic catalog works for existing monetized services. |
| 14 | My Portal: Occupied vs. Vacant property filter | `chat.md:173` | Toggle pills in `porter.tsx` | Missing | Missing: No Occupied/Vacant property API | Hardcoded local arrays | **BACKEND BLOCKED** | Renders static `vacantProperties` array; backend has no occupancy status query. |
| 15 | Add Tenant / Search tenant by phone or Renta ID | `chat.md:173-176` | Modal in `porter.tsx` creates local synthetic roster entry | Missing | Missing: No endpoint to search or invite by phone/ID | Local React state only (`setTenantRoster`) | **FAIL** | Fake persistence; resets on screen reload; no backend invite API. |
| 16 | Tenant Active Lease: Receive, Accept, Decline invitation | `chat.md:175` | `TenantLeaseCard.tsx` has hardcoded `inv-101` state; Accept/Decline updates local state | Missing | Missing: No tenant invitation endpoints | Local React state only | **FAIL** | 100% synthetic client state; landlord never receives acceptance; server tenancy untouched. |
| 17 | Phone number as primary unique user identifier | `chat.md:176` | Phone displayed in UI | Architecture | Postman uses UUIDs (`id`) | Backend database primary keys | **CLARIFICATION REQUIRED** | Backend uses UUIDs. Searching users by phone requires a dedicated endpoint. |
| 18 | Ticket Review: Hide "New Issue" for Landlords & Agents | `chat.md:178, 191` | `canCreate` hides buttons in `PorterTicketsList.tsx` | `GET /conversations`, `POST /conversations/:id/messages` | Confirmed | Chat messages persist on server | **PASS** | Buttons hidden in UI. Direct navigation to `/profile/service-request` lacks backend role block. |
| 19 | Tailored Legal Document Generator (7 templates) | `chat.md:181-189` | Forms in `portal.tsx` render tailored fields; Generate calls `setTimeout(..., 900)` | Missing | Missing: No legal doc generation API | None | **FAIL** | Form UI exists, but generation is simulated via `setTimeout`; no document compiled or saved. |
| 20 | Faded green background for profile section in Menu | `chat.md:196` | `styles.profileCard` in `more.tsx` styled with `#F0FDF4` | Native styling | N/A | N/A | **PASS** | Correctly scoped to top profile card on More tab. |
| 21 | Directory Gating behind Job-Plug Pass / Proposals | `chat.md:197` | Gating modal in `directory/index.tsx`; sends request via `setTimeout(..., 600)` | `GET /billing/entitlements` (not wired) | Entitlement exists | None | **FAIL** | Gating uses hardcoded `useState(false)` rather than server query; request submission is simulated with `setTimeout`. |
| 22 | 90-Day Name Change restriction | `chat.md:198` | Checked in `useProfile.ts`; `lastNameChangeDate` stored in SecureStore | `PATCH /user/profile` | `PATCH /user/profile` lacks `full_name` & `last_name_change_date` | Client-only persistence | **BACKEND BLOCKED** | Server does not store date or enforce rule; resets on logout/reinstall. |
| 23 | Separate Agency Fee & Legal Fee; add Utility / Levy Cost | `chat.md:201` | Fields in `step-two-features-form.tsx`; display in `details.tsx` | `POST /properties` | Schema has percentages; lacks `utility_cost` | Fields omitted from payload; details uses hardcoded string fallbacks | **FAIL** | UI inputs not sent in API payload; `details.tsx` displays hardcoded string defaults (`₦30,000`, `₦15,000`). |
| 24 | Amenities & Filter Parity (State, LGA, Furnished, Fenced) | `chat.md:202-205` | `AMENITIES_OPTIONS` in `FilterModal.tsx` has Pool, Gym, Kitchen; State/LGA on interface | Client filter on `GET /properties` | Postman has `is_furnished`, `is_fenced`, `has_parking` | In-memory filter | **FAIL** | State/LGA pickers completely missing from FilterModal UI; Furnished and Fenced missing from amenities list. |
| 25 | Listing Preview screen | `chat.md:206` | Preview step transfers fields before posting | Client state | N/A | N/A | **PASS** | Preview displays input fields before submission. |
| 26 | Remove duplicate top search bar for Service Providers | `chat.md:211` | Top search bar in `HomeHeader.tsx` hidden for SPs | Native UI | N/A | N/A | **PASS** | SP homepage displays only the primary job feed search bar. |
| 27 | Service Provider State/LGA feed filter crash fix | `chat.md:212` | Replaced free text with `<LocationPicker />` in `ServiceProviderJobFeed.tsx` | Client filter on `GET /jobs` | Confirmed | In-memory filter | **PASS** | Crash on typing State eliminated. |
| 28 | Service Provider profile persistence (`PUT /service-provider/profile`) | `chat.md:213` | Saves business name, category, subcategories, experience, certifications | `PUT /service-provider/profile` | Confirmed in Postman | Persisted in backend DB | **PASS** | Real PUT mutation sent and persisted. |
| 29 | Service Provider Job Alerts configuration & matching | `chat.md:214` | Informational modal in `more.tsx`; local modal in `ServiceProviderJobFeed.tsx` calls `modal.success` | Missing | Missing: Zero SP Job Alert endpoints in Postman | None | **PENDING** | Only informational/local modal; no backend alert configuration or push notification engine. |
| 30 | Service Provider Document Vault read-only | `chat.md:215` | Routes to `/profile/porter?tab=documents` | None | Missing: No Document Vault API | None | **BACKEND BLOCKED** | Routed to vault tab, but vault API does not exist. |
| 31 | Boost My Profile feasibility inquiry | `chat.md:216` | Not implemented | Missing | Missing | None | **CLARIFICATION REQUIRED** | Feasibility inquiry; requires product/commercial confirmation before implementation. |
| 32 | Future Scope: Land listings, House sales, Interactive Map, Corporate Accounts | `chat.md:218-223` | Excluded from current release | Roadmap | N/A | N/A | **N/A** | Explicitly future roadmap items. |

---

## 3. Critical Findings

### A. Genuine PASS (Verified End-to-End against Real Backend)
1. **Match Alert "Upgrade Now" Flow:** Correctly routes to `/profile/premium?serviceCode=match_alerts` and initializes a real Paystack checkout transaction (`POST /billing/checkout`) using plan `pln_ma_monthly_01`.
2. **Service Provider Profile Persistence:** Saves business name, trade category, experience, certifications, and service radius directly via `PUT /service-provider/profile`, matching the Postman schema.
3. **Service Provider Homepage Crash Fix & Search Deduplication:** Replaced free-text typing with `<LocationPicker />` eliminating the LGA crash, and removed the duplicate top search bar in `HomeHeader.tsx`.
4. **Tenant Menu Clean-up:** Removed "Service Requests" from Tenant menu; ticket creation accessed through Portal tickets.
5. **Inspection Caution Modal:** Caution triangle in `booking.tsx` is pressable, opens safety advice, and dismisses cleanly without touch-blocking overlays.
6. **Menu Card Styling:** Scoped `#F0FDF4` faded green styling to the user profile card on the More tab.
7. **Form Keyboard Avoidance:** `KeyboardAvoidingView` and `keyboardShouldPersistTaps="handled"` ensure submit buttons and inputs are not obscured.

---

### B. UI-Only / Incomplete Implementations
1. **Filter Modal Location Pickers Completely Missing (`FilterModal.tsx`):** While `state` and `lga` were added to the `FilterState` TypeScript interface and `useHome.ts` filter predicate, **NO UI elements (pickers, dropdowns, or text inputs) were added to the JSX in `FilterModal.tsx`**. Users have no way to select a State or LGA from the Filter modal.
2. **Missing Core Amenities in FilterModal (`FilterModal.tsx`):** `AMENITIES_OPTIONS` added Swimming Pool, Gym, and Fitted Kitchen, but **omitted Furnished Apartment and Fenced Compound**, which were explicitly requested in `chat.md` (lines 24, 98, 100).
3. **Directory Gating Local State Disconnect (`directory/index.tsx`):** The gating modal uses a hardcoded local `useState(false)` (`jobPlugPassActive`) rather than reading authoritative user entitlements from `useGetEntitlementsQuery()`. Even if an artisan purchases a pass, the screen continues to treat them as unsubscribed.
4. **Service Request Direct Route Vulnerability:** While the "New Issue" button was hidden in `PorterTicketsList.tsx`, a Landlord or Agent who navigates directly to `/(app)/profile/service-request` can still send a service request message if recipient parameters are passed.

---

### C. Backend Blocked (Missing Backend Contracts in Postman)
1. **Legal Document Generation API:** There is NO endpoint in `Renta.postman_collection (2).json` for generating, rendering, compiling, or storing legal documents (e.g. `POST /legal-documents` or `POST /documents/generate`).
2. **Document Vault API:** There is NO endpoint for retrieving, uploading, or organizing received documents in a Document Vault (e.g. `GET /documents/vault`).
3. **Tenant Invitation & Search API:** There is NO endpoint in Postman allowing a Landlord or Agent to search users by phone number or send a lease invitation (Postman only has `POST /properties/:id/apply` from tenant and `POST /landlord/properties/:id/tenants/assign` for offline entry).
4. **Tenant Invitation Acceptance API:** There is NO endpoint for tenants to list received invitations (`GET /tenant/invitations`) or accept/decline them (`POST /tenant/invitations/:id/accept`).
5. **Service Provider Job Alerts Engine:** Postman only supports Tenant match alerts (`/tenant/match-alerts`). There are ZERO endpoints for Service Provider job alerts based on trade, state, LGA, and budget.
6. **Inspection Reschedule & Inventory Checklist API:** Postman only supports `POST /inspections/:id/cancel` and `PATCH /inspections/:id/status` (`status: completed`). There is NO endpoint to reschedule an inspection, and NO endpoint to store move-in/move-out inventory checklists, condition ratings (1–10), or damage logs.
7. **Unified Prime / Premium Access Subscription:** `chat.md` requested a single monthly plan for full app access. Postman's billing catalog contains no such service or plan.
8. **90-Day Name Change Backend Enforcement:** `PATCH /user/profile` does not accept `full_name` or `last_name_change_date`.

---

### D. Fake / Demo Functionality Discovered in Codebase

| File | Lines | Pattern | Details |
|---|---|---|---|
| `src/hooks/useCalendar.ts` | 90–130, 246 | `INITIAL_DEMO_INSPECTIONS` | When backend `useGetInspectionsQuery` returns an empty array, fake synthetic inspection records (`insp-demo-1`, `insp-demo-2`) are injected into the calendar. |
| `src/hooks/useCalendar.ts` | 350–356 | Local state reschedule | `handleRescheduleInspection` only updates `rescheduledMap` local React state; calls NO backend API. |
| `src/hooks/useCalendar.ts` | 384–406 | Local inventory log | `handleCompleteInventoryLog` sets `completedMap[id] = checklist` locally; backend only receives `{ status: 'completed' }` and drops inventory/rating data. |
| `src/app/(app)/profile/portal.tsx` | 170–183 | `setTimeout(..., 900)` | Document generation is completely simulated with a 900ms timer; NO server compilation or document persistence occurs. |
| `src/app/(app)/profile/porter.tsx` | 52–75 | Hardcoded tenant roster | Initialized with fake tenants: "Michael Obi" (`ros-1`) and "Amina Yusuf" (`ros-2`). |
| `src/app/(app)/profile/porter.tsx` | 77–92 | Hardcoded vacant properties | Initialized with fake properties: "Penthouse Suite, Bourdillon Ikoyi" (`vac-1`) and "Modern 2-Bedroom Studio" (`vac-2`). |
| `src/app/(app)/profile/porter.tsx` | 94–116 | Fake Add Tenant | `handleAddTenantSubmit` creates an in-memory object (`ros-${Date.now()}`) and prepends it to local state; NO API call is made. |
| `src/components/porter/TenantLeaseCard.tsx` | 24–40 | Fake invitation state | Hardcoded initial state: "Chief Babatunde Alabi" (`inv-101`). |
| `src/components/porter/TenantLeaseCard.tsx` | 86–107 | Fake Accept/Decline | Accept and Decline handlers only toggle local component `invitation.status`; NO server tenancy update occurs. |
| `src/app/(app)/directory/index.tsx` | 78–92 | `setTimeout(..., 600)` | Direct artisan service request submission simulated via 600ms timer and local AsyncStorage update; NO backend request dispatched. |
| `src/components/home/ServiceProviderJobFeed.tsx` | 152–158 | Local alert modal | `handleSaveJobAlert` merely triggers `modal.success` and closes modal; NO API payload is sent. |
| `src/app/(app)/property/details.tsx` | 158–180 | Hardcoded fallback strings | Financial breakdown falls back to hardcoded string values: `₦50,000` (Caution), `₦30,000` (Legal Fee), `₦30,000` (Agency Fee), `₦15,000` (Utility / Levy), `₦20,000` (Service Charge). |
| `src/hooks/useCreateListing.ts` | 170–210 | Omitted payload fields | `agencyFee`, `legalFee`, and `utilityCost` inputs from Step 2 form are completely dropped before sending `POST /properties` payload. |

---

### E. Product Clarification Required
1. **Voter's Card Support in KYC:** The client requested Voter's Card as one of four accepted IDs. Postman's `PATCH /user/profile` documentation comments: `// bvn, nin, international_passport, driver_license`. Backend team must confirm if `voter_card` is supported in the backend schema validator.
2. **Phone Number as Primary Identifier vs. Search Parameter:** `chat.md` notes adopting phone number as unique identifier. Clarification is needed: Does the client mean a search filter endpoint (`GET /users/search?phone=...`) to find tenants for lease invitations, or an architectural replacement of UUID user IDs?
3. **"Boost My Profile" for Artisans & Agents:** Described in `chat.md` as an inquiry ("is it feasible to add a means for those two user accounts to promote their profiles?"). Requires commercial confirmation of pricing, duration, and search ranking algorithm before implementation.
4. **Corporate KYC / CAC Verification:** `chat.md` (line 92) requested separate KYC for corporate agent accounts (CAC Certificate, Status Report, TIN, Business Address). Requires backend confirmation whether `PATCH /user/profile` or a separate corporate onboarding endpoint exists.

---

### F. Future Scope Roadmap Items (Explicitly Excluded from APK 1 & 2)
Per `chat.md` lines 135–139 and 218–223:
- Land listings for rent and for sale
- House listing for sale
- Interactive map listing with property prices
- Corporate / organizational level accounts with staff management tools

These are classified as **N/A** for the current APK milestone.

---

## 4. Regression Test Execution Report

The existing automated test suites were executed without modifying any application code:

```
==================================================
REGRESSION TEST EXECUTION SUMMARY
==================================================
TypeScript Compilation (npx tsc --noEmit) : PASS (Exited 0, Zero errors)
SecureStore Auth Storage Tests            : PASS (4/4 passed)
Entitlement Authority & Lifecycle Tests   : PASS (5/5 passed)
Paystack In-App Checkout & Lifecycle      : PASS (5/5 passed)
Service Provider Audit Tests              : PASS
Release Smoke Test                        : PENDING (Requires RENTA_SMOKE_LANDLORD_PASSWORD env var)
Service Request E2E Test                  : PENDING (Requires RENTA_SMOKE_LANDLORD_PASSWORD env var)
```
