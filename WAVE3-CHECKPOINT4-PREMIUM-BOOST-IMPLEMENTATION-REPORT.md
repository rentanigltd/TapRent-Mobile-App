# RENTA MOBILE — WAVE 4 / CHECKPOINT 1
## Auth & Onboarding — Architectural Calm Scope Audit

**Repository:** `/Users/macbook/devs/RENTA-MOBILE-APP`  
**Mode:** READ-ONLY AUDIT  
**Implementation:** NOT AUTHORIZED  
**Scope:** Six Auth & Onboarding routes  
**Previous milestone:** Wave 3 ACCEPTED & CLOSED

### 1. Mission

Perform a detailed read-only assessment of the six authentication and onboarding screens to prepare a safe, phased Architectural Calm redesign.

Review these routes:

1. `src/app/(auth)/index.tsx` — Onboarding / landing
2. `src/app/(auth)/welcome.tsx` — Login and biometrics
3. `src/app/(auth)/signup.tsx` — Registration
4. `src/app/(auth)/account-type.tsx` — Account role selection
5. `src/app/(auth)/verify-otp.tsx` — OTP verification
6. `src/app/(auth)/forgot-password.tsx` — Password recovery

Use `PRODUCT_DESIGN_AUDIT.md` and accepted Wave 1–3 design references.

Do not implement any changes.

### 2. Absolute Git restrictions

No Git mutations.

Forbidden: `git add`, `commit`, `reset`, `restore`, `revert`, `checkout`, `switch`, `stash`, `clean`, `pull`, `fetch`, `push`, `merge`, `rebase`, `cherry-pick`, `tag`, or equivalent IDE operations.

Read-only Git inspection is permitted.

Record initial and final:

- Branch and full HEAD SHA.
- Staged changes.
- Unstaged changes.
- Untracked files.
- Pre-existing owner modifications.

Preserve all existing work. Only create the requested audit report as an untracked Markdown file.

### 3. Architectural Calm assessment

For each of the six screens, document:

- Existing layout and header treatment.
- Background and surface colors.
- Typography hierarchy.
- Buttons and 44×44 touch targets.
- Inputs, labels and validation feedback.
- Status bar and safe-area handling.
- Keyboard avoidance and scrolling.
- Loading, empty, error and retry states.
- Accessibility roles and labels.
- Narrow-screen responsiveness.
- Customer-facing `TapRent` versus `RENTA` branding.

Identify reusable design tokens and UI components already accepted in Waves 1–3.

Avoid inventing a new design system.

### 4. Authentication behavior inventory

Trace the existing frontend and backend contracts for:

**Landing and onboarding**
- First launch.
- Returning user.
- Authenticated user redirects.
- Onboarding completion or skip behavior.

**Login and biometrics**
- Email/phone and password login, where supported.
- Biometric eligibility, opt-in and fallback.
- Secure credential/token handling.
- Failed authentication.
- Network interruption.
- Session restoration.

**Registration**
- Required fields.
- Frontend validation.
- Backend response handling.
- Duplicate account errors.
- Successful registration routing.

**Account type**
- Role selection.
- Backend role identifiers.
- Existing role-based authorization boundaries.
- Role selection persistence.

**OTP**
- Verification.
- Expiry and resend.
- Invalid or expired codes.
- Navigation after successful verification.

**Password recovery**
- Reset request.
- OTP or link confirmation where applicable.
- Reset completion and login return path.

Document only behavior evidenced by existing code and backend contracts.

Do not invent security policies, attempt limits or API fields.

### 5. Non-negotiable preservation boundaries

The redesign must not alter:

- Authentication endpoints or request payloads.
- Token storage or session lifecycle.
- Biometric authentication security.
- OTP verification rules.
- Password-reset semantics.
- Role identifiers or access permissions.
- Existing successful redirects.
- Logout/session cleanup accepted in Wave 3.
- Financial, inspection or billing functionality.
- Accepted Wave 1–3 functionality.

No backend modifications.

No new dependencies without owner approval.

REM-03 remains deferred and must not be reopened.

### 6. Recommended implementation grouping

Assess whether the six routes should be delivered in two controlled groups:

**Group A — Architectural Calm UI**

Visual styling, navigation consistency, typography, forms, branding, accessibility and responsive presentation.

**Group B — Existing-backend UX**

Accurate validation feedback, loading/error/retry states and robust handling of already-supported authentication outcomes.

Identify security-sensitive behavior that should remain unchanged even where it could benefit from future work.

Do not implement either group.

### 7. Automated test inventory

Locate existing authentication and onboarding test suites.

Identify coverage for:

- Successful and failed login.
- Biometric fallback.
- Registration.
- Role selection.
- OTP verification/resend.
- Password recovery.
- Network failures.
- Session persistence.
- Navigation correctness.
- Role isolation.

Report test gaps without modifying tests.

Run safe non-mutating TypeScript and existing relevant regression checks.

Do not use real user credentials or trigger production OTP requests.

### 8. Deliverable

Create:

`WAVE4-CHECKPOINT1-AUTH-ONBOARDING-SCOPE-AUDIT.md`

Include:

1. Executive summary.
2. Initial Git snapshot.
3. Six-screen inventory.
4. Existing design inconsistencies.
5. Auth/navigation state-flow map.
6. Backend contract preservation requirements.
7. Biometric and OTP safeguards.
8. Proposed Group A and Group B implementation scope.
9. File-level proposed changes.
10. Existing test coverage and gaps.
11. Physical-device QA recommendations.
12. Known risks and dependencies.
13. Explicit exclusions.
14. Final Git snapshot.
15. Owner authorization gate.

Finish with:

`WAVE 4 CHECKPOINT 1 — AUDIT COMPLETE / IMPLEMENTATION APPROVAL PENDING`

Do not modify application source, tests or master tasks.

Do not start implementation or later checkpoints.

**No Git mutations. No auth contract changes. No session security regressions.**