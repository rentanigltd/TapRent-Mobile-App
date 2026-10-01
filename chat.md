# RENTA APP TESTING FEEDBACK & REMARKS (APK 1 & 2)

## 1. Onboarding & Security

- **Two-Factor Authentication (2FA)**: Implement 2FA or require password re-entry to authorize high-security actions, such as making withdrawals, changing passwords, or updating account names.

- **Verification Options**: Provide authentication mechanisms including Phone & Email OTP verification, Google Authenticator, or Password verification.

## 2. Homepage & Global Navigation

- **Quick Listing Access**: Add a `+` icon on the top right corner of the homepage beside the notification icon for both Landlord and Agent accounts to allow instant listing creation without navigating through the main menu.

- **Match Alert Limit Upgrade**: Insert an "Upgrade Now" button directly on the pop-up notification that appears when a user reaches their match alert limit.

- **Property Type Dropdown**: Fix the "Type" dropdown filter on the homepage so users can select "For Rent" or "For Sale" to filter displayed listings.

- **Category Dropdown**: Replace the "Beds" dropdown on the homepage with a "Category" dropdown featuring: _House, Land, Apartment, Duplex, Commercial, Office, Warehouse, Estate, Others_.

- **Filter Scope Optimization**: Move detailed options (Price Range, Property Type, Bedrooms, Bathrooms) exclusively to the main Filter search page, ensuring filter searches encompass all property categories.

## 3. Tenant Account Features & Bugs

- **Native Social Sharing**: Enable native system sharing for listing links across installed device apps (WhatsApp, Quick Share, SMS, Gmail, Messenger, Instagram, etc.).

- **Multi-Account Switching**: Support seamless switching between account roles under a single login with a shared wallet balance but separate subscriptions. Require an onboarding landing page during initial role switches (e.g., collecting profession details when switching to a Service Provider account).

- **Media Viewer**: Implement full-screen unobstructed image viewing with horizontal swiping for listing photo galleries.

- **Property Reviews & Ratings**: Enable verified tenants who completed inspections to rate and review specific properties to inform prospective renters.

- **Profile Display**: Display Agent and Landlord profile photos on their respective property details pages.

- **Match Alert Location Accuracy**: Include city names within Advanced Match Alerts for precise local matching.

- **Free Match Alert Bug**: Resolve the issue where saving a free match alert incorrectly triggers a "Limit reached" error.

- **Identity Verification Documents**: Expand the ID verification dropdown beyond NIN to include: NIN Card/Slip, International Passport, Driver's License, and Voter's Card.

- **Verification Status Locking**: Lock the verification page after submission to show only `VERIFICATION IN PROGRESS`, `VERIFICATION REQUEST DECLINED` (with reason), or `VERIFIED`. Prevent users from re-submitting while pending.

- **Referral Logic**: Trigger referral reward point payouts only after the referred user successfully completes free account verification to prevent ghost account creation.

- **UI Keyboard Adjustment**: Enable viewports to automatically shift upward when the virtual keyboard is active to prevent blocking form fields (notably on Match Alert and Service Request pages).

- **Inspection Date Validation**: Restrict the property inspection scheduling calendar to current and future dates only.

- **Labeling Correction**: Correct the typo on the portal tab from "MY PORTER" to "MY PORTAL".

- **Job Management**: Enable editing capabilities for posted job leads and saved drafts.

- **Document Management Split**: Rename "MY DOCUMENTS" to "GENERATE LEGAL DOCUMENT" for Landlords and Agents. Restrict Tenants and Service Providers to a view/read-only File/Document Vault.

- **Subscription Tiering**: Restrict subscription options by user role (Match Alerts for Tenants; Job Plug Access for Service Providers; 30-day billing options). Introduce a single monthly "PREMIUM ACCESS" or "PRIME ACCESS" tier for Landlords and Agents providing full platform features.

- **Payment Integration**: Allow users to apply accumulated reward points and active wallet balances towards subscription checkout.

- **Wallet Placement**: Position "MY WALLET" directly below "Refer & Earn" in the user menu, displaying Naira balance and withdrawal tools. Move advanced features under the "PREMIUM" tab.

- **Inspection Lifecycle**: Activate complete post-inspection workflows for Tenants, including rescheduling, cancellation, inventory log completion, and mutual completion marking.

## 4. Landlord Account Features & Inconsistencies

- **Menu Placement**: Relocate the Wallet to the main menu page for rapid access.

- **Account Switching Bug**: Fix the profile navigation bug where clicking "My Profile" automatically resets the user's active account role back to a Tenant account.

- **Listing Management**: Restore accessibility to Listing Management, incorporating bulk selection ("Select All") for availability validation, editing, unpublishing, and listing deletion.

- **Boosted Property Integration**: Connect the payment gateway for boosted listings. Insert a "PROPERTY YOU MAY ALSO LIKE" section under property view pages to promote boosted listings.

- **Support Ticket Handling**: Reconfigure "Tickets" under My Portal for Landlords and Agents to review and resolve incoming tenant complaints rather than creating tickets.

- **File & Vault Search**: Add search bar functionality to the File & Vault section.

- **Chat & Messaging Tools**: Add a 3-dots context menu on the inbox page (Mute Notifications, Search Message, Delete Chat, Pin Chat). Add a disclosure pop-up for "Report Chat" informing users that the last 3 messages will be sent to Renta support.

- **Customer Support Routing**: Connect the Customer Support icon directly to the admin messaging system.

- **Calendar Controls**: Enable interactive testing for calendar functions (Edit, Reschedule, Cancel, Delete inspection).

- **Directory Functionality**: Enable Landlords and Agents to submit service requests directly to service providers listed in their Directory.

- **Security Settings**: Add "Change Phone Number" under Security / 2-Factor Verification settings.

- **Legal Document Generator**: Expand the available legal document options and implement input forms capturing essential details (State, LGA, City, Recipient Name/Address/Phone, Preparer Name/Address, Date).

- **Service Request Scope**: Restrict "Service Requests" on Landlord and Agent accounts to reviewing/replying to tenant submissions, while using "Job Leads" to engage service providers.

## 5. Agent Account Features & Monetization

- **Earnings Withdrawal**: Implement withdrawal features for accumulated inspection payouts in the wallet.

- **Name Change Restriction**: Apply a 90-day cooldown period on account/profile name edits to prevent fraudulent activity.

- **Corporate KYC Verification**: Add a toggle on the ID Verification page for "Private/Personal Account" vs. "Corporate Account". Require corporate accounts to submit CAC Certificates, Status Reports, TIN, and Proof of Business Address instead of individual IDs.

- **Service & Processing Charges**: Deduct a percentage-based service fee on completed inspection bookings and a processing fee on wallet withdrawals, logging all deductions in the wallet transaction history.

- **Listing Creation Form Parity**: Update the property listing creation form to include missing fields that exist on tenant viewing pages: _Number of Bedrooms, Furnished/Unfurnished, Parking Availability, Fenced Status, Security Guard Presence_.

- **Pre-Publish Preview**: Add a preview step prior to publishing listings so users can verify listing details.

- **Service Provider Directory Integration**: Allow agents to search for and add service providers to their directory. Automatically add hired service providers to the directory upon job engagement for future ratings and bookings.

- **Boost Analytics**: Add performance metrics tracking views, clicks, and visibility for boosted listings.

---

## 6. Portal & Menu Structural Alignment Matrix

The table below outlines the structural adjustments required to align the Landlord and Agent interfaces:

| Section                      | Feature Area      | Landlord Account | Agent Account | Alignment / Action Required |
| ---------------------------- | ----------------- | ---------------- | ------------- | --------------------------- |
| **My Portal (Quick Access)** | Property Creation | Add property     |

| Post Listing

| Standardize label across accounts.

|
| | Tenant Management | Invite Tenant

| Application

| Rename "Application" to **Invite Tenant** on Agent account.

|
| | Property Promotion | Boost property

| Inspection

| Align promotional access across both accounts.

|
| | Performance Metrics | Portfolio performance present

| Missing portfolio performance

| Add **Portfolio Performance** to Agent My Portal.

|
| **User Menu** | Listing Access | My listings

| My listings

| Aligned.

|
| | Boost Tools | Boost a listing

| Boost a listing

| Aligned.

|
| | Portal Dashboard | My portal

| My portal

| Aligned.

|
| | Document Tools | My document

| My Document

| Rename both to **Generate Legal Document**.

|
| | Issue Tracking | Service requests

| Not listed

| Replace with **Ticket Review** for both Landlord and Agent.

|
| | Work Requests | Job Leads & Bids

| Job leads & Bids

| Rename to **Job Leads & Quotes** on both accounts.

|
| | Role-Specific Services | Hire an Agent

| Get hired

| Role-appropriate.

|
| | Invitations | Missing in menu

| Tenant invitation

| Add **Tenant Invitation** to Landlord Menu.

|

---

## 7. Service Provider Account Features

- **Homepage Framework**: Implement a dedicated home screen featuring a search bar with filters (State, LGA, City, Price Range) and role-specific Job Alerts matching target locations and professions.

- **Keyword Search & Filters**: Make the filter bar responsive to keyword searches. Remove property-specific filter options (Bedrooms, Property Types) and replace with State, City, Job Title Keywords, and Price Ranges.

- **Job View Layout**: Move the "Message" icon on job detail views directly below the rating icon.

- **Profession Selection & Lock**: Add a required profession selection field (e.g., Plumber, Electrician) during service provider onboarding/switching, accompanied by a warning that the selected profession cannot be modified later.

- **Profession Match Alerts**: Reconfigure Match Alerts on Service Provider accounts to alert users based on profession, state, city, LGA, and price range rather than property categories.

- **Settings & Notifications**: Standardize push notification descriptions across all user roles. Resolve server connection/activation errors on the "Report an Issue" submission form.

- **Proposal Workflow**: Clarify proposal statuses (Pending, Accepted, Rejected, Withdrawn) relative to platform transaction tracking.

- **Contextual Rating System**: Implement a distinct rating system for Service Providers. Allow clients to access provider profiles from the chat screen to leave ratings or submit reports.

- **My Schedule Calendar**: Activate calendar management tools inside "My Schedule" allowing providers to add, edit, and delete job events.

---

## 8. Strategic Roadmap & Future Scope

- **Expanded Property Category Listings**: Support Land listings (for rent and sale) and House listings (for sale).

- **Interactive Map View**: Implement map-based property browsing with price overlays.

- **Corporate & Multi-User Accounts**: Develop organizational enterprise accounts complete with staff management tools and permissions.
