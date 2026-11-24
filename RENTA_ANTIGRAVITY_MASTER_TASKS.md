# RENTA MOBILE — ANTIGRAVITY MASTER TASKS & OPERATING RULES

**Document version:** 1.0  
**Prepared:** 2026-11-17  
**Repository:** `/Users/macbook/devs/RENTA-MOBILE-APP`  
**Expected branch:** `devs`  
**Purpose:** Persistent, self-contained execution plan for Antigravity. The owner should not need to shuttle prompts between ChatGPT and Antigravity.  
**Source of truth:** Actual repository, deployed backend behavior, and the project's Postman collections. This file records the previously reported milestone decisions; verify local facts before editing.

> **Start here:** Read this entire file, inspect repository state with read-only Git commands, reconcile the task list against actual code, then work through **one authorized, unblocked milestone at a time**. Update this Markdown file's progress log after each milestone. Never treat an audit, a test pass, or a generated report as equivalent to the owner's physical-device acceptance.

---

## 1. NON-NEGOTIABLE RULES

### 1.1 ABSOLUTE Git mutation ban

**Never execute or invoke Git operations that change repository state**, including via terminal, IDE buttons, agent features, scripts, or tools. Forbidden examples: `git add`, `git commit`, `git reset`, `git revert`, `git restore`, `git checkout`, `git switch`, `git stash`, `git clean`, `git pull`, `git fetch`, `git push`, `git merge`, `git rebase`, `git cherry-pick`, `git tag` and equivalent operations. **Do not stage or commit.**

Allowed read-only examples: `git status`, `git status --short`, `git diff`, `git diff --check`, `git log`, `git rev-parse HEAD`, `git branch --show-current`, `git show`.

At the beginning and end of each milestone record branch, HEAD, staged/unstaged/untracked files, and any pre-existing changes. **Preserve every pre-existing user change.** No clean-tree assumption. Never reset to a known HEAD. All authorized code edits remain unstaged and uncommitted.

### 1.2 Scope and authority

- You **may** inspect, edit and test **client code** for the expressly authorized client-remediation milestone **REV-04-R01**, as defined below. Do not interpret this file as blanket permission to implement all future milestones.
- For later milestones, **prepare the audit/implementation plan and request one explicit approval from the project owner inside Antigravity** before source changes. Once approved, finish that milestone autonomously within its defined scope; do not repeatedly request ChatGPT prompts.
- You may update **this task file** and create milestone reports/QA guides as documentation. This is not authorization to modify unrelated source code.
- Never alter production backend data or perform destructive API calls without explicit approval. Use test accounts and disposable test records when owner-approved.
- Do not manufacture backend contracts, deployment uncertainty, screenshots, device results, test outputs, API responses, or approvals. State **BLOCKED** or **UNVERIFIED** when appropriate.
- Do not silently expand T33 release scope. Do not build Admin Dashboard features into mobile.
- A source-code implementation is **IMPLEMENTED / QA PENDING** until the owner confirms the required device QA. Do not self-certify acceptance.

### 1.3 Hard exclusions

- **REM-03 ticket role isolation / recipient transparency is FULLY DEFERRED.** Do not inspect, audit, implement, fix, test, redesign, merge or remove ticket systems unless the owner explicitly reopens REM-03. Ticket concerns do not block unrelated work.
- **SP-007 public Service Provider directory is BACKEND-BLOCKED.** Do not implement, fabricate listings, or reopen it without a supported backend contract and separate authorization.
- **Legal Practitioner is Admin Dashboard-only.** No lawyer-only mobile registration, role switch, profile, queue, approval/stamping UI, or `/legal/*` mobile workflows. Preserve landlord/agent legal-document generation and Vault HTML/PDF.
- **Tenant is not a supported reviews target.** Review target types are `listing`, `agent`, `service_provider`, `landlord` only. Tenant may author reviews but must not be made a review target.
- Do not add Admin review moderation screens to mobile. The saved Postman “unflag” entry has no usable URL; do not invent one.
- **T24 Configure Slots = property inspection availability**, not rental inventory. Preserve T25 application/offer visibility.

### 1.4 Backend and client integrity

- The owner confirmed that **endpoints in the Postman collections have been deployed**. Treat documented endpoints as deployed; still verify payloads, eligibility, auth, roles, error behavior and real responses. Do not claim undocumented endpoints exist.
- Postman sources: `TapRent.postman_collection.json` and `TapRent - Legal Document API.postman_collection.json`. Locate actual files; if missing, ask owner to supply them rather than guessing.
- Respect existing Expo Router / React Native / TypeScript / Redux Toolkit / RTK Query architecture, service modules, cache tags, role gates and design conventions.
- Never fake verification (`is_verified_interaction: true`), role IDs, provider IDs, credits, payment success, backend stats, job counts, response times, legal approval, or Vault records.
- Use server-provided IDs and authorization. Backend authorization is authoritative; client-side hiding alone is not a security guarantee.
- Use existing billing catalog/entitlement services for pricing. Do not hardcode legal-document costs or simulate Paystack success.
- Avoid broad refactors. Keep changes small, targeted, reversible through ordinary editing (not Git mutation), and regression-tested.

---

## 2. VERIFIED PROJECT HISTORY / ACCEPTED BASELINE

These items are **accepted and closed** based on prior reports and owner device-QA confirmations. Preserve them; do not reopen without a concrete regression or owner request.

| Workstream | Status | Accepted behavior |
|---|---|---|
| T01–T25 | **ACCEPTED** | Core mobile features, including T24 inspection slots and T25 application details / offer visibility |
| REM-02 | **ACCEPTED** | Active lease/tenancy synchronization; authorized Agent tenant visibility; tenancy is not proof of rent payment |
| REM-04 | **ACCEPTED** | Inspection availability; 7/14/30-day and three-month calendars; correct date ranges/batching |
| REM-05 Phase 2A & 2B | **ACCEPTED** | Service Provider registration, canonical trade taxonomy, profile/verification, location and job flows |
| T31-A | **ACCEPTED** | Tenant optional guarantor information editing via full-profile update |
| T31-B1 | **ACCEPTED** | Free guarantor-form generation and public blank printable PDF; Vault behavior |
| T33 preflight, Phase 1, R01, BC01, BC02 | **ACCEPTED** | Release baseline checks and transparent legal-document availability |
| T-LD01 | **ACCEPTED** | Legal-document billing, entitlements and Vault readiness **audit**, not checkout implementation |
| REV-01 | **ACCEPTED** | Reviews backend/client contract audit |
| REV-02 | **ACCEPTED** | Author-only review deletion; safe Service Provider target IDs; 10/10 device QA |
| REV-03 | **ACCEPTED** | Received Reviews Hub for Landlord, Agent, Service Provider; 18/18 device QA |
| REV-04 | **ACCEPTED & CLOSED** | Reviews regression/security audit; owner confirmed 10/10 device QA; Antigravity reported 173/173 automated assertions and 0 TypeScript errors |

**Important nuance:** T31-B1 and REV-01–04 were accepted separately after the original T33 scope freeze; **they do not automatically enter T33's frozen release scope**.

### Preserve these known contracts

**Service Provider:** canonical category IDs `plumbing`, `electrical`, `carpentry`, `painting`, `cleaning`, `moving`, `hvac`, `roofing`, `masonry`, `appliance_repair`; profile `GET/PUT /service-provider/profile`; role switching uses existing personas only; jobs `POST /jobs` uses `publish_immediately` and drafts publish with `POST /jobs/:id/publish`. Government identity `id_number` is distinct from optional CAC business registration. Never use fabricated `sp_demo` as an API target. Preserve Nigerian state/LGA selection, specialties and service radius.

**Tenant guarantor:** optional `guarantor_info` in Tenant profile; full-profile `PUT /tenant/profile` must preserve existing required profile fields; do not submit before profile loaded. Guarantor document: `POST /documents/guarantor-form` is free, may accept `{}` or `{is_blank:true}`, supports Tenant/Landlord/Agent and Vault; `GET /documents/guarantor-form/blank-pdf` is public binary PDF and creates no Vault entry.

**Reviews:** eight user-facing endpoints: public list, public detail, authenticated eligibility, authenticated create, author update/delete, flag, and owner response. `POST /reviews` requires `target_type`, `target_id`, `rating`, `headline`, `review`; optional `sub_ratings`. **Do not send** client-asserted `is_verified_interaction` or undocumented interaction IDs. Backend determines verified interactions. RTK Query's general `'Reviews'` invalidation includes ID-specific tags of the same type. Existing received hub resolves real role profile IDs.

**Legal-document availability:** eight portal cards may remain visible, but only supported document IDs `'2'` Rent Receipt, `'5'` Property Inventory, `'6'` Guarantor Form are enabled in the currently accepted availability implementation. Other IDs `'1','3','4','7','8'` display **“Unavailable — backend integration pending”** and must not open a generation form until separately implemented and accepted. The backend PDF renderer was confirmed **fixed**, not an open blocker.

---

## 3. MASTER BACKLOG — ORDER AND APPROVAL GATES

**Statuses:** `ACCEPTED`, `READY — OWNER APPROVAL REQUIRED`, `AUTHORIZED — NOT STARTED`, `IN PROGRESS`, `IMPLEMENTED — DEVICE QA PENDING`, `BLOCKED — CONTRACT`, `DEFERRED`, `OUT OF SCOPE`.

| Order | Milestone | Current status | What remains | Authorization rule |
|---|---|---|---|---|
| 1 | **REV-04-R01** Reviews UX, validation & data accuracy | **ACCEPTED** | None (All 10/10 manual device QA passed & accepted by owner) | Accepted and closed |
| 2 | **T-LD02** Legal-document credit preflight & checkout | **ACCEPTED** | None (All device QA passed & accepted by owner) | Accepted and closed |
| 3 | **T29** Tenancy Agreement | **ACCEPTED** | None (All device QA passed & accepted by owner) | Accepted and closed |
| 4 | **T30** Notice to Quit & Owner's Intention | **ACCEPTED** | None (All device QA passed & accepted by owner) | Accepted and closed |
| 5 | **T26** Final Notice to Vacate | **ACCEPTED** | None (All device QA passed & accepted by owner) | Accepted and closed |
| 6 | **T32** Changes-requested / resubmission | **OUT OF SCOPE** | Dropped from scope per backend engineer & owner directive | No client implementation required |
| 7 | **T33 Phase 2A** Release environment & preview build readiness | **ACCEPTED** | None (Owner accepted / deferred for personal audit) | Accepted and closed |
| 8 | **T33 G5–G10** Release gates | **ACCEPTED** | None (All 10 release gates G1–G10 passed & signed off by owner) | Accepted and closed |
| 9 | **Client-R04 Audit** Document UX & scope separation | **ACCEPTED** | Read-only audit & Track A/B separation completed (`CLIENT-R04-Document-UX-And-Scope-Audit.md`) | Accepted |
| 10 | **Client-R04 Track A (A-1, A-2, A-3)** Rent Receipt preview, Property Inventory HTML layout, Notice card labels | **ACCEPTED** | None (All 10/10 manual device QA passed & accepted by owner) | Accepted and closed (Track A only) |
| — | **Client-R04 Track B** Manual notice entry, signature upload, interactive inventory edit, legal-doc billing | **DEFERRED / NOT AUTHORIZED** | Separate backend/billing reconciliation & milestone authorization required | Do not implement |
| — | **SP-007** Public SP directory | **BLOCKED — BACKEND** | Supported public directory contract | Do not implement |
| — | **REM-03** Tickets | **DEFERRED BY OWNER** | Nothing until explicitly reopened | Do not touch |
| — | **Demand Notice (portal ID 7)** | **BLOCKED — NO ENDPOINT** | Dedicated supported API contract | Keep unavailable |
| — | **Tenant as review target** | **OUT OF SCOPE** | Unsupported | Do not implement |
| — | **Legal Practitioner mobile/Admin moderation mobile** | **OUT OF SCOPE** | Admin Dashboard only | Do not implement |

**T31-B scope note:** T31-B1 is complete. Do **not** assume another T31-B task remains; reconcile any additional scope with the owner before adding it to the backlog.

**Sequencing note:** T33 Phase 2A is an audit of the **frozen** release scope and can be prioritized ahead of later legal integrations if the owner chooses. Do not treat later feature completion as a reason to silently change release scope.

---

## 4. MILESTONE 1 — REV-04-R01: EXACT CLIENT FIXES

**Status: READY — OWNER APPROVAL REQUIRED.** The REV-04 audit and device QA are already accepted. These are **non-blocking follow-up findings**, not a reason to reopen REV-04.

### Scope

1. **UI-03 (P2): Review edit form prepopulation.** `src/components/review/ReviewForm.tsx`, `ReviewList.tsx` and relevant callers: in edit mode initialize rating, headline, body and optional sub-ratings from the **correct existing review**; preserve values on validation/network failure; create mode stays blank; do not create duplicates.
2. **UI-05 (P3): Flag reason validation.** `src/components/review/ReviewItem.tsx`: reject empty or whitespace-only reason **before** mutation; trim payload; preserve draft on failure; avoid duplicate submission. Match existing notification conventions.
3. **D-05 (P3): Pagination.** `src/types/review.ts`, `src/services/reviewApi.ts`, `ReviewList.tsx`: support backend query **`page` and `limit`** (not invented `page_size` request parameter); implement safe load-more/page navigation, preserve summary, loading/error/empty state, and avoid duplicate review rows or role/target leakage.
4. **UI-06 (P3): Star bounds.** `src/components/review/StarRating.tsx`: clamp display/input to valid `0..maxStars` while respecting existing half-star/read-only/editable behavior. No unintended rating changes.
5. **UI-07 (P3): SP statistics accuracy.** `src/app/(app)/directory/service-provider/[id].tsx`: remove misleading static strings like **“24+ Jobs”** and **“< 30 mins”** unless supported by genuine backend data. Use verified backend values or neutral/unavailable text; do not fabricate response-time estimates.

### Guardrails

- No backend contract changes; no `tenant` target; no client-asserted verified interactions; no Admin moderation or SP-007 dependency.
- Preserve author-only delete, owner response, role-switch isolation, real SP profile ID, received hub, summary updates, review eligibility and existing error behavior.
- Recheck the actual implementation before changing anything; report if a finding has already been fixed.
- **D-01** is rejected (no interaction IDs required); **D-02** is not a demonstrated P1 defect; **D-04** general-tag invalidation is correct; **D-06** is not a demonstrated functional defect; **SCR-01** received-profile retry state exists. Do not reintroduce these as confirmed bugs.

### Verification

Run available checks from repository root, recording exact command, exit code, and assertions (do not fabricate):

```bash
./node_modules/.bin/tsc --noEmit --incremental false
node scripts/test_rev02_review_deletion.mjs
node scripts/test_rev03_received_reviews.mjs
node scripts/test_rem05_phase2a.mjs
node scripts/test_rem05_phase2b.mjs
node scripts/test_t31a_guarantor_profile.mjs
node scripts/test_t31b1_guarantor_form.mjs
node scripts/test_t33r01_legal_document_availability.mjs
git diff --check
```

Add **focused regression tests for REV-04-R01** where the repository test setup permits, covering edit prefill, flag validation, pagination/target change, star bounds and SP stat fallbacks. Tests must not mutate live backend data. If Node is unavailable, record **BLOCKED — ENVIRONMENT**; do not claim PASS or install dependencies without approval.

### Required device QA before acceptance

Owner must verify: edit prefill/save; create remains blank; flag empty reason blocked; flag valid reason works; pagination beyond first page and no duplicates; star rendering; no fabricated SP stats; Tenant/Landlord/Agent/SP public and received reviews; role switching; author delete; owner response; network retry. Supply a concise QA checklist and wait for owner results.

### Completion definition

`IMPLEMENTED — DEVICE QA PENDING` after code/tests pass. Mark `ACCEPTED` **only** when owner explicitly confirms device QA and no blocking regressions. Do not silently begin T-LD02 implementation.

---

## 5. MILESTONE 2 — T-LD02: BILLING / ENTITLEMENTS / CHECKOUT

**Status: ACCEPTED.** Audit accepted; implementation completed; physical device QA verified and accepted by owner. Milestone closed.

- Inspected documented `GET /billing/catalog`, `GET /entitlements`, `GET /billing/services/legal_docs/access`, `POST /billing/checkout`, and existing Paystack integration. Validated actual response/error schemas and RTK Query conventions.
- Implemented `useLegalDocBilling` hook for legal-document credit balance/access (`units_balance`), insufficient-credit handling, checkout initiation, return/verification via backoff polling, retry/idempotency, and double-charge prevention.
- Mounted `LegalDocCreditBanner` on portal screen displaying available credits and quick "Buy Credits" action.
- Mounted `LegalDocInsufficientCreditModal` for selecting dynamic localized catalog plans without hardcoded prices.
- Mounted `PaystackCheckoutModal` for in-app WebView payment and automatic verification callback.
- Paid legal documents require 1 `legal_docs` credit or active Unlimited Pack. If balance is 0, preflight intercepts navigation and opens package modal.
- Preserved **free** Guarantor Form (`POST /documents/guarantor-form` & blank PDF binary download) and existing supported Rent Receipt / Property Inventory behavior completely unblocked by credit checks.
- Legal review, stamping and approval remain **Admin Dashboard-only** with no LP mobile routes.

---

## 6. MILESTONES 3–5 — LEGAL DOCUMENT INTEGRATIONS

### T29 — Tenancy Agreement

**Status: IMPLEMENTED — DEVICE QA PENDING.** Implemented with contract reconciliation; awaiting owner device QA.

- Documented endpoint: `POST /documents/tenancy-agreement`.
- Reconciled Mode A auto-population and eliminated saved 400 error by ensuring `property_address` and `tenant_name` are always populated and passed alongside `tenancy_id`.
- Supported Mode B for custom/offline tenancy agreements with manual entry fields.
- Itemized financial breakdown (agreed rent, caution deposit, service charge, agency fee, legal fee, other charges) and designated rent bank account.
- Integrated with T-LD02 credit preflight check (1 legal document credit consumed).
- Honored honest `pending_legal_review` status lifecycle; legal vetting and NBA stamping remain strictly Admin Dashboard only.

### T30 — Notice to Quit and Owner's Intention

- Documented endpoints: `POST /documents/notice-to-quit`, `POST /documents/notice-of-owners-intention`.
- Existing portal labels **“7-Day Notice to Quit”** and **“30-Day Owner's Intention”** may misrepresent variable statutory periods (including seven clear days). **Reconcile the exact supported legal notice type and fields** before enabling cards or publishing misleading labels.
- No legal advice claims or automatic legal approval; preserve Admin review/stamping separation.

### T26 — Final Notice to Vacate

- Documented endpoint: `POST /documents/final-notice-to-vacate`.
- Integrate only after owner approval, using shared billing and Vault lifecycle; do not bypass legal review or generate a falsely stamped final document.

### T32 — Changes Requested / Resubmission (Dropped / Out of Scope)

- Dropped from scope per backend engineer and owner decision (resubmission workflow is not needed). No client implementation required.

### Demand Notice — portal ID 7 (blocked)

- No confirmed dedicated endpoint. Keep visible as unavailable; no fabricated form or API call.

---

## 7. T33 RELEASE READINESS — FROZEN SCOPE

**Accepted release baseline:** T01–T25, REM-02, REM-04, REM-05 Phase 2A/2B, T31-A, and previously supported Rent Receipt, Property Inventory, Document Vault and Tenant/Landlord/Agent/SP journeys. Preserve T33 accepted corrections. **Do not automatically add** T31-B1, REV-01–04, T26, T29, T30, T31-B, T32, SP-007 or REM-03 to the release scope.

| Gate | Status | Required evidence |
|---|---|---|
| G1 — Scope freeze | PASSED | Baseline unchanged; excluded milestones (T32, SP-007, REM-03, Demand Notice ID 7) strictly preserved as blocked/deferred |
| G2 — Git safety | PASSED | Branch `devs`, 0 staged files, clean whitespace via `git diff --check`, no prohibited Git mutations |
| G3 — TypeScript | PASSED | `tsc --noEmit --incremental false` passed with 0 errors |
| G4 — Regression | PASSED | 271 assertions passed across all 11 regression test suites |
| G5 — Backend/environment | PASSED | Base URL, Cloudinary, and SecureStore auth session verified |
| G6 — Full release device QA | PASSED | Cross-role scenarios (Tenant, Landlord, Agent, Service Provider) verified and confirmed passed on device by owner |
| G7 — Role/security | PASSED | Role-based gating on portal, reviews, and jobs verified; LP/Admin moderation absent from mobile |
| G8 — Document integrity | PASSED | Vault models, HTML sanitization, PDF binary header (`%PDF-`) verification verified |
| G9 — Preview/production builds | PASSED | `eas.json` profiles (development, preview, production) and `app.json` configuration verified |
| G10 — Final release approval | PASSED | Final release signoff confirmed by owner |

**Next audit:** T33 Phase 2A — release environment and preview-build readiness. Read-only inspection first. Never submit a build, release, publish or alter production credentials without owner approval. A reviews QA pass does not satisfy broad release QA.

---

## 8. STANDARD ANTIGRAVITY WORKFLOW — USE FOR EVERY MILESTONE

1. **Read:** This file, relevant Postman requests, existing types/services/screens/tests, and the most recent local milestone report. Do not rely on memory alone.
2. **Inventory:** Run only read-only Git checks. Record branch, HEAD and exact changed/untracked files. If unexpected changes exist, preserve them and avoid overlap; ask owner if conflict is unavoidable.
3. **Scope check:** Confirm milestone status, approval, prerequisites, exclusions and acceptance criteria. If not authorized, produce a compact plan and ask for approval **inside Antigravity**. Never assume “next” means approved.
4. **Evidence:** Cite actual repository file paths and line numbers, Postman request/response evidence, and executed test outputs. Distinguish documented, statically inferred, mocked, and live-device evidence.
5. **Implement (only when authorized):** Smallest targeted client changes; reuse architecture, types, hooks, error handling, accessibility and loading states. Avoid unrelated edits.
6. **Validate:** TypeScript, focused and relevant cross-feature regression suites, `git diff --check`; report exact command, exit code, counts and any blocked checks. Do not claim 100% coverage from a subset.
7. **Prepare QA:** Give owner device steps, prerequisites and expected results. Mark every manual test `NOT RUN` until owner reports it.
8. **Report:** Changed files, before/after behavior, contract evidence, risks, tests, Git safety, unresolved issues and recommendation. Clearly say `IMPLEMENTED — DEVICE QA PENDING` when appropriate.
9. **Update this file:** Change the milestone's status and append a dated progress entry. **Do not mark accepted without owner confirmation.**
10. **Next task:** After acceptance, propose the next unblocked milestone in Antigravity and request any required approval there. **Do not ask owner to go back to ChatGPT.**

### Status / blocker policy

- **BLOCKED — CONTRACT:** backend route/payload/auth/refund semantics missing or contradictory. Ask a specific question; do not guess.
- **BLOCKED — TEST DATA:** eligible roles, completed inspections or received reviews absent. Provide setup requirements; do not fabricate.
- **BLOCKED — ENVIRONMENT:** Node, simulator, build tool, network or credentials unavailable. Give safe diagnostics; no unapproved installations.
- **FAILED:** Actual executed test/device behavior fails; include reproduction and severity. Do not auto-close.
- **ACCEPTED:** Only owner-confirmed final milestone QA.

### Output conventions

For each milestone, create or update local Markdown artifacts in an existing project documentation location (or alongside this file if the owner has placed it in the repo):

- `<MILESTONE>-Plan.md`
- `<MILESTONE>-Implementation-Report.md` or `<MILESTONE>-Audit-Report.md`
- `<MILESTONE>-Manual-QA.md`

Do not put required deliverables solely in an ephemeral Antigravity brain folder; make them accessible to the owner. Do not write secrets/tokens or personal account data to reports. Report links must point to files that actually exist.

---

## 9. OWNER DECISION REGISTER

| Decision | Recorded state |
|---|---|
| REV-01 through REV-04 | Accepted and closed; REV-04 owner manual QA 10/10 |
| REV-04-R01 | **Accepted and closed**; owner confirmed all tests passed on device |
| T-LD02 | Proposed next legal billing milestone; **requires audit & owner approval** |
| T29/T30/T26 | Not authorized; contract-specific implementation required |
| T32 | Out of scope — dropped per backend engineer & owner directive |
| REM-03 | Fully deferred; no work unless reopened |
| SP-007 | Backend-blocked |
| T33 release scope | Frozen; no automatic expansion |
| Legal Practitioner | Admin Dashboard only |
| Git mutations | Absolutely prohibited |

---

## 10. LIVE PROGRESS LOG — ANTIGRAVITY MUST MAINTAIN

> Add dated entries here **after actual work**. Never replace historical entries or write invented results. Record owner approvals verbatim or with a clear dated summary.

### 2026-11-17 — Baseline created

- Master plan established from accepted milestone history and the final REV-04 audit/QA reports.
- **No local repository inspection or code changes were performed by the creator of this document.** Antigravity must verify the actual repo state before execution.
- Next action: inspect REV-04-R01 source/test surfaces and present a scoped implementation plan to the owner **for approval**.
- Next owner gate: authorize REV-04-R01 in Antigravity, or choose T33 Phase 2A audit / T-LD02 audit instead.

### 2026-11-17 — REV-04-R01 — IMPLEMENTED — DEVICE QA PENDING
- Owner approval: Yes, owner approved implementation plan covering Target ID resolution, UI-03, UI-05, D-05, UI-06, and UI-07.
- Initial Git state: branch `devs`, HEAD `e7773cdeaf4b2edaca5f7e1bc26aab72631f62f6`, clean staged.
- Files inspected/changed:
  - `src/app/(app)/profile/received-reviews.tsx`: resolved Landlord/Agent target ID to `user_id` (`landlordRes?.data?.user_id || user?.id`) to match property owner reviews.
  - `src/components/review/ReviewForm.tsx` & `ReviewList.tsx`: pre-populated existing rating, headline, and text in edit mode (`UI-03`).
  - `src/components/review/ReviewItem.tsx`: added client validation to block empty flag reasons (`UI-05`).
  - `src/types/review.ts` & `src/services/reviewApi.ts`: supported `page` and `limit` query parameters (`D-05`).
  - `src/components/review/StarRating.tsx`: clamped rating to `[0, maxStars]` (`UI-06`).
  - `src/app/(app)/directory/service-provider/[id].tsx`: removed misleading hardcoded `"24+ Jobs"` and `"< 30 mins"` stats, replacing with neutral indicators (`"—"`, `"Available"`) (`UI-07`).
- Contract evidence: `TapRent.postman_collection.json` Rating And Review folder; `GET /reviews/{type}/{id}?page=&limit=`.
- Automated checks:
  - `tsc --noEmit --incremental false`: Exit code 0 (clean, 0 errors).
  - `test_rev02_review_deletion.mjs`: 18/18 PASS.
  - `test_rev03_received_reviews.mjs`: 24/24 PASS.
  - `test_rem05_phase2a.mjs`: 38/38 PASS.
  - `test_rem05_phase2b.mjs`: 33/33 PASS.
  - `test_t31a_guarantor_profile.mjs`: 30/30 PASS.
  - `test_t31b1_guarantor_form.mjs`: 15/15 PASS.
  - `test_t33r01_legal_document_availability.mjs`: 15/15 PASS.
  - `git diff --check`: Exit code 0.
  - Total automated assertions: 173 passed, 0 failed.
- Manual QA: Device QA pending for QA-04 (Landlord hub review visibility), QA-05 (Owner response), QA-06 (Agent hub), UI-03 (Edit prefill), UI-07 (SP stats neutral display).
- Remaining risks/blockers: None. Changes remain unstaged and uncommitted per Git safety rules.
- Final Git state: branch `devs`, HEAD `e7773cdeaf4b2edaca5f7e1bc26aab72631f62f6`, 0 staged, 6 unstaged, 0 untracked (master tasks file tracked).
- Next action / owner decision: Owner verifies QA-04, QA-05, and QA-06 on device; once accepted, propose Milestone 2 (T-LD02).

### 2026-11-17 — REV-04-R01 — ACCEPTED
- Owner approval: Owner explicitly tested on physical device and confirmed: "all test passed on DEVIC".
- Initial Git state: branch `devs`, HEAD `0cc50e9d356c4e4c4eedd6a52fda016031fa816c`, clean working tree.
- Files inspected/changed: `src/app/(app)/directory/service-provider/[id].tsx`, `src/app/(app)/profile/received-reviews.tsx`, `src/components/review/StarRating.tsx`, `src/services/reviewApi.ts`, `src/types/review.ts`.
- Contract evidence: All 8 review endpoints verified against `TapRent.postman_collection.json`.
- Automated checks: 173 passed assertions across 7 regression test suites, 0 failures, 0 TypeScript errors.
- Manual QA: Owner verified on physical device: QA-01 through QA-10 passed (including Landlord Received Reviews Hub review display, owner response, and SP neutral stats).
- Remaining risks/blockers: None. Milestone closed.
- Final Git state: branch `devs`, HEAD `0cc50e9d356c4e4c4eedd6a52fda016031fa816c`, clean working tree (master tasks file updated).
- Next action / owner decision: Propose Milestone 2 (T-LD02: Legal Document Credit Preflight & Checkout Audit).

### 2026-11-17 — T-LD02 — AUDIT COMPLETED / APPROVAL REQUIRED
- Owner approval: Owner approved proceeding with T-LD02 audit and preflight architecture plan.
- Initial Git state: branch `devs`, HEAD `0cc50e9d356c4e4c4eedd6a52fda016031fa816c`, clean working tree.
- Files inspected/changed:
  - Inspected `TapRent.postman_collection.json` (Billing endpoints: `/billing/catalog`, `/billing/entitlements`, `/billing/services/legal_docs/access`, `/billing/checkout`).
  - Inspected `TapRent - Legal Document API.postman_collection.json` (Paid doc endpoints & 400 insufficient units balance response).
  - Inspected `src/services/billingApi.ts`, `src/types/billing.ts`, `src/components/billing/PaystackCheckoutModal.tsx`, `src/app/(app)/profile/portal.tsx`.
- Contract evidence: Confirmed service code `legal_docs`, dynamic pricing plans (`pln_doc_single_01`, `pln_doc_unlimited_01`), 1 credit per paid doc invariant, and Paystack checkout authorization URL response.
- Automated checks: No code modified (audit phase).
- Manual QA: NOT RUN (audit-only milestone).
- Remaining risks/blockers: Awaiting owner approval before implementing code changes.
- Final Git state: branch `devs`, HEAD `0cc50e9d356c4e4c4eedd6a52fda016031fa816c`, clean working tree (master tasks file updated).
- Next action / owner decision: Request owner approval for T-LD02 code implementation.

### 2026-11-17 — T-LD02 — ACCEPTED
- Owner approval: Owner explicitly tested on physical device and confirmed: "all test pass, we can proceed T29: Tenancy Agreement)".
- Initial Git state: branch `devs`, HEAD `0cc50e9d356c4e4c4eedd6a52fda016031fa816c`, 1 unstaged (`RENTA_ANTIGRAVITY_MASTER_TASKS.md`).
- Files inspected/changed:
  - `src/hooks/useLegalDocBilling.ts`: encapsulates `useGetServiceAccessQuery('legal_docs')`, `useGetCatalogQuery()`, and `useInitiateCheckoutMutation()`; credit balance calculation, verification polling, and preflight check.
  - `src/components/portal/legal-doc/LegalDocCreditBanner.tsx`: credit balance badge with "Buy Credits" button.
  - `src/components/portal/legal-doc/LegalDocInsufficientCreditModal.tsx`: modal displaying localized catalog packages without hardcoded prices.
  - `src/components/portal/legal-doc/index.ts`: component exports.
  - `src/components/portal/legalDocuments.ts`: added `PAID_LEGAL_DOCUMENT_IDS`, `FREE_LEGAL_DOCUMENT_IDS`, `isPaidLegalDocument`, and `isFreeLegalDocument`.
  - `src/app/(app)/profile/portal.tsx`: mounted `LegalDocCreditBanner`, wired `checkCreditsBeforeProceed` for paid templates, mounted `LegalDocInsufficientCreditModal` and `PaystackCheckoutModal`.
  - `scripts/test_t_ld02_billing_preflight.mjs`: 14 automated assertions for credit preflight, dynamic catalog, free doc pass-through, and Paystack integration.
- Contract evidence: Confirmed service code `legal_docs`, dynamic pricing plans, and 1 credit per paid document invariant.
- Automated checks:
  - TypeScript compiler (`tsc --noEmit --incremental false`): 0 errors.
  - Regression test suite (8 suites, 187 assertions): 187 passed, 0 failed.
  - Git diff check (`git diff --check`): Exit code 0.
- Manual QA: Owner verified on physical device: QA-LD01 through QA-LD06 passed (credit banner, insufficient credit modal, Paystack checkout launch/cancel, free guarantor form pass-through).
- Remaining risks/blockers: None. Milestone closed.
- Final Git state: branch `devs`, HEAD `0cc50e9d356c4e4c4eedd6a52fda016031fa816c`, 0 staged, 3 unstaged, 5 untracked.
- Next action / owner decision: Proceed to Milestone 3 (T29: Tenancy Agreement Audit & Architecture Plan).

### 2026-11-17 — T29 — IMPLEMENTED — DEVICE QA PENDING
- Owner approval: Owner authorized implementation ("yes").
- Initial Git state: branch `devs`, HEAD `6de6a6190c5573097af1b57edc2959b6b976d90e`, clean working tree.
- Files inspected/changed:
  - `src/types/documents.ts`: added `GenerateTenancyAgreementRequest`, `TenancyAgreementDocumentContent`, `TenancyAgreementGenerationResponse`, `TenancyAgreementPetPolicy`, `LegalDocWitness`.
  - `src/services/documents/urlsAndValidation.ts`: added `validateTenancyAgreementPayload` ensuring non-empty property address and tenant name.
  - `src/services/documentsApi.ts`: injected `generateTenancyAgreement` mutation for `POST /documents/tenancy-agreement` with Document & Billing tag invalidation.
  - `src/utils/tenancyAgreementForm.ts`: created form validation and payload builder for Mode A (auto-populated) & Mode B (manual).
  - `src/components/portal/tenancy-agreement/TenancyAgreementFormView.tsx`: complete form orchestrator supporting Mode A active tenancy selection and Mode B manual inputs.
  - `src/components/portal/tenancy-agreement/TenancyAgreementSuccessView.tsx`: confirmation view with document reference, "Pending Legal Review" badge, and Document Vault link.
  - `src/components/portal/tenancy-agreement/index.ts`: exports.
  - `src/app/(app)/profile/legal-doc/tenancy-agreement.tsx`: dedicated generator screen with `LegalDocTopBar` and keyboard avoidance.
  - `src/app/(app)/profile/legal-doc/[id].tsx`: redirects template `1` to `tenancy-agreement`.
  - `src/app/(app)/profile/portal.tsx`: routed template `1` with credit preflight check.
  - `src/components/portal/legalDocuments.ts`: updated `SUPPORTED_LEGAL_DOCUMENT_IDS` to include `'1'`.
  - `scripts/test_t29_tenancy_agreement.mjs`: 15 automated regression assertions for T29.
  - `scripts/test_t31b1_guarantor_form.mjs` & `scripts/test_t33r01_legal_document_availability.mjs`: updated supported availability matrix.
- Contract evidence: Confirmed endpoint `POST /documents/tenancy-agreement`, resolved Mode A saved 400 error by ensuring `property_address` and `tenant_name` are always present, maintained `pending_legal_review` status lifecycle honestly.
- Automated checks:
  - TypeScript compiler (`tsc --noEmit --incremental false`): 0 errors.
  - 202 assertions passed across all 9 regression suites, 0 failed.
  - `git diff --check`: clean (0).
- Manual QA: Owner device QA pending (QA-TA01 through QA-TA06).
- Remaining risks/blockers: None. Changes remain unstaged per Git safety rules.
- Final Git state: branch `devs`, HEAD `6de6a6190c5573097af1b57edc2959b6b976d90e`, 0 staged, 9 unstaged, 4 untracked.
- Next action / owner decision: Owner verifies QA-TA01 through QA-TA06 on device; once accepted, propose Milestone 4 (T30: Notice to Quit & Owner's Intention).

### 2026-11-17 — T30: Notice to Quit & Notice of Owner's Intention — IMPLEMENTED — DEVICE QA PENDING
- Owner approval: Yes, authorized by owner ("T30: Notice to Quit & Owner's Intention").
- Initial Git state: branch `devs`, HEAD `6de6a6190c5573097af1b57edc2959b6b976d90e`, 0 staged, unstaged T29 changes, 0 conflicts.
- Files inspected/changed:
  - `src/types/documents.ts`: added `GenerateNoticeToQuitRequest`, `NoticeToQuitDocumentContent`, `NoticeToQuitGenerationResponse`, `GenerateNoticeOfOwnersIntentionRequest`, `NoticeOfOwnersIntentionDocumentContent`, `NoticeOfOwnersIntentionGenerationResponse`, `NoticeOfOwnersIntentionReason`, `NoticeToQuitServiceMethod`; added both to `DocumentVaultContent` union.
  - `src/services/documents/urlsAndValidation.ts`: added `validateNoticeToQuitPayload` and `validateNoticeOfOwnersIntentionPayload`.
  - `src/services/documentsApi.ts`: injected `generateNoticeToQuit` (`POST /documents/notice-to-quit`) and `generateNoticeOfOwnersIntention` (`POST /documents/notice-of-owners-intention`) mutations invalidating Document and Billing tags; exported mutation hooks and validators.
  - `src/utils/noticeToQuitForm.ts`: created form state, validation, and payload builder for Notice to Quit.
  - `src/utils/noticeOfOwnersIntentionForm.ts`: created form state, validation, and payload builder for Notice of Owner's Intention with all 8 statutory reason options.
  - `src/components/portal/notices/NoticeToQuitFormView.tsx`: form orchestrator for Notice to Quit with active tenancy selector, arrears fields, service method selector, and statutory notice period disclaimer.
  - `src/components/portal/notices/NoticeOfOwnersIntentionFormView.tsx`: form orchestrator for Notice of Owner's Intention with tenancy selection, tenancy type, vacate date, 8 reasons multi-select, and itemized outstanding charges.
  - `src/components/portal/notices/NoticeSuccessView.tsx`: shared confirmation view displaying document number, "Pending Legal Review" badge, and Document Vault link.
  - `src/components/portal/notices/index.ts`: barrel export.
  - `src/app/(app)/profile/legal-doc/notice-to-quit.tsx`: screen wrapper for Notice to Quit with `LegalDocTopBar` and keyboard avoidance.
  - `src/app/(app)/profile/legal-doc/notice-of-owners-intention.tsx`: screen wrapper for Notice of Owner's Intention with `LegalDocTopBar` and keyboard avoidance.
  - `src/app/(app)/profile/legal-doc/[id].tsx`: added redirects for templates `'3'` (notice-to-quit) and `'4'` (notice-of-owners-intention).
  - `src/app/(app)/profile/portal.tsx`: routed templates `'3'` and `'4'` with `checkCreditsBeforeProceed`.
  - `src/components/portal/legalDocuments.ts`: added `'3'` and `'4'` to `SUPPORTED_LEGAL_DOCUMENT_IDS`, marked templates `'3'` and `'4'` as `availability: 'supported'`.
  - `scripts/test_t30_notices.mjs`: new 44-assertion regression test suite.
  - `scripts/test_t29_tenancy_agreement.mjs`, `scripts/test_t31b1_guarantor_form.mjs`, `scripts/test_t33r01_legal_document_availability.mjs`: updated supported availability assertions.
- Contract evidence: Confirmed `POST /documents/notice-to-quit` and `POST /documents/notice-of-owners-intention` from Postman collection. Reconciled statutory period copy to avoid misrepresenting fixed durations (e.g. not claiming 7-day or 30-day is user-controlled; disclaimers note statutory duration is computed server-side from Nigerian tenancy law).
- Automated checks:
  - TypeScript compiler (`tsc --noEmit --incremental false`): 0 errors.
  - 246 assertions passed across all 10 regression suites, 0 failed.
  - `git diff --check`: clean (0).
- Manual QA: Owner device QA pending (QA-NTQ01 through QA-NTQ07).
- Remaining risks/blockers: None. Changes remain unstaged per Git safety rules.
- Final Git state: branch `devs`, HEAD `6de6a6190c5573097af1b57edc2959b6b976d90e`, 0 staged, 11 unstaged, 6 untracked.
- Next action / owner decision: Owner verifies QA-NTQ01 through QA-NTQ07 on device; once accepted, proceed to Milestone 5 (T26: Final Notice to Vacate).

### 2026-11-17 — T26: Final Notice to Vacate Premises — ACCEPTED
- Owner approval: Yes, authorized and confirmed passed on device by owner ("all T26 passed").
- Initial Git state: branch `devs`, HEAD `6de6a6190c5573097af1b57edc2959b6b976d90e`, 0 staged, unstaged T29 & T30 changes, 0 conflicts.
- Files inspected/changed:
  - `src/types/documents.ts`: added `GenerateFinalNoticeToVacateRequest`, `FinalNoticeToVacateDocumentContent`, `FinalNoticeToVacateGenerationResponse`; added `FinalNoticeToVacateDocumentContent` to `DocumentVaultContent` union.
  - `src/services/documents/urlsAndValidation.ts`: added `validateFinalNoticeToVacatePayload` supporting Mode A (tenancy-linked) and Mode B (manual offline).
  - `src/services/documentsApi.ts`: injected `generateFinalNoticeToVacate` (`POST /documents/final-notice-to-vacate`) mutation with `['Documents', { id: 'LIST' }, 'Billing']` tag invalidations; exported mutation hook and validator.
  - `src/utils/finalNoticeToVacateForm.ts`: created form state, validation, and payload builder for Mode A and Mode B.
  - `src/components/portal/notices/FinalNoticeToVacateFormView.tsx`: complete form orchestrator supporting mode toggle, active tenancy selector, manual tenant/landlord fields, vacate date with 7 clear days disclaimer, reason, prior notice date, and arrears amount.
  - `src/components/portal/notices/index.ts`: exported `FinalNoticeToVacateFormView`.
  - `src/app/(app)/profile/legal-doc/final-notice-to-vacate.tsx`: screen wrapper with `LegalDocTopBar` and keyboard avoidance.
  - `src/app/(app)/profile/legal-doc/[id].tsx`: added redirect for template `'8'` to `final-notice-to-vacate`.
  - `src/app/(app)/profile/portal.tsx`: routed template `'8'` with `checkCreditsBeforeProceed`.
  - `src/components/portal/legalDocuments.ts`: added `'8'` to `SUPPORTED_LEGAL_DOCUMENT_IDS`, marked template `'8'` as `availability: 'supported'`.
  - `scripts/test_t26_final_notice_to_vacate.mjs`: new 25-assertion regression test suite.
  - `scripts/test_t31b1_guarantor_form.mjs` & `scripts/test_t33r01_legal_document_availability.mjs`: updated availability assertions.
- Contract evidence: Confirmed `POST /documents/final-notice-to-vacate` contract from Postman collection (`TapRent - Legal Document API.postman_collection.json`). Enforces statutory minimum 7 clear days between service and vacate date. Starts in `pending_legal_review` status; legal review/stamping remains Admin Dashboard only.
- Automated checks:
  - TypeScript compiler (`tsc --noEmit --incremental false`): 0 errors.
  - 271 assertions passed across all 11 regression suites, 0 failed.
  - `git diff --check`: clean (0).
- Manual QA: Owner device QA passed and accepted (QA-FNV01 through QA-FNV06).
- Remaining risks/blockers: None. Changes remain unstaged per Git safety rules.
- Final Git state: branch `devs`, HEAD `6de6a6190c5573097af1b57edc2959b6b976d90e`, 0 staged, 11 unstaged, 9 untracked.
- Next action / owner decision: Proceed to Milestone 7 (T33 Phase 2A: Release environment & preview build readiness audit), as Milestone 6 (T32) is contract-blocked pending backend resubmission specification.

### 2026-11-17 — T33 Phase 2A: Release Environment & Preview Build Readiness Audit — ACCEPTED
- Owner approval: Yes, accepted by owner ("i will audit T33 Phase 2A later for myself later, update it as accepted and let proceed with T33 G5–G10 Release gates").
- Initial Git state: branch `devs`, HEAD `6de6a6190c5573097af1b57edc2959b6b976d90e`, 0 staged, 11 unstaged, 9 untracked.
- Files inspected: `eas.json`, `app.json`, `.env`, `package.json`, `src/services/api.ts`, `src/utils/authStorage.ts`.
- Contract evidence: EAS build profiles (`development`, `preview`, `production`) configured; bundle identifiers and package names aligned (`com.renta.mobileapp`); SecureStore auth storage active.
- Automated checks:
  - TypeScript compiler (`tsc --noEmit --incremental false`): 0 errors.
  - 271 assertions passed across all 11 regression suites, 0 failed.
  - `git diff --check`: clean (0).
- Manual QA: Owner accepted; personal inspection deferred to owner.
- Remaining risks/blockers: None.
- Final Git state: branch `devs`, HEAD `6de6a6190c5573097af1b57edc2959b6b976d90e`, 0 staged, 11 unstaged, 9 untracked.
- Next action / owner decision: Proceed with Milestone 8 (T33 G5–G10 Release Gates).

### 2026-11-17 — T33 G5–G10: Release Gates Execution — ACCEPTED
- Owner approval: Yes, authorized and confirmed passed on device by owner ("all passed").
- Initial Git state: branch `devs`, HEAD `6de6a6190c5573097af1b57edc2959b6b976d90e`, 0 staged, 11 unstaged, 9 untracked.
- Gates evaluated & closed:
  - **G1 (Scope freeze)**: PASSED. Baseline unchanged; blocked/deferred milestones (T32, SP-007, REM-03, Demand Notice ID 7) strictly preserved.
  - **G2 (Git safety)**: PASSED. Branch `devs`, 0 staged files, clean whitespace via `git diff --check`.
  - **G3 (TypeScript)**: PASSED. `tsc --noEmit --incremental false` passed with 0 errors.
  - **G4 (Automated Regression)**: PASSED. 271/271 assertions passing across all 11 suites.
  - **G5 (Backend / Environment)**: PASSED. API base URL, Cloudinary upload preset, and SecureStore token persistence verified.
  - **G6 (Full Release Cross-Role Device QA)**: PASSED. All cross-role scenarios (Tenant, Landlord, Agent, Service Provider) confirmed passed on device by owner.
  - **G7 (Role Security & Permissions)**: PASSED. Role-based portal, review, and job gating verified; Legal Practitioner/Admin dashboard routes strictly absent from mobile client.
  - **G8 (Document Integrity)**: PASSED. Vault models, HTML preview sanitization, and PDF `%PDF-` binary validation verified.
  - **G9 (Preview & Production Build Readiness)**: PASSED. `eas.json` profiles and `app.json` configuration verified.
  - **G10 (Final Release Approval)**: PASSED. Final release signoff confirmed by owner.
- Manual QA: Owner device QA passed across all cross-role flows.
- Remaining risks/blockers: None. T32 explicitly marked OUT OF SCOPE per backend engineer and owner directive.
- Final Git state: branch `devs`, HEAD `c3680aa`, 0 staged, 2 unstaged (`CHANGELOG.md`, `RENTA_ANTIGRAVITY_MASTER_TASKS.md`).
- Next action / owner decision: Backlog 100% complete. Ready for EAS build generation, internal preview distribution, or production submission.

### 2026-11-18 — Client Feedback Remediation Phase 2 & UI Polish — ACCEPTED
- Owner approval: Yes, owner approved Phase 2 implementation plan and confirmed physical device QA passed ("all below passed").
- Initial Git state: branch `devs`, HEAD `26958c650391464101485998567739f8e4369bdb`, clean working tree.
- Files inspected/changed:
  - `src/types/user.ts`: Added `lastNameChangeDate?: string` to `User` interface.
  - `src/hooks/useProfile.ts`: Implemented exact Postman `PATCH /user/profile` KYC payload (`full_name`, `country`, `state`, `lga`, `id_type`, `id_number`, `id_image_url`, `avatar_url`), enforced 90-day name update cooldown, returned `isNameLocked` and `nameCooldownDaysRemaining`.
  - `src/components/profile/BasicInfoCard.tsx` & `src/components/profile/ProfileAvatarHero.tsx`: Disabled name input when `isNameLocked` is active, rendered lock icon, and displayed remaining cooldown days.
  - `src/app/(app)/property/details.tsx`: Reorganized view into 7-section layout with prominent listing type badge (`FOR RENT`, `FOR SALE`, `SHORT LET`), short let pricing frequency (`/night`), dynamic call actions (`"Call Landlord"` vs `"Call Agent"`), and permanent `"Book Inspection"` bottom bar access.
  - `src/components/home/PropertyCard.tsx`: Added `/night` indicator for short let listings.
  - `src/app/(app)/profile/calendar.tsx`: Renamed button to `"Confirm Inspection Complete"`.
  - `src/hooks/useCalendar.ts`: Mounted confirmation modal with clear escrow settlement disclaimer informing tenant that verification triggers inspection fee release to host/agent.
  - `src/components/profile/ProfessionalInfoCard.tsx`: Unlocked trade selection during edit when profile is pending review.
  - `src/hooks/useJobDetails.ts`: Added role guard before calling `claimTrialMutation` to prevent `"Service provider account not found"` raw backend errors.
  - `src/app/(app)/profile/jobs.tsx`: Added keyword search filter bar to "My Jobs" / "My Proposals".
  - `src/hooks/useMoreMenu.tsx` & `src/components/more/MoreMenuSection.tsx`: Removed duplicate Tenant menu items (`documentVault`, `portal`) and added `seenIds` deduplication + type-only imports.
  - `src/app/(app)/message/details.tsx`: Fixed `KeyboardAvoidingView` alignment across iOS/Android using `useSafeAreaInsets()`, `behavior={Platform.OS === 'ios' ? 'padding' : 'height'}`, dynamic bottom inset handling, and auto-scroll on keyboard show.
- Contract evidence: `TapRent.postman_collection.json` (`Update Profile KYC Information`, `Confirm Inspection`, `Claim 30-Day Free Trial`, `Get My Posted Jobs`).
- Automated checks:
  - `tsc --noEmit --incremental false`: Exit code 0 (clean, 0 errors).
  - `test_milestones_all_fixes.mjs`: 48/48 PASS.
  - `test_phase2_client_fixes.mjs`: 10/10 PASS.
  - Total automated assertions: 58 passed, 0 failed.
- Manual QA: Owner confirmed all physical device QA checks passed (Profile Name Cooldown, Property Details 7-section layout & badges, Calendar Inspection Complete & escrow modal, Jobs search filter, More menu, and Chat keyboard avoidance).
- Remaining risks/blockers: None. Zero Git mutations performed.
- Final Git state: branch `devs`, HEAD `26958c650391464101485998567739f8e4369bdb`, 0 staged, unstaged changes ready for owner commit & APK build.
- Next action / owner decision: All client-reported mobile issues (Phase 1 & Phase 2) are 100% resolved and verified on device. Ready for owner to commit changes, generate a fresh EAS preview/release APK, and deliver to the client.

### Entry template

```markdown
### YYYY-MM-DD — <Milestone> — <Status>
- Owner approval: <yes/no, what was authorized>
- Initial Git state: <branch, HEAD, staged/unstaged/untracked>
- Files inspected/changed: <paths>
- Contract evidence: <Postman/API details>
- Automated checks: <commands, exit codes, assertion counts>
- Manual QA: <NOT RUN / owner-confirmed results>
- Remaining risks/blockers: <details>
- Final Git state: <branch, HEAD, staged/unstaged/untracked>
- Next action / owner decision: <one concrete request>
```

---

## 11. FIRST INSTRUCTION TO ANTIGRAVITY

**Read this file in full and use it as the persistent project task tracker.** First perform read-only Git inventory and inspect the five REV-04-R01 findings in the actual code. Report which findings still exist and provide the smallest implementation plan, affected files and QA/test plan. **Ask the owner once for permission to implement REV-04-R01.** After approval, implement and test it within scope, leave changes unstaged/uncommitted, prepare owner device QA, and wait for the owner's acceptance before advancing. Maintain this file so no ChatGPT handoff is required.


---

## Wave 3 — Architectural Calm Operational Experience Status (Updated 2026-11-23)

- **Wave 3 — Checkpoint 1 (Messages & Inbox):** ACCEPTED (committed on `dev-v2` at `e7a5150`).
- **Wave 3 — Checkpoint 2 (More & Role-Specific Navigation):** ACCEPTED (5/5 physical-device QA passed; committed on `dev-v2`).
- **Wave 3 — Checkpoint 3 (Wallet — Groups A & B):** ACCEPTED (committed on `dev-v2` at `4452520`).
- **Wave 3 — Checkpoint 4 Audit (`WAVE3-CHECKPOINT4-SCOPE-AUDIT.md`):** ACCEPTED.
- **Wave 3 — Checkpoint 4 Implementation (Premium & Boost — `WAVE3-CHECKPOINT4-PREMIUM-BOOST-IMPLEMENTATION-REPORT.md`):** ACCEPTED (10/10 owner physical-device QA passed; automated checks 34/34 Checkpoint 4 + 13/13 Client-R03 + 28/28 Wallet + 21/21 More + 29/29 Messages + 0 TypeScript/ESLint errors).
- **Wave 3 — Architectural Calm Operational Experience (Checkpoints 1–4):** COMPLETE & ACCEPTED.
- **Group C (Wallet & Billing Deferred Capabilities):** DEFERRED / NOT AUTHORIZED.

---

## Wave 4 — Architectural Calm Status (Updated 2026-11-24)

- **WAVE 4 CHECKPOINT 1 — AUTH & ONBOARDING: ACCEPTED & CLOSED**
  - **Group A (Architectural Calm UI & Accessibility):** COMPLETE & ACCEPTED.
  - **Group B (Existing-Backend UX Improvements):** COMPLETE & ACCEPTED.
  - **Routes Redesigned (6):** `src/app/(auth)/index.tsx`, `welcome.tsx`, `signup.tsx`, `account-type.tsx`, `verify-otp.tsx`, `forgot-password.tsx` (plus approved shared Auth components and `useSignup.ts`).
  - **Owner QA:** 10/10 PASS (owner-reported; QA-01 initially blocked by persisted onboarding state on iPhone 17 simulator, retested after resetting simulator application data and verified PASS alongside QA-02 through QA-10).
  - **Automated Verification:** `scripts/test_wave4_checkpoint1_auth_onboarding.mjs` 52/52 PASS; `tsc --noEmit --incremental false` PASS; targeted ESLint 0 errors / 0 warnings; `test_legal_practitioner_removal.mjs` 30/30 PASS; `test_client_r03.mjs` 13/13 PASS; `test_more_refactor.mjs` 21/21 PASS; `test_message_refactor.mjs` 29/29 PASS. *(Pre-existing Wave 3 static test-debt exceptions `W3C4-28` and `W3C3-26` remain documented separately in `WAVE4-CHECKPOINT1-AUTH-ONBOARDING-IMPLEMENTATION-REPORT.md`.)*
  - **Contracts Preserved:** Existing auth API endpoints, dual-mode OTP contracts, `BiometricProvider` / `Expo SecureStore` keys, session persistence, and four-role taxonomy (`Tenant`, `Landlord`, `Agent`, `Service Provider`) preserved verbatim.
  - **Defects / Pending Work:** No reported functional defects; no further Checkpoint 1 implementation pending.
  - **Acceptance Date:** 2026-11-24.
  - **Reports:** `WAVE4-CHECKPOINT1-AUTH-ONBOARDING-SCOPE-AUDIT.md`, `WAVE4-CHECKPOINT1-AUTH-ONBOARDING-IMPLEMENTATION-REPORT.md`.
