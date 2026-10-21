# OWNER-LED APK SMOKE TEST CHECKLIST

**Document Version:** 1.0  
**Testing Authority:** Project Owner (Physical Android Hardware / Mac Android Emulator)  
**Verification Baseline:** Initial Baseline (All Statuses: `NOT TESTED`)  
**Target Build:** RENTA Mobile Staging Preview APK  

---

## 1. Testing Policy & Instructions for Project Owner

1. **Owner-Led Authority:** You personally evaluate and approve every test case below on an installable Android APK or Mac emulator. Antigravity does not mark tests `PASS` on your behalf.
2. **Initial State:** Every test case begins as `NOT TESTED`.
3. **Valid Owner Statuses:**
   - `NOT TESTED`: Test has not yet been executed.
   - `PASS`: Visible behavior matches expected result; feature works smoothly.
   - `FAIL`: Feature broke, produced an error, displayed incorrect state, or crashed.
   - `BLOCKED`: Cannot proceed because a prerequisite step or backend endpoint failed.
4. **Capturing Evidence:** For any `FAIL` or `BLOCKED` outcome, note the screen, step, and take a screenshot or screen recording.

---

## 2. Test Account & Staging Fixtures Matrix

Before starting, the following 4 distinct staging accounts should be used or registered:

| Role | Suggested Test Email / Handle | Initial Verification State | Purpose in Smoke Test | Reset / Setup Procedure |
| :--- | :--- | :--- | :--- | :--- |
| **Tenant** | `test-tenant@renta.test` | Verified Email | Search, save, book inspections, apply for rental, chat with Landlord | Register via app or obtain staging credentials |
| **Landlord** | `test-landlord@renta.test` | Basic / Level 1 KYC | Create listings, review applications, assign tenants, inspect inventory | Register via app or obtain staging credentials |
| **Agent** | `test-agent@renta.test` | Verified Agent Profile | Directory profile, agent listings, inquiry handling, subscription boosts | Ensure account has agent role assigned |
| **Artisan / Provider**| `test-artisan@renta.test` | Artisan Category (Plumber / Electrician) | Profile visibility, job discovery, proposal submission, schedule calendar | Register with artisan category |

*Security Rule: Never enter live production passwords, personal banking credentials, or live Paystack cards during testing.*

---

## 3. Session 1 — Authentication & Onboarding

### TC-AUTH-01: App Installation & First Launch
- **Session & Role:** Session 1 | General / Unauthenticated
- **Device:** Android Phone & Mac Emulator
- **Preconditions:** APK file downloaded to device.
- **Exact Actions:**
  1. Install `renta-preview.apk`.
  2. Tap app icon to launch.
- **Expected Visible Result:** Splash screen displays smoothly with RENTA branding, then transitions to Onboarding/Welcome carousel without flickering or crashing.
- **Backend Confirmation:** None.
- **Evidence to Capture:** Screenshot of Welcome screen.
- **Severity if Failed:** P0 (Blocker)
- **Actual Result:** *(To be filled by Owner)*
- **Owner Status:** `NOT TESTED`
- **Notes / Date:**

---

### TC-AUTH-02: New User Registration & Role Selection
- **Session & Role:** Session 1 | New User (Tenant / Landlord)
- **Device:** Android Phone or Mac Emulator
- **Preconditions:** Fresh install or logged out state.
- **Exact Actions:**
  1. From Welcome screen, tap **Register**.
  2. Enter full name, unique staging email, phone number, and password.
  3. Select initial primary role (e.g., Tenant).
  4. Tap **Create Account**.
- **Expected Visible Result:** Form validates input format; loading spinner displays; app transitions to OTP Verification screen or Welcome dashboard.
- **Backend Confirmation:** `POST /auth/register` returns 201 Created.
- **Evidence to Capture:** Screenshot of registration form & transition.
- **Severity if Failed:** P0 (Blocker)
- **Actual Result:** *(To be filled by Owner)*
- **Owner Status:** `NOT TESTED`
- **Notes / Date:**

---

### TC-AUTH-03: OTP Verification
- **Session & Role:** Session 1 | New User
- **Device:** Android Phone or Mac Emulator
- **Preconditions:** Registration submitted; OTP screen visible.
- **Exact Actions:**
  1. Enter received 6-digit OTP code (or staging mock OTP if configured).
  2. Tap **Verify OTP**.
- **Expected Visible Result:** Successful verification prompt, tokens saved, user redirected into authenticated home screen.
- **Backend Confirmation:** `POST /auth/verify-otp` returns 200 OK with JWT tokens.
- **Evidence to Capture:** Screenshot of verification success.
- **Severity if Failed:** P0 (Blocker)
- **Actual Result:** *(To be filled by Owner)*
- **Owner Status:** `NOT TESTED`
- **Notes / Date:**

---

### TC-AUTH-04: User Login & Logout
- **Session & Role:** Session 1 | Existing User
- **Device:** Android Phone or Mac Emulator
- **Preconditions:** Registered user account exists.
- **Exact Actions:**
  1. Launch app, tap **Login**.
  2. Enter valid test email and password.
  3. Tap **Sign In**.
  4. Verify authenticated dashboard loads.
  5. Navigate to Profile > tap **Logout**.
  6. Confirm logout prompt.
- **Expected Visible Result:** Sign in succeeds and lands on dashboard. Logout clears user session, removes tokens, and returns cleanly to Login/Welcome screen.
- **Backend Confirmation:** `POST /auth/login` returns 200; `POST /auth/logout` revokes session.
- **Evidence to Capture:** Screenshot of Profile screen logout confirmation.
- **Severity if Failed:** P0 (Blocker)
- **Actual Result:** *(To be filled by Owner)*
- **Owner Status:** `NOT TESTED`
- **Notes / Date:**

---

### TC-AUTH-05: Forgot / Reset Password Recovery
- **Session & Role:** Session 1 | Existing User
- **Device:** Android Phone or Mac Emulator
- **Preconditions:** On Login screen.
- **Exact Actions:**
  1. Tap **Forgot Password?**.
  2. Enter registered test email.
  3. Tap **Send Reset Code**.
  4. Enter OTP and new password.
  5. Tap **Reset Password**.
- **Expected Visible Result:** Confirmation message displayed; user can log in with new password.
- **Backend Confirmation:** `POST /auth/forgot-password` and `POST /auth/reset-password`.
- **Evidence to Capture:** Screenshot of reset success message.
- **Severity if Failed:** P1
- **Actual Result:** *(To be filled by Owner)*
- **Owner Status:** `NOT TESTED`
- **Notes / Date:**

---

### TC-AUTH-06: Role Switching
- **Session & Role:** Session 1 | Multi-Role User
- **Device:** Android Phone or Mac Emulator
- **Preconditions:** Logged in user with multi-role permissions.
- **Exact Actions:**
  1. Open Profile or Top Navigation Role Switcher.
  2. Switch from **Tenant** to **Landlord** (or **Artisan**).
- **Expected Visible Result:** UI seamlessly switches navigation tabs, header title, and dashboard cards corresponding to the selected role without crashing or stale state.
- **Backend Confirmation:** Token / profile role update or state switch.
- **Evidence to Capture:** Screenshot of switched dashboard tabs.
- **Severity if Failed:** P1
- **Actual Result:** *(To be filled by Owner)*
- **Owner Status:** `NOT TESTED`
- **Notes / Date:**

---

## 4. Session 2 — Tenant Experience

### TC-TEN-01: Property Search & Filtering
- **Session & Role:** Session 2 | Tenant
- **Device:** Android Phone or Mac Emulator
- **Preconditions:** Logged in as Tenant.
- **Exact Actions:**
  1. Navigate to Search / Explore tab.
  2. Enter location keyword (e.g., "Lekki" or "Ikeja").
  3. Open Filter modal: Set Price Range, Property Type (Apartment), Bedrooms (2).
  4. Tap **Apply Filters**.
- **Expected Visible Result:** Property list updates dynamically to show matching listings. Clear empty-state displayed if no listings match.
- **Backend Confirmation:** `GET /properties?search=...&type=...` returns matching array.
- **Evidence to Capture:** Screenshot of filtered results list.
- **Severity if Failed:** P0 (Blocker)
- **Actual Result:** *(To be filled by Owner)*
- **Owner Status:** `NOT TESTED`
- **Notes / Date:**

---

### TC-TEN-02: Property Details & Favorites
- **Session & Role:** Session 2 | Tenant
- **Device:** Android Phone or Mac Emulator
- **Preconditions:** Property listings displayed.
- **Exact Actions:**
  1. Tap a property card to open Property Details.
  2. Scroll through images, amenities, pricing, and landlord info.
  3. Tap the **Heart (Favorite)** icon.
  4. Navigate to Saved / Favorites tab.
  5. Verify property is present. Tap Heart again to unfavorite.
- **Expected Visible Result:** Property details display completely with full image carousel. Favorite icon toggles with optimistic UI update and syncs with Saved screen.
- **Backend Confirmation:** `POST /properties/:id/favorite` and `DELETE /properties/:id/favorite`.
- **Evidence to Capture:** Screenshot of Property Details and Saved screen.
- **Severity if Failed:** P1
- **Actual Result:** *(To be filled by Owner)*
- **Owner Status:** `NOT TESTED`
- **Notes / Date:**

---

### TC-TEN-03: Inspection Booking
- **Session & Role:** Session 2 | Tenant
- **Device:** Android Phone or Mac Emulator
- **Preconditions:** Viewing an active property listing.
- **Exact Actions:**
  1. On Property Details, tap **Book Inspection**.
  2. Select an available date and time slot from the calendar picker.
  3. Add optional inspection note.
  4. Tap **Confirm Booking**.
- **Expected Visible Result:** Inspection confirmed banner or Paystack booking fee modal appears (if required). Booking appears in Tenant's Schedule / Inspections tab as "Pending".
- **Backend Confirmation:** `POST /inspections` returns 201 Created.
- **Evidence to Capture:** Screenshot of confirmation and inspection card.
- **Severity if Failed:** P1
- **Actual Result:** *(To be filled by Owner)*
- **Owner Status:** `NOT TESTED`
- **Notes / Date:**

---

### TC-TEN-04: Rental Application Submission & Status Safeguard
- **Session & Role:** Session 2 | Tenant
- **Device:** Android Phone or Mac Emulator
- **Preconditions:** Viewing an active rental property.
- **Exact Actions:**
  1. Tap **Apply for Rental**.
  2. Fill in employment status, annual income, move-in date, and emergency contact.
  3. Upload required document attachment.
  4. Tap **Submit Application**.
  5. Return to Property Details and Applications tab.
- **Expected Visible Result:** Button changes to "Application Pending" (disabled). In Applications tab, application shows status "Pending". If Landlord declines, button shows "Application Declined" with supported re-application behavior (Phase 5 fix verification).
- **Backend Confirmation:** `POST /tenant/applications` returns 201 Created.
- **Evidence to Capture:** Screenshot of property detail button state and applications list.
- **Severity if Failed:** P0 (Blocker)
- **Actual Result:** *(To be filled by Owner)*
- **Owner Status:** `NOT TESTED`
- **Notes / Date:**

---

### TC-TEN-05: Direct Tenant-to-Landlord Messaging
- **Session & Role:** Session 2 | Tenant
- **Device:** Android Phone or Mac Emulator
- **Preconditions:** Viewing property listing.
- **Exact Actions:**
  1. Tap **Contact Landlord** / **Chat** button.
  2. Type a message: "Hello, is this apartment still available?".
  3. Tap **Send**.
- **Expected Visible Result:** Chat thread opens immediately with landlord's name. Message displays with outgoing bubble and checkmark delivery indicator.
- **Backend Confirmation:** `POST /conversations/:id/messages` or WebSocket send.
- **Evidence to Capture:** Screenshot of active chat screen with sent message.
- **Severity if Failed:** P0 (Blocker)
- **Actual Result:** *(To be filled by Owner)*
- **Owner Status:** `NOT TESTED`
- **Notes / Date:**

---

## 5. Session 3 — Landlord Experience

### TC-LL-01: Create Property Listing & Image Upload
- **Session & Role:** Session 3 | Landlord
- **Device:** Android Phone (recommended for camera test) or Mac Emulator
- **Preconditions:** Logged in as Landlord.
- **Exact Actions:**
  1. Tap **+ Add Property** / **Create Listing**.
  2. Enter Title, Description, Property Type (Residential), Rent Amount, Payment Frequency (Yearly).
  3. Enter Address, State, LGA.
  4. Tap **Add Photos** > Select 3 images from gallery (or take photo).
  5. Select Amenities (Water, Electricity, Security).
  6. Tap **Publish Listing**.
- **Expected Visible Result:** Progress indicator displays during image upload; listing created successfully; appears under Landlord's "My Properties" tab with "Published" / "Active" status.
- **Backend Confirmation:** `POST /landlord/properties` with multipart image upload returns 201.
- **Evidence to Capture:** Screenshot of uploaded listing in My Properties.
- **Severity if Failed:** P0 (Blocker)
- **Actual Result:** *(To be filled by Owner)*
- **Owner Status:** `NOT TESTED`
- **Notes / Date:**

---

### TC-LL-02: Inspection Request Management
- **Session & Role:** Session 3 | Landlord
- **Device:** Android Phone or Mac Emulator
- **Preconditions:** Tenant has booked an inspection (TC-TEN-03).
- **Exact Actions:**
  1. Navigate to Landlord Schedule / Inspections.
  2. Tap the pending inspection request from Tenant.
  3. Tap **Accept Inspection** (or **Reschedule**).
- **Expected Visible Result:** Status changes to "Confirmed". Time slot is booked on Landlord calendar.
- **Backend Confirmation:** `PATCH /landlord/inspections/:id` updates status.
- **Evidence to Capture:** Screenshot of Confirmed inspection item.
- **Severity if Failed:** P1
- **Actual Result:** *(To be filled by Owner)*
- **Owner Status:** `NOT TESTED`
- **Notes / Date:**

---

### TC-LL-03: Rental Application Review (Accept / Decline)
- **Session & Role:** Session 3 | Landlord
- **Device:** Android Phone or Mac Emulator
- **Preconditions:** Tenant has submitted an application (TC-TEN-04).
- **Exact Actions:**
  1. Open Landlord Dashboard > **Applications**.
  2. Tap the submitted application.
  3. Review tenant details and attachments.
  4. Tap **Approve** (or **Decline** with reason).
- **Expected Visible Result:** Status updates immediately. Tenant receives notification or updated status upon app reload.
- **Backend Confirmation:** `PATCH /landlord/applications/:id/status`.
- **Evidence to Capture:** Screenshot of reviewed application state.
- **Severity if Failed:** P0 (Blocker)
- **Actual Result:** *(To be filled by Owner)*
- **Owner Status:** `NOT TESTED`
- **Notes / Date:**

---

### TC-LL-04: Tenant Tenancy Assignment & Lease Consent Safeguard
- **Session & Role:** Session 3 | Landlord
- **Device:** Android Phone or Mac Emulator
- **Preconditions:** Landlord has an active property.
- **Exact Actions:**
  1. Open Property > **Tenants** > Tap **Assign Tenant** / **Invite Tenant**.
  2. Enter tenant email and lease dates.
  3. Tap **Send Invitation**.
- **Expected Visible Result:**
  - *Current Implementation Check:* If assigning directly, verify whether tenant status appears as "Invited" or "Active".
  - *Safeguard Check (DEP-08/DEP-09):* Verify whether tenant must accept invitation before tenancy becomes binding.
- **Backend Confirmation:** `POST /landlord/properties/:id/tenants/invite`.
- **Evidence to Capture:** Screenshot of Tenant status in Landlord property view.
- **Severity if Failed:** P1
- **Actual Result:** *(To be filled by Owner)*
- **Owner Status:** `NOT TESTED`
- **Notes / Date:**

---

### TC-LL-05: Property Inventory Checklist
- **Session & Role:** Session 3 | Landlord
- **Device:** Android Phone or Mac Emulator
- **Preconditions:** Viewing an active property.
- **Exact Actions:**
  1. Open Property Details > **Inventory Checklist**.
  2. Tap **Add Inventory Item** (e.g., "Air Conditioner - Master Bedroom", Condition: "Good").
  3. Save item.
- **Expected Visible Result:** Inventory item displays in list. Status badge updates without false positive (Phase 5 fix verification).
- **Backend Confirmation:** `POST /properties/:id/inventory`.
- **Evidence to Capture:** Screenshot of Inventory checklist screen.
- **Severity if Failed:** P1
- **Actual Result:** *(To be filled by Owner)*
- **Owner Status:** `NOT TESTED`
- **Notes / Date:**

---

## 6. Session 4 — Agent Experience

### TC-AGT-01: Agent Directory Profile & Filters
- **Session & Role:** Session 4 | Agent / Public User
- **Device:** Android Phone or Mac Emulator
- **Preconditions:** Agent profile registered on staging.
- **Exact Actions:**
  1. From Home/Explore, navigate to **Find an Agent** / Agent Directory.
  2. Filter agents by location (e.g., "Lagos") and specialty (Sales / Rentals).
  3. Tap an Agent Card.
- **Expected Visible Result:** Agent list renders with avatar, rating, and verified badge. Agent profile displays bio, contact options, and active listings.
- **Backend Confirmation:** `GET /agents` and `GET /agents/:id`.
- **Evidence to Capture:** Screenshot of Agent Profile screen.
- **Severity if Failed:** P1
- **Actual Result:** *(To be filled by Owner)*
- **Owner Status:** `NOT TESTED`
- **Notes / Date:**

---

### TC-AGT-02: Agent Inquiry Workflow (Safeguard Check)
- **Session & Role:** Session 4 | Tenant or Buyer inquiring with Agent
- **Device:** Android Phone or Mac Emulator
- **Preconditions:** Viewing an Agent Profile.
- **Exact Actions:**
  1. On Agent Profile, tap **Hire Agent** / **Send Inquiry**.
  2. Enter inquiry message and requirements.
  3. Tap **Send Inquiry**.
- **Expected Visible Result:** System creates conversation with the Agent's verified backend User ID (`context_type: "hire_agent"`). Chat opens with the agent without error.
- **Backend Confirmation:** `POST /conversations` with `recipient_id: agent.user_id`.
- **Evidence to Capture:** Screenshot of created inquiry chat.
- **Severity if Failed:** P0 (Blocker)
- **Actual Result:** *(To be filled by Owner)*
- **Owner Status:** `NOT TESTED`
- **Notes / Date:**

---

### TC-AGT-03: Agent Listings & Boost Subscription
- **Session & Role:** Session 4 | Agent
- **Device:** Android Phone or Mac Emulator
- **Preconditions:** Logged in as Agent.
- **Exact Actions:**
  1. Navigate to Agent Listings management.
  2. Tap **Boost Listing** / **Upgrade Plan**.
  3. Select plan (e.g., Premium 30 Days).
  4. Observe Paystack checkout flow.
- **Expected Visible Result:** Subscription pricing options display clearly. Tapping checkout initiates Paystack test mode modal.
- **Backend Confirmation:** `POST /subscriptions/initialize` or plan query.
- **Evidence to Capture:** Screenshot of Boost options and payment modal.
- **Severity if Failed:** P1
- **Actual Result:** *(To be filled by Owner)*
- **Owner Status:** `NOT TESTED`
- **Notes / Date:**

---

## 7. Session 5 — Service Provider (Artisan) Experience

### TC-ART-01: Artisan Profile & Public Directory
- **Session & Role:** Session 5 | Artisan & Poster
- **Device:** Android Phone or Mac Emulator
- **Preconditions:** Artisan account configured.
- **Exact Actions:**
  1. From Home screen, tap **Services** / **Find Artisans**.
  2. Select category (e.g., "Plumbing").
  3. Tap an artisan card to view profile, hourly rates, reviews, and portfolio.
- **Expected Visible Result:** If backend endpoint `GET /service-providers` is live, directory renders. If currently pending (`DEP-01`), verify graceful empty or fallback state.
- **Backend Confirmation:** `GET /service-providers` (`DEP-01`).
- **Evidence to Capture:** Screenshot of Services Directory.
- **Severity if Failed:** P0 for public release; P1 for internal QA.
- **Actual Result:** *(To be filled by Owner)*
- **Owner Status:** `NOT TESTED`
- **Notes / Date:**

---

### TC-ART-02: Job Discovery & Proposal Submission
- **Session & Role:** Session 5 | Artisan
- **Device:** Android Phone or Mac Emulator
- **Preconditions:** A job has been posted by a Landlord/Tenant.
- **Exact Actions:**
  1. Log in as Artisan > Navigate to **Jobs Board**.
  2. Tap an open job (e.g., "Fix leaking kitchen pipe").
  3. Tap **Submit Proposal**.
  4. Enter estimated cost (e.g., ₦15,000), timeline (1 day), and cover message.
  5. Tap **Submit Proposal**.
- **Expected Visible Result:** Confirmation toast displayed. Job detail updates to show "Proposal Submitted".
- **Backend Confirmation:** `POST /jobs/:id/proposals` returns 201.
- **Evidence to Capture:** Screenshot of submitted proposal status.
- **Severity if Failed:** P0 (Blocker)
- **Actual Result:** *(To be filled by Owner)*
- **Owner Status:** `NOT TESTED`
- **Notes / Date:**

---

### TC-ART-03: Job Proposal Authorization & Acceptance (Dual-Role Safeguard)
- **Session & Role:** Session 5 | Job Poster (Landlord) vs. Non-Owner
- **Device:** Dual Device (Mac Emulator as Landlord, Phone as 3rd party)
- **Preconditions:** Proposal submitted for Landlord's job.
- **Exact Actions:**
  1. **As Non-Owner User:** Attempt to view proposals modal on someone else's job.
     - *Verify:* Acceptance/Rejection buttons are strictly hidden or disabled (fail-closed check).
  2. **As Verified Job Owner (Landlord):** Open job > View proposals.
     - *Verify:* Accept and Reject buttons are visible.
  3. Tap **Accept Proposal**.
- **Expected Visible Result:** Proposal is accepted; contract/job status moves to "Assigned" or "In Progress".
- **Backend Confirmation:** `PATCH /jobs/:jobId/proposals/:proposalId/accept`.
- **Evidence to Capture:** Screenshot of Job Owner vs. Non-Owner proposal screen.
- **Severity if Failed:** P0 (Security & Authorization Blocker)
- **Actual Result:** *(To be filled by Owner)*
- **Owner Status:** `NOT TESTED`
- **Notes / Date:**

---

### TC-ART-04: Artisan Schedule Creation, Isolation & Persistence
- **Session & Role:** Session 5 | Artisan
- **Device:** Android Phone or Mac Emulator
- **Preconditions:** Logged in as Artisan.
- **Exact Actions:**
  1. Open **Schedule / Calendar** tab.
  2. Tap **+ Add Event / Slot** (e.g., "Plumbing Inspection at Lekki", 10:00 AM - 12:00 PM).
  3. Save event. Verify it appears on calendar.
  4. **Force close the app** from task switcher.
  5. Relaunch app > Open Calendar.
  6. **Account Isolation Check:** Log out > Log in as Tenant > Open Calendar.
- **Expected Visible Result:** Event persists after app restart. When logging in as another user, the artisan's private calendar events DO NOT leak (Phase 6 account isolation verification).
- **Backend Confirmation:** Local storage isolation & hydration check.
- **Evidence to Capture:** Screenshot of calendar after relaunch and under alternate account.
- **Severity if Failed:** P1
- **Actual Result:** *(To be filled by Owner)*
- **Owner Status:** `NOT TESTED`
- **Notes / Date:**

---

## 8. Session 6 — Payments, Messaging & Notifications

### TC-PAY-01: Paystack Test Mode Checkout
- **Session & Role:** Session 6 | Tenant or Landlord
- **Device:** Android Phone or Mac Emulator
- **Preconditions:** Any payable workflow (e.g., Subscription, Inspection Fee).
- **Exact Actions:**
  1. Initiate payment.
  2. On Paystack modal, select **Card**.
  3. Enter standard Paystack test card:
     - Card Number: `4084 0840 8408 4084`
     - Expiry: `12/30` | CVV: `408` | PIN: `1234`
  4. Tap **Pay ₦...**.
  5. On simulated OTP screen, enter `123456` > Tap **Submit**.
- **Expected Visible Result:** Webview shows green success checkmark, auto-closes, and returns to RENTA app showing "Payment Successful" screen. Entitlement or booking activates immediately.
- **Backend Confirmation:** `POST /payments/verify` or webhook trigger.
- **Evidence to Capture:** Screenshot of Paystack success screen and app confirmation.
- **Severity if Failed:** P0 (Blocker)
- **Actual Result:** *(To be filled by Owner)*
- **Owner Status:** `NOT TESTED`
- **Notes / Date:**

---

### TC-PAY-02: Paystack Failed / Cancelled Checkout
- **Session & Role:** Session 6 | Tenant or Landlord
- **Device:** Android Phone or Mac Emulator
- **Preconditions:** Initiating payment.
- **Exact Actions:**
  1. On Paystack modal, tap **Close / Cancel** (or enter failed test card).
- **Expected Visible Result:** Modal dismisses safely. App displays "Payment Cancelled" or "Transaction Failed" banner without crashing, freezing, or granting false entitlements.
- **Backend Confirmation:** No entitlement granted.
- **Evidence to Capture:** Screenshot of cancellation handling.
- **Severity if Failed:** P1
- **Actual Result:** *(To be filled by Owner)*
- **Owner Status:** `NOT TESTED`
- **Notes / Date:**

---

### TC-MSG-01: Live Chat Delivery & Unread Counter
- **Session & Role:** Session 6 | Two Users (Dual Device: Phone & Emulator)
- **Device:** Physical Android Phone + Mac Emulator
- **Preconditions:** Active conversation between User A and User B.
- **Exact Actions:**
  1. User A (Phone) types and sends: "Testing real-time delivery".
  2. Observe User B's (Emulator) inbox and chat screen.
  3. If User B is outside the chat, verify unread badge increments.
  4. User B opens chat: verify unread badge clears.
- **Expected Visible Result:** Message appears in real-time or within 2 seconds via WebSocket/polling. Unread badges sync accurately.
- **Backend Confirmation:** Socket event or `GET /conversations/:id/messages`.
- **Evidence to Capture:** Screenshot of both devices showing conversation thread.
- **Severity if Failed:** P1
- **Actual Result:** *(To be filled by Owner)*
- **Owner Status:** `NOT TESTED`
- **Notes / Date:**

---

### TC-MSG-02: Chat Pin, Mute & Delete Safeguard Check
- **Session & Role:** Session 6 | Any User
- **Device:** Android Phone or Mac Emulator
- **Preconditions:** In Inbox list.
- **Exact Actions:**
  1. Long press or swipe a conversation.
  2. Inspect available actions.
- **Expected Visible Result:** In accordance with Phase 6 instructions (`DEP-10`), these actions must NOT execute fake local operations or claim server persistence until backend endpoints are delivered. If action buttons are disabled or hidden, verify graceful handling.
- **Backend Confirmation:** `DEP-10` backend dependency.
- **Evidence to Capture:** Screenshot of conversation options.
- **Severity if Failed:** P2
- **Actual Result:** *(To be filled by Owner)*
- **Owner Status:** `NOT TESTED`
- **Notes / Date:**

---

### TC-NOTIF-01: Push Notification Delivery on Physical Device
- **Session & Role:** Session 6 | Physical Android Phone
- **Device:** Physical Android Phone (Required)
- **Preconditions:** App installed on phone; notifications granted; user logged in.
- **Exact Actions:**
  1. Put RENTA app in the background (press Home button) or lock screen.
  2. From another device, send a chat message or trigger an inspection update to this account.
  3. Observe Android notification shade.
- **Expected Visible Result:** Android system notification appears with RENTA logo, sender name, and message preview. Tapping notification opens the app directly to the relevant chat/inspection screen.
- **Backend Confirmation:** Staging backend dispatches push notification to Expo token.
- **Evidence to Capture:** Screenshot of Android notification shade.
- **Severity if Failed:** P1
- **Actual Result:** *(To be filled by Owner)*
- **Owner Status:** `NOT TESTED`
- **Notes / Date:**

---

### TC-SYS-01: App Sleep, Termination & Session Restoration
- **Session & Role:** Session 6 | General
- **Device:** Physical Android Phone or Mac Emulator
- **Preconditions:** Logged in user with active profile.
- **Exact Actions:**
  1. Open app > navigate to an inner screen (e.g., Saved Properties).
  2. Open Android Recent Apps / Task Switcher.
  3. Swipe up to force close (kill) RENTA.
  4. Wait 10 seconds.
  5. Tap RENTA icon to relaunch.
- **Expected Visible Result:** App relaunches smoothly without crash. User remains logged in (SecureStore restores auth tokens); user is not forced to re-login.
- **Backend Confirmation:** Auth token validation.
- **Evidence to Capture:** Screen recording or screenshot of post-relaunch state.
- **Severity if Failed:** P0 (Blocker)
- **Actual Result:** *(To be filled by Owner)*
- **Owner Status:** `NOT TESTED`
- **Notes / Date:**
