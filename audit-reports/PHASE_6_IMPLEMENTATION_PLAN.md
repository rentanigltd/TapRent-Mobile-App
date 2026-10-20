# Phase 6 Implementation Plan: Final Client Workflows & Hardening (Revised)

> **Target Repository:** `RENTA-MOBILE-APP`  
> **Working Branch:** `devs`  
> **Evaluation Base:** Commits `884e4ef` & `b77e165` (Phase 5 Remediation Baseline)  
> **Plan Date:** October 20, 2026  
> **Scope:** Execute Phase 6 controlled frontend workflows, preserve messaging invariants, document backend dependencies, and run verification suites.  
> **Status:** **IMPLEMENTATION COMPLETED & AUDITED — READY FOR REVIEW**  

---

## 1. Overview & Phasing Architecture

This Implementation Plan reflects the authorized Phase 6 scope approved under the **Revised Controlled Implementation Directive**.

### Critical Policy Clarification on Messaging Actions
Per client and stakeholder directive:
> **The backend endpoints for Pin Chat, Mute Chat Notifications, and Delete Chat are not yet available. Do not implement these features using local Redux, AsyncStorage, SecureStore, or mock APIs as substitutes for backend functionality.**  
> 1. These three features are marked as `BACKEND BLOCKED` in all audit reports.  
> 2. The existing messaging system (inbox search, support chat, unread counters, WebSocket messaging, REST fallback, delivery indicators) is preserved intact.  
> 3. No buttons that appear functional but cannot perform the intended server-side actions are introduced.  
> 4. Required backend contracts are formally documented in `audit-reports/PHASE_6_BACKEND_DEPENDENCIES.md`.

### Work Breakdown Structure
- **Task A (Agent Inquiry):** Replace "Inquire Agent" toast with authentic conversation initiation using existing `POST /conversations`.
- **Task B (Job Proposal Acceptance):** Connect proposal review and acceptance, enforce poster authorization, auto-add awarded artisan to directory upon confirmed backend success, and prevent duplicate taps.
- **Task C (Agent Listings Filter):** Pass selected agent ID to the property discovery feed using verified backend `owner_id` query support, with an active dismissible banner.
- **Task D (SP Schedule Persistence):** Persist user-created schedule events across app restarts via account-scoped `AsyncStorage`, supporting create, edit, completion, and deletion, with clear visual badging distinguishing local tasks from verified bookings.
- **Backend Dependencies Documentation:** Formalized specifications for conversation management, public artisan directory, wallet/points billing, and 90-day cooldown.

---

## 2. Approved Phase 6 Implementation Modules

### Module A: Agent Direct Chat Initiation (AGT-03)
- **Requirement Reference:** `PROP-08`, `LAND-04` (Direct communication with verified agents from their profile).
- **Implementation Details:**
  - `src/app/(app)/directory/agent/[id].tsx`:
    - Imported `useCreateConversationMutation` from `@/services/chatApi`.
    - Added `isCreatingChat` loading spinner and duplicate click prevention.
    - Resolves recipient ID from `profile.user_id` with fallback to `id`.
    - Dispatches `POST /conversations` with:
      ```typescript
      {
        recipient_id: targetUserId,
        context_type: "hire_agent",
        context_id: `agent_${id}`,
        initial_message: `Hello ${profile.full_name}, I am contacting you regarding your property management and listing services on Renta.`
      }
      ```
    - On confirmed backend confirmation, navigates user to `/(app)/message/details` with `{ id: conversation.id, userName: profile.full_name, userAvatar: profile.avatar_url }`.
    - Displays user-friendly error alerts if the mutation is rejected.
- **Status:** **IMPLEMENTED & VERIFIED**

---

### Module B: Job Proposal Acceptance & Directory Auto-Add (AGT-02)
- **Requirement Reference:** `AGT-02` ("Service providers engaged on a job should be automatically added to directory for ratings or future need.")
- **Implementation Details:**
  - `src/components/jobs/JobApplicationsModal.tsx`:
    - Enforced poster authorization: verifies `currentUser?.id === job.owner_id`. If non-owner views, renders read-only badge without action buttons.
    - Added `processingAppId` state to disable buttons during in-flight mutations and prevent duplicate clicks.
    - Dispatches `acceptProposal({ jobId, appId: app.id }).unwrap()`.
    - Only upon confirmed backend success (`200 OK`), calls `autoAddDirectoryId(currentUserId, artisanId)`.
    - Refetches job applications and updates RTK Query cache (`Jobs`).
  - `src/utils/directoryStorage.ts`:
    - Created account-scoped persistent directory utility (`@renta_saved_directory_ids_${userId}`).
    - Provides `getSavedDirectoryIds`, `autoAddDirectoryId`, and `toggleSaveDirectoryId`.
  - `src/hooks/useDirectories.ts`:
    - Rehydrates saved directory IDs from AsyncStorage per authenticated user account.
    - Persists updates immediately upon manual bookmark or engagement auto-add.
- **Status:** **IMPLEMENTED & VERIFIED**

---

### Module C: Agent Listings Discovery Filter (AGT-04)
- **Requirement Reference:** `AGT-04` ("View Agent Listings button should display listings belonging to the selected agent.")
- **Implementation Details:**
  - `src/services/propertiesApi.ts`:
    - Enhanced `getProperties` endpoint to support optional query parameter `{ owner_id?: string }` matching Postman contract (`GET /properties?owner_id={{sample_landlord_id}}`).
  - `src/app/(app)/directory/agent/[id].tsx`:
    - Updated "View Agent Listings" button to route to `/(app)/(tabs)` passing params:
      ```typescript
      router.push({
        pathname: "/(app)/(tabs)",
        params: {
          agent_id: targetUserId,
          agent_name: profile.full_name || "Agent",
        },
      });
      ```
  - `src/hooks/useHome.ts`:
    - Ingests `agent_id` and `agent_name` via `useLocalSearchParams`.
    - Maintains `selectedAgentFilter` state and passes `owner_id: selectedAgentFilter.id` to `useGetPropertiesQuery`.
    - Provides `handleClearAgentFilter` callback to reset the filter.
  - `src/app/(app)/(tabs)/index.tsx`:
    - Renders an active filter banner below the header when `selectedAgentFilter` is active:
      *"Listings by [Agent Name]"* with a clear dismiss button.
    - Allows the user to quickly dismiss the filter and return to the complete global feed.
- **Status:** **IMPLEMENTED & VERIFIED**

---

### Module D: Service Provider Schedule Persistence & Badging (SP-03)
- **Requirement Reference:** `SP-03`, `SP-11` (Service provider schedule tools).
- **Implementation Details:**
  - `src/hooks/useCalendar.ts`:
    - Scoped storage key to authenticated account: `@renta_sp_schedule_events_${currentUserId || 'guest'}`.
    - Rehydrates saved schedule events from AsyncStorage on mount and account switch.
    - Extended `ScheduleEventItem` interface with `source?: 'local_task' | 'verified_booking'`.
    - Added `persistSchedule` helper invoked on all schedule mutations:
      1. Create (`handleAddScheduleEvent`) -> tags with `source: 'local_task'` and persists.
      2. Edit (`handleEditScheduleEvent`) -> updates event details and persists.
      3. Completion (`handleToggleScheduleEventStatus`) -> toggles status and persists.
      4. Deletion (`handleDeleteScheduleEvent`) -> removes event from array and persists.
  - `src/app/(app)/profile/calendar.tsx`:
    - Updated `handleSaveEvent` to tag created/edited events with `source: 'local_task'`.
    - Updated `renderScheduleCard` to visually distinguish entries with a distinct badge:
      - `source === 'verified_booking'`: Green badge with verified shield icon (`Verified Booking`).
      - Local schedule entry: Slate badge with pencil/calendar icon (`Local Schedule Entry`).
- **Status:** **IMPLEMENTED & VERIFIED**

---

## 3. Upstream Backend API Dependencies (Blocked Upstream)

The following items are confirmed backend dependencies documented in `audit-reports/PHASE_6_BACKEND_DEPENDENCIES.md`:

| Gap ID | Feature Name | Client Ref | Missing Backend Endpoint / Change | Status |
| :--- | :--- | :---: | :--- | :---: |
| **GAP-08** | Conversation Management (Pin, Mute, Delete) | `MSG-01`, `CRIT-07` | `PUT /conversations/:id/pin`, `PUT /conversations/:id/mute`, `DELETE /conversations/:id` | **BACKEND BLOCKED** (No mock client substitutes) |
| **GAP-01** | Public Directory Artisan Search | `LAND-04`, `SP-02` | `GET /service-providers?state=&trade=&query=&page=&limit=` | **BACKEND BLOCKED** (Awaiting endpoint) |
| **GAP-03** | Subscriptions via Wallet / Points | `PAY-02` | Add `payment_method: "wallet" \| "points"` to `POST /billing/checkout` | **BACKEND BLOCKED** (Paystack active; balance debit pending) |
| **GAP-05** | Server-Side 90-Day Name Lock | `AUTH-08` | Enforce `last_name_change_at` cooldown on `PUT /user/profile/general-kyc` | **BACKEND BLOCKED** (Client-side 90-day lock active) |

---

## 4. Deferred / Future Scope

Per explicit client instruction, the following items remain deferred:
1. **DOC-02 (Automated Legal Document Generation):** Digital signature capture and dynamic legal clause synthesis are explicitly deferred (*Client remark: "LEAVE THIS SECTION FOR NOW"*).
2. **FUT-01 & FUT-02 (Land & House Sales Escrow):** Outright property sale escrow transactions are deferred to post-MVP.
3. **FUT-03 (Interactive Map Search):** Mapbox/Google Maps price pin clustering is scheduled for future release.
4. **FUT-04 (Corporate Multi-Seat Accounts):** Team member sub-accounts and enterprise delegation tools are deferred.

---

## 5. Changed Files Summary

| Target File | Domain | Changes Made |
| :--- | :---: | :--- |
| `src/app/(app)/directory/agent/[id].tsx` | Agent | Wired `useCreateConversationMutation` with spinner & duplicate guard; passed `owner_id` to `View Listings` |
| `src/services/propertiesApi.ts` | Properties | Added `{ owner_id?: string }` query parameter support to `getProperties` endpoint |
| `src/hooks/useHome.ts` | Discovery Feed | Added `selectedAgentFilter`, `handleClearAgentFilter`, and `owner_id` API query filtering |
| `src/app/(app)/(tabs)/index.tsx` | Discovery Feed | Added dismissible active agent filter banner with clear button |
| `src/utils/directoryStorage.ts` | Directory | **[NEW]** Created account-scoped persistent directory storage utility |
| `src/hooks/useDirectories.ts` | Directory | Rehydrated and persisted directory IDs across app restarts |
| `src/components/jobs/JobApplicationsModal.tsx` | Jobs | Added poster authorization check, duplicate tap prevention, and post-acceptance directory auto-save |
| `src/hooks/useCalendar.ts` | Calendar | Added account-scoped schedule persistence and `source` tagging for schedule events |
| `src/app/(app)/profile/calendar.tsx` | Calendar | Added visual distinction badge (`Local Schedule Entry` vs `Verified Booking`) |
| `src/app/(app)/message/details.tsx` | Messaging | Removed placeholder non-functional menu items (`Pin Chat`, `Lock Chat`, `Clear Chat`) |
| `audit-reports/PHASE_6_BACKEND_DEPENDENCIES.md` | Audit | **[NEW]** Detailed backend contracts for conversation actions, directory, billing, and cooldown |
| `audit-reports/PHASE_6_DISCOVERY_AUDIT.md` | Audit | Updated classification matrix to reflect `BACKEND BLOCKED` messaging status |
| `audit-reports/PHASE_6_IMPLEMENTATION_PLAN.md` | Audit | Updated plan to align with revised instructions and completed work |
