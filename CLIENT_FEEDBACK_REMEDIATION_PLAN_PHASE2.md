# Client Feedback Remediation Plan (Phase 2)
**Document Version:** 2.0  
**Repository:** `/Users/macbook/devs/RENTA-MOBILE-APP`  
**Target Branch:** `devs`  
**Current HEAD:** `26958c650391464101485998567739f8e4369bdb`  
**Status:** READY — OWNER APPROVAL REQUIRED  

---

## 1. Non-Negotiable Governance & Architectural Constraints

In strict compliance with [`RENTA_ANTIGRAVITY_MASTER_TASKS.md`](file:///Users/macbook/devs/RENTA-MOBILE-APP/RENTA_ANTIGRAVITY_MASTER_TASKS.md) and [`AGENTS.md`](file:///Users/macbook/devs/RENTA-MOBILE-APP/AGENTS.md):

1. **Absolute Git Mutation Ban:**
   - Zero execution of `git add`, `git commit`, `git push`, `git reset`, `git revert`, `git checkout`, or any state-altering Git commands.
   - All code edits remain unstaged and uncommitted.
2. **Approval Gate Before Implementation:**
   - No source code edits will be performed until the project owner explicitly approves this plan.
3. **Hard Exclusions Maintained:**
   - `REM-03` ticket system refactoring remains deferred.
   - `SP-007` public directory remains backend-blocked.
   - Legal Practitioner features remain strictly Admin Dashboard only (no lawyer role in mobile).
   - Tenant is strictly an author of reviews, never a review target.
4. **Design System & Type Strictness:**
   - Use NativeWind and established theme tokens (`Palette`, `Typography`, `SpacingScale`).
   - Zero `any` additions; strict TypeScript adherence (`npx tsc --noEmit --incremental false` must exit 0).

---

## 2. Baseline Git State & Inventory

- **Branch:** `devs`
- **HEAD Commit:** `26958c650391464101485998567739f8e4369bdb`
- **Working Tree:** Clean (0 staged files, 0 untracked files).
- **TypeScript Baseline:** 0 errors.

---

## 3. Targeted Remediation Scope & Workstreams

### Workstream 1: Property View & Listing Structure Parity
**Reference:** [`client-report.md`](file:///Users/macbook/devs/RENTA-MOBILE-APP/client-report.md) Lines 31, 50, 55, 56–65  
**Target Files:**
- [`src/app/(app)/property/details.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/details.tsx)
- [`src/components/home/PropertyCard.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/home/PropertyCard.tsx)
- [`src/components/listing/step-three-preview.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/listing/step-three-preview.tsx)

#### Tasks:
1. **7-Section Structure Order Alignment:**
   - Rearrange property detail scroll contents to match the listing preview format requested by the client:
     1. `Image Gallery Swiper`
     2. `General Info Card` (Price, prominent Listing Type badge: "For Rent", "For Sale", "Short Let", Address)
     3. `Property Specifications` (Beds, baths, sqm, land size, zoning, etc.)
     4. `Amenities and Features` (Dynamically grouped by property type)
     5. `Complete Price Breakdown` (Rent, Caution, Legal, Agency, Service Charge)
     6. `About This Property` (Description sales speech)
     7. `Publisher Information & Reviews` (Landlord/Agent avatar, contact actions, reviews)
2. **Dynamic Contact Action ("Call Landlord" vs "Call Agent"):**
   - In [`details.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/details.tsx#L615), dynamically display `"Call Landlord"` or `"Call Agent"` based on `property.agentRole` / `isLandlord`.
3. **Inspection Booking for Landlord Properties:**
   - Remove logic that restricted inspection booking when property publisher is a Landlord or when previous rental applications were declined. Keep `"Book Inspection"` accessible.
4. **Short Let Pricing Frequency:**
   - In [`details.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/details.tsx) and [`PropertyCard.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/home/PropertyCard.tsx), format short let pricing as `/night` or `/day` instead of forcing `/annum`.

---

### Workstream 2: Calendar & Inspection Attendance Completion
**Reference:** [`client-report.md`](file:///Users/macbook/devs/RENTA-MOBILE-APP/client-report.md) Lines 32–37  
**Target Files:**
- [`src/app/(app)/profile/calendar.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/calendar.tsx)
- [`src/hooks/useCalendar.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useCalendar.ts)

#### Tasks:
1. **Button Copy Modernization:**
   - In [`calendar.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/calendar.tsx#L662), replace `"Confirm Host Attendance"` with `"Confirm Inspection Complete"`.
2. **Escrow & Inspection Attendance Disclaimer Modal:**
   - When tapping `"Confirm Inspection Complete"`, trigger a confirmation modal clearly explaining:
     > *"By confirming inspection completion, you verify that the property inspection was successfully carried out. This action will initiate the release of inspection funds to the designated host/agent."*
3. **Inspection Card Date, Time & Property Clarity:**
   - Ensure the schedule header card prominently displays:
     - Formatted Date (e.g., `Saturday, Nov 22, 2026`)
     - Scheduled Time Window (e.g., `10:00 AM - 11:30 AM`)
     - Property Title and Address

---

### Workstream 3: Profile Name Change 90-Day Cooldown Enforcement
**Reference:** [`client-report.md`](file:///Users/macbook/devs/RENTA-MOBILE-APP/client-report.md) Line 168  
**Target Files:**
- [`src/components/profile/BasicInfoCard.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/profile/BasicInfoCard.tsx)
- [`src/hooks/useProfile.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useProfile.ts)

#### Tasks:
1. **Enforce Read-Only State Within 90 Days:**
   - In [`BasicInfoCard.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/profile/BasicInfoCard.tsx#L70-L80), evaluate `generalData?.last_name_change` or calculate cooldown against user creation/update timestamp.
   - If within 90 days, set `editable={false}` on the name `TextInput`, visually style the field with a locked state icon (`lock-closed-outline`), and display the exact days remaining until the name can be modified again.
2. **Pre-Save Mutation Guard:**
   - In [`useProfile.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useProfile.ts), omit or validate name changes if within cooldown to prevent backend API rejections.

---

### Workstream 4: Service Provider Taxonomy & Trade Parity
**Reference:** [`client-report.md`](file:///Users/macbook/devs/RENTA-MOBILE-APP/client-report.md) Lines 180, 187  
**Target Files:**
- [`src/components/profile/ProfessionalInfoCard.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/profile/ProfessionalInfoCard.tsx)
- [`src/app/(app)/verification/service-provider.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/verification/service-provider.tsx)
- [`src/constants/serviceProviderTaxonomy.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/constants/serviceProviderTaxonomy.ts)
- [`src/hooks/useSubscriptions.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useSubscriptions.ts)

#### Tasks:
1. **Harmonized Dropdown List for Trade Selection:**
   - Standardize trade selection across onboarding ([`service-provider.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/verification/service-provider.tsx)), profile update ([`ProfessionalInfoCard.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/components/profile/ProfessionalInfoCard.tsx)), and role switching ([`switch-type.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/switch-type.tsx)) to use identical items from `SERVICE_PROVIDER_CATEGORIES`.
   - Prevent valid trades selected during onboarding from being marked as "Unsupported trade" on profile.
2. **Free Trial Claim ID Safeguard:**
   - In [`useSubscriptions.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useSubscriptions.ts), resolve service provider profile ID defensively from `serviceProviderProfile?.id || user?.id` to eliminate `"Service provider account not found"` toast.

---

### Workstream 5: My Posted Jobs Filter & Chat Action Enhancement
**Reference:** [`client-report.md`](file:///Users/macbook/devs/RENTA-MOBILE-APP/client-report.md) Lines 78, 90  
**Target Files:**
- [`src/app/(app)/profile/jobs.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/jobs.tsx)
- [`src/app/(app)/messages/[id].tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/messages/[id].tsx)
- [`src/hooks/useConversations.ts`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/hooks/useConversations.ts)

#### Tasks:
1. **Search Bar for "My Posted Jobs":**
   - Add a responsive search input to the "My Posted Jobs" tab in [`jobs.tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/profile/jobs.tsx) to filter published jobs by title, category, or location.
2. **"Delete Chat" Action:**
   - Add "Delete Conversation" option in [`messages/[id].tsx`](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/messages/[id].tsx) action sheet with confirmation modal.

---

## 4. Verification & Testing Strategy

1. **TypeScript Static Analysis:**
   - `export PATH=$PATH:/usr/local/bin:/opt/homebrew/bin; npx tsc --noEmit --incremental false` (0 errors required).
2. **Regression Assertions:**
   - Execute `node scripts/test_milestones_all_fixes.mjs` (48/48 must continue passing).
   - Create new automated test script `scripts/test_phase2_client_fixes.mjs` verifying:
     - Property details section order and listing badge.
     - Calendar inspection button label and disclaimer note.
     - Name change 90-day cooldown enforcement.
     - Service provider taxonomy consistency across forms.
     - Job feed search filter behavior.
3. **Physical Device QA Checklist:**
   - Deliver clear instructions for the project owner to verify on device.

---

## 5. Owner Decision Required
Please review this implementation plan. Once you give approval (e.g., "proceed" or "approved"), execution will begin immediately.

