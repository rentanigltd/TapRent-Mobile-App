# OWNER TEST RESULTS HANDOFF TEMPLATE

**Document Version:** 1.0  
**Purpose:** Standard Markdown template for the project owner to copy, fill out, and paste into ChatGPT or Antigravity after completing any manual testing session on Android or Mac Emulator.

---

## Instructions for Project Owner

After finishing a testing session (e.g., Session 1, Session 2, or an ad-hoc session), simply copy the template below, fill in your findings, and paste it into the conversation. Antigravity will ingest this report, respect your results without altering them, and convert any failures into structured investigation tasks.

---

```markdown
# QA TEST SESSION RESULTS HANDOFF

### 1. Session Information
- **Session ID / Name:** (e.g., Session 1: Authentication & Onboarding / Session 2: Tenant Journey)
- **Date Tested:** YYYY-MM-DD
- **Target Build / APK Version:** Version 1.0.0 (Build X)
- **Primary Testing Device:**
  - [ ] Physical Android Phone (Model: _________________ | Android OS: ____)
  - [ ] Mac Android Emulator (AVD: ____________________ | Android API: ____)
- **Active Account Role Tested:** Tenant / Landlord / Agent / Artisan / Multiple
- **Overall Session Outcome:**
  - [ ] PASSED — All tested features performed as expected
  - [ ] PASSED WITH MINOR OBSERVATIONS — Usable, but minor polish needed
  - [ ] FAILED / BLOCKED — One or more major blockers encountered

---

### 2. Test Execution Summary

| Metric | Count | Details / Notes |
| :--- | :--- | :--- |
| **Total Test Cases Executed** | | |
| **Passed Tests** | | |
| **Failed Tests** | | |
| **Blocked Tests** | | (e.g., unable to test due to missing staging data) |

---

### 3. Detailed Results by Test Case

*(List every test executed in this session. Change status to PASS, FAIL, or BLOCKED)*

#### [Test ID - e.g., TC-AUTH-01: App Installation]
- **Status:** PASS / FAIL / BLOCKED
- **Device Used:** Physical Android / Mac Emulator
- **Observed Behavior:**
- **Evidence / Screenshot Attached:** Yes / No / None needed

#### [Test ID - e.g., TC-AUTH-02: Registration]
- **Status:** PASS / FAIL / BLOCKED
- **Device Used:** Physical Android / Mac Emulator
- **Observed Behavior:**
- **Evidence / Screenshot Attached:** Yes / No / None needed

*(Add more test cases as needed)*

---

### 4. Defects & Failures Discovered (For Antigravity Action)

If any test marked FAIL or BLOCKED occurred, summarize each one below:

#### Defect 1: [Short Title]
- **Associated Test Case:** TC-XXX-XX
- **Severity:** P0 (Blocker) / P1 (Major) / P2 (Minor)
- **What Happened:**
- **Exact Steps to Recreate:**
  1.
  2.
  3.
- **Evidence / Error Log:**

---

### 5. General Observations & Usability Feedback
(Note any thoughts regarding responsiveness, UI polish, keyboard behavior, or general user experience)

---

### 6. Next Recommended Action for Antigravity
- [ ] Investigate Defect 1 and propose code fix
- [ ] Prepare updated APK for retesting
- [ ] Provide additional staging test accounts
- [ ] Proceed to next test session: Session ___
```
