# Step-by-Step Manual Testing Guide for Project Owner

**Document Version:** 1.0  
**Testing Authority:** Project Owner (Personal Physical Android Testing & Acceptance)  
**Target Application:** RENTA Mobile (`com.renta.mobileapp`)  
**Target Devices:** Physical Android Phone (Primary) + Mac Android Emulator (Secondary for Two-Device Tests)  
**All Initial Test Results:** `NOT TESTED`  

---

## How to Use This Guide

This guide is designed for you to test RENTA personally without needing to read or understand any source code. Every test uses the exact screen titles, buttons, and menus present in the application.

- **Single Device Tests:** Can be completed entirely on your physical Android phone.
- **Two-Device Tests:** Ideal for testing multi-party interactions (e.g., Tenant chatting with Landlord, or Landlord accepting an Artisan's bid). You can log in on your phone as Role A and on your Mac emulator as Role B.
- **Reporting Results:** After testing a feature, mark your result as `PASS`, `FAIL`, or `BLOCKED` and note any observations.

---

## 1. Registration, Login, Onboarding & KYC

### Test ID: AUTH-01
- **Client requested:** Wrong passwords shouldn't be accepted when authenticating sensitive actions like withdrawals from the wallet.
- **Implementation status:** `IMPLEMENTED IN SOURCE`
- **Who should log in:** Landlord or Agent (with a wallet balance).
- **Before starting:** Ensure your test account has some funds in the wallet.
- **Step-by-step test:**
  1. Open the RENTA app on your Android phone.
  2. Tap the **Menu** tab (bottom right).
  3. Tap **My Wallet** (located directly below Refer & Earn).
  4. Tap the **Withdraw Funds** button.
  5. Enter an amount (e.g., ₦5,000) and select or add a bank account.
  6. Tap **Continue to Withdrawal**.
  7. When the password challenge prompt appears, enter an **intentionally wrong password** (e.g., `wrongpass123`).
  8. Tap **Confirm Withdrawal**. Observe the error.
  9. Now enter your **correct account login password** and tap **Confirm Withdrawal**.
- **Expected result:** Step 8 must reject the withdrawal with an error alert (*"Incorrect password. Please try again."*). Step 9 must successfully authenticate and process the withdrawal request.
- **Failure examples:** If entering a wrong password still allows the withdrawal to go through, the bug is still present.
- **Evidence to capture:** Screenshot of the password challenge dialog and the incorrect password error toast.
- **My result:** `NOT TESTED`
- **My notes:**

---

### Test ID: AUTH-02
- **Client requested:** Account switching needs an onboarding landing page forcing required info (such as profession for Service Providers).
- **Implementation status:** `IMPLEMENTED IN SOURCE`
- **Who should log in:** Tenant (switching to Service Provider).
- **Before starting:** Log in as a Tenant account.
- **Step-by-step test:**
  1. From Home or Menu, tap your profile avatar or tap **Switch Account** / **Switch Role**.
  2. Select **Service Provider** as the target role.
  3. Observe what screen opens before the switch completes.
- **Expected result:** An onboarding screen appears requiring you to select your primary trade profession (e.g., Electrician, Plumber, Painter) before allowing you into the Service Provider dashboard.
- **Failure examples:** If the app switches directly to Service Provider without prompting for your trade profession, the requirement is missing.
- **Evidence to capture:** Screenshot of the profession selection onboarding modal.
- **My result:** `NOT TESTED`
- **My notes:**

---

### Test ID: AUTH-03
- **Client requested:** ID verification dropdown must list all allowable documents: NIN card/slip, International passport, Driver's license, and Voter's card.
- **Implementation status:** `IMPLEMENTED IN SOURCE`
- **Who should log in:** Any unverified user (Tenant, Landlord, or Agent).
- **Before starting:** An account that has not yet completed KYC.
- **Step-by-step test:**
  1. Open the app > Tap **Menu** > Tap **Verify Identity** (or tap the verification banner on Home).
  2. In the Verification wizard, navigate to **Government ID**.
  3. Tap the **Select ID Document Type** dropdown.
  4. Inspect the list of options displayed.
- **Expected result:** The dropdown lists exactly the 4 requested options:
  - National Identity Number (NIN / NIN Slip)
  - International Passport
  - Driver's License
  - Permanent Voter's Card (PVC)
- **Failure examples:** If only 1 or 2 options appear, or if NIN is missing, the requirement is incomplete.
- **Evidence to capture:** Screenshot of the open ID document dropdown.
- **My result:** `NOT TESTED`
- **My notes:**

---

### Test ID: AUTH-04
- **Client requested:** Once ID is submitted, user should only see VERIFICATION IN PROGRESS, DECLINED (with reason), or VERIFIED. Lock resubmissions.
- **Implementation status:** `IMPLEMENTED IN SOURCE`
- **Who should log in:** Any user who has submitted KYC.
- **Before starting:** Submit sample ID documents in Test AUTH-03.
- **Step-by-step test:**
  1. Complete and submit the ID document upload.
  2. Return to the Verification screen (Tap **Menu** > **Verify Identity**).
  3. Observe the displayed screen.
- **Expected result:** The screen displays a locked card showing **"Verification in Progress"** (or Under Review). All upload buttons and inputs are disabled to prevent duplicate submissions.
- **Failure examples:** If the screen shows a blank upload form again or allows you to submit a second time while pending, the lock is broken.
- **Evidence to capture:** Screenshot of the locked "Verification in Progress" card.
- **My result:** `NOT TESTED`
- **My notes:**

---

### Test ID: AUTH-05
- **Client requested:** Referral reward points should only be shared when referred friend verifies account (Share code -> Friend signs up -> Friend completes free KYC).
- **Implementation status:** `IMPLEMENTED IN SOURCE`
- **Who should log in:** Any user.
- **Before starting:** Log in as Tenant or Landlord.
- **Step-by-step test:**
  1. Tap the **Menu** tab.
  2. Tap **Refer & Earn**.
  3. Read the **How It Works** card.
  4. Inspect the referral statistics below your referral code.
- **Expected result:** The "How It Works" card clearly explains the 3 steps (Share Code -> Friend Signs Up -> Friend Completes Free KYC to unlock points). The stats card distinguishes between "Qualified Referrals" (KYC verified) and "Pending Referrals" (Signed up but unverified).
- **Failure examples:** If points are claimed to be awarded immediately upon friend registration without KYC, the copy/logic is outdated.
- **Evidence to capture:** Screenshot of the Refer & Earn screen.
- **My result:** `NOT TESTED`
- **My notes:**

---

### Test ID: AUTH-06
- **Client requested:** Account automatically reverts back to Tenant account after a few clicks or whenever visiting "My Profile".
- **Implementation status:** `IMPLEMENTED IN SOURCE`
- **Who should log in:** Landlord, Agent, or Service Provider.
- **Before starting:** Switch your active account to Landlord or Service Provider.
- **Step-by-step test:**
  1. Switch role to **Landlord** (verify tab bar shows Landlord options).
  2. Tap the **Menu** tab > Tap **My Profile** (or Edit Profile).
  3. Tap several different tabs (e.g., Home, Listings, Messages, Menu).
  4. Return to **My Profile** again.
  5. Check your active role in the header and tab bar.
- **Expected result:** Your account remains strictly as **Landlord**. It never switches back to Tenant on its own.
- **Failure examples:** If visiting your profile suddenly flips your role back to Tenant or changes your tab bar to Tenant tabs, the bug is still present.
- **Evidence to capture:** Screen recording or screenshot of the Profile screen showing active Landlord status.
- **My result:** `NOT TESTED`
- **My notes:**

---

### Test ID: AUTH-07
- **Client requested:** Under Settings, add "Change Phone number" under security, 2-method verification.
- **Implementation status:** `IMPLEMENTED IN SOURCE`
- **Who should log in:** Any user.
- **Before starting:** Logged into any account.
- **Step-by-step test:**
  1. Tap **Menu** > Tap **Settings** (gear icon).
  2. Under the **Security** section, look for **Change Phone Number**.
  3. Tap **Change Phone Number**.
  4. Enter your current password and your new phone number.
  5. Tap **Send Verification Code**.
- **Expected result:** The "Change Phone Number" option is visible and accessible. Tapping it opens a modal requiring password authentication before sending an OTP to the new number.
- **Failure examples:** If "Change Phone Number" is missing under Settings, or if it changes the number without password/OTP verification, it fails.
- **Evidence to capture:** Screenshot of the Change Phone Number modal.
- **My result:** `NOT TESTED`
- **My notes:**

---

### Test ID: AUTH-08
- **Client requested:** Changing or editing account name should come with a 90-day restriction to prevent fraud.
- **Implementation status:** `PARTIALLY IMPLEMENTED` (Client enforces; backend endpoint lacks DB check).
- **Who should log in:** Any user.
- **Before starting:** Logged into any account.
- **Step-by-step test:**
  1. Tap **Menu** > Tap **My Profile** > Tap **Edit Profile**.
  2. Edit your Full Name (e.g., add a letter) and tap **Save Changes**.
  3. Immediately tap **Edit Profile** again.
  4. Look at the Full Name input and try to edit it again.
- **Expected result:** The app displays a caution notice: *"Account name can only be changed once every 90 days."* The name input is disabled or saving is blocked.
- **Failure examples:** If you can change your name multiple times consecutively without any restriction or warning, the client restriction is broken.
- **Evidence to capture:** Screenshot of the 90-day cooldown banner.
- **My result:** `NOT TESTED`
- **My notes:**

---

### Test ID: AUTH-09
- **Client requested:** Separate corporate KYC for company agents (CAC certificate, Status report, TIN, Proof of business address).
- **Implementation status:** `IMPLEMENTED IN SOURCE`
- **Who should log in:** Agent account.
- **Before starting:** Switch to Agent role.
- **Step-by-step test:**
  1. Tap **Menu** > Tap **Verify Identity**.
  2. Look for the **Corporate KYC** tab or toggle.
  3. Tap **Corporate KYC**.
  4. Inspect the document fields requested.
- **Expected result:** The screen presents inputs for:
  - CAC Registration Number
  - Registered Business Name
  - Tax Identification Number (TIN)
  - CAC Certificate document upload
  - Proof of Business Address upload
- **Failure examples:** If only personal individual ID options appear for agents with no corporate fields, the feature is missing.
- **Evidence to capture:** Screenshot of the Corporate KYC form.
- **My result:** `NOT TESTED`
- **My notes:**

---

## 2. Tenant Experience

### Test ID: PROP-06
- **Client requested:** Fullscreen unobstructed image viewer with sideways swipe navigation when tapping listing images.
- **Implementation status:** `IMPLEMENTED IN SOURCE`
- **Who should log in:** Tenant (or unauthenticated searcher).
- **Before starting:** Open the app.
- **Step-by-step test:**
  1. From the Home feed, tap any property card with multiple photos.
  2. On the Property Details screen, tap directly on the large main photo.
  3. Swipe left and right across the screen with your finger.
  4. Tap the close button (X) in the corner.
- **Expected result:** The image expands into a clean, fullscreen viewer with no text or buttons blocking the photo. Swiping smoothly transitions between photos, and a pill indicator shows your current image index (e.g., `2/6`). Tapping X returns to Details.
- **Failure examples:** If tapping the photo does nothing, or if details/buttons remain plastered across the photo while swiping, the viewer is broken.
- **Evidence to capture:** Screenshot or screen recording of the fullscreen image viewer.
- **My result:** `NOT TESTED`
- **My notes:**

---

### Test ID: PROP-08
- **Client requested:** Allow profile picture of the agent/landlord to show on their properties.
- **Implementation status:** `IMPLEMENTED IN SOURCE`
- **Who should log in:** Tenant.
- **Before starting:** View any property listing.
- **Step-by-step test:**
  1. Open any property details screen.
  2. Scroll down past the price breakdown to the **Publisher Information** card.
  3. Look at the publisher's circular avatar and badge.
- **Expected result:** The publisher card renders the circular profile photo (avatar) of the landlord or agent who listed the property, alongside their name and verified badge.
- **Failure examples:** If only a generic grey placeholder icon appears or if no publisher card exists, it fails.
- **Evidence to capture:** Screenshot of the Publisher Information card.
- **My result:** `NOT TESTED`
- **My notes:**

---

### Test ID: PROP-09 & PROP-10
- **Client requested:** Advance match alert should include city name for accurate matches; fix free match alert triggering "Limit reached".
- **Implementation status:** `IMPLEMENTED IN SOURCE`
- **Who should log in:** Tenant (Free Tier).
- **Before starting:** Log in as Tenant with no existing match alerts.
- **Step-by-step test:**
  1. From the Home screen, tap the **Match Alert** banner (or tap bell icon with plus).
  2. In the Match Alert setup modal, inspect the location fields.
  3. Select State (e.g., Lagos), LGA (e.g., Ikeja), and enter City / Neighborhood (e.g., "Allen Avenue").
  4. Set property type and budget.
  5. Tap **Save Alert**.
- **Expected result:** The City / Neighborhood field is clearly present and accepts input. Tapping Save successfully creates your 1 free alert without throwing a false "Limit reached" error.
- **Failure examples:** If city name is missing, or if saving your first alert immediately pops up "Limit reached. Upgrade now", the bug is still present.
- **Evidence to capture:** Screenshot of the Match Alert setup modal showing the City field and the success confirmation.
- **My result:** `NOT TESTED`
- **My notes:**

---

### Test ID: PROP-12
- **Client requested:** Section on property view page "PROPERTY YOU MAY ALSO LIKE" promoting boosted properties.
- **Implementation status:** `IMPLEMENTED IN SOURCE`
- **Who should log in:** Tenant.
- **Before starting:** View any property listing.
- **Step-by-step test:**
  1. Open any property details screen.
  2. Scroll towards the bottom of the page (below Publisher Info and Reviews).
  3. Look for the recommended listings section.
- **Expected result:** You see a horizontal scrolling carousel titled **"PROPERTY YOU MAY ALSO LIKE"** displaying related or boosted property cards that you can tap to navigate to.
- **Failure examples:** If this section is completely missing from the property details view, it fails.
- **Evidence to capture:** Screenshot of the "PROPERTY YOU MAY ALSO LIKE" carousel.
- **My result:** `NOT TESTED`
- **My notes:**

---

### Test ID: TEN-01
- **Client requested:** Share property to external apps (WhatsApp, Quick Share, SMS, Gmail, etc.) rather than just copying link.
- **Implementation status:** `IMPLEMENTED IN SOURCE`
- **Who should log in:** Tenant / Public.
- **Before starting:** Open any property details screen on your physical Android phone.
- **Step-by-step test:**
  1. On Property Details, tap the **Share** icon in the top right header.
  2. Observe the dialog that appears from the bottom of your phone.
- **Expected result:** The native Android system share sheet pops up, showing your installed apps (WhatsApp, Gmail, SMS, Telegram, Quick Share, etc.) with prefilled property title and link.
- **Failure examples:** If tapping share only displays a toast saying "Link copied to clipboard" without opening Android's share menu, the requirement is unresolved.
- **Evidence to capture:** Screenshot of the Android native share sheet on your phone.
- **My result:** `NOT TESTED`
- **My notes:**

---

### Test ID: TEN-02
- **Client requested:** Section order on property page: Specifications and amenities should appear before complete price breakdown (Sequence: Images -> Title/Price -> Specifications -> Amenities -> Price Breakdown -> Publisher).
- **Implementation status:** `IMPLEMENTED IN SOURCE`
- **Who should log in:** Tenant.
- **Before starting:** Open any property details screen.
- **Step-by-step test:**
  1. Slowly scroll down the Property Details screen from the top.
  2. Observe the order of the sections as you scroll.
- **Expected result:** The sections appear in this exact vertical order:
  1. Photos & Hero Carousel
  2. Title, Price & Location
  3. Specifications (Beds, Baths, Parking, Property Type)
  4. Amenities (Water, Security, Furnished chips)
  5. Total Package Price Breakdown Card
  6. Publisher Information Card
- **Failure examples:** If the "Total Package Price Breakdown" card appears above the Specifications or Amenities, the section order is wrong.
- **Evidence to capture:** Screenshot or screen recording showing the section sequence.
- **My result:** `NOT TESTED`
- **My notes:**

---

### Test ID: TEN-03
- **Client requested:** Properties that are listed for sale shouldn't have the "Apply for Rent" button on it.
- **Implementation status:** `IMPLEMENTED IN SOURCE`
- **Who should log in:** Tenant.
- **Before starting:** On the Home screen, tap the "Type" filter and select **"For Sale"**.
- **Step-by-step test:**
  1. Tap any property marked **For Sale** (or a Land listing).
  2. Open its Details screen.
  3. Look at the bottom sticky action bar.
- **Expected result:** The button says **"Purchase Inquiry"** (or Contact Agent). The green "Apply for Rent" button is strictly hidden.
- **Failure examples:** If a property for sale displays "Apply for Rent", the defect is still present.
- **Evidence to capture:** Screenshot of the bottom bar on a For Sale listing.
- **My result:** `NOT TESTED`
- **My notes:**

---

### Test ID: TEN-04
- **Client requested:** Pre-application inspection warning popup; button status change to "Applied" / "Application Declined"; cancellation option.
- **Implementation status:** `PARTIALLY IMPLEMENTED` (Warning modal, "Applied" lock, and "Application Declined" are implemented; cancellation endpoint is missing on backend `DEP-06`).
- **Who should log in:** Tenant.
- **Before starting:** Open a rental property where you haven't applied yet.
- **Step-by-step test:**
  1. On Property Details, tap the **"Apply for Rent"** button.
  2. Observe the popup dialog that intercepts your tap.
  3. Tap **"Book Inspection First"** (verifies it routes to booking calendar).
  4. Go back, tap **"Apply for Rent"** again, and this time tap **"Proceed with Application"**.
  5. Fill in the required application fields and submit.
  6. Return to Property Details and look at the bottom button.
  7. *(Optional Staging Test)*: If a Landlord account rejects your application, reopen this property.
- **Expected result:**
  - Step 2: An alert modal pops up stating: *"We strongly recommend scheduling and completing an in-person physical inspection before applying for rent."*
  - Step 6: The button changes to disabled **"Applied"** with a green checkmark.
  - Step 7: If rejected, the button displays **"Application Declined"** with an error icon, plus an option to message the landlord.
- **Failure examples:** If tapping "Apply for Rent" applies instantly without any inspection warning, or if rejected applications still show an active green apply button, it fails.
- **Evidence to capture:** Screenshot of the warning popup and the "Applied" button.
- **My result:** `NOT TESTED`
- **My notes:**

---

### Test ID: INSP-01
- **Client requested:** Only current and future dates allowed for property inspection scheduling (past dates disabled).
- **Implementation status:** `IMPLEMENTED IN SOURCE`
- **Who should log in:** Tenant.
- **Before starting:** Open any rental property.
- **Step-by-step test:**
  1. On Property Details, tap **Book Inspection**.
  2. On the calendar date picker, attempt to tap yesterday's date or any previous day.
- **Expected result:** All past calendar dates are greyed out, disabled, and completely unselectable. Only today and future dates can be selected.
- **Failure examples:** If you can tap and select yesterday's date or book a slot in the past, it fails.
- **Evidence to capture:** Screenshot of the calendar showing disabled past dates.
- **My result:** `NOT TESTED`
- **My notes:**

---

### Test ID: INSP-02
- **Client requested:** Post-inspection tasks: confirm attendance, inventory accuracy log, status changing to "Completed", lock duplicate access.
- **Implementation status:** `IMPLEMENTED IN SOURCE`
- **Who should log in:** Tenant (with an inspection appointment).
- **Before starting:** An inspection booking that has reached its scheduled time.
- **Step-by-step test:**
  1. Tap **Menu** > Tap **My Inspections** (or view from Calendar).
  2. Tap on the inspection item > Tap **Post Inspection Tasks**.
  3. Tap **Confirm Physical Attendance**.
  4. Score the inventory checklist accuracy (e.g., 90%) and add condition notes.
  5. Tap **Submit Inventory Log**.
  6. Return to the inspection details screen.
- **Expected result:** Status badge updates to **"Completed"** with an "Accuracy Logged" indicator. Tapping Post Inspection Tasks again is disabled or displays a confirmation that tasks are already completed.
- **Failure examples:** If you can repeatedly resubmit inventory logs, or if an HTTP error leaves a false completed badge, it fails.
- **Evidence to capture:** Screenshot of the Completed inspection card with the Accuracy Logged badge.
- **My result:** `NOT TESTED`
- **My notes:**

---

## 3. Landlord Experience

### Test ID: PROP-01
- **Client requested:** Add `+` icon on top right of homepage beside notification icon for Landlords and Agents to quickly create listings.
- **Implementation status:** `IMPLEMENTED IN SOURCE`
- **Who should log in:** Landlord or Agent.
- **Before starting:** Make sure active role is Landlord or Agent.
- **Step-by-step test:**
  1. Open the app and navigate to the **Home** tab.
  2. Look at the top right header next to the notification bell icon.
  3. Tap the **`+` (Plus)** icon.
- **Expected result:** A `+` icon is clearly visible beside the bell. Tapping it opens the **Create Property Listing** wizard immediately.
- **Failure examples:** If the `+` icon is missing from the header, or if tapping it does nothing, it fails.
- **Evidence to capture:** Screenshot of the top header showing the `+` icon.
- **My result:** `NOT TESTED`
- **My notes:**

---

### Test ID: PROP-13 & PROP-14
- **Client requested:** Listing form missing bedrooms, furnished, parking, security, borehole; pre-publish preview option before posting.
- **Implementation status:** `IMPLEMENTED IN SOURCE`
- **Who should log in:** Landlord or Agent.
- **Before starting:** Tap `+` to create a listing.
- **Step-by-step test:**
  1. In Step 1: Select category (e.g., House or Apartment), enter title and location. Tap **Next**.
  2. In Step 2: Inspect available specifications and amenities (check for bedrooms, bathrooms, parking space, furnished, borehole water, 24/7 security). Select several amenities. Tap **Next**.
  3. In Step 3: Enter rent and deposit fees. Tap **Next / Preview**.
  4. In Step 4 (Preview): Review the listing preview card before publishing.
- **Expected result:** Step 2 includes all requested amenities and specifications. Step 4 presents a full interactive preview card matching the live feed layout before you tap "Publish Listing".
- **Failure examples:** If amenities are missing or if there is no preview step prior to publishing, it fails.
- **Evidence to capture:** Screenshot of the Step 2 amenities form and the Step 4 preview card.
- **My result:** `NOT TESTED`
- **My notes:**

---

### Test ID: LAND-01 & LAND-06
- **Client requested:** Move wallet to Menu page below Refer & Earn; Landlord menu missing "Tenant invitation".
- **Implementation status:** `IMPLEMENTED IN SOURCE`
- **Who should log in:** Landlord.
- **Before starting:** Log in as Landlord.
- **Step-by-step test:**
  1. Tap the **Menu** tab (bottom right).
  2. Inspect the menu items from top to bottom.
- **Expected result:**
  - **"My Wallet"** is located directly beneath "Refer & Earn".
  - **"Tenant Invitations"** is present in the Landlord menu list.
- **Failure examples:** If My Wallet is hidden in some sub-menu or if Tenant Invitations is missing from Landlord menu, it fails.
- **Evidence to capture:** Screenshot of the Landlord Menu tab.
- **My result:** `NOT TESTED`
- **My notes:**

---

### Test ID: LAND-02
- **Client requested:** Listing management tools: Edit listings, Unpublish (does not revert to published upon reload), and Delete.
- **Implementation status:** `IMPLEMENTED IN SOURCE`
- **Who should log in:** Landlord or Agent.
- **Before starting:** Account with at least 1 published property.
- **Step-by-step test:**
  1. Tap **Menu** > Tap **My Listings**.
  2. On an active listing card, tap the 3-dots action menu.
  3. Tap **Unpublish**. Confirm the action.
  4. Notice the status updates to **"Unpublished"** (Draft).
  5. Navigate to Home tab, then return to **My Listings**.
  6. Tap 3-dots menu on an unpublished property > Tap **Edit**.
- **Expected result:** The property status remains "Unpublished" even after leaving the page and returning. Tapping Edit opens the listing wizard pre-populated with your property's existing title, price, and specs.
- **Failure examples:** If unpublishing immediately reverts to published when leaving the page, or if Edit opens a blank form, the bug is still present.
- **Evidence to capture:** Screenshot of the listing marked "Unpublished" after page reload.
- **My result:** `NOT TESTED`
- **My notes:**

---

### Test ID: LAND-03 & LAND-05
- **Client requested:** For Landlord/Agent, "Tickets" under My Portal should review submitted tickets from tenants, not create tickets. Job posting is for service providers.
- **Implementation status:** `IMPLEMENTED IN SOURCE`
- **Who should log in:** Landlord or Agent.
- **Before starting:** Log in as Landlord.
- **Step-by-step test:**
  1. Tap **Menu** > Look for **Ticket Review** (or open My Portal > Tickets).
  2. Tap **Ticket Review**.
  3. Observe whether the screen allows you to create tickets or review incoming tenant tickets.
- **Expected result:** The screen displays a list of incoming maintenance tickets submitted by tenants for your properties, allowing you to reply and resolve. There is NO "Create Ticket" button for Landlords.
- **Failure examples:** If Landlord is asked to create a ticket rather than reviewing tenant issues, the roles are confused.
- **Evidence to capture:** Screenshot of the Ticket Review screen.
- **My result:** `NOT TESTED`
- **My notes:**

---

## 4. Agent Experience

### Test ID: AGT-02
- **Client requested:** Service providers engaged on a job should be automatically added to directory for ratings or future need.
- **Implementation status:** `IMPLEMENTED IN SOURCE`
- **Who should log in:** Landlord or Agent (Two-device test recommended).
- **Before starting:**
  - Device 1 (Landlord on phone): Post a maintenance job.
  - Device 2 (Artisan on Mac emulator or test account): Submit a proposal on that job.
- **Step-by-step test:**
  1. On Device 1 (Landlord), open **Menu** > **Job Leads & Quotes** > Tap your posted job.
  2. Tap **View Proposals**.
  3. Verify you see the **"Hire & Assign"** button (failsafe check).
  4. Tap **Hire & Assign** on the artisan's bid. Confirm the prompt.
  5. Once confirmed, tap **Menu** > **Directory** > Tap the **Saved** tab.
- **Expected result:** The hired artisan is automatically listed in your Saved Directory bookmarks without you having to manually bookmark them.
- **Failure examples:** If the hired artisan does not appear in your Saved Directory bookmarks, auto-add failed.
- **Evidence to capture:** Screenshot of the Saved Directory tab showing the auto-added artisan.
- **My result:** `NOT TESTED`
- **My notes:**

---

### Test ID: PAY-03
- **Client requested:** Universal monthly subscription pass ("Prime Access") for full platform access.
- **Implementation status:** `IMPLEMENTED IN SOURCE`
- **Who should log in:** Agent or Landlord.
- **Before starting:** Log in as Agent.
- **Step-by-step test:**
  1. Tap **Menu** > Tap **Subscriptions / Premium**.
  2. Inspect the available subscription plans.
- **Expected result:** You see a prominent card for **"Prime Access (Monthly)"** detailing full platform access (unlimited listings, priority leads, verified badge).
- **Failure examples:** If Prime Access is missing or only tenant match alert passes appear, the role subscription catalog is misconfigured.
- **Evidence to capture:** Screenshot of the Prime Access subscription pass.
- **My result:** `NOT TESTED`
- **My notes:**

---

## 5. Service Provider (Artisan) Experience

### Test ID: SP-02 & SP-04
- **Client requested:** SP home page should have search bar with filters (state, LGA, city, price range) and Job Alert; exclude real estate bedroom fields.
- **Implementation status:** `IMPLEMENTED IN SOURCE`
- **Who should log in:** Service Provider.
- **Before starting:** Switch active role to Service Provider.
- **Step-by-step test:**
  1. Navigate to the **Home** tab.
  2. Observe the Home screen content.
  3. Tap the **Filter** icon in the search bar.
  4. Inspect the filter fields.
- **Expected result:** Home screen renders the **Artisan Job Feed** (available maintenance jobs). The filter modal includes Location (State, LGA, City), Trade Keywords, and Budget Bounds. It strictly EXCLUDES bedroom counts, property types, and amenities.
- **Failure examples:** If the SP home feed shows rental properties or if the filter asks for "Bedrooms/Bathrooms", it fails.
- **Evidence to capture:** Screenshot of the SP Home Job Feed and its Filter modal.
- **My result:** `NOT TESTED`
- **My notes:**

---

### Test ID: SP-03 & SP-11
- **Client requested:** "My Schedule" in the menu: enable schedule tools (add, edit, delete); persist across app logout and app restart.
- **Implementation status:** `IMPLEMENTED IN SOURCE`
- **Who should log in:** Service Provider.
- **Before starting:** Log in as Service Provider.
- **Step-by-step test:**
  1. Tap **Menu** > Tap **My Schedule**.
  2. Tap the **"Job Schedule"** tab (top segmented control).
  3. Tap the **`+` (Add Task)** button.
  4. Title: "Repair Kitchen Sink", Date: Tomorrow, Time: 10:00 AM. Tap **Save Task**.
  5. Verify the task appears on your calendar list.
  6. Force close the RENTA app completely from your Android Recent Apps switcher (swipe it away).
  7. Relaunch RENTA from your home screen.
  8. Return to **Menu** > **My Schedule** > **Job Schedule**.
- **Expected result:** Your "Repair Kitchen Sink" task is still there! It did not disappear or reset upon killing the app.
- **Failure examples:** If the task vanishes after force closing the app, persistence is broken.
- **Evidence to capture:** Screenshot of the Job Schedule calendar showing the task after app relaunch.
- **My result:** `NOT TESTED`
- **My notes:**

---

### Test ID: SP-05
- **Client requested:** Rearrange "Message" icon at top to fit under the rating icon on job details view.
- **Implementation status:** `IMPLEMENTED IN SOURCE`
- **Who should log in:** Service Provider.
- **Before starting:** View any job lead from the SP Job Feed.
- **Step-by-step test:**
  1. Tap any open job card from the Home feed to view its Details.
  2. Look at the top navigation header, then look at the **Client Info** card.
- **Expected result:** The top header does NOT contain a floating message icon. Instead, a clean "Message Client" button is located directly beneath the client's star rating badge inside the Client Card.
- **Failure examples:** If an icon is still floating awkwardly in the top header, the layout is outdated.
- **Evidence to capture:** Screenshot of the Job Details screen showing the client card.
- **My result:** `NOT TESTED`
- **My notes:**

---

### Test ID: SP-07
- **Client requested:** Remove property Match Alert from SP menu or redirect to Job Alerts.
- **Implementation status:** `IMPLEMENTED IN SOURCE`
- **Who should log in:** Service Provider.
- **Before starting:** Log in as Service Provider.
- **Step-by-step test:**
  1. Tap the **Menu** tab.
  2. Inspect the menu items.
- **Expected result:** "Match Alert" (property alerts) is completely removed from the menu. Instead, you see "Available for Hire", "My Proposals", and "My Schedule".
- **Failure examples:** If property Match Alert is still visible in the Artisan menu, it fails.
- **Evidence to capture:** Screenshot of the Service Provider menu.
- **My result:** `NOT TESTED`
- **My notes:**

---

### Test ID: SP-08
- **Client requested:** Currently unable to submit "Report an Issue" (server connection or not activated error).
- **Implementation status:** `IMPLEMENTED IN SOURCE`
- **Who should log in:** Any user.
- **Before starting:** Logged into any account.
- **Step-by-step test:**
  1. Tap **Menu** > Tap **Report an Issue** (or Help & Support > Report an Issue).
  2. Select Category (e.g., "Technical Issue / Bug").
  3. Enter Title (e.g., "Button unresponsive").
  4. Enter Description details.
  5. Tap **Submit Report**.
- **Expected result:** Report submits cleanly and a success modal displays: *"Report submitted successfully! Our support team will review your ticket."*
- **Failure examples:** If it immediately displays "400 Bad Request" or "Server connection failed", the contract mismatch bug is still present.
- **Evidence to capture:** Screenshot of the report submission success confirmation.
- **My result:** `NOT TESTED`
- **My notes:**

---

### Test ID: SP-09
- **Client requested:** Proposals status (pending, accepted, rejected, withdrawn) tracking.
- **Implementation status:** `IMPLEMENTED IN SOURCE`
- **Who should log in:** Service Provider.
- **Before starting:** Log in as Service Provider.
- **Step-by-step test:**
  1. Tap **Menu** > Tap **My Proposals** (or Jobs > My Proposals).
  2. Inspect the top filter tabs.
  3. Tap between **Pending**, **Accepted**, **Rejected**, and **Withdrawn**.
- **Expected result:** The screen provides clear segmented tabs for all 4 proposal states, filtering your bids accordingly without crashing.
- **Failure examples:** If tabs are missing or if switching tabs shows an unhandled white screen, it fails.
- **Evidence to capture:** Screenshot of the My Proposals tab bar.
- **My result:** `NOT TESTED`
- **My notes:**

---

## 6. Messaging & Shared Features

### Test ID: MSG-02
- **Client requested:** Customer support icon connected to admin chat/message page.
- **Implementation status:** `IMPLEMENTED IN SOURCE`
- **Who should log in:** Any user.
- **Before starting:** Open the app.
- **Step-by-step test:**
  1. Tap the **Messages** tab (bottom navigation).
  2. Look at the top right header.
  3. Tap the **Headset (Customer Support)** icon.
- **Expected result:** Tapping the headset opens a direct chat with **Renta Support** with official verified support branding, where you can type a message to the admin team.
- **Failure examples:** If the headset icon is missing or does nothing when tapped, it fails.
- **Evidence to capture:** Screenshot of the Renta Support chat room.
- **My result:** `NOT TESTED`
- **My notes:**

---

### Test ID: UI-02
- **Client requested:** Typo: "MY PORTER" written instead of "MY PORTAL".
- **Implementation status:** `IMPLEMENTED IN SOURCE`
- **Who should log in:** Landlord or Agent.
- **Before starting:** Log in as Landlord or Agent.
- **Step-by-step test:**
  1. Tap the **Menu** tab.
  2. Look at the section header and menu cards.
- **Expected result:** The title reads **"My Portal"** with clean typography. The word "PORTER" does not appear anywhere.
- **Failure examples:** If "MY PORTER" is still displayed, the typo was not fixed.
- **Evidence to capture:** Screenshot of the Menu showing "My Portal".
- **My result:** `NOT TESTED`
- **My notes:**

---

### Test ID: UI-03
- **Client requested:** File and Document Vault should be searchable.
- **Implementation status:** `IMPLEMENTED IN SOURCE`
- **Who should log in:** Any user.
- **Before starting:** Open Document Vault.
- **Step-by-step test:**
  1. Tap **Menu** > Tap **Document Vault**.
  2. Look at the top of the file list.
  3. Type a search query into the search bar (e.g., "Receipt" or "Agreement").
- **Expected result:** A search input bar is present at the top of Document Vault. Typing immediately filters the file list to matching titles or categories.
- **Failure examples:** If Document Vault has no search bar, it fails.
- **Evidence to capture:** Screenshot of Document Vault with the active search bar.
- **My result:** `NOT TESTED`
- **My notes:**
