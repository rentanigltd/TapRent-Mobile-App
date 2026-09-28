# Job & Service Marketplace API — Postman Testing Guide

This guide details how to import and use the Postman collection to test the entire lifecycle of the **Job / Service Listing Marketplace** (Job Plug).

---

## 1. Importing the Collection

1. Open **Postman**.
2. Click **Import** (top left).
3. Choose **File** and select:
   `docs/postman_jobs_marketplace_collection.json`
   *(or copy and paste the raw JSON into the "Raw text" tab)*.
4. The collection **`Renta - Job & Service Marketplace API (Job Plug)`** will appear in your workspace.

---

## 2. Collection Variables

The collection comes with pre-configured variables:

| Variable | Default Value | Description |
|---|---|---|
| `base_url` | `http://localhost:8080` | Backend API base URL |
| `access_token` | *Your JWT token* | JWT token of the Client / Job Poster |
| `artisan_access_token` | *Your JWT token* | JWT token of the Service Provider / Artisan |
| `admin_access_token` | *Your JWT token* | JWT token of Platform Administrator |
| `job_id` | *Auto-populated* | UUID of the job being tested |
| `application_id` | *Auto-populated* | UUID of the proposal/application being tested |
| `artisan_user_id` | *Auto-populated* | User ID of the artisan profile being reviewed |

---

## 3. End-to-End Testing Flow

```mermaid
sequenceDiagram
    autonumber
    actor Client as Job Poster (Client)
    actor Artisan as Service Provider (Artisan)
    actor Admin as Admin Platform Staff
    participant API as Renta Backend API
    participant DB as PostgreSQL Database

    Note over Artisan, API: 1. Setup Trade Profile (Category Lock)
    Artisan->>API: PUT /api/v1/service-provider/profile (Category: plumbing)
    API-->>Artisan: 200 OK (Status: pending_approval, has_claimed_trial: false)

    Note over Admin, API: 2. Admin Review & Vetting
    Admin->>API: GET /api/v1/admin/service-providers/pending
    API-->>Admin: 200 OK (Pending queue)
    Admin->>API: POST /api/v1/admin/service-providers/{{artisan_user_id}}/review {"action": "approve"}
    API-->>Admin: 200 OK (approval_status: approved)

    Note over Artisan, API: 3. Opt-in Claim 30-Day Free Trial
    Artisan->>API: POST /api/v1/service-provider/trial/claim
    API-->>Artisan: 200 OK (trial_start_date: NOW, trial_end_date: NOW + 30 days)

    Note over Client, API: 4. Post Job Listing
    Client->>API: POST /api/v1/jobs (Title: "Repair leaking pipe", Status: draft)
    API-->>Client: 201 Created (Copy id to {{job_id}})
    Client->>API: POST /api/v1/jobs/{{job_id}}/publish
    API-->>Client: 200 OK (Status: published)

    Note over Artisan, API: 5. Browse Feed & Submit Proposal
    Artisan->>API: GET /api/v1/jobs?category=plumbing&lat=6.4474&lng=3.4723&radius_km=15
    API-->>Artisan: 200 OK (Includes distance_km & applicant_count)
    Artisan->>API: POST /api/v1/jobs/{{job_id}}/applications (Proposed: ₦30,000)
    API-->>Artisan: 201 Created (Copy id to {{application_id}})

    Note over Client, API: 6. Review & Accept Application
    Client->>API: GET /api/v1/jobs/{{job_id}}/applications
    API-->>Client: 200 OK (List of proposals)
    Client->>API: POST /api/v1/jobs/{{job_id}}/applications/{{application_id}}/accept
    API-->>Client: 200 OK (Job status: in_progress, assigned to artisan, competitors auto-rejected)

    Note over Artisan, API: 7. Execution & Completion
    Artisan->>API: POST /api/v1/jobs/{{job_id}}/start
    API-->>Artisan: 200 OK (Status: in_progress)
    Artisan->>API: POST /api/v1/jobs/{{job_id}}/complete (Notes: "Pipe replaced and tested")
    API-->>Artisan: 200 OK (Status: completed, completed_jobs_count incremented)

    Note over Client, API: 8. Audit Trail
    Client->>API: GET /api/v1/jobs/{{job_id}}/events
    API-->>Client: 200 OK (Full audit event timeline)
```

---

## 4. Endpoints & Parameters Inventory

### Folder 1: Service Provider Profile (Artisan)
- **`GET /api/v1/service-provider/profile`**: View trade category, approval status (`pending_approval`, `approved`, `rejected`), 30-day trial status, rating, completed jobs.
- **`PUT /api/v1/service-provider/profile`**: Set trade category, sub-categories, experience, and service radius. Note: Onboarded profiles default to `pending_approval` and require admin review before claiming trial or bidding.
- **`POST /api/v1/service-provider/trial/claim`**: Explicit opt-in endpoint to claim 30-day free trial.
  - **Admin Approval Precondition**: Requires `approval_status == 'approved'`. If still pending, returns `403 Forbidden` (`your artisan profile must be approved by an administrator before performing this action`).
  - Sets `has_claimed_trial = true`, `trial_start_date = NOW()`, `trial_end_date = NOW() + 30 days`.

### Folder 2: Job Listings (Client / Poster)
- **`POST /api/v1/jobs`**: Create draft or immediately published job listing with budget, attachments, and Nigerian location (State, City, LGA; Latitude/Longitude are optional).
- **`GET /api/v1/jobs`**: Browse marketplace feed with query filters (`category`, `service_type`, `status`, `state`, `city`, `lga`, `min_budget`, `max_budget`, `lat`, `lng`, `radius_km`, `page`, `limit`).
- **`GET /api/v1/jobs/:id`**: Job details:
  - **Unsubscribed / Guest View**: Sensitive contact info and street address are masked. `"is_redacted": true`.
  - **Subscribed / Active Claimed Trial View**: Full unredacted details (`address`, exact coordinates, poster contact identity, `"is_redacted": false`).
- **`PATCH /api/v1/jobs/:id`**: Update title, description, budget, or dates (draft/published only).
- **`GET /api/v1/user/jobs`**: List caller's posted jobs with status filters.
- **`DELETE /api/v1/jobs/:id`**: Delete a job (Owners can delete draft jobs; Admins can delete ANY job regardless of status for moderation/spam removal).

### Folder 3: Job Lifecycle Actions
- **`POST /api/v1/jobs/:id/publish`**: Move job from DRAFT to PUBLISHED (Owner or Admin).
- **`POST /api/v1/jobs/:id/close-applications`**: Stop accepting bids (`applications_closed`) (Owner or Admin).
- **`POST /api/v1/jobs/:id/start`**: Confirm work has started (`in_progress`) (Owner or Assigned Provider).
- **`POST /api/v1/jobs/:id/complete`**: Mark work completed with deliverables notes (Owner or Assigned Provider).
- **`POST /api/v1/jobs/:id/cancel`**: Cancel with mandatory reason (Owner or Admin).
- **`GET /api/v1/jobs/:id/events`**: View immutable audit trail and state history (Owner, Assigned Provider, or Admin).

### Folder 4: Job Applications & Proposals
- **`POST /api/v1/jobs/:id/applications`**: Artisan submits proposal (`proposed_amount`, `estimated_duration_days`, `message`).
  - **Admin Approval Gate**: Profile must be approved by admin (`approval_status == 'approved'`).
  - **Subscription / Trial Gate**: Requires active subscription or active claimed 30-day trial. Unclaimed/unsubscribed artisans receive `403 Forbidden`.
  - **Category Lock**: Matches artisan's chosen trade category against the job.
- **`GET /api/v1/jobs/:id/applications`**: Owner reviews all proposals.
- **`GET /api/v1/jobs/:id/applications/:appId`**: View specific proposal.
- **`GET /api/v1/user/job-applications`**: Artisan views all submitted proposals.
- **`POST /api/v1/jobs/:id/applications/:appId/accept`**: Atomic acceptance (assigns provider, moves job to `in_progress`, auto-rejects competitors).
- **`POST /api/v1/jobs/:id/applications/:appId/reject`**: Reject a proposal with reason.
- **`POST /api/v1/jobs/:id/applications/:appId/withdraw`**: Artisan withdraws pending proposal.

### Folder 5: Admin Review & Approvals (Job Plug)
- **`GET /api/v1/admin/service-providers/pending`**: View list of all pending artisan profiles awaiting verification.
- **`POST /api/v1/admin/service-providers/:id/review`**:
  - `{"action": "approve"}`: Approves profile, unlocks trial claim and job bidding.
  - `{"action": "reject", "reason": "Invalid trade qualifications"}`: Rejects profile with written reason.

---

## 5. Monetization & Paywall Redaction Behavior

```
               [ Request to GET /api/v1/jobs/:id ]
                                │
        Is caller Admin, Job Owner, or Assigned Provider?
                       /                 \
                     YES                  NO
                     /                      \
             [ FULL ACCESS ]          Is Active Subscriber
          (is_redacted: false)        OR Active Claimed Trial?
                                            /     \
                                          YES      NO
                                          /          \
                                  [ FULL ACCESS ]   [ REDACTED TEASER ]
                               (is_redacted: false) (is_redacted: true)
                                                    • Address: "🔒 Subscribe..."
                                                    • Lat/Lng: null
                                                    • Owner: "🔒 Hidden..."
                                                    • Apply: 403 Forbidden
```

