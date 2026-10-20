# Phase 5 Backend API Requirements: Tenant Applications, Leases & Invitations

> **Repository:** `RENTA-MOBILE-APP`  
> **Target Branch:** `devs`  
> **Author:** Antigravity Mobile Pair Programmer  
> **Status:** **PROPOSED BACKEND SPECIFICATION**  
> **Related Documents:** `audit-reports/PHASE_5_ACCEPTANCE_AUDIT.md`, `audit-reports/CLIENT_FEEDBACK_AUDIT.md`  
> **Date:** October 20, 2026  

---

## Executive Summary

During Phase 5 acceptance testing, the mobile client verified core tenant application workflows, physical inspection booking, and offline tenant assignment. However, three critical workflows are currently upstream-blocked due to gaps in the Renta backend API contract:

1. **[GAP-06 / TEN-04] Tenant Rental Application Cancellation:** Tenants cannot cancel an application submitted in error or after reconsidering.
2. **[GAP-07 / LL-05] Backend-Generated Lease Invitation Links & Tokens:** The landlord assignment endpoint (`POST /landlord/properties/:id/tenants/assign`) immediately marks tenancy `active` for registered users, but returns 404 for unregistered tenants and generates no shareable invitation link or token.
3. **[GAP-08 / TEN-05] Tenant Lease Invitation Review & Acceptance:** Tenants have no dedicated API contract to review prospective lease terms and formally accept or decline an invitation before a tenancy becomes binding and active.

This document provides the formal backend API specification to close these gaps without breaking existing contracts.

---

## 1. Existing Endpoints vs. Proposed Endpoints Matrix

| Domain | Method | Endpoint Path | Current Status | Description |
| :--- | :--- | :--- | :--- | :--- |
| **Applications** | `POST` | `/properties/:id/apply` | **EXISTING (Active)** | Tenant submits rental application. Status begins as `pending`. |
| **Applications** | `GET` | `/tenant/applications` | **EXISTING (Active)** | Tenant queries their applications list (`pending`, `accepted`, `rejected`). |
| **Applications** | `POST` | `/tenant/applications/:id/cancel` | **PROPOSED (GAP-06)** | Tenant cancels a pending rental application. |
| **Tenancy** | `POST` | `/landlord/properties/:id/tenants/assign` | **EXISTING (Active)** | Direct offline tenancy assignment. Immediately activates tenancy (`status: "active"`). |
| **Tenancy** | `GET` | `/tenant/tenancies/active` | **EXISTING (Active)** | Tenant fetches active tenancy record. |
| **Invitations** | `POST` | `/landlord/properties/:id/tenants/invite` | **PROPOSED (GAP-07)** | Landlord creates an invitation for a registered or unregistered tenant. |
| **Invitations** | `GET` | `/invitations/:token` | **PROPOSED (GAP-07/08)** | Public/authenticated resolution of invitation details and preview. |
| **Invitations** | `POST` | `/invitations/:token/accept` | **PROPOSED (GAP-08)** | Tenant accepts the invitation, transitioning tenancy to `active`. |
| **Invitations** | `POST` | `/invitations/:token/decline` | **PROPOSED (GAP-08)** | Tenant declines the invitation with reason. |
| **Invitations** | `POST` | `/landlord/invitations/:id/revoke` | **PROPOSED (GAP-07)** | Landlord revokes an unaccepted pending invitation. |

---

## 2. Requirement 1 — Tenant Rental Application Cancellation (GAP-06)

### 2.1. Problem Statement
When a tenant taps **"Apply for Rent"**, `POST /properties/:id/apply` creates an application record. If the tenant applied by mistake, chose another property, or cannot proceed, the mobile app currently has no API endpoint to cancel the application. The button remains permanently disabled as `"Applied"` on the property details screen.

### 2.2. Proposed Contract

#### `POST /tenant/applications/:id/cancel`

- **Authentication:** Required (`Bearer <JWT>`, role must be `Tenant`).
- **Path Parameters:**
  - `id`: UUID of the `RentApplication` record.
- **Request Headers:**
  - `Content-Type: application/json`
  - `Idempotency-Key`: Optional UUID to prevent double-cancelling on flaky networks.
- **Request Body (Optional):**
  ```json
  {
    "reason": "Found alternative accommodation before landlord review."
  }
  ```

#### Response Schemas:

**200 OK — Successful Cancellation:**
```json
{
  "success": true,
  "message": "Rental application cancelled successfully.",
  "data": {
    "id": "c7a8b9d0-1234-4567-89ab-cdef01234567",
    "property_id": "prop-9876",
    "tenant_id": "user-4321",
    "status": "cancelled",
    "cancelled_at": "2026-10-20T19:30:00Z",
    "reason": "Found alternative accommodation before landlord review."
  }
}
```

**400 Bad Request — Ineligible Status:**
```json
{
  "success": false,
  "error": "APPLICATION_NOT_CANCELLABLE",
  "message": "Applications in 'accepted' or 'rejected' status cannot be cancelled."
}
```

**403 Forbidden — Ownership Mismatch:**
```json
{
  "success": false,
  "error": "FORBIDDEN",
  "message": "You are not authorized to cancel this application."
}
```

**404 Not Found:**
```json
{
  "success": false,
  "error": "APPLICATION_NOT_FOUND",
  "message": "Rental application not found."
}
```

### 2.3. State Transition Logic
```
[pending] --------( POST /cancel )--------> [cancelled]
[accepted] -------( POST /cancel )--------> [400 ERROR: Already accepted]
[rejected] -------( POST /cancel )--------> [400 ERROR: Already rejected]
[cancelled] ------( POST /cancel )--------> [200 OK: Idempotent return]
```

### 2.4. Downstream Side Effects
1. Emits real-time notification to the property landlord (`"Tenant [Name] cancelled their rental application for [Property Title]"`).
2. Removes application from landlord's pending applicant review queue.
3. Invalidates client RTK Query cache tag `['Tenant']`.

---

## 3. Requirement 2 & 3 — Secure Landlord-to-Tenant Invitation Creation & Link/Token Generation (GAP-07)

### 3.1. Problem Statement
The current offline tenant assignment endpoint `POST /landlord/properties/:id/tenants/assign`:
1. Requires the tenant to already have an active account in Renta (`404 Tenant user not found with provided identifier`).
2. Immediately activates tenancy (`status: "active"`), skipping tenant consent.
3. Does **not** return an invitation link, deep link, or invitation token.
4. Led to a client defect where the mobile app synthesized an unverified URL (`https://renta.ng/lease/accept?...`).

### 3.2. Proposed Contract

#### `POST /landlord/properties/:id/tenants/invite`

- **Authentication:** Required (`Bearer <JWT>`, role must be `Landlord` or `Agent` with property management rights).
- **Path Parameters:**
  - `id`: UUID of the property unit.
- **Request Headers:**
  - `Content-Type: application/json`
  - `Idempotency-Key`: UUID.
- **Request Body:**
  ```json
  {
    "tenant_identifier": "+2348031234567",
    "tenant_name": "Tunde Bakare",
    "rent_amount": 2500000,
    "caution_fee": 250000,
    "payment_frequency": "annually",
    "start_date": "2026-11-01",
    "end_date": "2027-10-31",
    "notes": "Includes monthly service charge and designated parking slot."
  }
  ```

#### Response Schema:

**201 Created — Invitation Issued:**
```json
{
  "success": true,
  "message": "Lease invitation created successfully.",
  "data": {
    "invitation_id": "inv-550e8400-e29b-41d4-a716-446655440000",
    "property_id": "prop-9876",
    "property_title": "Lekki Luxury Apartment (Unit 3B)",
    "tenant_identifier": "+2348031234567",
    "tenant_name": "Tunde Bakare",
    "invitation_token": "renta_inv_a1b2c3d4e5f67890abcdef1234567890",
    "invite_url": "https://renta.ng/lease/invite?token=renta_inv_a1b2c3d4e5f67890abcdef1234567890",
    "deep_link": "renta://lease/invite?token=renta_inv_a1b2c3d4e5f67890abcdef1234567890",
    "status": "pending",
    "is_registered_user": false,
    "expires_at": "2026-11-03T19:30:00Z",
    "created_at": "2026-10-20T19:30:00Z"
  }
}
```

### 3.3. Key Design Principles:
1. **Registered and Unregistered Support:** If `tenant_identifier` matches an existing user, `is_registered_user = true` and the backend immediately dispatches an in-app notification + push alert to that user. If unregistered, `is_registered_user = false` and the backend sends an SMS/Email containing the registration link pre-seeded with the invitation token.
2. **Cryptographic Token Format:**
   - 256-bit entropy random token, stored as a SHA-256 hash in the database.
   - Token expiry default: **14 calendar days** from generation.
   - Can only be claimed once.

---

## 4. Requirement 4 — Tenant Invitation Acceptance & Rejection (GAP-08)

### 4.1. Step 1: Preview Invitation Details

#### `GET /invitations/:token`

- **Authentication:** Optional (allows web landing page and deep link preview prior to login).
- **Path Parameters:**
  - `token`: Cryptographic invitation token.

**Response Schema (200 OK):**
```json
{
  "success": true,
  "data": {
    "invitation_id": "inv-550e8400-e29b-41d4-a716-446655440000",
    "status": "pending",
    "expires_at": "2026-11-03T19:30:00Z",
    "property": {
      "id": "prop-9876",
      "title": "Lekki Luxury Apartment (Unit 3B)",
      "location": "Lekki Phase 1, Lagos",
      "images": ["https://assets.renta.ng/props/prop-1.jpg"]
    },
    "landlord": {
      "id": "landlord-102",
      "full_name": "Chief Emeka Okonkwo",
      "phone_number": "+2348021112233"
    },
    "lease_terms": {
      "rent_amount": 2500000,
      "caution_fee": 250000,
      "payment_frequency": "annually",
      "start_date": "2026-11-01",
      "end_date": "2027-10-31",
      "notes": "Includes monthly service charge and designated parking slot."
    }
  }
}
```

### 4.2. Step 2: Accept Invitation

#### `POST /invitations/:token/accept`

- **Authentication:** Required (`Bearer <JWT>`, authenticated user role must be `Tenant`).
- **Behavior:**
  1. Verifies token is not expired, revoked, or already accepted.
  2. Verifies authenticated user's phone/email matches `tenant_identifier` (or matches invited name with user confirmation).
  3. Creates an `ActiveTenancy` record with `status: "active"`.
  4. Marks invitation record as `status: "accepted"`.
  5. Automatically sets active tenancy cache on `GET /tenant/tenancies/active`.

**Response Schema (200 OK):**
```json
{
  "success": true,
  "message": "Lease invitation accepted successfully. Your tenancy is now active.",
  "data": {
    "tenancy_id": "tenancy-771122",
    "property_id": "prop-9876",
    "tenant_id": "user-tenant-01",
    "status": "active",
    "start_date": "2026-11-01",
    "end_date": "2027-10-31",
    "rent_amount": 2500000
  }
}
```

### 4.3. Step 3: Decline Invitation

#### `POST /invitations/:token/decline`

- **Authentication:** Optional or Authenticated.
- **Request Body (Optional):**
  ```json
  {
    "reason": "Rent terms do not match verbal agreement."
  }
  ```

**Response Schema (200 OK):**
```json
{
  "success": true,
  "message": "Lease invitation declined.",
  "data": {
    "invitation_id": "inv-550e8400-e29b-41d4-a716-446655440000",
    "status": "declined"
  }
}
```

---

## 5. Tenancy Status Transitions & Finite State Machines

### 5.1. Rental Application Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Pending: POST /properties/:id/apply
    Pending --> Accepted: Landlord Approves
    Pending --> Rejected: Landlord Declines
    Pending --> Cancelled: POST /tenant/applications/:id/cancel
    Accepted --> [*]
    Rejected --> [*]
    Cancelled --> [*]
```

### 5.2. Lease Invitation & Tenancy Lifecycle

```mermaid
stateDiagram-v2
    [*] --> DirectActive: POST /landlord/.../tenants/assign (Registered)
    [*] --> Invited: POST /landlord/.../tenants/invite
    Invited --> Accepted: POST /invitations/:token/accept
    Invited --> Declined: POST /invitations/:token/decline
    Invited --> Expired: Clock > expires_at (14 days)
    Invited --> Revoked: POST /landlord/invitations/:id/revoke
    Accepted --> Active: Auto-provision Tenancy
    DirectActive --> Active: Immediate Roster Activation
    Active --> Terminated: Landlord/Tenant Agreement
    Active --> ExpiredTenancy: Clock > end_date
```

---

## 6. Authorization, Expiration & Duplicate-Request Handling

1. **Authorization:**
   - Only the property owner or registered managing agent can generate invitations or revoke them.
   - Only the recipient matching `tenant_identifier` (phone/email) can accept an invitation.
2. **Duplicate Prevention & Idempotency:**
   - If a landlord calls `POST /tenants/invite` for an active invitation on the same property unit for the same identifier, return the existing pending invitation rather than generating a duplicate.
   - If a tenant repeatedly calls `POST /invitations/:token/accept`, subsequent requests return `200 OK` with the existing tenancy record without creating duplicate leases.
3. **Automatic Expiration Job:**
   - A background cron running hourly transitions invitations past `expires_at` to `expired`.
   - Expired invitations cannot be accepted without re-invitation by the landlord.

---

## 7. Necessary Notification & Refresh Behavior

### 7.1. Push & In-App Notifications

| Event Trigger | Target Recipient | Notification Channel | Title & Body |
| :--- | :--- | :--- | :--- |
| Application Cancelled | Landlord | Push + Notification Center | **Application Cancelled:** A prospective tenant cancelled their application for [Property]. |
| Lease Invitation Created | Tenant | SMS/Email + In-App Push | **New Lease Invitation:** Chief Okonkwo invited you to lease Unit 3B on Renta. |
| Invitation Accepted | Landlord | Push + Notification Center | **Lease Accepted 🎉:** Tenant Tunde Bakare accepted your lease invitation for Unit 3B. |
| Invitation Declined | Landlord | Push + Notification Center | **Lease Declined:** Tenant Tunde Bakare declined the lease invitation. |
| Invitation Expired | Landlord | Email / In-App | **Invitation Expired:** Lease invite for Unit 3B has expired. |

### 7.2. RTK Query Cache Invalidation Map

| Mobile Action / Response | Tags to Invalidate | Affected Screens |
| :--- | :--- | :--- |
| `cancelApplication` | `['Tenant', 'Properties']` | Property Details, Tenant Applications List |
| `acceptInvitation` | `['Tenant', 'Landlord']` | Home Dashboard, Tenancies Tab, Active Lease Card |
| `declineInvitation` | `['Tenant']` | Invitation Details Screen |
| `inviteTenant` | `['Landlord', 'Properties']` | Landlord Roster, Property Units List |

---

## 8. Summary & Next Steps for Backend Team

1. Implement `POST /tenant/applications/:id/cancel` (**GAP-06**) to unlock clean application lifecycle.
2. Implement `POST /landlord/properties/:id/tenants/invite` (**GAP-07**) to return real invitation tokens and URLs.
3. Implement `GET /invitations/:token` and `POST /invitations/:token/accept` (**GAP-08**) to enable tenant-side lease onboarding.
4. Maintain backward compatibility with direct assignment `POST /landlord/properties/:id/tenants/assign`.

*Mobile client remediation is complete. Zero speculative endpoints are invoked on the frontend. The mobile app cleanly displays direct assignment, guards against unverified URLs, handles 404s gracefully, and awaits backend implementation before activating live invitation tokens.*
