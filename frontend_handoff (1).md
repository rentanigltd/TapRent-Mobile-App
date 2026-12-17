# TapRent Backend → Frontend Handoff

**Date:** December 17, 2026  
**Reference:** [bacl.md](file:///home/lawson/Projects/RENTA%20PROJECT/bacl.md)

---

## Status Summary (Items 1–13)

| # | Item | Status | Notes |
|---|---|---|---|
| **1** | Forgot Password Email Rebranding (`POST /api/v1/auth/forgot-password`) | **Yes** | Updated to **TAPRENT** branding & sender |
| **2** | Utility Cost on New Listings (`POST /api/v1/properties`) | **Yes** | Persists `utility_cost` & `utility_levy_cost` across all listing types and includes them in `price_breakdown` |
| **3** | Property Search Keywords (`GET /api/v1/properties?search=`) | **Yes** | Multi-word token, bedroom phrasing (`"2 bedrooms"`, `"self contain"`), `title`, address, and landmark search supported |
| **4** | Support Chat Notification Noise | **Yes** | Suppressed on agent reply; sent only on `/claim`, `/assign`, and `resolved`/`closed` status with `ticket_id` |
| **5a** | Job Proposal Notification (`POST /api/v1/jobs/{id}/applications`) | **Yes** | In-app + Expo push notification sent to `job.owner_id` |
| **5b** | Tenancy Application Notification (`POST /api/v1/properties/{id}/apply`) | **Yes** | In-app + Expo push notification sent to landlord (and assigned agent if any) |
| **5c** | Service Request Conversation Notification (`POST /api/v1/conversations`) | **Yes** | In-app + Expo push notification sent to `recipient_id` when `context_type == "service_request"` |
| **6** | Profile & Directory Ratings + Service Pro Free Trial | **Yes** | Unrated profiles return `0` (not `5`), `total_reviews` & `has_claimed_trial` included |
| **7** | Service Provider Rating Criteria (`POST /api/v1/reviews`) | **Yes** | Accepts `quality`, `punctuality`, `communication`, `value` (no `location` required) |
| **8** | Chat Online Status & Message Reply Pinning (`/conversations/*`, `/ws/chat`) | **Yes** | `is_online` snapshot + `user:presence` on WS `subscribe`; `reply_to_id` & hydrated `reply_to` |
| **9a** | Legal Docs Removed from `GET /api/v1/billing/catalog` | **Yes** | Pay-as-you-go only; subscription plans deactivated |
| **9b** | Admin Legal Fee & Convenience Fee Endpoints | **Yes** | Per-state `legal_fee` & `platform_convenience_fee` endpoints live |
| **10** | Service Provider Job Alerts (`POST/GET/PATCH/DELETE /api/v1/service-provider/job-alerts`) | **No (Phase 2)** | Using `job.published` location-matched alerts instead |
| **11** | `PUT /api/v1/admin/billing/inspection-fee-settings` message | **Yes** | Returns `"Inspection fee settings updated successfully"` |
| **12** | `POST /api/v1/admin/reports/{id}/notes` `created_at` | **Yes** | Returns valid `created_at` timestamp (fixed zero-time `0001-01-01T00:00:00Z`) |
| **13** | `POST /api/v1/legal/documents/{id}/approve` 404 on missing doc | **Yes** | Returns `404 Not Found` (`"Document not found"`) instead of `400` |

---

## Response Payloads & Integration Details

### 1. Support Ticket Notifications (Item 4)
- **Suppressed:** `POST /api/v1/admin/support/tickets/{id}/messages` (no notification sent on staff reply).
- **Dispatched:** `POST .../claim`, `POST .../assign`, and `PATCH .../status` (when `status` is `resolved` or `closed`).
- **Notification `data` payload:**
```json
{
  "ticket_id": "tkt_73a248f02ef64742"
}
```

---

### 2. Event Notifications (Items 5a, 5b, 5c)
All 3 flows create an in-app notification (`GET /api/v1/notifications`) and dispatch an Expo push notification with `sound: "default"`.

- **5a (`POST /api/v1/jobs/{id}/applications`) — `data` payload:**
```json
{
  "entity_type": "job_application",
  "entity_id": "app_01abc...",
  "job_id": "job_01xyz...",
  "notification_id": "ntf_01..."
}
```
- **5b (`POST /api/v1/properties/{id}/apply`) — `data` payload:**
```json
{
  "entity_type": "tenancy_application",
  "entity_id": "tapp_01abc...",
  "property_id": "prop_01xyz...",
  "notification_id": "ntf_01..."
}
```
- **5c (`POST /api/v1/conversations` with `context_type: "service_request"`) — `data` payload:**
```json
{
  "entity_type": "service_request",
  "entity_id": "cnv_01abc...",
  "conversation_id": "cnv_01abc...",
  "notification_id": "ntf_01..."
}
```

---

### 3. Utility Cost, `title`, `pricing_model` & Search on Properties (Items 2 & 3)
`POST /api/v1/properties` and `PATCH /api/v1/properties/{id}` persist `title` (max 120 chars), `pricing_model` (`per_annum`, `biannual`, `quarterly`, `monthly`, `daily`, `per_sqm_per_annum`), `utility_cost`, and `utility_levy_cost`.

**Example Response (`POST /api/v1/properties` / `GET /api/v1/properties/{id}`):**
```json
{
  "success": true,
  "message": "Property created successfully",
  "data": {
    "id": "prop_01abc",
    "listing_id": "APT-2026-3078ff",
    "listing_type": "apartment",
    "title": "Luxury 2-Bedroom Serviced Flat in Lekki Phase 1",
    "status": "for_rent",
    "pricing_model": "per_annum",
    "price": 4500000,
    "currency": "NGN",
    "utility_cost": 250000,
    "utility_levy_cost": 100000,
    "price_breakdown": {
      "base_rent": 4500000,
      "utility_cost": 250000,
      "utility_levy_cost": 100000,
      "total_package_price": 4850000
    }
  }
}
```

---

### 4. Service Provider Rating Criteria (Item 7)
**Endpoint:** `POST /api/v1/reviews` (`sub_ratings` values `1–5`)

Accepted keys by `target_type`:
- `service_provider`: `quality`, `work_quality`, `punctuality`, `communication`, `value`
- `listing`: `cleanliness`, `location`, `communication`, `value`, `condition` *(residential)*
- `agent`: `professionalism`, `responsiveness`, `communication`, `value`
- `landlord`: `responsiveness`, `fairness`, `professionalism`, `communication`, `value`

**Example Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Review submitted successfully",
  "data": {
    "id": "rev_01abc",
    "target_type": "service_provider",
    "target_id": "usr_sp_01",
    "rating": 5,
    "sub_ratings": {
      "quality": 5,
      "punctuality": 4,
      "communication": 5,
      "value": 4
    },
    "comment": "Arrived on time and fixed the pipe cleanly."
  }
}
```

---

### 5. Chat Online Status & Message Reply Pinning (Item 8)

#### A. Online Presence (`is_online`)
Returned on `ParticipantProfile` in `GET /api/v1/conversations`, `GET /api/v1/conversations/{id}`, and `POST /api/v1/conversations/{id}/messages`, plus pushed on WebSocket `subscribe`:

```json
{
  "type": "user:presence",
  "event": "user:presence",
  "data": {
    "user_id": "usr_123",
    "is_online": true
  }
}
```

#### B. Reply Pinning (`reply_to_id` & `reply_to`)
Send `reply_to_id` in `POST /api/v1/conversations/{id}/messages` or WS `send_message` / `message:new`.

**Example Response (`POST /api/v1/conversations/{id}/messages` & `GET .../messages` & WS `message:new`):**
```json
{
  "success": true,
  "data": {
    "id": "msg_f6e5d4c3b2a1",
    "conversation_id": "cnv_01abc",
    "sender_id": "usr_agent",
    "message_type": "text",
    "content": "Yes, tomorrow at 11am works.",
    "media_urls": [],
    "reply_to_id": "msg_a1b2c3d4e5f6",
    "reply_to": {
      "id": "msg_a1b2c3d4e5f6",
      "sender_id": "usr_tenant",
      "message_type": "text",
      "content": "Is this apartment still available?"
    },
    "sender": {
      "user_id": "usr_agent",
      "full_name": "John Doe",
      "role": "agent",
      "is_online": true
    },
    "created_at": "2026-12-17T12:30:00Z"
  }
}
```

---

### 6. Admin Dashboard Fixes (Items 11, 12, 13)

- **11. `PUT /api/v1/admin/billing/inspection-fee-settings` (`200 OK`):**
```json
{
  "success": true,
  "message": "Inspection fee settings updated successfully",
  "data": {
    "service_code": "inspection_fee",
    "is_monetized": true,
    "platform_percentage": 10,
    "min_fee_ngn": 500,
    "currency": "NGN"
  }
}
```

- **12. `POST /api/v1/admin/reports/{id}/notes` (`201 Created`):**
```json
{
  "success": true,
  "message": "Note added successfully",
  "data": {
    "id": "note_01abc",
    "report_id": "rep_01xyz",
    "admin_id": "usr_admin",
    "note": "Contacted landlord for clarification.",
    "created_at": "2026-12-17T12:35:00Z"
  }
}
```

- **13. `POST /api/v1/legal/documents/{id}/approve` (Missing document → `404 Not Found`):**
```json
{
  "success": false,
  "error": "Document not found"
}
```
