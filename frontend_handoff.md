# TapRent Backend → Frontend Handoff

**Date:** December 17, 2026  
**Scope:** Remaining items from [bacl.md](file:///home/lawson/Projects/RENTA%20PROJECT/bacl.md) (Tickets 3, 6b, 8b, 8c) + status summary of all tickets.

---

## 1. Status Overview (`bacl.md`)

| Ticket | Item | Status |
|---|---|---|
| **Ticket 1** | Cross-role `GET /api/v1/inspections` (`my_role`, `created_at DESC`) | Done |
| **Ticket 2** | TAPRENT branding on forgot-password & match-alert templates | Done |
| **Ticket 3** | Support ticket notification noise reduction + deep-link `ticket_id` | **Done (New)** |
| **Ticket 4** | Event notifications (`job_application`, `tenancy_application`, `service_request`) | Done |
| **Ticket 5** | Match Alert (`pln_ma_monthly_01`) & Prime Access (`pln_prime_monthly_01`) activation | Done |
| **Ticket 6a** | Persist `utility_cost` / `utility_levy_cost` on `POST /api/v1/properties` | Done |
| **Ticket 6b** | Top-level `title` (max 120 chars) & `pricing_model` on listings | **Done (New)** |
| **Ticket 6c** | Multi-word & structured search on `GET /api/v1/properties?search=` | Done |
| **Ticket 7** | Legal doc pay-as-you-go catalog removal & admin pricing endpoints | Done |
| **Ticket 8a** | `rating`, `total_reviews`, `has_claimed_trial` on Agent / Service Provider profiles | Done |
| **Ticket 8b** | Expanded `sub_ratings` keys on `POST /api/v1/reviews` | **Done (New)** |
| **Ticket 8c** | Chat `is_online` presence snapshot & message `reply_to_id` / `reply_to` hydration | **Done (New)** |
| **Ticket 8d** | Service provider `job-alerts` CRUD | Skipped (using `job.published` location-matched alerts) |

---

## 2. Ticket 3 — Support Ticket Notifications

- **No push/in-app notification** is sent when a support agent replies to a ticket (`POST /api/v1/admin/support/tickets/{id}/messages`).
- **Notifications ARE sent** to the ticket owner with `data.ticket_id` for deep-linking when:
  - A support agent claims the ticket (`POST /api/v1/admin/support/tickets/{id}/claim`)
  - A ticket is assigned (`POST /api/v1/admin/support/tickets/{id}/assign`)
  - A ticket status transitions to `resolved` or `closed` (`PATCH /api/v1/admin/support/tickets/{id}/status`)

**Notification `data` payload:**
```json
{
  "ticket_id": "tkt_73a248f02ef64742"
}
```

---

## 3. Ticket 6b — Property `title` & `pricing_model`

**Affected Endpoints:**
- `POST /api/v1/properties`
- `PATCH /api/v1/properties/{id}`
- `GET /api/v1/properties` (also included in `?search=` full-text matching)
- `GET /api/v1/properties/{id}`
- `GET /api/v1/properties/favorites`
- `GET /api/v1/properties/sponsored`
- `GET /api/v1/user/properties`

**Fields:**
- `title` (`string`, optional, max **120** characters): Short human-readable listing headline (e.g. `"Luxury 2-Bedroom Serviced Flat in Lekki Phase 1"`).
- `pricing_model` (`string`, optional): Allowed values:
  - `"per_annum"`
  - `"biannual"`
  - `"quarterly"`
  - `"monthly"`
  - `"daily"`
  - `"per_sqm_per_annum"`
  - `""` (omitted)

**Example `POST /api/v1/properties` / `PATCH /api/v1/properties/{id}` snippet:**
```json
{
  "apartment_listing": {
    "title": "Luxury 2-Bedroom Serviced Flat in Lekki Phase 1",
    "pricing_model": "per_annum",
    "status": "for_rent",
    "price": 4500000
  }
}
```

---

## 4. Ticket 8b — Expanded Review `sub_ratings`

**Endpoint:** `POST /api/v1/reviews`  
All sub-rating values must be integers from `1` to `5`.

| `target_type` | Accepted `sub_ratings` keys |
|---|---|
| `listing` | `cleanliness`, `location`, `communication`, `value`, `condition` *(residential listings)* |
| `agent` | `professionalism`, `responsiveness`, `communication`, `value` |
| `service_provider` | `work_quality`, `quality`, `punctuality`, `communication`, `value` |
| `landlord` | `responsiveness`, `fairness`, `professionalism`, `communication`, `value` |

**Example Payload:**
```json
{
  "target_type": "listing",
  "target_id": "prop_123",
  "rating": 5,
  "comment": "Clean apartment and accurate photos.",
  "sub_ratings": {
    "cleanliness": 5,
    "location": 4,
    "communication": 5,
    "value": 4,
    "condition": 5
  }
}
```

---

## 5. Ticket 8c — Chat Online Presence & Message Replies

### A. Online Presence (`is_online`)
1. **REST Responses:** `ParticipantProfile` objects returned in:
   - `GET /api/v1/conversations` (`recipient` and `participants[].profile`)
   - `GET /api/v1/conversations/{id}` (`recipient` and `participants[].profile`)
   - `POST /api/v1/conversations/{id}/messages` (`sender`)
   
   now include:
   ```json
   {
     "user_id": "usr_123",
     "full_name": "Jane Doe",
     "is_online": true,
     "last_seen_at": "2026-12-17T12:30:00Z"
   }
   ```
2. **WebSocket Initial Snapshot on `subscribe`:**  
   When the client sends `subscribe` for a `conversation_id`, the server immediately sends `user:presence` frames for every other participant in that room:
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

### B. Message Replies (`reply_to_id` & `reply_to`)
1. **Send Reply (REST or WebSocket):**
   - `POST /api/v1/conversations/{id}/messages`
   - WebSocket `send_message` / `message:new`
   ```json
   {
     "message_type": "text",
     "content": "Yes, tomorrow at 11am works.",
     "reply_to_id": "msg_a1b2c3d4e5f6"
   }
   ```
2. **Hydrated Reply in Responses & WS `message:new`:**  
   Returned on `POST /api/v1/conversations/{id}/messages`, `GET /api/v1/conversations/{id}/messages`, and WebSocket `message:new`:
   ```json
   {
     "id": "msg_f6e5d4c3b2a1",
     "conversation_id": "cnv_...",
     "sender_id": "usr_agent",
     "message_type": "text",
     "content": "Yes, tomorrow at 11am works.",
     "reply_to_id": "msg_a1b2c3d4e5f6",
     "reply_to": {
       "id": "msg_a1b2c3d4e5f6",
       "sender_id": "usr_tenant",
       "message_type": "text",
       "content": "Is this apartment still available?"
     }
   }
   ```
   *(If the referenced parent message was soft-deleted, `reply_to.content` is `"This message was deleted"`.)*
