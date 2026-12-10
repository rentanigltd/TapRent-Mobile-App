TAPRENT — Backend Technical Handoff Specification (MVP 1–4)

1. [DONE] Email & Notification Rebranding (`P0`)
- *What's broken:* Password-reset emails and Match Alert emails/push notifications still show *"Renta"* as the sender name, email address, subject, and body copy (e.g. `"on Renta"`, `"Renta Premium"`).
- *Endpoints / Workers affected:*
  - `POST /api/v1/auth/forgot-password` (OTP email template)
  - Match Alert Resend email template + push notification copy
- *Required change:* Replace all remaining `"Renta"` sender names, support emails, subjects, and body text with *TapRent* (`TapRent`, `noreply@usetaprent.com` / configured TapRent domain).

2. [DONE / VERIFIED] Inspection Batch Slot Weekend Exclusion Bug (`P0`)
- *What's broken:* When a host creates batch slots with `exclude_weekends: true`, the backend skips *2 days every week that are NOT Saturday & Sunday* (looks like a timezone/weekday shift when parsing `YYYY-MM-DD`).
- *Endpoint:* `POST /api/v1/properties/:property_id/inspection-slots/batch`
- *Request sent by mobile:*
  ```json
  {
    "start_date": "2026-12-08",
    "end_date": "2026-12-22",
    "start_time": "09:00",
    "end_time": "15:00",
    "slot_duration_minutes": 30,
    "break_duration_minutes": 0,
    "exclude_weekends": true
  }
  ```
- *Required fix:* Parse `start_date` and `end_date` strictly as date-only UTC (`time.Parse("2006-01-02", ...)`), increment day-by-day in UTC, and skip *only* `time.Saturday` and `time.Sunday` (never shift by server/WAT offset before checking `Weekday()`). If `days_of_week` is also sent alongside `exclude_weekends: true`, intersect them rather than ignoring `days_of_week`.


3. [DONE] Legal Documents — Pay-As-You-Go Split Fee API (`P0 — Legal Compliance`)
- *Why this is critical:* Under real estate legal compliance, TapRent *cannot* sell legal documents as a credit pool or advance subscription, and *cannot* combine the legal fee and platform fee into a single amount or percentage deduction. Payment must happen *pay-as-you-go at questionnaire submission* with two explicit line items.
- *Required sequence & endpoints:*
  1. *[DONE] Pricing Quote Endpoint:* e.g. `GET /api/v1/documents/pricing?document_type=tenancy_agreement&state=Lagos`
     ```json
     {
       "success": true,
       "data": {
         "document_type": "tenancy_agreement",
         "state": "Lagos",
         "legal_fee": 25000,
         "platform_convenience_fee": 5000,
         "total_amount": 30000,
         "currency": "NGN"
       }
     }
     ```
  2. *[DONE] Pay-As-You-Go Submission (no credit pool / subscription gate):*
     - Remove `legal_docs` credit/unlimited-subscription deduction on `POST /api/v1/documents/*`.
     - Accept per-document payment (`payment_method: "paystack" | "wallet"`, or payment initialization returning `authorization_url` + `reference`) *at the point of submitting the questionnaire*, plus `disclaimer_acknowledged: true` (timestamped in DB that the user acknowledged TapRent is a platform connecting users to legal practitioners, not a law firm).
     - After payment succeeds, queue the document as `pending_legal_review` for human review & stamping.
  3. *[DONE] PDF Download Guard:*
     - `GET /api/v1/documents/:id/pdf` must return *`403 Forbidden`* while `status` is not `approved`, `issued`, or `stamped`.


4. Inspection Enhancements (`P1`)
5. *[DONE / VERIFIED] Wallet Payment on Booking:*
   - *Endpoint:* `POST /api/v1/properties/:property_id/inspections`
   - *Change:* Accept optional `payment_method: "wallet" | "paystack"` (default `"paystack"`). If `"wallet"`, verify sufficient `available_balance`, atomically debit wallet into escrow, and return `payment_status: "paid"` immediately (no Paystack checkout URL needed).
2. *[DONE] Cross-Role Calendar Visibility:*
   - *Endpoint:* `GET /api/v1/inspections`
   - *What's broken:* Currently filters by active persona (`tenant_id = me` only in Tenant mode; `host_id = me` only in Landlord/Agent mode), hiding a user's other bookings.
   - *Change:* Return *all* inspections where `tenant_id = current_user.id OR host_id = current_user.id` regardless of active role (optionally include `my_role: "tenant" | "host"` on each item).
3. *[DONE] Human-Readable Property Description in Inspection Notifications:*
   - *What's broken:* Notification message currently says `"Your inspection for property APT-2026-3078ff is scheduled..."` (raw listing ID).
   - *Change:* Interpolate `property.title` / `property.property_description` (e.g. `"3-Bedroom Flat in Lekki Phase 1"`) instead of `listing_id`, and include `property_title` + `property_id` in notification `data`.
4. *Inspection Refund Request & Admin Wallet-Only Refund:*
   - *Policy:* Inspection fees are refundable *only* if the inspection did not take place, subject to admin review, and refunded *to the user's TapRent wallet only*.
   - *New endpoints needed:*
     - User: `POST /api/v1/inspections/:id/refund-request` (`{ "reason": "..." }`)
     - Admin: `GET /api/v1/admin/inspections/refunds` & `POST /api/v1/admin/inspections/:id/refund-review` (`{ "action": "approve" | "reject", "note": "..." }`) — on `approve`, credit the tenant's TapRent wallet from escrow and log to audit logs.
5. *[DONE] Scheduled Inspection Fee as Pending Credit in Wallet:*
   - *Endpoints:* `GET /api/v1/user/ledger/summary` and/or `GET /api/v1/user/wallet`
   - **Change:** When an inspection is paid & scheduled (held in escrow awaiting completion), reflect the host's upcoming payout as `pending_credits` in `GET /user/ledger/summary` (currently only returns `pending_debits`) and/or `pending_balance` / `escrow_balance` in `GET /user/wallet`.


5. Messaging & Notifications (`P1`)

1. *[DONE] Job Proposal Notification:*
   - **Endpoint:** `POST /api/v1/jobs/:id/applications`
   - **Change:** When a Service Provider submits a proposal, create an in-app notification (`entity_type: "job_application"`, `entity_id: job.id`) AND dispatch an Expo Push Notification to `job.owner_id`.
2. **Incoming Chat Notification Tone & Real-Time Delivery:**
   - **What's broken:** Users hear a tone for Match Alerts, but get **no tone** for incoming chat messages and have to close/reopen the app to see new messages.
   - *Change:*
     - In the Go Expo Push dispatcher for chat messages, include `"sound": "default"` and `"channelId": "messages"` (matching the Android channel registered on mobile).
     - Verify WebSocket `/api/v1/ws/chat` broadcasts `message:new` reliably to all connected participants of the conversation.
3. *Message Reply-To & Online Presence:*
   - *Reply-To:* Accept optional `reply_to_message_id` on `POST /api/v1/conversations/:id/messages` (and WS send), persist it, and return hydrated `reply_to: { id, content, sender_id }` on `POST`, `GET /messages`, and WS `message:new`.
   - **Presence:** Return `is_online: bool` (and optional `last_seen`) on `recipient`/`participants` in `GET /api/v1/conversations/:id` AND emit an initial `user:presence` snapshot on WS `subscribe` so active chat partners don't show `"Offline"`.

6. Listings, Match Alerts & Entitlements (`P1`)
7. *[DONE] Apartment Available Units Countdown:*
   - *Endpoints:* `POST /api/v1/properties`, `PATCH /api/v1/properties/:id`, and Tenancy Creation/Acceptance
   - *Change:* Add `total_units` & `available_units` (default `1`) to `apartment_specifications`. When a tenancy is approved/created on an apartment, decrement `available_units` by 1 and **only** mark the listing `status = "rented"` (hidden from public view) when `available_units == 0`.
2. *Short-Let Payment Terms, Utility Cost & Custom Commercial Sub-Type:*
   - Accept & persist `pricing_model` (`"daily" | "weekly" | "monthly" | "per_annum"`) and `status: "short_let"` on residential (`apartment`, `house`, `others`) `POST /properties` & `PATCH /properties/:id` (currently `pricing_model` is only documented on commercial/office/warehouse).
   - Confirm `POST /api/v1/properties` accepts and saves `utility_cost` (currently resets to `0` on new listings).
   - Allow free-text custom values in `commercial_specifications.commercial_type` (not strictly limited to a hardcoded enum, matching `other_specifications.custom_category`).
3. ~~*Match Alerts — City & Listing Purpose:*~~ **[DONE]**
   - *Endpoint:* `POST /api/v1/tenant/match-alerts` (and `PATCH /api/v1/tenant/match-alerts/:id`)
   - *Change:* Accept `city` (making `lga` optional so State + City works consistently) and add `listing_purpose` / `status` (`"for_rent" | "for_sale" | "short_let" | "lease" | "others"`).
4. ~~*Prime Access → Job Plug Cascade & Tenancy Property Image:*~~ **[DONE]**
   - Ensure active `prime_access` subscribers automatically receive `has_access: true` for `job_plug` in `GET /api/v1/billing/entitlements` and pass the entitlement guard on `POST /api/v1/jobs/:id/applications`.
   - Include `property_image` (main listing image URL) on each item in `GET /api/v1/tenant/tenancies/active`.
5. ~~*KYC Rejection Reason & Resubmission Reset:*~~ **[DONE]**
   - Return `kyc.rejection_reason` in `GET /api/v1/user/profile` when `verification_status` is `"rejected"`.
   - When a rejected user submits updated KYC via `PATCH /api/v1/user/profile`, reset `kyc.verification_status` back to `"pending"` and clear `rejection_reason`.

7. New Features (`P2`)
8. *Customer Support Staff Role & Support Desk:*
   - Add `"customer_support"` to allowed staff roles in `POST /api/v1/admin/staff` and auth/profile guards (restricted permissions — no Super Admin billing/fee/staff mutations).
   - Add support endpoints:
     - Mobile: `POST /api/v1/support/tickets` (or `POST /api/v1/support/conversation`) & `GET /api/v1/support/tickets`
     - Admin: `GET /api/v1/admin/support/tickets` & `POST /api/v1/admin/support/tickets/:id/reply`
2. *Service Provider Job Alerts:*
   - Add CRUD endpoints (`POST/GET/PATCH/DELETE /api/v1/service-provider/job-alerts`) by trade category & location, and trigger push notifications when matching jobs are posted.
3. *User Security Question & Answer:*
   - Add `PUT /api/v1/user/security-question` (`{ "question": "...", "answer": "...", "password": "..." }`) to store a user's secret Q&A.
   - Return `has_security_question` + `security_question` on `GET /api/v1/user/profile`, and expose `security_question` + `security_answer` to Super Admin / Support on `GET /api/v1/admin/users/:id` (audit-logged) for manual ownership verification.