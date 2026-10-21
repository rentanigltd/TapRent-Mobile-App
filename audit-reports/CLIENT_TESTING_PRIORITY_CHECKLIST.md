# Client Testing Priority Checklist & Results Handoff

**Document Version:** 1.0  
**Testing Authority:** Project Owner (Personal Android Testing)  
**Initial Testing Status:** All items initially marked `NOT TESTED`  
**Purpose:** Prioritized testing roadmap and copy-paste results handoff template.

---

## 1. Quick Copy-Paste Result Template (For Reporting Back)

Whenever you test a feature on your phone, copy this block, fill it out, and paste it directly into our chat:

```markdown
Test ID: [e.g., TEN-03]
Feature: [e.g., Hide Apply for Rent on For-Sale Listings]
User role: [e.g., Tenant]
Steps completed: [e.g., Opened For Sale property details on Android phone]
Expected result: [e.g., Shows Purchase Inquiry button and hides Apply for Rent]
Actual result: [e.g., Successfully showed Purchase Inquiry button]
PASS / FAIL / BLOCKED: PASS
Screenshot or video: [e.g., Attached screenshot]
Additional notes: [e.g., Layout looked very clean]
```

---

## 2. Priority 1 — Core Application Functionality (Test These First)

These 10 core features form the backbone of the RENTA mobile experience and should be validated first:

| Check | Test ID | User Role | Feature & Action | Source Status | APK Coverage | Owner Result |
| :---: | :--- | :--- | :--- | :---: | :---: | :---: |
| [ ] | **TEN-03** | Tenant | **For-Sale "Apply" Button:** Verify "Apply for Rent" is hidden on For Sale properties; replaced with "Purchase Inquiry". | `IMPLEMENTED IN SOURCE` | `UNKNOWN` | `NOT TESTED` |
| [ ] | **TEN-02** | Tenant | **Section Order:** Verify vertical order: Specs & Amenities appear BEFORE Price Breakdown. | `IMPLEMENTED IN SOURCE` | `UNKNOWN` | `NOT TESTED` |
| [ ] | **TEN-04** | Tenant | **Inspection Warning & Decline Status:** Tap "Apply for Rent" -> Verify "Recommend Physical Inspection" popup. | `PARTIALLY IMPLEMENTED` | `UNKNOWN` | `NOT TESTED` |
| [ ] | **AUTH-06**| Multi-Role | **Role Switch Reversion Fix:** Switch to Landlord/SP -> Visit Profile -> Verify role does NOT revert back to Tenant. | `IMPLEMENTED IN SOURCE` | `UNKNOWN` | `NOT TESTED` |
| [ ] | **PROP-04**| Tenant | **Category Chips:** Verify "Beds" is replaced with "Category" chip showing all 9 categories (House, Land, etc.). | `IMPLEMENTED IN SOURCE` | `UNKNOWN` | `NOT TESTED` |
| [ ] | **PROP-01**| Landlord | **`+` Icon on Header:** Verify `+` icon is present beside bell on homepage header, routing to Create Listing. | `IMPLEMENTED IN SOURCE` | `UNKNOWN` | `NOT TESTED` |
| [ ] | **INSP-01**| Tenant | **Block Past Dates:** Tap "Book Inspection" -> Verify past calendar dates are disabled and unselectable. | `IMPLEMENTED IN SOURCE` | `UNKNOWN` | `NOT TESTED` |
| [ ] | **AUTH-03**| All Roles | **ID Document Dropdown:** Verify dropdown lists NIN, International Passport, Driver's License, and Voter's Card. | `IMPLEMENTED IN SOURCE` | `UNKNOWN` | `NOT TESTED` |
| [ ] | **LAND-02**| Landlord | **Unpublish Persistence:** Unpublish property -> Navigate away -> Return -> Verify it stays "Unpublished" (Draft). | `IMPLEMENTED IN SOURCE` | `UNKNOWN` | `NOT TESTED` |
| [ ] | **MSG-02** | All Roles | **Customer Support Icon:** Tap headset icon in Messages tab -> Verify official Renta Support chat opens. | `IMPLEMENTED IN SOURCE` | `UNKNOWN` | `NOT TESTED` |

---

## 3. Priority 2 — Role-Specific Workflows

Validate these secondary workflows once core functionality is approved:

| Check | Test ID | User Role | Feature & Action | Source Status | APK Coverage | Owner Result |
| :---: | :--- | :--- | :--- | :---: | :---: | :---: |
| [ ] | **SP-02**  | Service Pro | **SP Home Feed:** Switch to SP -> Verify dedicated Job Feed with location and budget filters. | `IMPLEMENTED IN SOURCE` | `UNKNOWN` | `NOT TESTED` |
| [ ] | **SP-03**  | Service Pro | **Job Schedule Tab:** Menu > My Schedule > Verify "Job Schedule" tab allows adding/editing custom tasks. | `IMPLEMENTED IN SOURCE` | `UNKNOWN` | `NOT TESTED` |
| [ ] | **SP-11**  | Service Pro | **Schedule Persistence:** Add task -> Force kill app from Recent Apps -> Relaunch -> Verify task persists. | `IMPLEMENTED IN SOURCE` | `UNKNOWN` | `NOT TESTED` |
| [ ] | **AGT-02** | Landlord | **Auto-Add Directory:** Accept an artisan proposal -> Check Menu > Directory > Saved -> Verify artisan auto-added. | `IMPLEMENTED IN SOURCE` | `UNKNOWN` | `NOT TESTED` |
| [ ] | **PROP-14**| Landlord | **Listing Preview:** Create listing -> Step 4 -> Verify interactive preview card before final publish. | `IMPLEMENTED IN SOURCE` | `UNKNOWN` | `NOT TESTED` |
| [ ] | **PROP-08**| Tenant | **Publisher Avatar:** Open property details -> Verify circular profile picture appears in Publisher Card. | `IMPLEMENTED IN SOURCE` | `UNKNOWN` | `NOT TESTED` |
| [ ] | **SP-05**  | Service Pro | **Job View Header:** Open job lead -> Verify top message icon is moved under client rating badge. | `IMPLEMENTED IN SOURCE` | `UNKNOWN` | `NOT TESTED` |
| [ ] | **SP-06**  | Service Pro | **Profession Lock:** Switch to SP -> Verify 10 trade options with permanent lock warning. | `IMPLEMENTED IN SOURCE` | `UNKNOWN` | `NOT TESTED` |
| [ ] | **SP-08**  | All Roles | **Report an Issue:** Submit report under Menu -> Verify clean success without 400 Bad Request error. | `IMPLEMENTED IN SOURCE` | `UNKNOWN` | `NOT TESTED` |
| [ ] | **LAND-03**| Landlord | **Ticket Review:** Verify Landlord Menu displays "Ticket Review" to resolve tenant issues (not create tickets). | `IMPLEMENTED IN SOURCE` | `UNKNOWN` | `NOT TESTED` |

---

## 4. Priority 3 — Payments, Advanced Functionality & UI Polish

Validate wallet transactions, subscriptions, and layout refinements:

| Check | Test ID | User Role | Feature & Action | Source Status | APK Coverage | Owner Result |
| :---: | :--- | :--- | :--- | :---: | :---: | :---: |
| [ ] | **AUTH-01**| Landlord | **Withdrawal Password Challenge:** Enter wrong password on withdrawal -> Verify rejection. Enter correct password -> Verify success. | `IMPLEMENTED IN SOURCE` | `UNKNOWN` | `NOT TESTED` |
| [ ] | **LAND-01**| Landlord | **Wallet Menu Placement:** Verify "My Wallet" is positioned directly below "Refer & Earn" in the Menu. | `IMPLEMENTED IN SOURCE` | `UNKNOWN` | `NOT TESTED` |
| [ ] | **PAY-03** | Agent | **Prime Access Pass:** Open Menu > Subscriptions -> Verify universal "Prime Access (Monthly)" pass card. | `IMPLEMENTED IN SOURCE` | `UNKNOWN` | `NOT TESTED` |
| [ ] | **PAY-06** | Landlord | **Fee Policy Transparency:** Tap Withdraw in Wallet -> Verify transparent fee breakdown policy card. | `IMPLEMENTED IN SOURCE` | `UNKNOWN` | `NOT TESTED` |
| [ ] | **PROP-10**| Tenant | **Free Match Alert:** Save 1 free match alert -> Verify it saves without false "Limit reached" error. | `IMPLEMENTED IN SOURCE` | `UNKNOWN` | `NOT TESTED` |
| [ ] | **PROP-06**| Tenant | **Fullscreen Image Swipe:** Tap listing photo -> Verify fullscreen unobstructed viewer with swipe navigation. | `IMPLEMENTED IN SOURCE` | `UNKNOWN` | `NOT TESTED` |
| [ ] | **TEN-01** | Tenant | **Native Share Sheet:** Tap Share icon -> Verify Android native share sheet launches with WhatsApp, SMS, etc. | `IMPLEMENTED IN SOURCE` | `UNKNOWN` | `NOT TESTED` |
| [ ] | **UI-02**  | All Roles | **"My Portal" Typo Fix:** Verify all menus read "My Portal" and never "MY PORTER". | `IMPLEMENTED IN SOURCE` | `UNKNOWN` | `NOT TESTED` |
| [ ] | **UI-03**  | All Roles | **Searchable Document Vault:** Open Document Vault -> Type in search bar -> Verify files filter in real time. | `IMPLEMENTED IN SOURCE` | `UNKNOWN` | `NOT TESTED` |
| [ ] | **DOC-01** | Landlord | **Legal Document Menu Rename:** Verify menu reads "Generate Legal Document" for Landlords; hidden for Tenants. | `IMPLEMENTED IN SOURCE` | `UNKNOWN` | `NOT TESTED` |

---

## 5. Items Currently Backend-Blocked (Do Not Expect These to Work Yet)

These features have frontend code ready, but **cannot complete end-to-end on your phone until the backend engineering team deploys the missing endpoints**:

1. **`PROP-15` (Boost Analytics):** View counts, impressions, and click-tracking are missing from backend (`DEP-02`).
2. **`MSG-01` (Chat Pin, Mute, Delete):** Backend endpoints `PUT /pin`, `PUT /mute`, and `DELETE /conversations/:id` are not yet deployed (`DEP-10`).
3. **`PAY-02` (Points / Wallet Subscription Checkout):** Backend checkout only takes Paystack card; no points debit endpoint exists (`DEP-03`).
4. **`DEP-01` (Public Artisan Directory):** Backend endpoint `GET /service-providers` is missing; Directory tab displays an empty state fallback.
5. **`DEP-06` (Rental Application Cancellation):** Backend lacks `POST /tenant/applications/:id/cancel`.
6. **`DEP-08` / `DEP-09` (Tenant Lease Invitation Links):** Direct tenancy assignment works for registered tenants, but shareable invitation tokens for unregistered tenants are missing on backend.
