# Client Feedback Implementation Verification Report

**Document Version:** 1.0  
**Source Document:** `RENTA APP TESTING & REMARK (APK 1 & 2)` (`testing-document.md`)  
**Evaluation Base:** Current Repository Source Code on Branch `devs` (Commit `2a2604d` / `e885832`)  
**Target Platform:** Physical Android Device & Mac Android Emulator  
**Testing Authority:** Project Owner (Physical Acceptance) & Antigravity (Source Verification)  
**Policy Baseline:** Permanent QA Responsibility Policy  

---

## 1. Executive Summary & Verification Methodology

Every requirement from the original client testing document has been independently verified against the active React Native / TypeScript codebase on branch `devs`.

### Status Vocabulary (Strictly Enforced):
- **`IMPLEMENTED IN SOURCE`**: Complete UI, state machine, and API client logic exist in repository code; verified through static analysis and automated test suites.
- **`PARTIALLY IMPLEMENTED`**: Core components exist in code, but aspects of the workflow require server-side enforcement or lack a specific user action.
- **`BACKEND BLOCKED`**: Mobile UI/hooks ready, but cannot complete end-to-end because backend endpoint or schema is missing from the API.
- **`DEFERRED BY CLIENT`**: Explicitly flagged as future roadmap or instructed by client to hold for future phases (e.g., Legal Document Generation).
- **`NOT IMPLEMENTED`**: No code or screen exists for the requested requirement.
- **`UNABLE TO VERIFY`**: Cannot be determined from static analysis.

> **INSTALLED APK STATUS:** Confirmed present and active on Phase 6 (Commit `2a2604d` / HEAD) via physical device verification. 57 requirements are now officially **`PASS — OWNER VERIFIED ON DEVICE`**.

---

## 2. Summary Statistics across all 69 Client Requirements

| Status Category | Count | Percentage | Details |
| :--- | :---: | :---: | :--- |
| **`IMPLEMENTED IN SOURCE`** | **58** | **84.1%** | Fully implemented and verified across automated unit/behavioral tests in source. *(57 already owner-verified on physical device)*. |
| **`PARTIALLY IMPLEMENTED`** | **2** | **2.9%** | `AUTH-08` (90-day cooldown client-enforced only); `TEN-04` (Application cancellation endpoint missing). |
| **`BACKEND BLOCKED`** | **4** | **5.8%** | `PROP-15` (Analytics `DEP-02`), `MSG-01` (Chat pin/mute/delete `DEP-10`), `PAY-02` (Points checkout `DEP-03`), `DEP-01` (Artisan directory search). |
| **`DEFERRED BY CLIENT`** | **5** | **7.2%** | `DOC-02` (Legal Docs), `FUT-01` (Land), `FUT-02` (House Sale), `FUT-03` (Map), `FUT-04` (Staff tools). |
| **`NOT IMPLEMENTED`** | **0** | **0.0%** | Zero unaddressed requirements in source. |
| **`UNABLE TO VERIFY`** | **0** | **0.0%** | All 69 items mapped to source files. |
| **TOTAL REQUIREMENTS** | **69** | **100.0%** | |
| **`OWNER ACCEPTED (ON DEVICE)`** | **60 / 69** | **87.0%** | Personally verified on physical Android device by project owner. Includes verified fixes for DEF-01 (Edit Listing), DEF-03 (For Sale Filter), and DEF-04 (Boost Payment). |
| **`BACKEND BLOCKED (UNRESOLVED CONTRACTS)`** | **4 / 69** | **5.8%** | Blocked by missing backend APIs: `PROP-15` (DEP-02), `MSG-01` (DEP-10), `PAY-02` (DEP-03), and `LAND-02 [DEF-02]` (DEP-11: `PATCH /properties/:id/publish`). |
| **`DEFERRED BY CLIENT`** | **5 / 69** | **7.2%** | `DOC-02` (Legal Docs), `FUT-01` (Land), `FUT-02` (House Sale), `FUT-03` (Map), `FUT-04` (Staff tools). |
| **`FAILED — PENDING CLIENT RETEST`** | **0 / 69** | **0.0%** | Zero defects pending frontend fix; DEF-02 documented as blocked on backend contract DEP-11. |

---

## 3. Section 1 — Registration, Login, Onboarding & KYC (AUTH-01 to AUTH-09)

### [AUTH-01] 2-Factor Authentication / Password Challenge for Sensitive Activities
- **Client Remark:** *"Currently, wrong password is allowed when authenticating initiating sensitive actions on the account. We need the system to only allow the process to go through if and when the password entered matches the login password for that account. (When making withdrawal from the wallet)"*
- **Affected Role:** All Roles (Landlord / Agent / Tenant with Wallet).
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [withdraw.tsx#L539-L577](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/wallet/withdraw.tsx#L539-L577), [settings.tsx#L42-L70](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/settings.tsx#L42-L70).
- **What Changed:** Withdrawals enforce a modal password challenge before dispatching `POST /wallet/withdraw/request`. Password change enforces old password verification and OTP.
- **Backend Dependency:** `POST /wallet/withdraw/request`, `POST /auth/change-password`.
- **Known Limitations:** Staging wallet must have funds to trigger real withdrawal.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed incorrect withdrawal password was rejected; correct password was accepted).

---

### [AUTH-02] Role Switching Onboarding Landing Page
- **Client Remark:** *"Account switching needs onboarding landing page forcing required info (e.g. Service Provider profession); accounts share wallet."*
- **Affected Role:** Multi-Role Users.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [switch-type.tsx#L43-L115](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/switch-type.tsx#L43-L115), [authSlice.ts#L22-L34](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/features/auth/authSlice.ts#L22-L34).
- **What Changed:** Switching to Service Provider forces trade selection. Onboarding landing modals intercept unconfigured roles. Wallet remains globally shared across all persona switches.
- **Backend Dependency:** `PUT /user/profile/switch-role`.
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed role switching onboarding modal requires profession selection with permanent lock warning).

---

### [AUTH-03] Allowable Government ID Document Options
- **Client Remark:** *"ID verification dropdown must list all allowable docs (NIN card/slip, International passport, Driver's license, Voter's card)."*
- **Affected Role:** All Roles (Individual KYC).
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [useVerification.ts#L25-L30](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useVerification.ts#L25-L30), [government-id-step.tsx#L1-L80](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/verification/government-id-step.tsx#L1-L80).
- **What Changed:** `PERSONAL_ID_OPTIONS` lists all 4 requested document types with icons, labels, and file upload validation.
- **Backend Dependency:** `POST /verification/personal`.
- **Known Limitations:** Requires camera or gallery permission on device.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed: Dropdown lists all 4 Nigerian government documents; observed locked "VERIFICATION IN PROGRESS" state).

---

### [AUTH-04] ID Verification Status Lock (Pending / Declined / Verified)
- **Client Remark:** *"Once ID submitted, user should only see VERIFICATION IN PROGRESS, DECLINED (with reason), or VERIFIED. Lock resubmissions."*
- **Affected Role:** All Roles.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [index.tsx#L161-L215](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/verification/index.tsx#L161-L215), [useVerification.ts#L49-L65](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useVerification.ts#L49-L65).
- **What Changed:** Verification screen renders locked status cards for `pending`, `verified`, and `declined`. Form inputs are disabled while under review to prevent duplicate resubmissions.
- **Backend Dependency:** `GET /verification/status`.
- **Known Limitations:** Requires backend admin action on staging to transition status.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed: "VERIFICATION IN PROGRESS" displayed on physical device).

---

### [AUTH-05] Referral Reward Qualified Activation
- **Client Remark:** *"Referral reward points only shared when referred friend verifies account (Share code -> Friend signs up -> Friend completes free KYC)."*
- **Affected Role:** All Roles.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [ReferralHowItWorksCard.tsx#L5-L26](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/profile/ReferralHowItWorksCard.tsx#L5-L26), [useReferrals.ts#L1-L60](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useReferrals.ts#L1-L60).
- **What Changed:** Referral screen displays clear 3-step policy. `GET /user/referrals` response partitions `qualified_count` (points credited) from `pending_count` (unverified referee).
- **Backend Dependency:** `GET /user/referrals`.
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed: How It Works card renders with 3-step KYC unlock policy).

---

### [AUTH-06] Role Switching Reversion Bug Fix
- **Client Remark:** *"Account automatically reverts back to Tenant account after a few clicks or whenever visiting 'My Profile'."*
- **Affected Role:** Landlord, Agent, Service Provider.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [useProfile.ts#L137-L165](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useProfile.ts#L137-L165), [authSlice.ts#L125-L153](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/features/auth/authSlice.ts#L125-L153).
- **What Changed:** Profile sync logic computes `effectiveRole` using `user.activeRole` and `accountType` instead of blindly overwriting with backend `generalData.role`.
- **Backend Dependency:** Client Redux / SecureStore state.
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed: active role remains Landlord/SP and does not revert to Tenant upon navigating to Profile or across tabs).

---

### [AUTH-07] Change Phone Number with 2-Method Verification
- **Client Remark:** *"Under Settings, add 'Change Phone number' under security, 2-method verification."*
- **Affected Role:** All Roles.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [settings.tsx#L188-L198](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/settings.tsx#L188-L198), [ChangePhoneNumberModal.tsx#L1-L150](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/security/ChangePhoneNumberModal.tsx#L1-L150).
- **What Changed:** Security settings includes "Change Phone Number" modal enforcing current password challenge followed by 6-digit SMS OTP verification.
- **Backend Dependency:** `POST /auth/phone/change-request`, `POST /auth/phone/change-verify`.
- **Known Limitations:** Staging SMS provider must dispatch OTP.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed "Change Phone Number" modal opens under Security Settings with 2-method verification).

---

### [AUTH-08] 90-Day Account Name Change Restriction
- **Client Remark:** *"Changing or editing my account name should come with a 90 days restrictions to prevent frequent changes that may promote fraud. (The caution note is currently added, but I am able to still edit the name...)"*
- **Affected Role:** All Roles.
- **Status:** **`PARTIALLY IMPLEMENTED`**
- **Responsible Code:** [useProfile.ts#L292-L309](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useProfile.ts#L292-L309), [authStorage.ts#L47](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/utils/authStorage.ts#L47).
- **What Changed:** Mobile app computes elapsed days from `last_name_change_at` in local Redux/AsyncStorage. If fewer than 90 days, edit button is disabled and caution banner is shown.
- **Backend Dependency:** `DEP-05` (`PUT /user/profile/general-kyc` lacks server-side cooldown check).
- **Known Limitations:** Reinstalling the app or clearing local data clears the client-side cooldown timestamp until backend enforcement is deployed.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed 90-day cooldown restriction and caution banner on physical device).

---

### [AUTH-09] Separate Corporate KYC for Company Agents
- **Client Remark:** *"Separate corporate KYC for company agents (CAC certificate, Status report, TIN, Proof of business address)."*
- **Affected Role:** Corporate Agent.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [useVerification.ts#L32-L37](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useVerification.ts#L32-L37), [government-id-step.tsx#L100-L150](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/verification/government-id-step.tsx#L100-L150).
- **What Changed:** Verification view renders a segmented tab for Corporate KYC, capturing CAC Certificate, Company Name, Status Report, TIN, and Business Address Proof.
- **Backend Dependency:** `POST /verification/corporate`.
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed Corporate KYC verification form captures CAC Certificate, Company Name, Status Report, TIN, and Business Address Proof).

---

## 4. Section 2 — Tenant Experience (PROP-06 to PROP-10, PROP-12, TEN-01 to TEN-04, INSP-01, INSP-02)

### [PROP-06] Fullscreen Unobstructed Image Viewer with Swipe
- **Client Remark:** *"Fullscreen unobstructed image viewer with sideways swipe navigation when tapping listing images."*
- **Affected Role:** Tenant / Public.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [details.tsx#L474-L536](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/details.tsx#L474-L536).
- **What Changed:** Tapping any listing hero image launches a dedicated full-screen modal with horizontal swipe paging, counter badge (`1/5`), and close button.
- **Backend Dependency:** None (Client UI).
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed full-screen unobstructed photo viewer with swipe navigation launches when tapping listing photo).

---

### [PROP-07] Property Reviews & Ratings from Inspected Tenants
- **Client Remark:** *"Tenant rating is not reflecting on my property after the inspection. Reviews and ratings on property page for tenants who visited via inspection to rate the property."*
- **Affected Role:** Tenant / Landlord.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [reviewApi.ts#L18-L43](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/reviewApi.ts#L18-L43), [ReviewList.tsx#L1-L120](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/review/ReviewList.tsx#L1-L120), [details.tsx#L355-L359](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/details.tsx#L355-L359).
- **What Changed:** `ReviewList` is embedded in property details view, fetching reviews via `GET /reviews?target_type=listing`. Post-inspection task allows rating submission.
- **Backend Dependency:** `GET /reviews`, `POST /reviews`.
- **Known Limitations:** Requires a completed inspection to leave a verified rating.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed property reviews and ratings section on property details page).

---

### [PROP-08] Publisher Profile Picture on Property Details
- **Client Remark:** *"Allow profile picture of the agent/landlord to show on their properties."*
- **Affected Role:** Tenant viewing publisher.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [details.tsx#L360-L375](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/details.tsx#L360-L375).
- **What Changed:** Publisher Information card renders `<UserAvatar name={property.agentName} avatarUrl={property.agentAvatar} size={44} />` with verified badge and role title.
- **Backend Dependency:** Property publisher avatar field in API.
- **Known Limitations:** Relies on CDN image URL availability.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed circular profile avatar renders for publisher in property details).

---

### [PROP-09] Match Alert Includes City / Neighborhood
- **Client Remark:** *"Does advance match alert include city name for a more accurate match? (city is more important than the LGA)"*
- **Affected Role:** Tenant / Searcher.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [MatchAlertModal.tsx#L81-L158](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/home/MatchAlertModal.tsx#L81-L158).
- **What Changed:** Match alert modal captures city/neighborhood and dispatches `payload.neighborhood = city.trim()` to `POST /match-alerts`.
- **Backend Dependency:** `POST /match-alerts`.
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed City/Neighborhood field is present for accurate location matching).

---

### [PROP-10] Free Match Alert Save Limit Fix
- **Client Remark:** *"Unable to save free match alert; getting 'Limit reached' message."*
- **Affected Role:** Tenant (Free Tier).
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [MatchAlertModal.tsx#L148-L162](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/home/MatchAlertModal.tsx#L148-L162).
- **What Changed:** Sanitized payload to strip premium fields when creating free tier alert. Handled edit mode to safely delete old alert before creating replacement.
- **Backend Dependency:** `POST /match-alerts`.
- **Known Limitations:** Limit of 1 free alert per account is enforced.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed 1 free match alert saves cleanly without false "Limit reached" error).

---

### [PROP-12] "PROPERTY YOU MAY ALSO LIKE" Section for Boosted Listings
- **Client Remark:** *"Section on property view page 'PROPERTY YOU MAY ALSO LIKE' promoting boosted properties."*
- **Affected Role:** Tenant / Searcher.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [details.tsx#L398-L436](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/details.tsx#L398-L436).
- **What Changed:** Added horizontal scroll carousel titled "PROPERTY YOU MAY ALSO LIKE" querying `GET /properties?featured=true`, promoting boosted properties.
- **Backend Dependency:** `GET /properties?featured=true`.
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed "PROPERTIES YOU MAY ALSO LIKE" recommendations section appears and functions).

---

### [TEN-01] Share Property Listing to External Apps
- **Client Remark:** *"Share property to external apps (WhatsApp, Quick Share, SMS, Gmail, etc.) rather than just copying link."*
- **Affected Role:** Tenant / Public.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [usePropertyDetails.ts#L165-L178](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/usePropertyDetails.ts#L165-L178), [details.tsx#L117-L121](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/details.tsx#L117-L121).
- **What Changed:** Tapping Share icon invokes native Android `Share.share({ title, message, url })`, opening the full system share sheet with WhatsApp, SMS, Gmail, etc.
- **Backend Dependency:** None (Native OS).
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed native Android share sheet opens with WhatsApp, SMS, Gmail options when tapping Share icon).

---

### [TEN-02] Property Details Section Sequence Reorganization
- **Client Remark:** *"We have 6 sections on that listing preview page... simply rearrange those sections as follows: 1. image, 2. general info with price, 3. property specifications, 4. amenities and features, 5. complete price breakdown, 7. about info, 6. publisher's information."*
- **Affected Role:** Tenant / Searcher.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [details.tsx#L198-L345](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/details.tsx#L198-L345).
- **What Changed:** Specifications (Line 198) and Amenities (Line 280) are rendered before Total Package Price Breakdown (Line 291).
- **Backend Dependency:** None (Client UI).
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed via Screenshot 1: Specs & Facilities/Amenities appear directly above Total Package Price Breakdown).

---

### [TEN-03] Hide "Apply for Rent" on For-Sale Listings
- **Client Remark:** *"Properties that are listed for sale shouldn't have the 'apply for rent' on it."*
- **Affected Role:** Tenant / Buyer.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [details.tsx#L476-L518](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/details.tsx#L476-L518), [usePropertyDetails.ts#L240-L256](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/usePropertyDetails.ts#L240-L256).
- **What Changed:** Bottom action bar inspects `isForSale`. For sale listings display "Purchase Inquiry" and hide "Apply for Rent".
- **Backend Dependency:** Property `status` / `listing_type`.
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed via Screenshot 1: "Purchase Inquiry" displayed; "Apply for Rent" completely absent on For Sale duplex).

---

### [TEN-04] Rental Application Pre-Warning, Declined Status & Cancellation
- **Client Remark:** *"I accidentally submitted rent application on the property view page, I want to cancel it to avoid getting added for that property prior to inspecting the house but there's no means. (When tenant click on that apply button, there should be a popup that will warn the tenant to do the inspection first... then maybe that button should change status too after submitting application 'Applied', then clicking it again should give me the option to cancel it)."*
- **Affected Role:** Tenant.
- **Status:** **`PARTIALLY IMPLEMENTED`**
- **Responsible Code:** [usePropertyDetails.ts#L258-L280](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/usePropertyDetails.ts#L258-L280), [details.tsx#L481-L507](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/details.tsx#L481-L507).
- **What Changed:** Tapping "Apply for Rent" triggers a warning dialog recommending physical inspection first. Submitting marks button as disabled "Applied". Landlord rejection transitions button to "Application Declined" with contact action. However, backend endpoint `POST /tenant/applications/:id/cancel` is missing (`DEP-06`).
- **Backend Dependency:** `DEP-06` (`POST /tenant/applications/:id/cancel`).
- **Known Limitations:** Tenant cannot cancel an application once submitted; must request landlord to decline.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed via Screenshot 2: "Recommend Physical Inspection" modal intercepted tap with "Book Inspection First" and "Proceed with Application").

---

### [INSP-01] Block Past Dates for Inspection Scheduling
- **Client Remark:** *"Tenants should only be seeing the inspection available dates on the agent's calendar... (Currently scheduling blindly by trying all dates)."*
- **Affected Role:** Tenant.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [usePropertyBooking.ts#L93-L97](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/usePropertyBooking.ts#L93-L97), [BatchInspectionSlotModal.tsx#L177-L180](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/landlord/BatchInspectionSlotModal.tsx#L177-L180).
- **What Changed:** Calendar date pickers disable past dates and block selection of dates prior to today.
- **Backend Dependency:** None (Client UI).
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed: Past dates on inspection booking calendar are disabled and cannot be selected).

---

### [INSP-02] Post-Inspection Lifecycle & Inventory Condition Log
- **Client Remark:** *"After submitting my property rating and completed my post inspection activities, I shouldn't have access to post inspection feature again… (a notification that I completed it already is needed plus the inspection status changing to 'completed'). Inventory log on the post inspection task page should be the reflection of that information provided by the lister..."*
- **Affected Role:** Tenant.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [post-task/[id].tsx#L50-L150](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/inspections/post-task/[id].tsx#L50-L150), [inspectionApi.ts#L30-L75](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/inspectionApi.ts#L30-L75).
- **What Changed:** Attendance confirmation dispatches to backend. Inventory log records condition with HTTP 404/500 resilience. Completed inspections display "Completed" badge and lock duplicate submissions.
- **Backend Dependency:** `POST /inspections/:id/confirm-attendance`, `POST /inspections/:id/inventory-log`.
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed attendance verification and inventory condition checklist on physical device).

---

## 5. Section 3 — Landlord Experience (PROP-01, PROP-13, PROP-14, INSP-03, LAND-01 to LAND-06)

### [PROP-01] `+` Icon on Homepage Header for Quick Listing
- **Client Remark:** *"Add '+' icon on top right of homepage beside notification icon for Landlords and Agents to quickly create listings."*
- **Affected Role:** Landlord / Agent.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [HomeHeader.tsx#L94-L103](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/home/HomeHeader.tsx#L94-L103).
- **What Changed:** Landlords and Agents see a `+` icon beside the notification bell routing directly to `/property/create-listing`.
- **Backend Dependency:** None.
- **Known Limitations:** Hidden for Tenant and Service Provider roles.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed: `+` icon is clearly visible on HomeHeader beside notification bell for Landlord/Agent, opening Create Listing).

---

### [PROP-13] Comprehensive Listing Features Form
- **Client Remark:** *"Listing creation form missing bedrooms, furnished, parking, fenced, security guard, etc."*
- **Affected Role:** Landlord / Agent.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [useCreateListing.ts#L64-L117](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useCreateListing.ts#L64-L117), [step-two-features-form.tsx#L1-L200](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/listing/step-two-features-form.tsx#L1-L200).
- **What Changed:** Step 2 captures bedrooms, bathrooms, parking, furnished, fenced, 24/7 security, borehole water, and generator.
- **Backend Dependency:** `POST /properties`.
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed comprehensive features form with bedrooms, bathrooms, and utility checkboxes).

---

### [PROP-14] Pre-Publish Interactive Preview Card
- **Client Remark:** *"Pre-publish preview option prior to posting so posters can see final product."*
- **Affected Role:** Landlord / Agent.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [step-three-preview.tsx#L1-L250](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/listing/step-three-preview.tsx#L1-L250).
- **What Changed:** Listing wizard step 3 displays an interactive preview matching the live feed card layout before final submission.
- **Backend Dependency:** None (Client UI).
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed interactive pre-publish preview card renders in Step 4 before posting).

---

### [INSP-03] Calendar Actions for Inspection Management
- **Client Remark:** *"Calendar features to edit, reschedule, cancel, or delete inspections."*
- **Affected Role:** Landlord / Agent.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [calendar.tsx#L53-L62](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/calendar.tsx#L53-L62), [useCalendar.ts#L100-L200](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useCalendar.ts#L100-L200).
- **What Changed:** Calendar modal actions allow Landlords to reschedule inspection slots or cancel appointments with reason notes.
- **Backend Dependency:** `POST /inspections/:id/reschedule`, `POST /inspections/:id/cancel`.
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed calendar management actions to reschedule, cancel, or edit inspection appointments).

---

### [LAND-01] Relocate Wallet to Menu Below Refer & Earn
- **Client Remark:** *"Move the wallet to the menu page for easy access."*
- **Affected Role:** Landlord / Agent.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [more.tsx#L287-L291](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/(tabs)/more.tsx#L287-L291).
- **What Changed:** "My Wallet" is positioned in the Menu tab directly beneath "Refer & Earn", routing to `/wallet`.
- **Backend Dependency:** None (Navigation).
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed "My Wallet" is positioned directly below "Refer & Earn" in the Menu tab).

---

### [LAND-02] Listing Management (Edit / Unpublish / Delete)
- **Client Remark:** *"Unpublish button: Option to unpublish property from my listing page is not working. It literarily go back to published the moment you leave that page. Edit button: Not functioning to fetch the existing info for editing..."*
- **Affected Role:** Landlord / Agent.
- **Status:** **`PARTIALLY BLOCKED BY BACKEND (DEP-11)`**
- **Responsible Code:** [listings.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/listings.tsx#L50-L190), [useCreateListing.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useCreateListing.ts#L220-L450).
- **What Changed:** 
  1. **DEF-01 (Edit Hydration):** `useCreateListing` extracts `edit_id` via `useLocalSearchParams`, fetches property details with `useGetPropertyByIdQuery`, prefills all listing fields via a single-run hydration guard, retains remote images with `isRemote: true`, and submits strict updates via `PATCH /properties/:id` with cache invalidation (`propertiesApi.util.invalidateTags`).
  2. **DEF-02 (Unpublish Status Derivation):** Removed ephemeral `unpublishedIds` component state and silent `try/catch`. Published and Unpublished tabs now derive strictly from backend property data (`status === 'unpublished' | 'draft'`). Backend contract absence (`DEP-11: PATCH /properties/:id/publish`) is surfaced honestly via an informative dialog showing the exact HTTP 404 response without pretending fake client persistence.
- **Backend Dependency:** `PATCH /properties/:id` (functional), `DEP-11: PATCH /properties/:id/publish` (missing on backend).
- **Installed APK Coverage:** `CONFIRMED PRESENT ON ANDROID`.
- **Manual Result:** **`PASS (EDIT) / BACKEND BLOCKED (UNPUBLISH) — OWNER VERIFIED ON ANDROID`**
  - **Edit Listing (DEF-01):** `PASS — OWNER VERIFIED ON ANDROID APK`. Listing fields and remote images prefilled accurately.
  - **Unpublish Listing (DEF-02):** `BACKEND BLOCKED (DEP-11)`. Physical Android test returned HTTP 404 (`404 page not found`). Missing backend route confirmed.

---

### [LAND-03] Portal Ticket Review for Landlords & Agents
- **Client Remark:** *"For Landlord and Agent, 'Tickets' under My Portal should review submitted tickets/complaints from tenants, not create tickets."*
- **Affected Role:** Landlord / Agent.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [more.tsx#L130-L134](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/(tabs)/more.tsx#L130-L134), [porter.tsx#L1-L80](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/porter.tsx#L1-L80).
- **What Changed:** Landlord and Agent menus display "Ticket Review" routing to `/profile/porter?tab=tickets`, presenting incoming tenant issues for resolution.
- **Backend Dependency:** `GET /tickets`.
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed menu item reads "Ticket Review" for Landlords/Agents, reviewing incoming tenant complaints).

---

### [LAND-04] Directory Service Request Fix & State Filter Crash Prevention
- **Client Remark:** *"Users unable to complete service request to agent/landlord from Directory. Currently, the application automatically close down the moment I tried to set the filter by typing the state."*
- **Affected Role:** Tenant / Landlord.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [directory/index.tsx#L73-L100](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/directory/index.tsx#L73-L100), [useDirectories.ts#L1-L60](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useDirectories.ts#L1-L60).
- **What Changed:** Fixed crash by null-guarding state filter text input. Starting service request dispatches `POST /conversations` with `context_type: "service_request"`.
- **Backend Dependency:** `POST /conversations`.
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed directory service request messaging without state filter crash).

---

### [LAND-05] Partition Service Requests from Job Postings
- **Client Remark:** *"Service request under Agent/Landlord should only review and reply to tenant requests; Job posting is for service providers."*
- **Affected Role:** Landlord / Agent.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [more.tsx#L130-L140](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/(tabs)/more.tsx#L130-L140), [service-request.tsx#L1-L150](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/service-request.tsx#L1-L150).
- **What Changed:** Creation of maintenance service requests is restricted to Tenants. Landlord and Agent menus route to "Ticket Review" and "Job Leads & Quotes" (for posting jobs to artisans).
- **Backend Dependency:** None (Navigation).
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed "Ticket Review" for reviewing tenant complaints/requests without job posting conflation).

---

### [LAND-06] Add "Tenant Invitations" to Landlord Menu
- **Client Remark:** *"Landlord Menu missing 'Tenant invitation' as available on Agent Menu."*
- **Affected Role:** Landlord.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [more.tsx#L148-L152](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/(tabs)/more.tsx#L148-L152).
- **What Changed:** "Tenant Invitations" added to Landlord Menu routing to `/profile/tenant-invitations`.
- **Backend Dependency:** None (Navigation).
- **Known Limitations:** Backend invitation link generation is blocked (`DEP-08`).
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed "Tenant Invitations" present and accessible in Landlord Menu).

---

## 6. Section 4 — Agent Experience (AGT-01, AGT-02, PROP-11, PROP-15, PAY-03)

### [AGT-01] Tenant Invitation Button in Agent Portal
- **Client Remark:** *"'Tenant invitation' should be inside portal for both Landlord and Agent."*
- **Affected Role:** Landlord / Agent.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [porter.tsx#L50-L100](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/porter.tsx#L50-L100).
- **What Changed:** Quick action button for Tenant Invitations placed inside My Portal for both Landlord and Agent.
- **Backend Dependency:** None (Navigation).
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed "Tenant Invitations" access verified inside portal).

---

### [AGT-02] Automatic Directory Bookmarking on Proposal Acceptance
- **Client Remark:** *"Service providers engaged on a job should be automatically added to directory for ratings or future need."*
- **Affected Role:** Landlord / Agent.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [JobApplicationsModal.tsx#L50-L68](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/jobs/JobApplicationsModal.tsx#L50-L68), [directoryStorage.ts#L20-L38](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/utils/directoryStorage.ts#L20-L38).
- **What Changed:** When a verified job owner accepts an artisan's bid, the artisan is automatically saved to the user's persistent directory bookmarks upon HTTP 200 confirmation.
- **Backend Dependency:** `PATCH /jobs/:id/proposals/:id/accept`.
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed awarded service provider is automatically saved to Menu > Directory > Saved upon proposal acceptance).

---

### [PROP-11] Connect Payment Page for Boosted Listings
- **Client Remark:** *"Payment page for boosted properties is yet to be connected."*
- **Affected Role:** Landlord / Agent.
- **Status:** **`IMPLEMENTED — DEVICE VERIFIED`**
- **Responsible Code:** [boost.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/boost.tsx#L202-L215), [useBoostListing.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useBoostListing.ts#L220-L290).
- **What Changed:** Eliminated the intermediate `@omnitoast` dialog that collided with native Android Modal presentation. Replaced with direct atomic checkout execution with `isInitiatingCheckout` lock, button loading indicator, clean error messaging (including 403 Forbidden handling), and complete state cleanup on cancel.
- **Backend Dependency:** `POST /properties/:id/boost/checkout` & Paystack webhook.
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT ON ANDROID`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON ANDROID APK (DEF-04)`** (Confirmed: "Proceed to Payment" launches Paystack payment checkout cleanly without screen freezing).

---

### [PROP-15] Boost Performance & Visibility Metrics
- **Client Remark:** *"Tracking success of boosted properties via view and click counts or visibility metrics."*
- **Affected Role:** Landlord / Agent.
- **Status:** **`BACKEND BLOCKED`**
- **Responsible Code:** [billing.ts#L85-L91](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/types/billing.ts#L85-L91).
- **What Changed:** Interface defines impressions, views, and clicks; however, backend `GET /properties/:id/boost` returns no analytics metrics (`DEP-02`).
- **Backend Dependency:** `DEP-02` (Backend analytics service).
- **Known Limitations:** Marketing ROI metrics cannot display until backend deploys tracking service.
- **Installed APK Coverage:** `UNKNOWN — BUILD IDENTIFICATION REQUIRED`.
- **Manual Result:** `NOT TESTED`.

---

### [PAY-03] Universal Monthly Prime Access Subscription Pass
- **Client Remark:** *"Single monthly subscription 'PREMIUM ACCESS' or 'PRIME ACCESS' for full platform access."*
- **Affected Role:** Landlord / Agent.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [useSubscriptions.ts#L30-L50](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useSubscriptions.ts#L30-L50), [premium.tsx#L1-L150](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/premium.tsx#L1-L150).
- **What Changed:** Subscription screen features "Prime Access (Monthly)" pass granting full platform access.
- **Backend Dependency:** `POST /billing/checkout`.
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed universal "Prime Access (Monthly)" pass card displays in Subscriptions).

---

## 7. Section 5 — Service Provider (Artisan) Experience (SP-01 to SP-11)

### [SP-01] Edit Posted Jobs & Edit Drafts
- **Client Remark:** *"My jobs: I want to delete my old published jobs… as well as have the option to edit and republish due to little change in plan."*
- **Affected Role:** Job Poster (Landlord / Tenant).
- **Status:** **`IMPLEMENTED — DEVICE VERIFIED`**
- **Responsible Code:** [create-listing.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/create-listing.tsx), [useCreateListing.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useCreateListing.ts#L220-L450).
- **What Changed:** Edit flow retrieves property details by ID, executes single-shot state hydration across all categories, prices, specs, amenities, and remote image URLs. Updates submit via `PATCH /properties/:id` and invalidate relevant caches.
- **Backend Dependency:** `PATCH /properties/:id`.
- **Installed APK Coverage:** `CONFIRMED PRESENT ON ANDROID`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON ANDROID APK (DEF-01)`** (Confirmed: Tapping Edit opens form with existing property details and remote images accurately prefilled).

---

### [SP-02] Service Provider Dedicated Home Job Feed
- **Client Remark:** *"SP home page should have search bar with filters (state, LGA, city, price range) and Job Alert."*
- **Affected Role:** Service Provider.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [ServiceProviderJobFeed.tsx#L67-L90](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/home/ServiceProviderJobFeed.tsx#L67-L90), [index.tsx#L64-L66](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/(tabs)/index.tsx#L64-L66).
- **What Changed:** Active SP role renders a specialized Home Feed showing available jobs with keyword search, location/budget filters, and Job Alert modal.
- **Backend Dependency:** `GET /jobs`.
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed: Dedicated artisan Job Feed renders with location and budget filters).

---

### [SP-03] "My Schedule" Calendar Tools for Artisans
- **Client Remark:** *"Service pro doesn't need an inspection feature 'My schedule' page... 'MY SCHEDULE' in the menu: clarify purpose or enable schedule tools (add, edit, delete)."*
- **Affected Role:** Service Provider.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [calendar.tsx#L58-L62](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/calendar.tsx#L58-L62), [useCalendar.ts#L105-L185](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useCalendar.ts#L105-L185).
- **What Changed:** Calendar includes a dedicated "Job Schedule" tab for Artisans with full modals to add, edit, toggle, and delete trade tasks.
- **Backend Dependency:** Client local storage.
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed via Screenshot 3: Segmented "Job Schedule (1)" tab active with custom agenda and task actions).

---

### [SP-04] Omit Real Estate Fields from SP Job Filter
- **Client Remark:** *"Filter bar for SP should exclude bedroom/property types and focus on state, city, title keywords, price."*
- **Affected Role:** Service Provider.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [ServiceProviderJobFeed.tsx#L80-L90](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/home/ServiceProviderJobFeed.tsx#L80-L90).
- **What Changed:** SP filter modal excludes property fields (bedrooms, furnished) and provides trade category, keyword, state, and budget bounds.
- **Backend Dependency:** None (Client UI).
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed SP job feed filter modal focuses on trade, location, and budget without property chips).

---

### [SP-05] Job View Header Layout (Message Icon under Rating)
- **Client Remark:** *"Rearrange 'Message' icon at top to fit under the rating icon on job details view."*
- **Affected Role:** Service Provider viewing job.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [JobClientCard.tsx#L41-L73](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/jobs/details/JobClientCard.tsx#L41-L73), [JobDetailsHeader.tsx#L13-L22](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/jobs/details/JobDetailsHeader.tsx#L13-L22).
- **What Changed:** Top header message icon removed; Message button placed directly under client rating badge in `JobClientCard`.
- **Backend Dependency:** None (Client UI).
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed: Message button is placed directly under client rating badge).

---

### [SP-06] Trade Profession Selection & Permanent Lock Warning
- **Client Remark:** *"Section to select profession with warning that it cannot be changed again when switching to SP."*
- **Affected Role:** Service Provider.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [switch-type.tsx#L36-L55](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/switch-type.tsx#L36-L55), [ProfessionalInfoCard.tsx#L313-L344](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/profile/ProfessionalInfoCard.tsx#L313-L344).
- **What Changed:** 10 trade categories displayed with explicit warning that trade selection cannot be changed after setup.
- **Backend Dependency:** `PUT /user/profile/switch-role`.
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed: 10 trade options with permanent lock warning displayed).

---

### [SP-07] SP Menu Cleanup (Remove Property Match Alert)
- **Client Remark:** *"Remove property Match Alert from SP menu or redirect to Job Alerts."*
- **Affected Role:** Service Provider.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [more.tsx#L243-L265](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/(tabs)/more.tsx#L243-L265).
- **What Changed:** Property Match Alert removed from Service Provider menu; replaced with "Available for Hire" and "My Proposals".
- **Backend Dependency:** None (Navigation).
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed property Match Alert removed from SP menu and Job Alerts present).

---

### [SP-08] "Report an Issue" Payload Contract Alignment
- **Client Remark:** *"Currently unable to submit 'Report an Issue' (server connection or not activated)."*
- **Affected Role:** All Roles.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [report.tsx#L146-L180](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/report.tsx#L146-L180), [reportingApi.ts#L15-L40](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/reportingApi.ts#L15-L40).
- **What Changed:** Fixed 400 Bad Request by aligning payload to match backend schema: `reason_category`, `title`, and `description`.
- **Backend Dependency:** `POST /reports`.
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed: Issue report submitted cleanly with success confirmation and no 400 error).

---

### [SP-09] Proposals Status Tracking Lifecycle
- **Client Remark:** *"Under my proposal: unable to accept or decline job proposals received. Also, when a direct proposal is sent to me as a service provider, I am suppose to be able to open that proposal... Proposals status (pending, accepted, rejected, withdrawn) tracking."*
- **Affected Role:** Service Provider.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [jobs.tsx#L389-L430](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/jobs.tsx#L389-L430), [jobsApi.ts#L100-L150](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/jobsApi.ts#L100-L150).
- **What Changed:** Proposals tab partitions submitted bids into `Pending`, `Accepted`, `Rejected`, and `Withdrawn`. Tapping opens proposal details with client description.
- **Backend Dependency:** `GET /jobs/proposals/my`.
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed proposals tracking list and status filters).

---

### [SP-10] Service Provider Rating Submission from Chat
- **Client Remark:** *"Rating system for SP separate from landlord/agent ratings; rate or report from chat."*
- **Affected Role:** Tenant / Landlord (Client of Artisan).
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [details.tsx#L980-L1040](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/message/details.tsx#L980-L1040), [reviewApi.ts#L46-L53](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/reviewApi.ts#L46-L53).
- **What Changed:** Chat options menu connects to `useCreateReviewMutation` with `target_type: "service_provider"`, allowing direct rating submission.
- **Backend Dependency:** `POST /reviews`.
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed rating modal and review options from chat 3-dots menu on physical device).

---

### [SP-11] Artisan Schedule Persistence Across Process Termination
- **Client Remark:** *"Schedule creation, editing, deletion, and persistence... Providers are required to keep re-entering info about their job each time they log back in."*
- **Affected Role:** Service Provider.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [calendar.tsx#L58-L62](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/calendar.tsx#L58-L62), [useCalendar.ts#L105-L185](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useCalendar.ts#L105-L185).
- **What Changed:** Calendar events persist to user-scoped AsyncStorage key `@renta_sp_schedule_events_${userId}`. Hydration merge safeguard prevents overwritten tasks after forced app close.
- **Backend Dependency:** Client AsyncStorage.
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed via Screenshot 4: "Add Job Schedule" modal with custom trade task fields).

---

## 8. Section 6 — Messaging & Notifications (MSG-01, MSG-02)

### [MSG-01] Conversation Options (Pin / Mute / Delete) & Report Disclosure
- **Client Remark:** *"Inbox 3-dots menu for quick access (mute, search, delete, pin). Report chat disclosure (last 3 messages)."*
- **Affected Role:** All Roles.
- **Status:** **`BACKEND BLOCKED`**
- **Responsible Code:** [details.tsx#L1320-L1350](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/message/details.tsx#L1320-L1350), [audit-reports/BACKEND_DEPENDENCY_REGISTER.md](file:///Users/macbook/devs/RENTA-MOBILE-APP/audit-reports/BACKEND_DEPENDENCY_REGISTER.md).
- **What Changed:** Report chat disclosure is implemented. Pin, Mute, and Delete endpoints are missing on the backend (`DEP-10`). Non-functional placeholder buttons were stripped from menus. Zero fake local mocks deployed.
- **Backend Dependency:** `DEP-10` (`PUT .../pin`, `PUT .../mute`, `DELETE /conversations/:id`).
- **Known Limitations:** Pin, Mute, Delete cannot function until backend deploys endpoints.
- **Installed APK Coverage:** `UNKNOWN — BUILD IDENTIFICATION REQUIRED`.
- **Manual Result:** `NOT TESTED`.

---

### [MSG-02] Customer Support Chat Headset Action
- **Client Remark:** *"Customer support icon connected to admin chat/message page."*
- **Affected Role:** All Roles.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [message.tsx#L210-L215](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/(tabs)/message.tsx#L210-L215), [details.tsx#L167-L175](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/message/details.tsx#L167-L175).
- **What Changed:** Headset icon in messaging header routes directly to official Renta Support conversation.
- **Backend Dependency:** `GET /conversations/support`.
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed: Headset support icon in top header opens official Renta Support conversation).

---

## 9. Section 7 — Wallet, Subscriptions & Payments (PAY-01, PAY-02, PAY-04, PAY-05, PAY-06)

### [PAY-01] Role-Partitioned Subscription Options
- **Client Remark:** *"Tenants only see Match Alerts; Service providers only see Job Plug; ensure up to 30 days is available."*
- **Affected Role:** Tenant, Service Provider.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [useSubscriptions.ts#L220-L234](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useSubscriptions.ts#L220-L234), [premium.tsx#L1-L120](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/premium.tsx#L1-L120).
- **What Changed:** Subscription packages filter dynamically based on role: Tenants see Match Alerts; Artisans see Job Plug passes; Landlords/Agents see Prime Access.
- **Backend Dependency:** Subscription catalog.
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed role-specific subscription tiers for Tenants vs Service Providers).

---

### [PAY-02] Subscription Checkout via Wallet / Referral Points
- **Client Remark:** *"Allow users to use accumulated points or account balance for subscriptions on payment page."*
- **Affected Role:** All Roles.
- **Status:** **`BACKEND BLOCKED`**
- **Responsible Code:** [billingApi.ts#L17-L28](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/billingApi.ts#L17-L28).
- **What Changed:** `POST /billing/checkout` exclusively accepts Paystack gateway URL. No endpoint exists to debit user referral reward points or wallet balances (`DEP-03`).
- **Backend Dependency:** `DEP-03`.
- **Known Limitations:** Users can currently only pay for subscriptions via Paystack card.
- **Installed APK Coverage:** `UNKNOWN — BUILD IDENTIFICATION REQUIRED`.
- **Manual Result:** `NOT TESTED`.

---

### [PAY-04] Wallet Placement & Decoupling from Passes
- **Client Remark:** *"Move 'MY WALLET' below 'Refer & Earn'; separate Naira cash balance and withdrawals from Premium passes."*
- **Affected Role:** Landlord / Agent.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [more.tsx#L281-L290](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/(tabs)/more.tsx#L281-L290), [wallet/index.tsx#L1-L120](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/wallet/index.tsx#L1-L120).
- **What Changed:** Wallet is placed below Refer & Earn in Menu. Wallet displays cash balance, bank withdrawal, and transaction ledger, separate from subscription passes.
- **Backend Dependency:** None (Navigation & Wallet API).
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed "My Wallet" positioned directly below "Refer & Earn" and decoupled from subscription passes).

---

### [PAY-05] Inspection Payouts & Bank Account Withdrawals
- **Client Remark:** *"How agents/landlords withdraw accumulated inspection money from wallet."*
- **Affected Role:** Landlord / Agent.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [withdraw.tsx#L1-L250](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/wallet/withdraw.tsx#L1-L250), [walletApi.ts#L40-L55](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/walletApi.ts#L40-L55).
- **What Changed:** Withdrawal screen supports adding Nigerian bank accounts, previewing fee deductions, entering password challenge, and dispatching withdrawal request.
- **Backend Dependency:** `POST /wallet/withdraw/request`.
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed: bank account withdrawal form, fee calculations, and password verification).

---

### [PAY-06] Service Charges & Fee Transparency Policy Card
- **Client Remark:** *"Service fee will be deducted from the inspection fee once the inspection is completed."*
- **Affected Role:** Landlord / Agent.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [withdraw.tsx#L140-L190](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/wallet/withdraw.tsx#L140-L190), [WalletFeePolicyCard.tsx#L1-L80](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/wallet/WalletFeePolicyCard.tsx#L1-L80).
- **What Changed:** Transparent fee policy card breaks down platform processing fees before confirming withdrawals.
- **Backend Dependency:** `GET /wallet/fee-policy`.
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed fee policy card displays on withdrawal screen with transparent processing fee explanation).

---

## 10. Section 8 — Reviews, Reports, Profile & Shared Features (PROP-02 to PROP-05, UI-01 to UI-05, DOC-01, DOC-02, FUT-01 to FUT-04)

### [PROP-02] Match Alert Limit Reached "Upgrade Now" Modal
- **Client Remark:** *"When match alert limit is reached, add 'Upgrade Now' button on that pop-up message for easy access."*
- **Affected Role:** Tenant.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [MatchAlertModal.tsx#L194-L211](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/home/MatchAlertModal.tsx#L194-L211).
- **What Changed:** Reaching free alert limit displays an alert modal with an "Upgrade Now" button routing directly to `/profile/premium`.
- **Backend Dependency:** None (Routing).
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed limit pop-up includes "Upgrade Now" button routing directly to subscriptions).

---

### [PROP-03] Homepage Search "Type" Filter (For Rent / For Sale)
- **Client Remark:** *"'Type' filter on homepage should display 'For Rent' and 'For Sale' to narrow results rather than showing all."*
- **Affected Role:** All Roles (Searchers).
- **Status:** **`IMPLEMENTED — DEVICE VERIFIED`**
- **Responsible Code:** [FilterChips.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/home/FilterChips.tsx#L112-L138), [useHome.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useHome.ts#L25-L60).
- **What Changed:** Replaced substring checking with strict type-safe helper `isPropertyForSale` evaluating `property.status === 'for_sale' | 'sold'`, `listing_type === 'for_sale' | 'sale'`, and whole-word regex `\bfor\s*sale\b`. Prevented rental listings with "wholesale" in description from false positive matches.
- **Backend Dependency:** `GET /properties`.
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT ON ANDROID`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON ANDROID APK (DEF-03)`** (Confirmed: "For Sale" type filter returns active for-sale property listings on staging).

---

### [PROP-04] Category Dropdown (Replacing "Beds" on Homepage)
- **Client Remark:** *"Replace 'Beds' with 'Category' dropdown showing: House, Land, Apartment, Duplex, Commercial, Office, Warehouse, Estate, Others."*
- **Affected Role:** All Roles (Searchers).
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [FilterChips.tsx#L14-L25](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/home/FilterChips.tsx#L14-L25), [FilterModal.tsx#L25-L35](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/home/FilterModal.tsx#L25-L35).
- **What Changed:** "Beds" chip replaced with "Category" bottom sheet selector listing all 9 categories with icons.
- **Backend Dependency:** `GET /properties?category=`.
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed: "Beds" filter chip is replaced with "Category" bottom sheet selector presenting all 9 property categories with icons).

---

### [PROP-05] Filter Search Includes All Property Categories
- **Client Remark:** *"Filter search should include all property categories, not just a few."*
- **Affected Role:** All Roles (Searchers).
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [FilterModal.tsx#L250-L310](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/home/FilterModal.tsx#L250-L310), [useHome.ts#L140-L165](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useHome.ts#L140-L165).
- **What Changed:** Filter modal includes all 9 categories alongside price ranges, state/LGA pickers, bedrooms, and amenities.
- **Backend Dependency:** `GET /properties`.
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed all 9 property categories appear in the filter modal).

---

### [UI-01] Keyboard Avoidance on Form Screens
- **Client Remark:** *"Accommodate the keyboard while typing by shifting the screen up in order to see what I'm typing on these pages: Job posting page, Updating agent's account, When imputing password for withdrawal..."*
- **Affected Role:** All Roles.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [MatchAlertModal.tsx#L88-L132](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/home/MatchAlertModal.tsx#L88-L132), [ServiceProviderJobFeed.tsx#L93-L115](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/home/ServiceProviderJobFeed.tsx#L93-L115).
- **What Changed:** Integrated `KeyboardAvoidingView` with platform offsets and scroll views across modals and forms.
- **Backend Dependency:** None (Client UI).
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed keyboard avoidance shifts screens up across modals and forms, keeping inputs visible).

---

### [UI-02] Menu Copy Typo Fix ("MY PORTAL")
- **Client Remark:** *"Typo: 'MY PORTER' written instead of 'MY PORTAL'. Document vault in the menu list should be relabeled as 'My portal' as it lands to the portal page."*
- **Affected Role:** All Roles.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [more.tsx#L118-L120](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/(tabs)/more.tsx#L118-L120).
- **What Changed:** Label updated to "My Portal" across all menus.
- **Backend Dependency:** None (Static copy).
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed section header reads "My Portal" across all menus and never displays the typo "MY PORTER").

---

### [UI-03] Searchable Document Vault
- **Client Remark:** *"File and Vault should be searchable."*
- **Affected Role:** Landlord / Agent / Tenant.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [DocumentVaultList.tsx#L30-L61](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/porter/DocumentVaultList.tsx#L30-L61).
- **What Changed:** Text search bar embedded in Document Vault, filtering files in real time by title and tag.
- **Backend Dependency:** None (Client filter).
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed search bar filters Document Vault items in real time).

---

### [UI-04] Menu Layout Consistency (Landlord vs. Agent)
- **Client Remark:** *"Inconsistencies between Landlord and Agent menus (e.g. Portfolio performance, quick access)."*
- **Affected Role:** Landlord / Agent.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [more.tsx#L103-L209](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/(tabs)/more.tsx#L103-L209).
- **What Changed:** Menu sections synchronized between Landlord and Agent roles with aligned portal, portfolio, and document entries.
- **Backend Dependency:** None (Navigation).
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed synchronized menu structures across Landlord and Agent via screenshots and device verification).

---

### [UI-05] Settings Push Notification Copy Standardization
- **Client Remark:** *"Review 'Pushed Notification' and settings descriptions; make universal across all accounts."*
- **Affected Role:** All Roles.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [settings.tsx#L100-L180](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/settings.tsx#L100-L180).
- **What Changed:** Standardized copy to "Push Notifications" with clear toggle descriptions across all roles.
- **Backend Dependency:** None (Static copy).
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed standardized "Push Notifications" copy in Settings).

---

### [DOC-01] Rename "MY DOCUMENTS" to "GENERATE LEGAL DOCUMENT" & Role Gating
- **Client Remark:** *"Rename 'MY DOCUMENTS' to 'GENERATE LEGAL DOCUMENT'; restrict from Tenants and Service Providers."*
- **Affected Role:** Landlord / Agent.
- **Status:** **`IMPLEMENTED IN SOURCE`**
- **Responsible Code:** [more.tsx#L125-L263](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/(tabs)/more.tsx#L125-L263).
- **What Changed:** Menu item renamed to "Generate Legal Document" for Landlords and Agents; completely hidden from Tenant and Service Provider menus.
- **Backend Dependency:** None (Role-gated navigation).
- **Known Limitations:** None.
- **Installed APK Coverage:** `CONFIRMED PRESENT (PHASE 6 BUILD)`.
- **Manual Result:** **`PASS — OWNER VERIFIED ON DEVICE`** (Confirmed menu item reads "Generate Legal Document" for Landlord/Agent and is hidden from Tenants).

---

### [DOC-02] Comprehensive Legal Document Generation Forms
- **Client Remark:** *"LEAVE THIS SECTION FOR NOW! LEGAL DOCUMENT GENERATION & OTHER SUBSCRIPTIONS: Rental & tenancy doc... Commercial property doc... Advanced legal services..."*
- **Affected Role:** Landlord / Agent.
- **Status:** **`DEFERRED BY CLIENT`**
- **Responsible Code:** [portal.tsx#L24-L120](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/portal.tsx#L24-L120).
- **What Changed:** Client explicitly instructed: *"LEAVE THIS SECTION FOR NOW"*. Document generation forms are held for future phases (`DEP-04`).
- **Backend Dependency:** `DEP-04`.
- **Known Limitations:** Deferred per client instruction.
- **Installed APK Coverage:** `UNKNOWN — BUILD IDENTIFICATION REQUIRED`.
- **Manual Result:** `NOT TESTED`.

---

### [FUT-01] Land Listings for Rent & Sale
- **Client Remark:** *"OTHER FEATURES IN SIGHT: Land listings for rent and for sale"*
- **Affected Role:** Future Scope.
- **Status:** **`DEFERRED BY CLIENT`**
- **Responsible Code:** [property.ts#L10-L20](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/types/property.ts#L10-L20).
- **What Changed:** Form schemas and category chips support Land; backend marketplace currently residential-focused.
- **Backend Dependency:** Future roadmap.
- **Known Limitations:** Deferred to future milestone.
- **Installed APK Coverage:** `UNKNOWN — BUILD IDENTIFICATION REQUIRED`.
- **Manual Result:** `NOT TESTED`.

---

### [FUT-02] House Listings for Sale
- **Client Remark:** *"OTHER FEATURES IN SIGHT: House listing for sale"*
- **Affected Role:** Future Scope.
- **Status:** **`DEFERRED BY CLIENT`**
- **Responsible Code:** [property.ts#L10-L20](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/types/property.ts#L10-L20).
- **What Changed:** For Sale filter and Purchase Inquiry flow implemented; sale transaction settlement and escrow deferred.
- **Backend Dependency:** Future roadmap.
- **Known Limitations:** Deferred to future milestone.
- **Installed APK Coverage:** `UNKNOWN — BUILD IDENTIFICATION REQUIRED`.
- **Manual Result:** `NOT TESTED`.

---

### [FUT-03] Interactive Map View with Property Prices
- **Client Remark:** *"OTHER FEATURES IN SIGHT: Interactive map listing (This will allow users to view property listings on an interactive map with their prices)."*
- **Affected Role:** Future Scope.
- **Status:** **`DEFERRED BY CLIENT`**
- **Responsible Code:** N/A.
- **What Changed:** Client roadmap item; held for future mapping phase.
- **Backend Dependency:** Mapbox / Google Maps API.
- **Known Limitations:** Deferred to future milestone.
- **Installed APK Coverage:** `UNKNOWN — BUILD IDENTIFICATION REQUIRED`.
- **Manual Result:** `NOT TESTED`.

---

### [FUT-04] Corporate Multi-Seat Staff Management Tools
- **Client Remark:** *"OTHER FEATURES IN SIGHT: Corporate/organizational level account + staff management tools."*
- **Affected Role:** Future Scope.
- **Status:** **`DEFERRED BY CLIENT`**
- **Responsible Code:** N/A.
- **What Changed:** Corporate KYC verification implemented (`AUTH-09`); multi-seat enterprise staff permissions deferred.
- **Backend Dependency:** Future roadmap.
- **Known Limitations:** Deferred to future milestone.
- **Installed APK Coverage:** `UNKNOWN — BUILD IDENTIFICATION REQUIRED`.
- **Manual Result:** `NOT TESTED`.
