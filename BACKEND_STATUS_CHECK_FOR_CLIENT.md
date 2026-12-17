# Quick Status Check for Client Update (Yes / No)

Hey bro, hope you're doing great!

Thank you for sorting out the **Calendar cross-role visibility** and **Match Alert entitlements** — we've already marked those as done on our side.

I'm preparing a quick status update for the client based on their latest testing report so we're all aligned before they retest. To make it super easy for you (no long explanation needed), could you just drop a quick **Yes** or **No** (or **In Progress**) beside each item below so I know what to tell them is ready?

---

## Mobile App Items (From Client Testing Report)

1. **Forgot Password Email Rebranding (`POST /auth/forgot-password`)**
   - *Client note:* Password reset emails still showed "RENTA" / `renta.ng` instead of **TapRent**.
   - **Has this been updated to TapRent?** → `Yes / No`

2. **Utility Cost on New Listings (`POST /properties`)**
   - *Client note:* Utility cost resets to `0` when posting a new property (we're now sending `utility_cost` & `utility_levy_cost` from mobile).
   - **Is `POST /properties` saving `utility_cost` / `utility_levy_cost` now?** → `Yes / No`

3. **Property Search Keywords (`GET /properties?search=`)**
   - *Client note:* Searching phrases like `"2 bedrooms"`, `"3 bedroom lekki"`, `"self contain"`, or a landmark wasn't returning matching listings.
   - **Has multi-word / bedroom / landmark search been updated?** → `Yes / No`

4. **Support Chat Notification Noise (`POST /admin/support/tickets/:id/reply`)**
   - *Client note:* Users shouldn't get a push/in-app notification for every individual reply from support — only when a support agent is assigned (`/claim` or `/assign`) and when the ticket is `resolved` or `closed`.
   - **Has reply notification suppression been updated?** → `Yes / No`

5. **Missing Event Notifications (3 Client Flows)**
   - *Client note:* Users/landlords aren't getting notified when:
     - (a) A service pro submits a job proposal (`POST /jobs/:id/applications`) → `Yes / No`
     - (b) A tenant applies for rent (`POST /properties/:id/apply`) → `Yes / No`
     - (c) A tenant submits a service ticket (`POST /conversations` with `context_type: "service_request"`) → `Yes / No`

6. **Profile & Directory Ratings + Service Pro Free Trial**
   - *Client note:* Unrated profiles were showing a default `5`-star rating in the directory (`/agents`, `/service-providers`), and expired free trials were showing reactivation again (mobile checks `has_claimed_trial` on `GET /service-provider/profile`).
   - **Are real ratings (`0` when unrated) + `has_claimed_trial` live now?** → `Yes / No`

7. **Service Provider Rating Criteria (`POST /reviews`)**
   - *Client note:* Rating a service pro shouldn't require `"location"` — mobile now sends `quality`, `punctuality`, `communication`, `value` in `sub_ratings`.
   - **Does `POST /reviews` accept those `sub_ratings` keys?** → `Yes / No`

8. **Chat Online Status & Message Reply Pinning (`/conversations/*` & `/ws/chat`)**
   - *Client note:* Users appear offline while actively chatting, and replying to a specific message doesn't stay pinned to that message.
   - **Are `is_online` snapshot and `reply_to` persistence live?** → `Yes / No`

9. **Legal Docs Compliance (`GET /billing/catalog` & Admin Pricing)**
   - *Client note:* Legal docs must be pay-as-you-go only (no subscription plans in catalog), and they want to set per-state legal fees + platform convenience fee from the Admin Dashboard.
   - **(a) Have `legal_docs` plans been removed from `GET /billing/catalog`?** → `Yes / No`
   - **(b) Are admin endpoints for per-state legal fee & convenience fee ready yet?** → `Yes / No`

10. **Service Provider Job Alerts (`/service-provider/job-alerts`)**
    - *Client note:* Job alerts for service providers currently show as pending backend.
    - **Are Job Alert endpoints ready yet (or should we tell the client it's Phase 2)?** → `Yes / No`

---

## Quick Admin Dashboard Checks (Optional / Low Priority)

Just 4 small ones we noticed while testing the Admin Dashboard (none of these block launch):

11. **`PUT /admin/billing/inspection-fee-settings`** — Still returns `"retrieved successfully"` instead of `"updated successfully"` on `200`. Fixed? → `Yes / No`
12. **`POST /admin/reports/:id/notes`** — Was returning `"created_at": "0001-01-01T00:00:00Z"`. Fixed? → `Yes / No`
13. **`POST /legal/documents/:documentId/approve`** — Returns `400` instead of `404` when a document isn't found. Fixed? → `Yes / No`
14. **`PATCH /admin/support/tickets/:id/status`** — Had a `500` example in Postman (`"Failed to update support ticket status"`). Safe now? → `Yes / No`

---

*(Note: I left out the client's short-let / extra rent terms request completely since that wasn't part of the original scope.)*

Really appreciate you bro — a simple `1. Yes, 2. No...` reply is totally fine!

