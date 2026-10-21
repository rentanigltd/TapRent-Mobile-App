# Practical Android APK End-to-End Test Plan

**Document Version:** 2.0  
**Target Platform:** Physical Android Device & Mac Android Emulator  
**Evaluation Base:** Commit `2a2604d` (`fix: complete phase 6 workflows and acceptance safeguards`)  
**Target Release:** Internal Staging Preview APK  
**Testing Authority:** Project Owner (Physical Acceptance) & Antigravity (Technical Support)  
**Policy Baseline:** Permanent QA Responsibility Policy  

---

## 1. Quality Policy & Execution Protocol

1. **Owner-Led QA Policy:** The project owner personally conducts all manual test execution and final user acceptance testing on a physical Android phone and Mac Android emulator.
2. **Distinction of Verification:** Developer technical verification (automated unit/mock tests, TypeScript strict checks) is strictly distinguished from physical device manual testing.
3. **Initial Test State:** All manual test cases start as `NOT TESTED`.
4. **Defect Tracking:** Any defect discovered during testing must follow the 9-step workflow documented in [OWNER_BUG_REPORT_TEMPLATE.md](file:///Users/macbook/devs/RENTA-MOBILE-APP/audit-reports/OWNER_BUG_REPORT_TEMPLATE.md).
5. **Session Checklist:** For beginner-friendly sequential test execution, refer to [OWNER_APK_SMOKE_TEST_CHECKLIST.md](file:///Users/macbook/devs/RENTA-MOBILE-APP/audit-reports/OWNER_APK_SMOKE_TEST_CHECKLIST.md).

---

## 2. Test Environment & Staging Prerequisites

### 2.1 Staging Environment Parameters
- **Backend API Base URL:** `https://api.renta.com.ng/api/v1` (Configured in `.env` and `eas.json`)
- **WebSocket Gateway:** `wss://api.renta.com.ng/ws` (with automatic REST fallback)
- **Paystack Payment Mode:** Test Mode Only (`pk_test_...` - Never use production keys)
- **Target OS Compatibility:** Android 9.0+ (API Level 28+) through Android 14/15 (API Level 34/35)

### 2.2 Dedicated Staging Persona Accounts
Four separate staging accounts are required to evaluate end-to-end multi-role interactions:

| Persona Role | Recommended Staging ID | Initial Setup State | Primary Test Workflows |
| :--- | :--- | :--- | :--- |
| **Persona 1: Tenant** | `tenant_qa@renta.test` | Verified Email, Level 1 KYC | Property search, filters, booking inspection, rental application, tenant chat. |
| **Persona 2: Landlord** | `landlord_qa@renta.test` | Registered Landlord | Property listing creation, inspection slots, application review, tenant assignment. |
| **Persona 3: Agent** | `agent_qa@renta.test` | Verified Agent Profile | Directory profile, agent listings, inquiry handling (`TC-AGT-02`), boost subscription. |
| **Persona 4: Service Provider** | `artisan_qa@renta.test` | Registered Trade (Electrician) | Job feed, proposal submission (`TC-ART-02`), schedule calendar persistence (`TC-ART-04`). |

---

## 3. Role 1 — Tenant End-to-End Test Suite

| Test ID | Scenario / Feature | Step-by-Step Instructions | Expected Visible Results | Owner Manual Status | Canonical Dependency / Note |
| :--- | :--- | :--- | :--- | :---: | :--- |
| **TC-TEN-01** | **Onboarding & KYC** | 1. Launch APK; tap "Sign Up".<br/>2. Enter phone and receive OTP.<br/>3. Select "Tenant".<br/>4. Open Verification; select "NIN Slip"; attach sample image. | Form submits; status card updates to "Verification in Progress"; resubmission inputs lock. | `NOT TESTED` | Automated tests pass; requires physical device test. |
| **TC-TEN-02** | **Property Discovery & Multi-Filter** | 1. From Home, tap "Category" chip; select "Apartment".<br/>2. Tap "Type"; select "For Rent".<br/>3. Open Filter modal; set State="Lagos", Min Price="1,000,000".<br/>4. Tap "Apply Filters". | Feed instantly reloads showing only apartments for rent matching the price and location bounds. | `NOT TESTED` | Verify dynamic query update on device. |
| **TC-TEN-03** | **Property Details Layout & Gallery** | 1. Tap an Apartment card.<br/>2. Verify vertical section layout sequence.<br/>3. Tap property hero image. | Image opens in fullscreen viewer with swipe paging. Details order: Image -> Specs -> Amenities -> Price Breakdown -> Publisher Avatar. | `NOT TESTED` | Gesture smoke test on Android. |
| **TC-TEN-04** | **Inspection Booking Availability** | 1. Tap "Book Inspection" on property details.<br/>2. Inspect calendar dates.<br/>3. Select an available date; pick slot.<br/>4. Confirm booking. | Past dates are greyed out and unselectable. Booking confirms; receipt card shows booking details. | `NOT TESTED` | Calendar slot verification. |
| **TC-TEN-05** | **Pre-Application Warning Dialog** | 1. On an eligible rental property, tap "Apply for Rent". | Modal appears warning: *"We strongly recommend scheduling an in-person physical inspection before applying."* Two buttons: "Book Inspection First" and "Proceed Anyway". | `NOT TESTED` | Phase 5 safeguard check. |
| **TC-TEN-06** | **Rental Application Status Derivation** | 1. Tap "Proceed Anyway"; complete form; submit.<br/>2. Return to property details.<br/>3. Simulate backend rejection of application. | After submit, button displays disabled "Applied". When backend marks application rejected, button updates to "Application Declined" with contact action. | `NOT TESTED` | `DEP-06` (Application cancellation is pending). |
| **TC-TEN-07** | **Post-Inspection Inventory Logging** | 1. Open completed inspection under My Inspections.<br/>2. Tap "Post Inspection Tasks".<br/>3. Confirm physical attendance.<br/>4. Score inventory accuracy (e.g. 85%) and submit. | Submission succeeds; status updates to "Completed"; "Accuracy Logged" badge appears; duplicate submission is blocked. | `NOT TESTED` | HTTP error resilience check. |
| **TC-TEN-08** | **Active Lease & Ticket Submission** | 1. Navigate to My Portal -> Active Lease.<br/>2. Tap "Report an Issue / Service Request".<br/>3. Select Landlord; describe plumbing issue; submit. | Conversation room initializes with `service_request` context and lands in chat details with prefilled ticket details. | `NOT TESTED` | Ticket review flow check. |
| **TC-TEN-09** | **Native Share Sheet** | 1. Open any property details screen.<br/>2. Tap the Share icon in the header. | Native Android system share dialog opens displaying external apps (WhatsApp, SMS, Gmail, Telegram). | `NOT TESTED` | Physical OS share sheet verification. |
| **TC-TEN-10** | **Match Alert Upgrade Path** | 1. Open Match Alerts; save 1 free alert.<br/>2. Attempt to save a second alert. | Modal intercepts with "Alert Limit Reached" and presents an "Upgrade Now" button routing to `/profile/premium`. | `NOT TESTED` | Free tier limit check. |

---

## 4. Role 2 — Landlord End-to-End Test Suite

| Test ID | Scenario / Feature | Step-by-Step Instructions | Expected Visible Results | Owner Manual Status | Canonical Dependency / Note |
| :--- | :--- | :--- | :--- | :---: | :--- |
| **TC-LAND-01** | **Property Creation Wizard** | 1. From Home, tap `+` icon beside notification bell.<br/>2. Step 1: Select "House", enter title, state, LGA.<br/>3. Step 2: Fill bedrooms, parking, amenities.<br/>4. Step 3: Enter rent, caution fee, legal fee.<br/>5. Step 4: Preview card; tap "Publish Listing". | Step 4 displays interactive preview matching live feed layout. Listing publishes and appears in "My Listings". | `NOT TESTED` | Camera/gallery upload on Android. |
| **TC-LAND-02** | **Listing Management (Unpublish/Delete)** | 1. Navigate to My Listings.<br/>2. On active property, tap menu; select "Unpublish".<br/>3. Navigate away and return to My Listings. | Property status reflects "Unpublished" (Draft); does not reappear in public search feed. | `NOT TESTED` | Listing status persistence. |
| **TC-LAND-03** | **Inspection Slot Schedule Setup** | 1. Open Calendar; tap "Set Inspection Slots".<br/>2. Select property; pick upcoming Saturday and Sunday.<br/>3. Set slots: 10:00 AM - 12:00 PM; save. | Slots persist in backend; prospective tenants now see Saturday and Sunday as selectable dates. | `NOT TESTED` | Slot calendar scheduling. |
| **TC-LAND-04** | **Tenant Assignment & Consent Check** | 1. Open My Portal -> Assign Tenant.<br/>2. Select vacant property; enter tenant phone number.<br/>3. Input lease start date and annual rent; tap "Assign". | If phone matches registered tenant, tenancy assigns. If tenant is not found (404), app displays informative dialog: *"Tenant phone number is not registered on Renta yet."* | `NOT TESTED` | `DEP-08` / `DEP-09`: Backend lease invitation link required. |
| **TC-LAND-05** | **Job Posting for Artisans** | 1. Open Menu -> Job Leads & Quotes -> "Post a Job".<br/>2. Select Trade: "Plumbing"; enter budget: ₦25,000.<br/>3. Attach photo; enter description; submit. | Job publishes to the public Service Provider job feed and appears under "My Posted Jobs". | `NOT TESTED` | Trade job creation check. |
| **TC-LAND-06** | **Proposal Review & Authorization** | 1. Open "My Posted Jobs"; tap job with received bids.<br/>2. Tap "View Proposals".<br/>3. Verify authorization banner and action buttons. | Verified job owner sees "Hire & Assign" and "Reject" buttons. Non-owners see read-only badge. | `NOT TESTED` | Fail-closed security safeguard check. |
| **TC-LAND-07** | **Proposal Acceptance & Directory Auto-Add** | 1. As verified job owner, tap "Hire & Assign" on artisan bid.<br/>2. Confirm assignment prompt.<br/>3. Navigate to Menu -> Directory -> Saved. | Proposal status updates to "Assigned Winner"; artisan is automatically added to Landlord's saved directory bookmarks. | `NOT TESTED` | Phase 6 directory auto-save verification. |
| **TC-LAND-08** | **Tenant Ticket Resolution** | 1. Open Menu -> Ticket Review.<br/>2. Tap active tenant plumbing issue.<br/>3. Reply via chat thread; update status to "Resolved". | Message delivers to tenant; ticket moves to Resolved section. | `NOT TESTED` | Ticket review flow check. |
| **TC-LAND-09** | **Wallet Fee Policy & Withdrawal** | 1. Open Menu -> My Wallet.<br/>2. Tap "Withdraw Funds".<br/>3. Enter ₦20,000.<br/>4. Verify fee policy card; enter login password; submit. | Fee breakdown transparently deducts processing fee. Correct password confirms withdrawal; wrong password displays error. | `NOT TESTED` | Password challenge check. |

---

## 5. Role 3 — Agent End-to-End Test Suite

| Test ID | Scenario / Feature | Step-by-Step Instructions | Expected Visible Results | Owner Manual Status | Canonical Dependency / Note |
| :--- | :--- | :--- | :--- | :---: | :--- |
| **TC-AGT-01** | **Corporate KYC & Verification** | 1. Switch to Agent account.<br/>2. Open Verification -> Corporate.<br/>3. Fill CAC Number, Company Name, Tax ID (TIN).<br/>4. Upload CAC Certificate; submit. | Submission succeeds; status card displays "Under Review (Corporate Agent)"; inputs lock against duplicate submission. | `NOT TESTED` | Document image upload check. |
| **TC-AGT-02** | **90-Day Name Change Cooldown** | 1. Open Edit Profile.<br/>2. Alter Agent Full Name; tap "Save Changes".<br/>3. Immediately attempt to change name again. | First change updates name. Second attempt is blocked with caution toast: *"Account name can only be changed once every 90 days."* | `NOT TESTED` | `DEP-05`: Client enforces; backend cooldown check pending. |
| **TC-AGT-03** | **View Agent Listings Filter** | 1. Open public Agent profile.<br/>2. Tap "View Agent Listings".<br/>3. Observe redirected Discovery feed.<br/>4. Tap "Clear" on active filter banner. | Feed displays active banner *"Showing properties managed by [Agent Name]"*. Clear chip immediately restores full feed. | `NOT TESTED` | Agent listings filter check. |
| **TC-AGT-04** | **Inquire Agent Conversation Dispatch** | 1. Log in as Tenant; navigate to Agent profile.<br/>2. Tap "Inquire Agent".<br/>3. Observe network dispatch and navigation. | Double-tap locked with spinner. Conversation initiates with `context_type: "hire_agent"`, routing to chat details with prefilled inquiry message. | `NOT TESTED` | Recipient ID binding verification. |
| **TC-AGT-05** | **Agent Inquiry with Missing User ID** | 1. Test against agent profile lacking `user_id`.<br/>2. Tap "Inquire Agent". | App intercepts: blocks conversation mutation; displays toast *"Agent user account is unavailable for direct inquiry."* | `NOT TESTED` | Fail-closed guard check. |
| **TC-AGT-06** | **Prime Access Subscription Pass** | 1. Open Menu -> Subscriptions.<br/>2. Select "Prime Access (Monthly)".<br/>3. Tap "Subscribe Now"; open Paystack modal.<br/>4. Complete test card payment. | Paystack webview confirms payment; user profile displays active Prime badge with 30 days remaining. | `NOT TESTED` | Paystack test card checkout. |
| **TC-AGT-07** | **Portfolio Multi-Listing Oversight** | 1. Open My Portfolio.<br/>2. Inspect published listings, active view counts, and total inquiries. | Portfolio card aggregates total properties managed and active tenant leads accurately. | `NOT TESTED` | Portfolio summary check. |

---

## 6. Role 4 — Service Provider End-to-End Test Suite

| Test ID | Scenario / Feature | Step-by-Step Instructions | Expected Visible Results | Owner Manual Status | Canonical Dependency / Note |
| :--- | :--- | :--- | :--- | :---: | :--- |
| **TC-SP-01** | **Role Switch & Trade Lock Warning** | 1. Switch account to Service Provider.<br/>2. Select trade: "Electrician".<br/>3. Observe confirmation dialog. | Dialog explicitly warns: *"Your primary trade selection cannot be changed after setup. Contact support for reassignment."* Confirming sets trade. | `NOT TESTED` | Trade lock dialog check. |
| **TC-SP-02** | **Job Leads Feed & Trade Filtering** | 1. Open Home tab (SP Job Feed).<br/>2. Tap Search; type "Inverter".<br/>3. Open Filter; set State="Lagos", Budget > ₦30,000. | Feed reloads showing only inverter and electrical jobs matching location and budget. Real estate fields omitted. | `NOT TESTED` | SP feed filtering check. |
| **TC-SP-03** | **Job Proposal Submission** | 1. Tap an open Plumbing job lead.<br/>2. Review client description and budget.<br/>3. Tap "Submit Quote / Proposal".<br/>4. Enter quote: ₦22,000; delivery: "2 Days"; pitch message.<br/>5. Submit. | Proposal submits via `POST /jobs/:id/apply`. Button updates to "Proposal Submitted"; proposal appears under "My Proposals -> Pending". | `NOT TESTED` | Proposal submission check. |
| **TC-SP-04** | **Proposal Status Lifecycle** | 1. Open My Proposals.<br/>2. Toggle status tabs: "Pending", "Accepted", "Rejected", "Withdrawn". | Lists correctly partition proposals according to their backend status. | `NOT TESTED` | Status partition check. |
| **TC-SP-05** | **Schedule CRUD Operations** | 1. Open Menu -> My Schedule -> Job Schedule tab.<br/>2. Tap `+` (Add Task); title: "Wire distribution box", date: tomorrow, time: 2:00 PM.<br/>3. Edit task title to "Wire main breaker".<br/>4. Toggle completion checkbox. | Task appears in calendar list; updates in real-time; persists to `@renta_sp_schedule_events_${userId}`. | `NOT TESTED` | Local calendar CRUD check. |
| **TC-SP-06** | **Schedule Persistence across Forced App Kill** | 1. Create a custom schedule entry.<br/>2. Swipe away/force kill Renta app process from Android Recent Apps.<br/>3. Re-launch Renta app from app drawer.<br/>4. Navigate back to My Schedule. | Previously created task is restored from `AsyncStorage` and appears in the calendar for tomorrow. | `NOT TESTED` | Process death recovery check. |
| **TC-SP-07** | **Visual Badging Distinction** | 1. View calendar event list containing both a verified client booking and a manual task. | Verified booking renders green badge *"Verified Booking"*. Manual task renders slate badge *"Local Schedule Entry"*. | `NOT TESTED` | Phase 6 visual badging check. |
| **TC-SP-08** | **Artisan Review Submission from Chat** | 1. Open conversation with job client.<br/>2. Tap 3-dots menu -> "Rate Experience".<br/>3. Select 5 stars; enter review text; submit. | Review dispatches via `POST /reviews` with `target_type: "service_provider"`. Toast confirms submission; duplicate review is blocked. | `NOT TESTED` | In-chat rating flow check. |

---

## 7. System-Wide Integration Scenarios

| Test ID | Scenario / Feature | Step-by-Step Instructions | Expected Visible Results | Owner Manual Status | Canonical Dependency / Note |
| :--- | :--- | :--- | :--- | :---: | :--- |
| **TC-SYS-01** | **WebSocket Disconnect in-Flight** | 1. Open active chat; disconnect network while typing.<br/>2. Tap Send.<br/>3. Observe delivery state indicators. | Message enters optimistic "sending"; times out to amber "unknown" (Delivery Uncertain). Prevents blind auto-duplicate; prompts user to check connection. | `NOT TESTED` | `DEP-07`: WebSocket ACK frame pending. |
| **TC-SYS-02** | **Account Switching Isolation** | 1. Log in as Artisan A; add 3 schedule tasks.<br/>2. Log out; log in as Landlord B.<br/>3. Open My Schedule and Directory Bookmarks. | Landlord B does not see Artisan A's schedule entries or saved bookmarks. Re-logging into Artisan A restores A's tasks. | `NOT TESTED` | Account isolation check. |
| **TC-SYS-03** | **Push Notification Delivery** | 1. Log in as Tenant; minimize app to background.<br/>2. From Landlord device, send chat message. | Android heads-up push banner displays sender name and message preview. Tapping banner deep-links directly to chat room. | `NOT TESTED` | Hardware physical phone verification required. |
| **TC-SYS-04** | **Flaky Network Resilience** | 1. Enable Android Network Throttling (3G Slow).<br/>2. Perform Property Search and Bookmark save. | Skeleton loaders display; retry banners appear if timeout occurs; app never displays white unhandled crash screen. | `NOT TESTED` | Network resiliency check. |
