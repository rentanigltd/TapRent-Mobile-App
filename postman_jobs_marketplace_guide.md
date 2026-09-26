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
| `job_id` | *Auto-populated* | UUID of the job being tested |
| `application_id` | *Auto-populated* | UUID of the proposal/application being tested |

---

## 3. End-to-End Testing Flow

```mermaid
sequenceDiagram
    autonumber
    actor Client as Job Poster (Client)
    actor Artisan as Service Provider (Artisan)
    participant API as Renta Backend API
    participant DB as PostgreSQL Database

    Note over Artisan, API: 1. Setup Trade Profile
    Artisan->>API: PUT /api/v1/service-provider/profile (Category: plumbing)
    API-->>Artisan: 200 OK (Category locked)

    Note over Client, API: 2. Post Job Listing
    Client->>API: POST /api/v1/jobs (Title: "Repair leaking pipe", Status: draft)
    API-->>Client: 201 Created (Copy id to {{job_id}})
    Client->>API: POST /api/v1/jobs/{{job_id}}/publish
    API-->>Client: 200 OK (Status: published)

    Note over Artisan, API: 3. Browse Feed & Submit Proposal
    Artisan->>API: GET /api/v1/jobs?category=plumbing&lat=6.4474&lng=3.4723&radius_km=15
    API-->>Artisan: 200 OK (Includes distance_km & applicant_count)
    Artisan->>API: POST /api/v1/jobs/{{job_id}}/applications (Proposed: ₦30,000)
    API-->>Artisan: 201 Created (Copy id to {{application_id}})

    Note over Client, API: 4. Review & Accept Application
    Client->>API: GET /api/v1/jobs/{{job_id}}/applications
    API-->>Client: 200 OK (List of proposals)
    Client->>API: POST /api/v1/jobs/{{job_id}}/applications/{{application_id}}/accept
    API-->>Client: 200 OK (Job status: in_progress, assigned to artisan, competitors auto-rejected)

    Note over Artisan, API: 5. Execution & Completion
    Artisan->>API: POST /api/v1/jobs/{{job_id}}/start
    API-->>Artisan: 200 OK (Status: in_progress)
    Artisan->>API: POST /api/v1/jobs/{{job_id}}/complete (Notes: "Pipe replaced and tested")
    API-->>Artisan: 200 OK (Status: completed, completed_jobs_count incremented)

    Note over Client, API: 6. Audit Trail
    Client->>API: GET /api/v1/jobs/{{job_id}}/events
    API-->>Client: 200 OK (Full audit event timeline)
```

---

## 4. Endpoints & Parameters Inventory

### Folder 1: Service Provider Profile
- **`GET /api/v1/service-provider/profile`**: View trade category, trial countdown, rating, completed jobs.
- **`PUT /api/v1/service-provider/profile`**: Set trade category, sub-categories, experience, and service radius.

### Folder 2: Job Listings (Client / Poster)
- **`POST /api/v1/jobs`**: Create draft or immediately published job listing with budget, attachments, and Nigerian location.
- **`GET /api/v1/jobs`**: Browse public feed with query parameters:
  - `category` (e.g. `plumbing`, `electrical`, `carpentry`, `painting`, `cleaning`, `moving`, `hvac`, `roofing`, `masonry`, `appliance_repair`)
  - `service_type` (keyword match)
  - `status` (`published`, `in_progress`, etc.)
  - `state` (e.g. `Lagos`, `Abuja`)
  - `city` (e.g. `Lekki`, `Wuse 2`)
  - `lga` (Local Government Area)
  - `min_budget` & `max_budget` (Naira)
  - `lat`, `lng`, `radius_km` (Haversine geospatial radial distance)
  - `page` & `limit` (Pagination)
- **`GET /api/v1/jobs/:id`**: Job details with applicant count.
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
- **`GET /api/v1/jobs/:id/applications`**: Owner reviews all proposals.
- **`GET /api/v1/jobs/:id/applications/:appId`**: View specific proposal.
- **`GET /api/v1/user/job-applications`**: Artisan views all submitted proposals.
- **`POST /api/v1/jobs/:id/applications/:appId/accept`**: Atomic acceptance (assigns provider, moves job to `in_progress`, auto-rejects competitors).
- **`POST /api/v1/jobs/:id/applications/:appId/reject`**: Reject a proposal with reason.
- **`POST /api/v1/jobs/:id/applications/:appId/withdraw`**: Artisan withdraws pending proposal.
