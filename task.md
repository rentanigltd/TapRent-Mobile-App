# Full Client Report (`client-report.md`) — Backend/Contract Blockers & Phased Implementation Plan

**Status:** Analysis complete — **no source code modified yet.**  
**Verification Basis:** Direct inspection of `RENTA-MOBILE-APP`, `TapRent.postman_collection.json`, and `renta-admin` (zero mock/fabricated data).


## 1. Bucket B — Blocked by Backend Contract / Requires Backend or Admin Action

These items **cannot be solved by mobile alone** and must be coordinated with the Backend & Admin teams:

| ID | Section | Client Complaint | Exact Blocker / Reason | Required Backend / Admin Action |
|---|---|---|---|---|
| **B-01** | Landlord | **Add `"OTHERS"` under Property Type & Listing Purpose** | `POST /properties` validates strict enums (`apartment`, `house`, `land`, `commercial`, `office`, `warehouse` and `for_rent`, `for_sale`, `short_let`, `lease`). | Backend: add `others` to `listing_type` & `status`/purpose enums. |
| **B-02** | Landlord | **Homepage properties must rotate/cycle randomly across entire DB** | Mobile can only paginate what `GET /properties` returns; shuffling 12 items client-side does not surface the rest of the database. | Backend: support `sort_by=random` (or daily/session rotation seed) on `GET /properties`. |
| **B-03** | Landlord / Agents | **Inspection platform fee % & Withdrawal platform fee % configurable on Admin** | `updateWithdrawalFeeSettings` exists in `renta-admin/src/services/adminService.ts` (service-only, **no Admin UI tab**). Inspection fee % config endpoint is not documented in Postman. | Backend: expose inspection platform fee % config & auto-deduct on escrow release. Admin: mount Fee Settings UI tab in `renta-admin`. |
| **B-04** | Landlord | **Remove Legal Doc subscriptions from Premium; add standalone Property Posting plan; change Boost plans to 15d / 30d / 3m** | Mobile renders plans dynamically from `GET /billing/catalog`. | Backend / Admin: update billing catalog in DB (deactivate legal-doc subscriptions, add standalone `property_posting` plan, replace 7d/14d boost plans with 15d/30d/3m). |
| **B-05** | Landlord | **Cancelled subscription continues to run instead of halting** | `POST /billing/subscriptions/:id/cancel` is controlled server-side. | Backend: confirm whether cancellation should halt access immediately or at period end, and align `GET /billing/entitlements`. |
| **B-06** | Agents | **Directory: Agent `"active_listings_count"` reads `0` & Landlord directory empty** | Postman confirms `GET /landlords/search` is **role-gated to Agent/Admin only** (Tenants get 403/empty), and `GET /agents` returns `active_listings_count: 0`. | Backend: open `GET /landlords/search` (sanitized public fields) to Tenants and fix `active_listings_count` aggregation on `GET /agents`. |
| **B-07** | Landlord / Tenant | **Multiple Active Leases per Tenant** | `GET /tenant/tenancies/active` returns a **single object**, not an array. | Backend: return an array of active tenancies (or add `GET /tenant/tenancies?status=active`). |
| **B-08** | Landlord | **`Delete Chat` button not functioning** | `TapRent.postman_collection.json` has `DELETE /conversations/:id/messages/:messageId` (single message) but **no `DELETE /conversations/:id`** endpoint. | Backend: implement `DELETE /conversations/:id` (soft-delete/hide conversation for requesting user). |
| **B-09** | Landlord | **Offline status while actively chatting + Message alert tones/notifications** | WebSocket presence events (`user_presence`) and APNs/FCM push notification sound payloads originate from the server. | Backend: fix WebSocket presence broadcast on active socket connect/heartbeat, and bind APNs/FCM push credentials with sound payload. |
| **B-10** | Landlord | **Withdrawal OTP purpose & pending withdrawal approval mechanism** | Backend previously noted pending approvals reflect unverified KYC or Paystack Admin transfer OTP. | Backend / Admin: clarify user-facing vs. admin-facing OTP flow and mount Withdrawal Approval UI in `renta-admin`. |
| **B-11** | Legal Docs | **Final Notice to Quit: Landlord image/drawn signature upload; Property Condition: tenant in-vault editing** | Backend `POST /documents/final-notice-to-vacate` accepts a text signature field only; generated vault documents are immutable PDFs/HTML. | Backend: accept `signature_image_url` on document generation endpoints and confirm whether editable `PATCH /documents/:id` is planned. |
| **B-12** | Service Providers | **Artisan account approvals & Job Alert notification engine** | Admin approval is required for test artisan accounts (`renta-admin` `reviewServiceProvider` UI tab is pending); Job Alert push/email engine is server-side. | Backend / Admin: approve test artisan accounts and provide timeline for server-side Job Alert notification worker. |


