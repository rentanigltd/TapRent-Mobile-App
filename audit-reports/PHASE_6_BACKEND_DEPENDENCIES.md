# Phase 6 Backend API Dependencies & Proposed Contracts

> **Repository:** `RENTA-MOBILE-APP`  
> **Working Branch:** `devs`  
> **Document Date:** October 20, 2026  
> **Status:** **PROPOSED SPECIFICATION ONLY — BACKEND BLOCKED (NO CLIENT SUBSTITUTES IMPLEMENTED)**  
> **Target Audience:** Backend API Team, Mobile Engineering Team, Product Operations  

---

## 1. Executive Summary

During Phase 6 development, the mobile engineering team verified that while the core messaging, properties, jobs, and directory infrastructure are operational, certain advanced capabilities require dedicated server-side endpoints.

Per strict client directive:
> **The mobile application will NOT implement client-side local Redux, AsyncStorage, SecureStore, or mock APIs as substitutes for server-side conversation management (Pin, Mute, Delete).**  
> Features marked as `BACKEND BLOCKED` must remain clean of non-functional UI affordances until authentic server contracts are delivered, deployed, and verified.

This document details the exact backend contracts required for:
1. **Conversation Management APIs** (Pin, Unpin, Mute, Unmute, Delete/Archive)
2. **Public Service Provider Directory Search** (`GET /service-providers`)
3. **Wallet & Reward Points Subscription Checkout** (`POST /billing/checkout`)
4. **Server-Enforced 90-Day Name Change Cooldown** (`PUT /user/profile/general-kyc`)

---

## 2. Conversation Management Contracts (GAP-08)

### 2.1 Architectural Invariants & Policy Decisions

To ensure cross-device consistency and prevent data desynchronization, the backend implementation must resolve and adhere to the following behavioral standards:

| Question / Requirement | Backend Specification Standard |
| :--- | :--- |
| **Scope of Delete Chat** | **Per-User Soft Deletion (`delete_for_me`).** Deleting a conversation removes the conversation record and message history from the initiating user's inbox view only. The other participant's message history and conversation view remain completely intact. The backend must NOT perform a hard database delete of the conversation or its messages unless explicitly invoked by a super-admin compliance endpoint. |
| **Push Notification Suppression** | **Full Suppression (APNs, FCM, & In-App).** When a conversation is marked as `muted`, the push notification service (APNs / Firebase Cloud Messaging) MUST suppress audible alerts, badges, and push banners for incoming messages in that room for the muting user. WebSocket events may still broadcast the message frame for live in-app conversation list updates, but silent background flags must be set. |
| **Cross-Device Synchronization** | **Server-Persisted State.** Pinned, muted, and deleted states MUST be stored in the database on a per-user, per-conversation join table (e.g., `conversation_participants` or `user_conversation_settings`). Pinned and muted states must immediately synchronize across all devices logged into the same account upon login and inbox revalidation (`GET /conversations`). |
| **Re-appearance on New Message** | **Conditional Inbox Re-surfacing.** If an incoming message arrives in a conversation that was previously deleted by the recipient: <br>1. The conversation MUST re-appear in the recipient's active inbox.<br>2. Messages received *prior* to the deletion timestamp must remain hidden from that user (`deleted_at` cutoff).<br>3. Only messages sent *after* the deletion timestamp should be returned in `GET /conversations/:id/messages`. |
| **Unread Counter Impact** | **Muted chats do NOT increment unread push badges.** In the in-app inbox list, muted chats may display a subtle grey unread indicator, but they MUST NOT increment the global unread badge counter in the bottom tab bar or app icon badge. Deleted chats have zero unread count until a new message arrives. |
| **Idempotency & Concurrency** | All pin, mute, and delete mutations must be idempotent. Repeating a pin request on an already pinned conversation must return HTTP 200/OK with the current state, without error or duplicated database records. |

---

### 2.2 Proposed Endpoint: Pin / Unpin Conversation

Pins high-priority conversations to the top of the user's inbox across all devices.

- **Method:** `PUT`
- **Path:** `/conversations/:id/pin`
- **Authentication:** Bearer Token (Authenticated User)
- **Headers:**
  ```http
  Authorization: Bearer <user_access_token>
  Content-Type: application/json
  ```

#### Request Payload
```json
{
  "pinned": true
}
```

#### Response Payload (`200 OK`)
```json
{
  "success": true,
  "message": "Conversation pinned successfully",
  "data": {
    "conversation_id": "cnv_88f912a",
    "pinned": true,
    "pinned_at": "2026-10-20T22:45:00Z"
  }
}
```

#### Error Responses
- `401 Unauthorized`: Invalid or missing token.
- `403 Forbidden`: User is not a participant in this conversation.
- `404 Not Found`: Conversation does not exist.

---

### 2.3 Proposed Endpoint: Mute / Unmute Conversation

Suppresses push notifications and in-app alerts for a specific conversation.

- **Method:** `PUT`
- **Path:** `/conversations/:id/mute`
- **Authentication:** Bearer Token (Authenticated User)
- **Headers:**
  ```http
  Authorization: Bearer <user_access_token>
  Content-Type: application/json
  ```

#### Request Payload
```json
{
  "muted": true,
  "mute_duration_hours": null
}
```
*(Note: If `mute_duration_hours` is `null` or omitted, mute is indefinite until explicitly unmuted).*

#### Response Payload (`200 OK`)
```json
{
  "success": true,
  "message": "Conversation muted successfully",
  "data": {
    "conversation_id": "cnv_88f912a",
    "muted": true,
    "muted_at": "2026-10-20T22:45:00Z",
    "mute_expires_at": null
  }
}
```

---

### 2.4 Proposed Endpoint: Delete / Archive Conversation

Removes a conversation from the user's inbox view without destroying the conversation for other participants.

- **Method:** `DELETE`
- **Path:** `/conversations/:id`
- **Authentication:** Bearer Token (Authenticated User)
- **Headers:**
  ```http
  Authorization: Bearer <user_access_token>
  Content-Type: application/json
  ```

#### Request Query Parameters
- `scope`: `me` (Default. Only hides for requesting user; required for standard mobile clients).

#### Response Payload (`200 OK`)
```json
{
  "success": true,
  "message": "Conversation removed from your inbox",
  "data": {
    "conversation_id": "cnv_88f912a",
    "deleted_for_user": true,
    "deleted_at": "2026-10-20T22:45:00Z"
  }
}
```

---

### 2.5 Updated `GET /conversations` Inbox Response Schema

To allow the mobile app to render pinned badges, muted icons, and sort pinned chats to the top without client-side guesswork, `GET /conversations` must include these flags in each conversation object:

```json
{
  "success": true,
  "data": {
    "total": 14,
    "page": 1,
    "limit": 20,
    "conversations": [
      {
        "id": "cnv_88f912a",
        "title": "Chief Emeka Okonkwo",
        "context_type": "property_inquiry",
        "context_id": "prop_1234",
        "last_message": {
          "id": "msg_99812",
          "content": "Thank you, I will proceed with the inspection.",
          "created_at": "2026-10-20T22:30:00Z",
          "sender_id": "usr_landlord_1"
        },
        "unread_count": 0,
        "is_pinned": true,
        "pinned_at": "2026-10-20T20:00:00Z",
        "is_muted": false,
        "muted_at": null,
        "is_archived": false,
        "updated_at": "2026-10-20T22:30:00Z"
      }
    ]
  }
}
```

---

## 3. Public Service Provider Directory Search (`GET /service-providers`) (GAP-01)

### 3.1 Gap Analysis
Currently, the Directory screen has three tabs: **Agents**, **Landlords**, and **Service Providers**.
- `GET /agents` is implemented and verified.
- `GET /landlords` is implemented and verified.
- `GET /service-providers` returns HTTP 404 or is missing from the Postman collection. The mobile client presently displays an empty state or falls back to locally engaged artisans.

### 3.2 Proposed Contract
- **Method:** `GET`
- **Path:** `/service-providers`
- **Authentication:** Bearer Token (Optional / Public Directory Access)
- **Query Parameters:**
  - `query` (string, optional): Search keyword for artisan name, trade, or bio.
  - `trade` (string, optional): Specific trade category (`plumbing`, `electrical`, `carpentry`, `painting`, etc.).
  - `state` (string, optional): State of operation (e.g. `Lagos`, `Abuja`).
  - `lga` (string, optional): Local Government Area (e.g. `Ikeja`, `Lekki`).
  - `page` (number, default: 1): Pagination page number.
  - `limit` (number, default: 20): Items per page.

#### Expected Response Payload (`200 OK`)
```json
{
  "success": true,
  "data": {
    "total": 42,
    "page": 1,
    "limit": 20,
    "service_providers": [
      {
        "id": "sp_9876",
        "user_id": "usr_artisan_22",
        "full_name": "Tunde Bakare",
        "trade": "plumbing",
        "rating": 4.8,
        "review_count": 29,
        "completed_jobs_count": 34,
        "location": "Lekki Phase 1, Lagos",
        "state": "Lagos",
        "lga": "Eti-Osa",
        "avatar_url": "https://cdn.renta.ng/avatars/tunde.jpg",
        "is_verified": true,
        "phone_number": "+2348012345678",
        "bio": "Certified master plumber with 10 years experience in residential pipefitting and bathroom renovations."
      }
    ]
  }
}
```

---

## 4. Wallet & Points Subscription Checkout (`POST /billing/checkout`) (GAP-03)

### 4.1 Gap Analysis
In `src/services/billingApi.ts`, `initializeCheckout` dispatches `POST /billing/checkout` with `payment_method: "card"`. When selecting "Wallet" or "Reward Points" in `useSubscriptions.ts`, the frontend is blocked because the server backend only supports Paystack payment gateway reference initialization, lacking direct internal balance deduction endpoints.

### 4.2 Proposed Contract Extension
- **Method:** `POST`
- **Path:** `/billing/checkout`
- **Authentication:** Bearer Token (Authenticated User)
- **Headers:** `Content-Type: application/json`

#### Request Payload
```json
{
  "plan_id": "plan_prime_monthly_agent",
  "service_code": "prime_access",
  "payment_method": "wallet",
  "currency": "NGN",
  "amount": 15000,
  "points_to_redeem": 0
}
```
*(Or for points payment: `"payment_method": "points"`, `"points_to_redeem": 15000`)*.

#### Expected Response Payload (`200 OK`)
```json
{
  "success": true,
  "message": "Subscription activated successfully using your wallet balance.",
  "data": {
    "transaction_id": "txn_wal_887123",
    "service_code": "prime_access",
    "status": "active",
    "expires_at": "2026-11-19T22:45:00Z",
    "remaining_wallet_balance": 35000,
    "points_redeemed": 0
  }
}
```

#### Error Cases
- `400 Bad Request`: Insufficient wallet or points balance (`"Insufficient wallet balance to complete this purchase."`).
- `409 Conflict`: User already possesses an active recurring entitlement for this service.

---

## 5. Server-Enforced 90-Day Name Change Cooldown (GAP-05)

### 5.1 Gap Analysis
The client testing document mandates:
> *"Changing or editing account name should come with a 90-day restriction to prevent fraud."*

The mobile client currently enforces this restriction locally in `src/hooks/useProfile.ts` using stored timestamp checks. However, if a user uninstalls the app or logs in from another smartphone, the local check resets because `PUT /user/profile/general-kyc` does not validate or reject name changes against the server's historical `last_name_change_at` audit log.

### 5.2 Required Server Contract Update
When `PUT /user/profile/general-kyc` receives a payload where `full_name` differs from the existing database `full_name`:
1. Check `user.last_name_change_at`.
2. If `NOW() - last_name_change_at < 90 days`:
   - Return `HTTP 403 Forbidden` or `HTTP 422 Unprocessable Entity`:
     ```json
     {
       "success": false,
       "error": "Account name can only be changed once every 90 days. You have 72 day(s) remaining before you can update your legal name."
     }
     ```
3. If allowed:
   - Update `full_name`.
   - Set `user.last_name_change_at = NOW()`.
   - Return updated user object including `last_name_change_at`.

---

## 6. Verification & Implementation Roadmap

```mermaid
flowchart TD
    A[Phase 6 Frontend Scope Closed] --> B[Backend Implementation of Proposed Contracts]
    B --> C[Stage 1: Deploy PUT /conversations/:id/pin & mute & DELETE /conversations/:id]
    B --> D[Stage 2: Deploy GET /service-providers]
    B --> E[Stage 3: Extend POST /billing/checkout for Wallet & Points]
    B --> F[Stage 4: Enforce 90-day cooldown on PUT /user/profile/general-kyc]
    C --> G[Connect Mobile Client RTK Query & UI Indicators]
    D --> H[Wire Service Providers Directory Tab]
    E --> I[Enable Wallet/Points Payment Option in Subscriptions]
    F --> J[End-to-End KYC Verification on Physical Devices]
```

---

## 7. Compliance Statement

- **No Speculative Client Mocking:** In strict compliance with user instructions, no client-side Redux Persist or mock APIs were deployed as fake conversation management features.
- **Safeguards Maintained:** Existing inbox search, customer support chat, WebSocket real-time delivery, REST fallback, unread counters, and delivery status chips remain fully functional and uncompromised.
