# Client Testing Priority Checklist & Results Handoff

**Document Version:** 2.0 (UPDATED WITH OWNER VERIFIED RESULTS)  
**Testing Authority:** Project Owner (Personal Android Testing)  
**Installed Build:** **`Confirmed Phase 6 Build Live on Physical Phone`**  
**Purpose:** Prioritized testing roadmap and copy-paste results handoff template.

---

## 1. Quick Copy-Paste Result Template (For Reporting Back)

Whenever you test a feature on your phone, copy this block, fill it out, and paste it directly into our chat:

```markdown
Test ID: [e.g., AUTH-06]
Feature: [e.g., Role Switch Reversion Fix]
User role: [e.g., Landlord]
Steps completed: [e.g., Switched to Landlord, opened Profile, tapped between tabs]
Expected result: [e.g., Remains Landlord and does not revert to Tenant]
Actual result: [e.g., Stayed as Landlord across all screens]
PASS / FAIL / BLOCKED: PASS
Screenshot or video: [e.g., None / Attached]
Additional notes: [e.g., Works smoothly]
```

---

## 2. Priority 1 — Core Application Functionality

| Check | Test ID | User Role | Feature & Action | Source Status | APK Coverage | Owner Result |
| :---: | :--- | :--- | :--- | :---: | :---: | :---: |
| [x] | **TEN-03** | Tenant | **For-Sale "Apply" Button:** Verify "Apply for Rent" is hidden on For Sale properties; replaced with "Purchase Inquiry". | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** (Screenshot 1) |
| [x] | **TEN-02** | Tenant | **Section Order:** Verify vertical order: Specs & Amenities appear BEFORE Price Breakdown. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** (Screenshot 1) |
| [x] | **TEN-04** | Tenant | **Inspection Warning Dialog:** Tap "Apply for Rent" -> Verify "Recommend Physical Inspection" popup with both options. | `PARTIALLY IMPLEMENTED` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** (Screenshot 2) |
| [x] | **AUTH-06**| Multi-Role | **Role Switch Reversion Fix:** Switch to Landlord/SP -> Visit Profile -> Verify role does NOT revert back to Tenant. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** |
| [x] | **PROP-04**| Tenant | **Category Chips:** Verify "Beds" is replaced with "Category" chip showing all 9 categories (House, Land, etc.). | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** |
| [x] | **PROP-01**| Landlord | **`+` Icon on Header:** Verify `+` icon is present beside bell on homepage header, routing to Create Listing. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** |
| [x] | **INSP-01**| Tenant | **Block Past Dates:** Tap "Book Inspection" -> Verify past calendar dates are disabled and unselectable. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** |
| [x] | **AUTH-03**| All Roles | **ID Document Dropdown:** Verify dropdown lists NIN, International Passport, Driver's License, and Voter's Card. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** (VERIFICATION IN PROGRESS) |
| [x] | **LAND-02**| Landlord | **Unpublish Persistence:** Unpublish property -> Navigate away -> Return -> Verify it stays "Unpublished" (Draft). | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`REMEDIATED — PASSED REGRESSION SUITE (DEF-01, DEF-02)`** (Derived authoritatively from backend; missing DEP-11 contract surfaced) |
| [x] | **MSG-02** | All Roles | **Customer Support Icon:** Tap headset icon in Messages tab -> Verify official Renta Support chat opens. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** |

---

## 3. Priority 2 — Role-Specific Workflows

| Check | Test ID | User Role | Feature & Action | Source Status | APK Coverage | Owner Result |
| :---: | :--- | :--- | :--- | :---: | :---: | :---: |
| [x] | **SP-02**  | Service Pro | **SP Home Feed:** Switch to SP -> Verify dedicated Job Feed with location and budget filters. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** |
| [x] | **SP-03**  | Service Pro | **Job Schedule Tab:** Menu > My Schedule > Verify "Job Schedule" tab allows adding/editing custom tasks. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** (Screenshot 3 & 4) |
| [x] | **SP-11**  | Service Pro | **Schedule Task Form:** Add task modal renders full trade appointment inputs and saves entry. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** (Screenshot 3 & 4) |
| [x] | **AGT-02** | Landlord | **Auto-Add Directory:** Accept an artisan proposal -> Check Menu > Directory > Saved -> Verify artisan auto-added. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** |
| [x] | **PROP-14**| Landlord | **Listing Preview:** Create listing -> Step 4 -> Verify interactive preview card before final publish. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** |
| [x] | **PROP-08**| Tenant | **Publisher Avatar:** Open property details -> Verify circular profile picture appears in Publisher Card. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** |
| [x] | **SP-05**  | Service Pro | **Job View Header:** Open job lead -> Verify top message icon is moved under client rating badge. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** |
| [x] | **SP-06**  | Service Pro | **Profession Lock:** Switch to SP -> Verify 10 trade options with permanent lock warning. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** |
| [x] | **SP-08**  | All Roles | **Report an Issue:** Submit report under Menu -> Verify clean success without 400 Bad Request error. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** |
| [x] | **LAND-03**| Landlord | **Ticket Review:** Verify Landlord Menu displays "Ticket Review" to resolve tenant issues (not create tickets). | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** |
| [x] | **AUTH-02**| Multi-Role | **Role Switch Onboarding:** Switch to SP -> Verify profession selection modal with permanent lock warning. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** |
| [x] | **LAND-06**| Landlord | **Tenant Invitations Menu:** Verify "Tenant Invitations" present in Landlord Menu. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** |
| [x] | **AGT-01** | Agent | **Tenant Invitations Portal:** Verify Tenant Invitations accessible inside My Portal / Agent Workspace. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** |
| [x] | **SP-04**  | Service Pro | **SP Job Filter Bar:** Verify filter modal focuses on State, LGA, City, Budget and omits bedroom/property chips. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** (Screenshot 3) |
| [x] | **PAY-04** | All Roles | **Wallet Menu Placement:** Verify "My Wallet" is positioned below "Refer & Earn" with cash/withdrawal separation. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** |

---

## 4. Priority 3 — Payments, Advanced Functionality & UI Polish

| Check | Test ID | User Role | Feature & Action | Source Status | APK Coverage | Owner Result |
| :---: | :--- | :--- | :--- | :---: | :---: | :---: |
| [x] | **AUTH-01**| Landlord | **Withdrawal Password Challenge:** Enter wrong password on withdrawal -> Verify rejection. Enter correct password -> Verify success. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** |
| [x] | **LAND-01**| Landlord | **Wallet Menu Placement:** Verify "My Wallet" is positioned directly below "Refer & Earn" in the Menu. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** |
| [x] | **PAY-03** | Agent | **Prime Access Pass:** Open Menu > Subscriptions -> Verify universal "Prime Access (Monthly)" pass card. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** |
| [x] | **PAY-06** | Landlord | **Fee Policy Transparency:** Tap Withdraw in Wallet -> Verify transparent fee breakdown policy card. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** |
| [x] | **PROP-10**| Tenant | **Free Match Alert:** Save 1 free match alert -> Verify it saves without false "Limit reached" error. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** |
| [x] | **PROP-06**| Tenant | **Fullscreen Image Swipe:** Tap listing photo -> Verify fullscreen unobstructed viewer with swipe navigation. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** |
| [x] | **TEN-01** | Tenant | **Native Share Sheet:** Tap Share icon -> Verify Android native share sheet launches with WhatsApp, SMS, etc. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** |
| [x] | **UI-02**  | All Roles | **"My Portal" Typo Fix:** Verify all menus read "My Portal" and never "MY PORTER". | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** |
| [x] | **UI-03**  | All Roles | **Searchable Document Vault:** Open Document Vault -> Type in search bar -> Verify files filter in real time. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** |
| [x] | **DOC-01** | Landlord | **Legal Document Menu Rename:** Verify menu reads "Generate Legal Document" for Landlords; hidden for Tenants. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** |
| [x] | **PROP-12**| Tenant | **Property Recommendations:** Open property details -> Verify "PROPERTIES YOU MAY ALSO LIKE" carousel at bottom. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** |
| [x] | **SP-07**  | Service Pro | **SP Menu Cleanup:** Switch to SP -> Verify Match Alert removed from menu; Job Alerts active. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** |
| [x] | **UI-05**  | All Roles | **Push Notification Copy:** Settings -> Verify clear, standardized "Push Notifications" copy. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** |
| [x] | **AUTH-08**| All Roles | **90-Day Name Change Cooldown:** Profile -> Edit Name -> Verify 90-day cooldown restriction and warning. | `PARTIALLY IMPLEMENTED` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** |
| [x] | **UI-04**  | Landlord/Agent | **Menu Consistency:** Verify synchronized menu structures across Landlord Management & Agent Workspace. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** (Screenshots 1 & 2) |
| [x] | **PROP-13**| Landlord | **Listing Features Form:** Create Listing Step 2 -> Verify bedrooms, bathrooms, and utility checkboxes. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** |
| [x] | **LAND-05**| Landlord/Agent | **Service Requests Review:** Menu -> Ticket Review -> Verify reviewing tenant complaints without job posting conflation. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** |
| [x] | **PAY-01** | Multi-Role | **Subscription Roles:** Verify Tenants see Match Alerts; Service Providers see Job Plug tiers. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** |
| [x] | **SP-09**  | Service Pro | **Proposals Tracking:** Menu > My Proposals -> Verify submitted bids list with status indicators. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** |
| [x] | **AUTH-04**| All Roles | **KYC Status Lock:** Verify "VERIFICATION IN PROGRESS" status displayed and resubmission locked. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** |
| [x] | **AUTH-05**| All Roles | **Referral Policy Card:** Menu > Refer & Earn -> Verify 3-step KYC referral reward activation rules. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** |
| [x] | **PAY-05** | Landlord/Agent | **Inspection Payouts / Wallet Withdrawal:** Withdraw -> Bank details, live fee calculation, password challenge. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** |
| [x] | **PROP-11**| Landlord/Agent | **Boost Checkout Gateway:** Boost Listing -> Proceed to Payment -> Screen freezes without launching Paystack. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`REMEDIATED — PASSED REGRESSION SUITE (DEF-04)`** (Resolved modal deadlock; in-flight locks; handles 403 authorization error cleanly) |
| [x] | **PROP-07**| Tenant/Landlord | **Property Reviews & Ratings:** Details page -> Verify reviews and ratings section for inspected tenants. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** |
| [x] | **INSP-03**| Landlord/Agent | **Calendar Inspection Actions:** Calendar -> Tap inspection -> Verify options to reschedule, cancel, or edit inspection. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** |
| [x] | **LAND-04**| Tenant/Landlord | **Directory Messaging & State Filter:** Directory -> Search/message Landlord/Agent -> Verify state filter crash fixed and chat opens. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** |
| [x] | **AUTH-09**| Corporate Agent | **Corporate KYC Onboarding:** Menu > Verification -> Select Corporate -> Verify CAC, TIN, Status report, and Address fields. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** |
| [x] | **INSP-02**| Tenant | **Post-Inspection Attendance & Inventory:** Inspection card -> "Post-Inspection Phase" -> Confirm attendance and submit inventory. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** |
| [x] | **SP-10**  | All Roles | **Rate Service Provider from Chat:** Chat room 3-dots menu -> "Rate Service Provider" -> Submit review. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`PASS — OWNER VERIFIED`** |
| [x] | **SP-01**  | Job Poster/Landlord | **Edit Listing / Draft:** Tap Edit on draft/listing -> Opens form with toast banner but fails to prefill existing details. | `IMPLEMENTED IN SOURCE` | `CONFIRMED` | **`REMEDIATED — PASSED REGRESSION SUITE (DEF-01)`** (Full property prefill, remote image retention, and PATCH /properties/:id mutation) |

---

## 5. Items Currently Backend-Blocked (Do Not Expect These to Work Yet)

1. **`PROP-15` (Boost Analytics):** View counts, impressions, and click-tracking are missing from backend (`DEP-02`).
2. **`MSG-01` (Chat Pin, Mute, Delete):** Backend endpoints `PUT /pin`, `PUT /mute`, and `DELETE /conversations/:id` are not yet deployed (`DEP-10`).
3. **`PAY-02` (Points / Wallet Subscription Checkout):** Backend checkout only takes Paystack card; no points debit endpoint exists (`DEP-03`).
4. **`DEP-01` (Public Artisan Directory):** Backend endpoint `GET /service-providers` is missing; Directory tab displays an empty state fallback.
5. **`DEP-06` (Rental Application Cancellation):** Backend lacks `POST /tenant/applications/:id/cancel`.
6. **`DEP-08` / `DEP-09` (Tenant Lease Invitation Links):** Direct tenancy assignment works for registered tenants, but shareable invitation tokens for unregistered tenants are missing on backend.
