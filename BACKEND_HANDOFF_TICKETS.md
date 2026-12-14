# TapRent — Go Backend Handoff Tickets (MVP 1–4 Client QA)

This document details the backend changes required to resolve the remaining server-side items from the **TapRent MVP 1–4 Client QA Hit List**. All corresponding mobile (`RENTA-MOBILE-APP`), admin (`renta-admin`), and web (`renta-landing-page`) fixes are already implemented and waiting on these backend updates where noted.

---

## Ticket 1 — Calendar: Cross-Role Inspection Visibility (`P0`)

- **Endpoint:** `GET /api/v1/inspections`
- **Current Problem:** When a user has bookings as both a Tenant and a Host (Landlord/Agent), `GET /inspections` currently filters by the user's active persona role. As a result, switching accounts hides half of the user's scheduled inspections.
- **Expected Behavior:**
  - Always query all inspection bookings where **`tenant_id = current_user.id OR host_id = current_user.id`**, regardless of `active_role`.
  - Include a computed `my_role` field (`"tenant"` or `"host"`) on each returned item so the mobile app can display the correct role badge and action buttons.
  - Keep results ordered by `created_at DESC` (most recently booked first).
- **Expected Item Shape (additions highlighted):**
  ```json
  {
    "my_role": "tenant",
    "booking": {
      "id": "uuid",
      "tenant_id": "uuid",
      "host_id": "uuid",
      "status": "scheduled",
      "payment_status": "paid",
      "created_at": "2026-12-14T09:00:00Z"
    },
    "slot": { "slot_date": "2026-12-20", "start_time": "10:00", "end_time": "10:30" },
    "property": { "id": "uuid", "title": "2-Bedroom Flat in Lekki" }
  }
  ```
- **Acceptance Criteria:** A user who booked an inspection as a Tenant and received a booking as a Landlord sees **both** bookings on `GET /inspections` whether their active role is `tenant`, `landlord`, `agent`, or `service_provider`.

---

## Ticket 2 — Forgot Password Email Rebranding (`P0`)

- **Endpoint:** `POST /api/v1/auth/forgot-password` (and any password-reset / OTP email templates)
- **Current Problem:** Outgoing password-reset emails still contain legacy `"RENTA"` / `renta.ng` sender names, subjects, or body copy.
- **Expected Behavior:**
  - Replace all `"RENTA"` / `"Renta"` / `renta.ng` references with **TapRent** and `https://www.usetaprent.com` / `support@usetaprent.com`.
  - Update sender display name to `TapRent` (e.g., `TapRent <no-reply@usetaprent.com>`).
- **Acceptance Criteria:** Triggering `POST /auth/forgot-password` delivers an email with zero occurrences of `"RENTA"` or `renta.ng`.

---

## Ticket 3 — Customer Support Notification Noise Reduction (`P1`)

- **Endpoints:**
  - `POST /api/v1/admin/support/tickets/:id/reply`
  - `POST /api/v1/admin/support/tickets/:id/claim`
  - `POST /api/v1/admin/support/tickets/:id/assign`
  - `PATCH /api/v1/admin/support/tickets/:id/status`
- **Current Problem:** Users currently receive a push + in-app notification on **every individual reply** from a support agent, causing notification spam during an active support chat.
- **Expected Behavior:**
  - **Do NOT** create an in-app notification or send a push notification on `POST /admin/support/tickets/:id/reply`. (The mobile app already polls every 4s while the user is on the ticket screen.)
  - **DO** emit an in-app + push notification **only** on:
    1. Agent assignment (`POST .../claim` or `POST .../assign`) — e.g., *"A TapRent support agent has been assigned to your ticket."*
    2. Ticket resolution / closure (`PATCH .../status` when `status` transitions to `"resolved"` or `"closed"`) — e.g., *"Your support ticket has been resolved."*
  - Include deep-link metadata in the notification `data` payload:
    ```json
    {
      "entity_type": "support_ticket",
      "entity_id": "<ticket_uuid>",
      "ticket_id": "<ticket_uuid>"
    }
    ```
- **Acceptance Criteria:** Replying 5 times in `renta-admin` Support Desk generates 0 notifications; claiming and resolving the ticket generate 1 notification each that deep-links to `/(app)/support/[id]` on mobile.

---

## Ticket 4 — Missing Event Notifications (3 Flows) (`P1`)

Mobile deep-link routing is already wired for all 3 `entity_type` values below. Please dispatch both an **in-app notification** and an **Expo push notification** for each event:

| # | Trigger Endpoint | Recipient | Required `data` Payload |
| --- | --- | --- | --- |
| **4a** | `POST /api/v1/jobs/:id/applications` | Job poster (`job.owner_id`) | `{ "entity_type": "job_application", "entity_id": "<application_id>", "job_id": "<job_id>", "notification_id": "<notif_id>" }` |
| **4b** | `POST /api/v1/properties/:property_id/apply` | Property `landlord_id` (and assigned agent if any) | `{ "entity_type": "tenancy_application", "entity_id": "<application_id>", "property_id": "<property_id>", "notification_id": "<notif_id>" }` |
| **4c** | `POST /api/v1/conversations` (when `context_type == "service_request"`) | `recipient_id` (landlord/agent) | `{ "entity_type": "service_request", "entity_id": "<conversation_id>", "conversation_id": "<conversation_id>", "notification_id": "<notif_id>" }` |

- **Acceptance Criteria:** Each action creates a row in `GET /notifications` for the recipient and dispatches an Expo push notification with `sound: "default"`.

---

## Ticket 5 — Match Alert Upgrade Entitlement Activation (`P1`)

- **Endpoints:**
  - `POST /api/v1/billing/checkout` (wallet & Paystack)
  - `POST /api/v1/webhooks/paystack`
  - `GET /api/v1/billing/entitlements`
  - `POST /api/v1/tenant/match-alerts`
- **Current Problem:** QA paid for Match Alert upgrade plans (`pln_ma_monthly_01` and `pln_prime_monthly_01`) via both the Match Alert upgrade flow and the Premium page, yet was still blocked from using upgraded Match Alert features (`403` / `has_access: false`).
- **Expected Behavior:**
  1. Immediately upon successful wallet checkout or Paystack `charge.success` webhook for **`pln_ma_monthly_01`**, upsert the user's `match_alerts` entitlement with `has_access: true, status: "active"`.
  2. For **`pln_prime_monthly_01`** (`prime_access`), ensure `prime_access` cascades to `match_alerts`, `job_plug`, and `property_listing` (either by provisioning active entitlements for included services or by treating active `prime_access` as valid inside `POST /tenant/match-alerts` and `GET /billing/entitlements`).
  3. Ensure `GET /billing/entitlements` reflects the change immediately (no stale cache).
- **Acceptance Criteria:** Paying for either `pln_ma_monthly_01` or `pln_prime_monthly_01` via wallet or Paystack immediately returns `has_access: true, status: "active"` for `match_alerts` and allows creating premium match alerts without `403`.

---

## Ticket 6 — Listings & Search Enhancements (`P1`)

### 6a. Persist `utility_cost` / `utility_levy_cost` on `POST /api/v1/properties`
- **Current Problem:** `PATCH /properties/:id` supports `utility_cost` / `utility_levy_cost`, but `POST /properties` responses always show `"utility_cost": 0, "utility_levy_cost": 0`.
- **Expected Behavior:** Bind `utility_cost` and `utility_levy_cost` on `POST /properties` across **all 7 listing types** (wrapped payloads like `apartment_listing.utility_cost` and flat `others` payload), persist it, and include it in `total_package_price` and `price_breakdown`.

### 6b. Top-Level `pricing_model` (Price Terms) & Optional `title`
- **Business Requirement:** Short-let listings need `daily` / `monthly` / `quarterly` / `biannual` options, and new Lagos tenancy regulations require landlords/agents to support 3-month minimum rent terms. Also, Commercial & Others listings need a custom user-defined **Listing Title / Sub-Type**.
- **Expected Behavior:**
  - Accept and return top-level `pricing_model` on `POST /properties`, `PATCH /properties/:id`, `GET /properties`, and `GET /properties/:id` for **all non-sale listing types**:
    - Allowed values: `"per_annum"`, `"biannual"` (6 months), `"quarterly"` (3 months), `"monthly"`, `"daily"`, `"per_sqm_per_annum"`.
  - Accept and return optional top-level `title` (`string`, max 120 chars) on `POST /properties`, `PATCH /properties/:id`, and `GET /properties*`.
  - Confirm `commercial_specifications.commercial_type` accepts custom strings (or stores custom label via `title`).

### 6c. Multi-Word & Structured Full-Text Search on `GET /api/v1/properties?search=`
- **Current Problem:** Searching `"2 bedrooms"`, `"3 bedroom lekki"`, `"self contain"`, city names, or landmarks returns 0 results even when matching properties exist.
- **Expected Behavior:**
  - Tokenize `search` by whitespace (normalize hyphens/underscores) and match tokens (`AND` across tokens, `OR` across fields) against:
    - `title` (once added), `property_description`
    - `address->>'state'`, `address->>'city'`, `address->>'lga'`, `address->>'area'`, `address->>'street'`
    - `location->>'landmark'`, `location->>'neighborhood'`, `location->>'estate_name'`
    - `listing_type` and subtype columns (`apartment_type`, `house_type`, `commercial_type`, `office_type`, `warehouse_type`, `custom_category`)
    - Numeric bedroom phrasing (e.g., `"2 bedroom"` / `"2 bedrooms"` matching `bedrooms = 2`, `"self contain"` matching `apartment_type = 'self_contain'` or `bedrooms = 1`).

---

## Ticket 7 — Legal Documents Admin Pricing & Catalog Compliance (`P1`)

- **Current Problem:**
  1. `GET /api/v1/billing/catalog` still returns `legal_docs` subscription/credit plans (`pln_doc_agr_01`, `pln_doc_single_01`, `pln_doc_fnv_01`, `pln_doc_ntq_01`), violating legal compliance (legal docs must be strictly pay-as-you-go).
  2. There are no admin endpoints to configure per-state `legal_fee` or the `platform_convenience_fee` from `renta-admin` (the Admin Dashboard **Fee Settings** page only has Withdrawal Fee and Inspection Fee).
- **Expected Behavior:**
  1. Remove/deactivate all `legal_docs` plans from `GET /api/v1/billing/catalog` and exclude legal docs from `prime_access`.
  2. Expose admin endpoints wired directly to `GET /api/v1/documents/pricing?document_type=...&state=...`:
     - `GET /api/v1/admin/documents/pricing` — list all per-state `legal_fee` overrides by `document_type` + default `legal_fee` + `platform_convenience_fee`.
     - `PUT /api/v1/admin/documents/pricing` — set/update `{ document_type, state, legal_fee }` (where `state = "default"` is the fallback).
     - `PUT /api/v1/admin/billing/legal-fee-settings` — set/update `{ platform_convenience_fee, is_active }` so Super Admins can manage it on the **Fee Settings** page of `renta-admin`.
- **Acceptance Criteria:** Changing a state's `legal_fee` or the `platform_convenience_fee` in `renta-admin` immediately reflects in `GET /api/v1/documents/pricing?document_type=...&state=...` on the mobile app.

---

## Ticket 8 — Ratings, Service Provider Trial, Messaging Presence/Reply & Job Alerts (`P2`)

### 8a. Real Computed Ratings Everywhere + `has_claimed_trial`
- **Endpoints:** `GET /agents`, `GET /agents/:id`, `GET /service-providers`, `GET /service-providers/:id`, `GET /landlords/search`, `GET /landlords/:id`, `GET /service-provider/profile`.
- **Expected Behavior:**
  - Compute and return real `average_rating` (`0` or `null` when unrated — **never hardcoded `5`**) and `total_reviews` (`int`) from the `reviews` table across all directory & profile endpoints so directory cards match the user's profile rating.
  - Include `has_claimed_trial: bool` on `GET /api/v1/service-provider/profile`.

### 8b. Flexible `sub_ratings` Keys on `POST /api/v1/reviews`
- **Endpoint:** `POST /api/v1/reviews` & `PATCH /api/v1/reviews/:id`
- **Expected Behavior:** Allow target-specific keys inside `sub_ratings` (JSONB/map):
  - `listing`: `cleanliness`, `location`, `communication`, `value`
  - `service_provider`: `quality`, `punctuality`, `communication`, `value`
  - `agent` / `landlord`: `professionalism`, `responsiveness`, `communication`, `value`

### 8c. Chat Online Presence Snapshot & Message Reply Persistence
- **Endpoints:** `GET /api/v1/conversations/:id`, `POST /api/v1/conversations/:id/messages`, `GET /api/v1/conversations/:id/messages`, and `/ws/chat`.
- **Expected Behavior:**
  - Return `is_online: bool` (and optional `last_seen_at`) on `recipient` / `participants[]` in `GET /conversations/:id`, and emit an initial `user:presence` snapshot on WS `subscribe`.
  - Accept optional `reply_to_id` (`uuid`) on `POST /conversations/:id/messages` and WS `send_message`, store it on the message row, and return hydrated `reply_to: { id, content, sender_id, message_type }` in `GET /conversations/:id/messages` and WS `message:new`.

### 8d. Service Provider Job Alerts CRUD + Push Dispatch
- **New Endpoints:**
  - `POST /api/v1/service-provider/job-alerts`
  - `GET /api/v1/service-provider/job-alerts`
  - `PATCH /api/v1/service-provider/job-alerts/:id`
  - `DELETE /api/v1/service-provider/job-alerts/:id`
- **Expected Behavior:** Allow Service Providers to subscribe to job categories + state/city and automatically dispatch an in-app + Expo push notification when a matching job is posted.

