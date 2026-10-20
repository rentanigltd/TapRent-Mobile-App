# Phase 6 Implementation Plan: Final Client Workflows & Hardening

> **Target Repository:** `RENTA-MOBILE-APP`  
> **Working Branch:** `devs`  
> **Evaluation Base:** Commits `884e4ef` & `b77e165` (Phase 5 Remediation Baseline)  
> **Plan Date:** October 20, 2026  
> **Scope:** Finalize remaining Phase 6 frontend client requirements, wire missing actions, document backend requirements, and prepare for production build.  
> **Status:** **PLAN COMPLETE — AWAITING USER APPROVAL (NO CODE MODIFIED)**  

---

## 1. Overview & Phasing Architecture

This Implementation Plan operationalizes the findings from `audit-reports/PHASE_6_DISCOVERY_AUDIT.md`.

Work is sequenced into five distinct tiers based on urgency, risk, and upstream dependencies:
- **Tier 0 (P0): Critical Runtime Safeguards** (0 items — all P0 crash defects were resolved in Phase 4 & 5).
- **Tier 1 (P1): High-Priority Client Workflows** (3 items — Chat 3-dots actions, Inquire Agent chat initiation, Auto-add engaged artisan).
- **Tier 2 (P2): Quality of Life & State Persistence** (2 items — Agent listing filter navigation, Artisan schedule local persistence).
- **Tier 3: Backend API Dependencies** (4 upstream blocker items).
- **Tier 4: Deferred / Future Scope** (Legal document generation, maps, property sales escrow).

---

## 2. Tier 1: High-Priority Client Workflows (P1)

### Task 1.1: Expand Chat Inbox 3-Dots Quick Actions & Conversation Management (CRIT-07 / MSG-01)
- **Requirement Reference:** `MSG-01` ("MESSAGE: we need a more option icon (The 3 dots) on the inbox page for quick access for (Mute notification, search message, delete chat, Pin chat)")
- **Rationale:** Currently, the inbox 3-dots popup only contains "Search Messages", "Refresh Inbox", and "Customer Support". Mute, Pin, and Delete actions are completely absent.
- **Exact Files Expected to Change:**
  - `src/features/chat/chatSlice.ts` (or `src/features/auth/authSlice.ts`): Add state arrays `pinnedConversationIds: string[]`, `mutedConversationIds: string[]`, `hiddenConversationIds: string[]` with Redux Persist storage.
  - `src/app/(app)/(tabs)/message.tsx`:
    - Add "Pin Conversations", "Mute Notifications", and "Delete Chat" to `optionsPopup`.
    - Provide a selection mode or quick modal allowing users to toggle pin/mute status or hide/delete conversations.
    - Exclude `hiddenConversationIds` from active `rawConversations`.
  - `src/components/messages/ConversationList.tsx`:
    - Sort `pinnedConversationIds` to the very top of the list above standard chronologically sorted items.
    - Render a gold pin icon badge on pinned conversation cards.
    - Render a muted bell icon on muted conversations.
- **Existing Endpoints to Reuse:**
  - `GET /conversations?page=&limit=` (`useGetConversationsQuery`)
  - `POST /conversations/:id/read` (`useMarkConversationReadMutation`)
- **Missing Backend Endpoints:** None (Managed via client-side Redux Persist preferences; server sync is optional).
- **Acceptance Criteria:**
  1. Tapping 3-dots in inbox header displays:
     - Search Messages
     - Pin Conversations
     - Mute Notifications
     - Delete / Archive Chat
     - Refresh Inbox
     - Customer Support
  2. Pinning a conversation moves it to the top of the list with a visible pin badge.
  3. Muting a conversation displays a mute icon and suppresses push alert banners for that room.
  4. Deleting a conversation removes it from the inbox view.
  5. Pinned, muted, and deleted states persist across app restarts and pull-to-refresh.
- **Automated Test Requirements:**
  - `scratch/test_phase6_messaging_actions.mjs`: Verify pin sorting order, mute status tagging, and hidden conversation filtering logic.
- **Staging / Device Verification:**
  - Pin a conversation on test device; verify it stays at the top after pulling to refresh and killing the app.

---

### Task 1.2: Inquire Agent Direct Chat Initiation (AGT-03)
- **Requirement Reference:** `PROP-08`, `LAND-04` (Direct communication with verified agents from their profile).
- **Rationale:** In `src/app/(app)/directory/agent/[id].tsx`, the "Inquire Agent" button executes `toast.info('Contact request sent...')` without opening a conversation.
- **Exact Files Expected to Change:**
  - `src/app/(app)/directory/agent/[id].tsx`:
    - Import `useCreateConversationMutation` from `src/services/chatApi.ts`.
    - Replace mock toast with `createConversation` mutation passing:
      ```typescript
      {
        recipient_id: profile.user_id || id,
        context_type: "hire_agent",
        context_id: `agent_${id}`,
        initial_message: `Hello ${profile.full_name}, I am contacting you regarding your property management and listing services on Renta.`
      }
      ```
    - On success, route user to `/(app)/message/details` with `{ id: conversation.id, userName: profile.full_name, userAvatar: profile.avatar_url }`.
    - Provide loading state on button during dispatch.
- **Existing Endpoints to Reuse:**
  - `POST /conversations` (`useCreateConversationMutation`)
  - `GET /agents/:id` (`useGetAgentPublicProfileQuery`)
- **Missing Backend Endpoints:** None.
- **Acceptance Criteria:**
  1. Tapping "Inquire Agent" shows a spinner on the button.
  2. Dispatches `POST /conversations` to the backend.
  3. Directly opens the conversation screen with the verified agent.
  4. Pre-fills initial context message indicating hire inquiry.
- **Automated Test Requirements:**
  - Verify conversation payload formatting and routing parameters.
- **Staging / Device Verification:**
  - Log in as Tenant; open Agent directory; tap "Inquire Agent"; verify chat room opens and message delivers.

---

### Task 1.3: Auto-Add Engaged Artisans to Directory upon Job Proposal Acceptance (AGT-02)
- **Requirement Reference:** `AGT-02` ("Service providers engaged on a job should be automatically added to directory for ratings or future need.")
- **Rationale:** `autoAddToDirectoryOnEngagement` exists in `useDirectories.ts`, but when a client accepts a proposal or awards a job in `jobs.tsx`, it is never invoked.
- **Exact Files Expected to Change:**
  - `src/app/(app)/profile/jobs.tsx`:
    - Import `useAcceptProposalMutation` from `src/services/jobsApi.ts`.
    - When accepting a proposal in `handleAcceptProposal(jobId, application)`:
      1. Call `acceptProposal({ jobId, appId: application.id }).unwrap()`.
      2. Call `autoAddToDirectoryOnEngagement(application.artisan_id, application.artisan_name)`.
      3. Display success modal confirming the job has been awarded and the artisan saved to Directory.
- **Existing Endpoints to Reuse:**
  - `POST /jobs/:id/applications/:appId/accept` (`useAcceptProposalMutation`)
  - `GET /jobs/:id/applications` (`useGetJobApplicationsQuery`)
- **Missing Backend Endpoints:** None.
- **Acceptance Criteria:**
  1. Accepting a proposal calls `POST /jobs/:id/applications/:appId/accept`.
  2. The artisan's ID and name are added to `savedDirectoryIds`.
  3. Visiting Directory shows the artisan with a bookmarked status.
- **Automated Test Requirements:**
  - `scratch/test_phase6_job_engagement.mjs`: Test proposal acceptance and directory synchronization.
- **Staging / Device Verification:**
  - Post a job -> Submit bid as artisan -> Accept bid as client -> Check Directory Bookmarks tab.

---

## 3. Tier 2: Quality of Life & State Persistence (P2)

### Task 2.1: Agent Profile "View Listings" Discovery Filter Navigation (AGT-04)
- **Requirement Reference:** Agent public profile navigation.
- **Rationale:** Tapping "View Agent Listings" on `directory/agent/[id].tsx` navigates to `/(app)/(tabs)` without filtering by that agent's properties.
- **Exact Files Expected to Change:**
  - `src/app/(app)/directory/agent/[id].tsx`: Route to `/(app)/(tabs)?agent_id=${id}&agent_name=${encodeURIComponent(profile.full_name)}`.
  - `src/app/(app)/(tabs)/index.tsx` & `src/hooks/useHome.ts`:
    - Check for `agent_id` in route params.
    - If present, filter discovery properties by `owner_id === agent_id` or query `GET /properties?agent_id=`.
    - Display an active filter chip: `Properties by [Agent Name] (x)`.
- **Existing Endpoints to Reuse:**
  - `GET /properties?agent_id=` (or client filter on loaded discovery list).
- **Missing Backend Endpoints:** None.
- **Acceptance Criteria:**
  1. Tapping "View Agent Listings" opens discovery feed filtered to only properties managed by that agent.
  2. Tapping the `(x)` on the agent filter chip resets to all listings.
- **Automated Test Requirements:**
  - Test parameter propagation and filter chip derivation.

---

### Task 2.2: Service Provider Custom Schedule Local Persistence (SP-03)
- **Requirement Reference:** `SP-03`, `SP-11` (Service provider schedule tools).
- **Rationale:** Schedule items created in `calendar.tsx` reside in local React `useState` and are lost when the app restarts.
- **Exact Files Expected to Change:**
  - `src/hooks/useCalendar.ts`:
    - Persist `scheduleEvents` to AsyncStorage (`@renta_sp_schedule_events_${userId}`).
    - Rehydrate on mount.
- **Existing Endpoints to Reuse:** None (Client-side offline tool).
- **Missing Backend Endpoints:** Backend calendar sync endpoint can be requested for cloud backup.
- **Acceptance Criteria:**
  1. Creating, editing, or completing an artisan schedule event saves to local storage.
  2. Restarting the application preserves all scheduled events on the calendar.
- **Automated Test Requirements:**
  - Test local storage read/write serialization and date parsing.

---

## 4. Tier 3: Upstream Backend API Dependencies (Blocked Upstream)

The following items are confirmed backend dependencies that cannot be completed solely within the mobile client:

| Gap ID | Feature Name | Client Ref | Missing Backend Endpoint / Change | Mobile Client Status |
| :--- | :--- | :---: | :--- | :--- |
| **GAP-01** | Public Directory Artisan Search | `LAND-04`, `SP-02` | `GET /service-providers?state=&trade=&query=&page=&limit=` | UI card and empty state ready; awaiting endpoint. |
| **GAP-02** | Boost Performance Analytics | `PROP-15` | Add `view_count`, `click_count`, `inquiry_count` to `GET /properties/:id/boost` | Boost management UI ready; awaiting metric counters. |
| **GAP-03** | Subscriptions via Wallet / Points | `PAY-02` | Add `payment_method: "wallet" \| "points"` to `POST /billing/checkout` | Paystack checkout functional; awaiting balance debit endpoints. |
| **GAP-05** | Server-Side 90-Day Name Lock | `AUTH-08` | Enforce `last_name_change_at` cooldown on `PUT /user/profile/general-kyc` | Client-side 90-day lock active; awaiting server validation. |
| **GAP-06** | Tenant Application Cancellation | `TEN-04` | `POST /tenant/applications/:id/cancel` | Specified in `PHASE_5_BACKEND_REQUIREMENTS.md`. |
| **GAP-07** | Lease Invitation Secure Tokens | `LL-05` | `POST /landlord/properties/:id/tenants/invite` | Specified in `PHASE_5_BACKEND_REQUIREMENTS.md`. |
| **GAP-08** | Tenant Invitation Acceptance | `TEN-05` | `GET /invitations/:token`, `POST /invitations/:token/accept` | Specified in `PHASE_5_BACKEND_REQUIREMENTS.md`. |

---

## 5. Tier 4: Deferred / Future Scope

Per explicit client instruction, the following items are excluded from Phase 6 development:
1. **DOC-02 (Automated Legal Document Generation):** Digital signature capture and dynamic legal clause synthesis are explicitly deferred (*Client remark: "LEAVE THIS SECTION FOR NOW"*).
2. **FUT-01 & FUT-02 (Land & House Sales Escrow):** Outright property sale escrow transactions are deferred to post-MVP.
3. **FUT-03 (Interactive Map Search):** Mapbox/Google Maps price pin clustering is scheduled for future release.
4. **FUT-04 (Corporate Multi-Seat Accounts):** Team member sub-accounts and enterprise delegation tools are deferred.

---

## 6. Implementation Phasing & File Impact Summary

```mermaid
graph TD
    subgraph "Phase 6 Execution Sequence"
        A[Step 1: P1 Chat 3-Dots Actions & Pin/Mute Storage] --> B[Step 2: P1 Inquire Agent Direct Chat Wire]
        B --> C[Step 3: P1 Auto-Add Engaged Artisan on Bid Accept]
        C --> D[Step 4: P2 Agent Discovery Filter Navigation]
        D --> E[Step 5: P2 Artisan Schedule Persistence]
        E --> F[Step 6: Automated Test Suites & Regression Verification]
        F --> G[Step 7: Production Build Audit & Sign-off]
    end
```

### Files Expected to Change

| Target File | Tier | Expected Lines Changed | Description |
| :--- | :---: | :---: | :--- |
| `src/features/chat/chatSlice.ts` | P1 | +35 | Add `pinnedConversationIds`, `mutedConversationIds`, `hiddenConversationIds` actions and reducers |
| `src/app/(app)/(tabs)/message.tsx` | P1 | +55 | Add Pin, Mute, Delete options to 3-dots popup, filter hidden chats |
| `src/components/messages/ConversationList.tsx` | P1 | +25 | Sort pinned chats to top; render pin badge and mute indicator |
| `src/app/(app)/directory/agent/[id].tsx` | P1 / P2 | +40 | Wire `useCreateConversationMutation` to Inquire Agent; pass filter params to View Listings |
| `src/app/(app)/profile/jobs.tsx` | P1 | +30 | Wire `useAcceptProposalMutation` and trigger `autoAddToDirectoryOnEngagement` |
| `src/app/(app)/(tabs)/index.tsx` | P2 | +20 | Support filtering discovery feed by incoming `agent_id` param |
| `src/hooks/useCalendar.ts` | P2 | +30 | Persist custom artisan schedule events to AsyncStorage |
| `scratch/test_phase6_workflows.mjs` | Test | +180 | Comprehensive test suite verifying all 5 implementation tasks |

---

## 7. Approval & Stop-Gate Protocol

In strict accordance with the user instructions:
- **No application source code has been modified.**
- **No Git commits have been created.**
- **No Git pushes or branch changes have occurred.**
- **The Phase 6 Discovery Audit (`audit-reports/PHASE_6_DISCOVERY_AUDIT.md`) and Implementation Plan (`audit-reports/PHASE_6_IMPLEMENTATION_PLAN.md`) are complete and published for stakeholder review.**

Awaiting user approval before proceeding to implementation.
