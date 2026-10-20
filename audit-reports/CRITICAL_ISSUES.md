# Critical Issues & Defects Report

> **Target Repository:** \`RENTA-MOBILE-APP\`  
> **Source Feedback Document:** \`RENTA APP TESTING DOCUMENT.docx\` (\`testing-document.md\`)  
> **Evaluation Base:** APK 1 & APK 2 Remarks vs. Current \`devs\` Branch (Commit \`b80735b\`)  
> **Date:** October 20, 2026  
> **Auditors:** Senior React Native Engineer, Backend Integration Specialist & QA Architect  

---

## 1. Defect Priority Matrix

| Issue ID | Title | Severity | Priority | Affected Roles | Fix Complexity |
| :--- | :--- | :---: | :---: | :--- | :---: |
| **CRIT-01** | Report Issue API Payload Contract Mismatch (400 Bad Request) | **HIGH** | **P0** | All Users | **S** |
| **CRIT-02** | "Apply for Rent" Button Displayed on "For Sale" & Land Listings | **MEDIUM** | **P1** | Tenants, Buyers | **XS** |
| **CRIT-03** | Property Detail Screen Sections Out of Order with Client Spec | **MEDIUM** | **P1** | All Users | **S** |
| **CRIT-04** | Missing Pre-Application Inspection Guard & "Applied" State | **MEDIUM** | **P1** | Tenants | **M** |
| **CRIT-05** | Service Provider Rating in Chat Uses Mock Timeout Instead of API | **MEDIUM** | **P1** | Clients, Service Providers | **S** |
| **CRIT-06** | Add Tenant Screen Opens Share Sheet Instead of Backend Assign API | **MEDIUM** | **P2** | Landlords, Agents | **M** |
| **CRIT-07** | Chat Inbox 3-Dots Quick Actions Incomplete (Missing Mute, Pin, Delete) | **LOW** | **P2** | All Users | **S** |
| **CRIT-08** | Directory Service Providers Tab Empty (Missing Backend Endpoint) | **HIGH** | **P1 (Backend)** | Tenants, Landlords | **L** |

---

## 2. Comprehensive Defect Analysis

### CRIT-01: Report Issue API Payload Contract Mismatch (400 Bad Request)
- **Requirement Reference:** \`SP-08\` ("Currently unable to submit the 'Report an Issue' Possibly for server connection issue or it is not activated yet.")
- **Severity:** **HIGH**
- **Affected User Roles:** Tenant, Landlord, Agent, Service Provider
- **Affected Screen:** [report.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/report.tsx#L146-L151)
- **Reproduction Steps:**
  1. Navigate to Profile or Menu -> Tap "Report an Issue".
  2. Select any reason (e.g. "Fraudulent account", "Hidden costs").
  3. Enter details and press "Submit Report".
  4. The request fails with an error modal: "Failed to submit report. Please try again."
- **Technical Root Cause:**
  - The backend Postman contract for \`POST /reports\` ([Renta.postman_collection.json:L16671](file:///Users/macbook/devs/RENTA-MOBILE-APP/Renta.postman_collection.json#L16671)) strictly enforces:
    \`\`\`json
    {
      "target_type": "property", // `property`, `user`, `inspection`, `service_request`
      "target_id": "...",
      "reason_category": "fraudulent_pricing",
      "title": "Discrepancy in advertised rent",
      "description": "Agent asked for ₦4.5M instead of the ₦2.5M advertised on Renta.",
      "attachments": []
    }
    \`\`\`
  - The mobile app currently sends:
    \`\`\`typescript
    const payload: ReportPayload = {
      target_type: targetType,
      target_id: effectiveTargetId,
      reason: reasonLabel,      // WRONG: backend expects reason_category and title
      details: detailsText,     // WRONG: backend expects description
    };
    \`\`\`
  - The backend validator returns a 400 Bad Request / Unprocessable Entity due to missing required schema fields.
- **Expected Behavior:** Reports submit successfully to the moderation queue, creating a ticket in admin.
- **Fix Complexity:** **S**
- **Recommended Remediation:**
  Update [report.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/types/report.ts#L3-L9) and [report.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/report.tsx#L146-L151) to send \`reason_category\`, \`title\`, and \`description\`, adhering to the Postman schema.

---

### CRIT-02: "Apply for Rent" Button Displayed on "For Sale" & Land Listings
- **Requirement Reference:** \`TEN-03\` ("For property for sale, it shouldn't show 'apply for rent'")
- **Severity:** **MEDIUM**
- **Affected User Roles:** Tenants, Prospective Buyers
- **Affected Screen:** [details.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/details.tsx#L450-L463)
- **Reproduction Steps:**
  1. Open the app as a Tenant.
  2. Filter by "For Sale" or select a Land listing.
  3. View property details.
  4. Observe bottom sticky bar: It renders "Apply for Rent" button.
  5. Tapping the button dispatches \`POST /properties/:id/apply\`, which either fails or creates a tenancy application for a property intended for outright purchase.
- **Technical Root Cause:**
  Lines 450-463 of [details.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/details.tsx#L450-L463) hardcode the "Apply for Rent" button without inspecting \`property.status\` or \`property.listing_type\`.
- **Expected Behavior:**
  - For rental properties: Display "Apply for Rent".
  - For sale properties (Land or Houses for sale): Display "Inquire for Purchase" (opening a direct chat or lead inquiry) or omit the rental application button.
- **Fix Complexity:** **XS**
- **Recommended Remediation:**
  Wrap the "Apply for Rent" button in a conditional check:
  \`\`\`tsx
  {property.status !== 'for_sale' && property.listing_type !== 'land' && (
    <TouchableOpacity style={styles.applyButton} onPress={handleApplyRent}>
      <Text style={styles.applyButtonText}>Apply for Rent</Text>
    </TouchableOpacity>
  )}
  \`\`\`

---

### CRIT-03: Property Detail Screen Sections Out of Order with Client Spec
- **Requirement Reference:** \`TEN-02\` ("Section order on property page: specifications and amenities should appear before complete price breakdown")
- **Severity:** **MEDIUM**
- **Affected User Roles:** All Users
- **Affected Screen:** [details.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/details.tsx#L192-L345)
- **Current Layout vs. Required Layout:**
  - **Client Required Layout:**
    1. Images
    2. General information and price
    3. Property specifications (key features)
    4. Amenities and features
    5. Complete price breakdown
    6. About information
    7. Publisher information
  - **Current Implementation Order:**
    1. Images (lines 125-176)
    2. General info and price (lines 178-190)
    3. **Complete Price Breakdown Card (lines 192-245)** *(OUT OF ORDER - should be position 5)*
    4. Disclaimer banner (lines 247-254)
    5. Specifications / Features (lines 257-320)
    6. Amenities (lines 321-344)
    7. About / Description (lines 346-354)
    8. Reviews (lines 355-359)
    9. Publisher / Agent card (lines 360-396)
- **Technical Root Cause:**
  The JSX block for \`Total Package Price Breakdown Card\` was placed immediately after \`Main Info\` rather than after \`Amenities\`.
- **Expected Behavior:**
  The user views property specifications and amenities first, before reviewing the itemized financial breakdown.
- **Fix Complexity:** **S**
- **Recommended Remediation:**
  Move lines 192-255 of [details.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/details.tsx) directly below the Amenities section (after line 344).

---

### CRIT-04: Missing Pre-Application Inspection Guard & "Applied" State
- **Requirement Reference:** \`TEN-04\` ("Tenants should be prompted to inspect before applying; show 'Applied' state")
- **Severity:** **MEDIUM**
- **Affected User Roles:** Tenants
- **Affected Screens:** [details.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/details.tsx#L450-L463) & [usePropertyDetails.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/usePropertyDetails.ts#L201-L227)
- **Reproduction Steps:**
  1. Open any rental property detail screen.
  2. Tap "Apply for Rent".
  3. The app submits immediately with zero safety warning or inspection check.
  4. After successful submission, the button text remains "Apply for Rent" (can be tapped again).
- **Technical Root Cause:**
  - [usePropertyDetails.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/usePropertyDetails.ts) does not query \`useGetTenantApplicationsQuery\` to check if the current property has already been applied for.
  - No pre-submission confirmation modal checks whether the tenant has physically inspected the property.
- **Expected Behavior:**
  - If tenant has not inspected: Display a warning modal advising physical inspection before committing to rent.
  - If tenant has already submitted an application: Button renders as disabled `<Text>Applied</Text>` with status pill.
- **Fix Complexity:** **M**
- **Recommended Remediation:**
  Query [tenantApi.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/tenantApi.ts#L31) in \`usePropertyDetails.ts\`; derive \`hasApplied\`; present an inspection confirmation dialog prior to dispatching \`applyForRent\`.

---

### CRIT-05: Service Provider Rating in Chat Uses Mock Timeout Instead of API
- **Requirement Reference:** \`SP-10\` ("Rating system for service providers separate from property ratings; access from chat")
- **Severity:** **MEDIUM**
- **Affected User Roles:** Clients, Service Providers
- **Affected Screen:** [details.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/message/details.tsx#L1019-L1030)
- **Reproduction Steps:**
  1. Open a conversation with a Service Provider.
  2. Tap the 3-dots menu -> Select "Rate Service Provider".
  3. Enter star rating and review comments -> Tap "Submit Review".
  4. Modal displays success, but network tab reveals no HTTP request was made.
- **Technical Root Cause:**
  Lines 1019-1030 of [details.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/message/details.tsx#L1019-L1030) use a dummy \`setTimeout\` simulation:
  \`\`\`typescript
  const handleSubmitRating = () => {
    setIsSubmittingRating(true);
    setTimeout(() => {
      setIsSubmittingRating(false);
      setRatingModalVisible(false);
      modal.success({ title: "Review Submitted", ... });
    }, 600);
  };
  \`\`\`
- **Expected Behavior:**
  Rating submits to \`POST /reviews\` with \`target_type: "service_provider"\`, updating the artisan's public score and review count.
- **Fix Complexity:** **S**
- **Recommended Remediation:**
  Import and invoke \`useCreateReviewMutation\` from [reviewApi.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/reviewApi.ts#L46).

---

### CRIT-06: Add Tenant Screen Opens Share Sheet Instead of Backend Assign API
- **Requirement Reference:** \`LAND-06\` ("Landlord and Agent offline tenant assignment to property")
- **Severity:** **MEDIUM**
- **Affected User Roles:** Landlords, Agents
- **Affected Screen:** [add-tenant.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/add-tenant.tsx#L139-L158)
- **Reproduction Steps:**
  1. Navigate to "Add Tenant" screen from Landlord Portal or Menu.
  2. Select property, enter tenant phone/email, rent amount, and lease dates.
  3. Tap "Dispatch Lease Invitation".
  4. The screen opens a native \`Share.share\` sheet with a plain text message, rather than binding the tenant to the property in the backend database.
- **Technical Root Cause:**
  [add-tenant.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/add-tenant.tsx#L139) only implements social sharing, ignoring the existing \`useAssignOfflineTenantMutation\` ([landlordApi.ts:L84](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/services/landlordApi.ts#L84), \`POST /landlord/properties/:id/tenants/assign\`).
- **Expected Behavior:**
  The screen should invoke \`assignOfflineTenant\` to record the tenancy on the backend roster, then offer an optional share invite link.
- **Fix Complexity:** **M**
- **Recommended Remediation:**
  Connect \`useAssignOfflineTenantMutation\` to \`handleSubmit\` in \`add-tenant.tsx\`.

---

### CRIT-07: Chat Inbox 3-Dots Quick Actions Incomplete
- **Requirement Reference:** \`MSG-01\` ("MESSAGE: we need a more option icon (The 3 dots) on the inbox page for quick access for (Mute notification, search message, delete chat, Pin chat)")
- **Severity:** **LOW**
- **Affected User Roles:** All Users
- **Affected Screen:** [message.tsx](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/(tabs)/message.tsx#L353-L368)
- **Reproduction Steps:**
  1. Navigate to the Inbox tab.
  2. Tap the 3-dots vertical icon in the top right header.
  3. The popup displays: "Search Messages", "Refresh Inbox", "Customer Support".
  4. "Mute notification", "Pin chat", and "Delete chat" are absent.
- **Technical Root Cause:**
  When implementing the header popup, only global inbox actions were added. Per-conversation quick actions (Mute, Pin, Delete) were not surfaced.
- **Expected Behavior:**
  The options menu should provide: "Search Messages", "Mute Notifications", "Pin Conversations", and "Customer Support".
- **Fix Complexity:** **S**
- **Recommended Remediation:**
  Add the missing menu rows to \`styles.optionsPopup\` in \`message.tsx\`.

---

### CRIT-08: Directory Service Providers Tab Empty (Missing Backend Endpoint)
- **Requirement Reference:** \`LAND-04\` & \`SP-02\` ("Under the Directory, users able to add service providers... view their profiles")
- **Severity:** **HIGH (Architecture)**
- **Affected User Roles:** Tenants, Landlords, Agents
- **Affected File:** [useDirectories.ts](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useDirectories.ts#L22)
- **Technical Root Cause:**
  - [useDirectories.ts:L22](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useDirectories.ts#L22) hardcodes:
    \`\`\`typescript
    const DEFAULT_SERVICE_PROVIDERS: PublicServiceProviderProfile[] = [];
    \`\`\`
  - The backend Postman collection lacks any public search/list endpoint for verified service providers (e.g. \`GET /service-providers\` or \`GET /directory/service-providers\`).
  - As a result, the "Service Providers" tab in the Directory renders an empty list.
- **Expected Behavior:**
  Users can browse and search verified plumbers, electricians, carpenters, etc., in their state/city.
- **Fix Complexity:** **L (Backend Dependent)**
- **Recommended Remediation:**
  Request backend team to expose \`GET /service-providers?state=&category=&query=\`.
