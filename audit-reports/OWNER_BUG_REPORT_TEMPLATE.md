# OWNER BUG REPORTING WORKFLOW & DEFECT TEMPLATE

**Document Version:** 1.0  
**Authority:** Project Owner (Reporting & Acceptance) & Antigravity (Investigation & Remediation)  
**Policy Baseline:** Permanent QA Responsibility Policy  

---

## 1. Permanent 9-Step Defect Lifecycle

To maintain strict quality and clear accountability, all defects discovered during manual physical device or emulator testing must follow this standard 9-step lifecycle:

```
[1. Owner Discovers Issue] ──> [2. Owner Submits Bug Report] ──> [3. Antigravity Root-Cause Analysis]
                                                                                │
[6. Antigravity Implements Fix] <── [5. Owner Approves Fix Plan] <── [4. Antigravity Proposes Fix]
            │
            ▼
[7. Antigravity Prepares Test Build] ──> [8. Owner Personally Retests] ──> [9. Owner Closes Issue]
```

### Step-by-Step Roles and Rules:
1. **Step 1 — Discovery:** Project owner executes a smoke test or user-role journey on an installable Android APK or Mac emulator and identifies unexpected behavior, error, freeze, or crash.
2. **Step 2 — Report Submission:** Project owner fills out the Defect Report Template below with observed steps and screenshots, submitting it directly into the chat session.
3. **Step 3 — Technical Investigation:** Antigravity inspects codebase, logs, network traces, and contracts to pinpoint the exact root cause without modifying feature code prematurely.
4. **Step 4 — Solution Proposal:** Antigravity presents the technical explanation, proposed code changes, risk assessment, and required test cases to the project owner.
5. **Step 5 — Owner Authorization:** The project owner reviews the proposal and explicitly authorizes Antigravity to proceed with the remediation.
6. **Step 6 — Implementation & Automated Testing:** Antigravity writes the fix and creates automated regression tests (verifying fail-closed behavior).
7. **Step 7 — Build Preparation:** Antigravity verifies build configuration and prepares an updated testing APK package or instructs on emulator reload.
8. **Step 8 — Owner Personal Retest:** The project owner installs the updated build and personally retests the exact reproduction steps on their device.
9. **Step 9 — Final Acceptance & Closure:** If the feature passes physical verification, the project owner marks the bug `CLOSED / PASSED`. If issues remain, the cycle returns to Step 3.

> **CRITICAL RULE:** Antigravity must NEVER mark a defect "Resolved" or "Closed" merely because a code commit or PR was created. Only the project owner's retest can close an issue.

---

## 2. Bug Report Template (Copy & Paste for New Issues)

Copy and fill out the block below whenever reporting a defect:

```markdown
### BUG REPORT: [Short Descriptive Title]

- **Bug ID:** BUG-YYYYMMDD-01
- **Date:** YYYY-MM-DD
- **APK Version / Build:** Version 1.0.0 (Build X)
- **Testing Device:** Physical Android (Model: Samsung S22 / Pixel 7 / Techno) OR Mac Emulator
- **Android Version:** Android 13 / 14
- **Active User Role:** Tenant / Landlord / Agent / Artisan / Unauthenticated
- **Screen / Component:** (e.g., Property Details > Book Inspection)

#### 1. Steps to Reproduce
1. Log in as [Role].
2. Navigate to [Screen].
3. Tap on [Button/Field].
4. Enter [Value].
5. Observe [Action].

#### 2. Expected Result
(Describe what you expected to see happen according to product requirements)

#### 3. Actual Result
(Describe what actually happened — e.g., app crashed, endless spinner, red error alert, wrong text)

#### 4. Frequency
- [ ] Always (100% reproducible)
- [ ] Sometimes (Intermittent)
- [ ] Once (Happened only once)

#### 5. Severity Assessment
- [ ] **P0 (Blocker):** App crash, data loss, security flaw, or core role journey completely blocked.
- [ ] **P1 (Major):** Important feature malfunctioning, but a workaround exists or other parts of app remain testable.
- [ ] **P2 (Minor):** Visual glitch, styling defect, typo, or minor usability polish.

#### 6. Evidence Captured
- Screenshot: [Attached / Link / File Path]
- Screen Recording: [Attached / Link]
- Terminal / Logcat snippet (if available):

---

### DEVELOPER INVESTIGATION (Filled by Antigravity)
- **Investigation Date:**
- **Identified Root Cause:**
- **Affected File(s):**
- **Proposed Solution:**
- **Automated Test Added:**
- **Owner Approval Status:** [PENDING OWNER APPROVAL / APPROVED]

---

### RETEST & ACCEPTANCE (Filled by Project Owner)
- **Retest Date:**
- **Retested APK / Build:**
- **Retest Outcome:** [PASSED & CLOSED / FAILED - REOPENED]
- **Owner Final Notes:**
```
