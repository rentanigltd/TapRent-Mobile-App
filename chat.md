Listed directory services
Viewed reportApi.ts:1-37
Viewed report.ts:1-30
Searched for "ticketStorage"
Viewed ticketStorage.ts:1-68
Viewed useServiceRequest.ts:60-110
Viewed chatApi.ts:1-60
Viewed milestone_audit.md:40-100
Viewed m3_implementation_plan.md:1-60
Viewed m3_implementation_plan.md:61-120

Here is a clear, technical explanation you can send directly to your backend engineer:

---

### 1. What that statement means:

- **"Backend Reality: There is no `/tickets` table in the backend"**:
  In a traditional facility management app, there is a dedicated database table for maintenance (e.g. `POST /tickets` or `POST /maintenance-requests`) where a tenant logs a leaking pipe, selects a trade (e.g. Plumber, Electrician), sets urgency, attaches photos, and tracks statuses (`submitted` ➔ `in_progress` ➔ `resolved`).
  In our backend API, there is no separate `/tickets` CRUD table. Instead, the Postman collection models maintenance as a **chat conversation** between the tenant and landlord (`POST /conversations`) with metadata:
  ```json
  {
    "recipient_id": "<landlord_id>",
    "context_type": "service_request",
    "context_id": "<property_id>",
    "initial_message": "Leaking pipe in master bathroom..."
  }
  ```
- **"Current App State: Persists tickets locally via `ticketStorage.ts` and uploads photos to Cloudinary"**:
  Because there wasn't a dedicated `/tickets` backend API to store and fetch maintenance history, the mobile app currently uploads the photos to Cloudinary, then saves the ticket record on the device via `AsyncStorage` (`ticketStorage.ts`) so the tenant can view their active repair tickets in the Porter Hub tab.

---

### 2. The Difference Between "Damage/Maintenance Tickets" and the Reporting Endpoint (`/reports`):

Your backend engineer might be wondering: _"Why can't we just use the `POST /reports` endpoint for damages?"_

These two endpoints serve **two completely different business domains**:

| Feature               | **Reporting Endpoint (`POST /reports`)**                                             | **Damage & Maintenance Request (`POST /conversations` or `/tickets`)**                        |
| :-------------------- | :----------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------- |
| **Domain**            | **Trust, Safety & Moderation (Flagging)**                                            | **Property Operations & Home Repairs**                                                        |
| **Who uses it?**      | Any user browsing the app (tenants, buyers, agents).                                 | A tenant currently residing in a property.                                                    |
| **Purpose**           | To report **scams, fraudulent agents, fake property listings, or abusive behavior**. | To request a **physical repair** (e.g., plumbing leak, broken AC, electrical wiring problem). |
| **Who receives it?**  | **Renta Platform Admins / Support team** (for review/banning).                       | **The Landlord / Property Manager / Artisan** (to dispatch a handyman to fix the issue).      |
| **Payload Structure** | `{ target_type: 'property' \| 'user', reason: 'fraud', details: '...' }`             | `{ property_id, trade: 'plumbing', urgency: 'urgent', description: '...', photos: [...] }`    |
| **Lifecycle**         | `pending` ➔ `under_review` ➔ `dismissed` / `action_taken`                            | `submitted` ➔ `assigned_artisan` ➔ `in_progress` ➔ `completed`                                |
| **Interaction**       | One-way report (no back-and-forth chat).                                             | Two-way communication (coordinating repair visit, inspection time, cost).                     |

---

### 3. What to ask / propose to the Backend Engineer:

Ask the backend engineer which of these two approaches they prefer:

- **Option A (No backend changes needed — use Chat threads)**:
  When a tenant submits a maintenance request in Porter Hub:
  1. We upload photos to Cloudinary.
  2. We call `POST /conversations` with `recipient_id: landlord_id`, `context_type: "service_request"`, `context_id: property_id`, and send the description + photos.
  3. The landlord and tenant discuss and resolve the repair directly in that chat thread.

- **Option B (Create a dedicated `/maintenance-requests` table — Recommended for production)**:
  If the platform intends to let landlords manage repairs formally, assign verified artisans, and track maintenance costs, the backend would provide:
  - `POST /tenant/maintenance-requests`
  - `GET /tenant/maintenance-requests`
  - `GET /landlord/maintenance-requests`
  - `PATCH /maintenance-requests/:id/status`
