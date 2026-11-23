# CLIENT-R04 — Pre-Device-QA Verification & Baseline Reconciliation

**Repository:** `/Users/macbook/devs/RENTA-MOBILE-APP`  
**Branch:** `devs`  
**HEAD:** `61bd9192700cb8e80d3e9759814909efaf508865`  
**Mode:** Read-Only Audit & Verification (**Zero code or master-file edits**)  
**Recommendation:** **`READY FOR DEVICE QA`**

---

## 1. Read-Only Git Safety Record

- **Branch:** `devs`
- **HEAD:** `61bd9192700cb8e80d3e9759814909efaf508865` (`feat: implement rent receipt preview, property inventory mobile layout, and legal notice updates`)
- **Pre-Client-R04 Baseline Commit:** `489b436f539192a6b2006f1d678bf0796a3647b9`
- **Working Tree Before This Verification:** Clean (`0` staged, `0` unstaged, `0` untracked)
- **Working Tree After This Verification:** `1` untracked report file only (`CLIENT-R04-Pre-QA-Verification.md`)
- **Git Mutations Performed:** None (`0`)

---

## 2. Exact Root-Cause Evidence for `T18.16` Failure (`scripts/test_rent_receipt.mjs`)

### Failing Assertion
- **File & Line:** `scripts/test_rent_receipt.mjs`, lines `803–824` (specifically **line `823`**):
  ```js
  assert.strictEqual(templatePageSrc.includes('final-notice-to-vacate'), false);
  ```
- **Observed Error:** `Expected values to be strictly equal: true !== false` (exit code `1`; `15/16` passed).

### Exact Cause & Pre-Client-R04 Baseline Proof
1. **Actual code in `src/app/(app)/profile/legal-doc/[id].tsx` (lines `45–46`):**
   ```tsx
   if (id === '8') {
     return <Redirect href="/(app)/profile/legal-doc/final-notice-to-vacate" />;
   }
   ```
2. **Git history proof (`git log --oneline -- "src/app/(app)/profile/legal-doc/[id].tsx"`):**
   - `4d765f4` — `feat: implement legal document generation for Notice to Quit, Notice of Owner's Intention, and Final Notice to Vacate` (**accepted milestones T30 & T26**) added the Card `8` redirect to `/final-notice-to-vacate` in `[id].tsx`.
   - `d78a408` — `feat: implement T29 Tenancy Agreement generator with Mode A/B support and credit preflight` (**accepted milestone T29**) added Card `1`.
   - `61bd919` (**Client-R04 Track A**) did **NOT** modify `src/app/(app)/profile/legal-doc/[id].tsx` or `src/app/(app)/profile/portal.tsx` (`git show --stat 61bd919` confirms neither file is in the commit).
3. **Verdict:** **`T18.16` is a confirmed pre-existing outdated test assertion** written during T18 (before T26 was accepted and merged in `4d765f4`). It is **not** a Client-R04 regression and **not** a runtime defect.

### Smallest Proposed Correction (Held for Owner Authorization — Not Applied)
- In `scripts/test_rent_receipt.mjs` line `823`, replace the outdated `final-notice-to-vacate` negative check with a check verifying that the genuinely unsupported template (`id === '7'`, Demand Notice) still has no redirect and renders `Document generation unavailable`. **Stopped here — no test file was modified.**

---

## 3. Legal-Document Availability Reconciliation

### Current Accepted Application Baseline (Branch `devs`)
| Card ID | Portal Label (Current) | Status in `legalDocuments.ts` | Billing Class | Milestone That Enabled It |
|---|---|---|---|---|
| `1` | Standard Tenancy Agreement | `supported` | Paid (`legal_docs` credit) | **T29** (`d78a408`, ACCEPTED) + **T-LD02** (`6de6a61`, ACCEPTED) |
| `2` | Rent Payment Receipt | `supported` | Free | **T18** (ACCEPTED) |
| `3` | **Initial Notice to Quit** | `supported` | Paid (`legal_docs` credit) | **T30** (`4d765f4`, ACCEPTED) + **T-LD02** |
| `4` | **Notice of Owner's Intention to Recover Possession** | `supported` | Paid (`legal_docs` credit) | **T30** (`4d765f4`, ACCEPTED) + **T-LD02** |
| `5` | Property Condition & Inventory Form | `supported` | Free | **T19** (ACCEPTED) |
| `6` | Tenant Guarantor Form | `supported` | Free | **T31-B1** (`70a289b`, ACCEPTED) |
| `7` | Demand Notice for Outstanding Rent | **`unavailable`** | N/A | **BLOCKED — No backend endpoint** (T33-R01 guarded) |
| `8` | Final Notice to Vacate Premises | `supported` | Paid (`legal_docs` credit) | **T26** (`4d765f4`, ACCEPTED) + **T-LD02** |
| Unknown (`999`, `""`, `null`) | N/A | **`unavailable`** | N/A | **T33-R01** (`d57def0`, guarded) |

### Why `RENTA_ANTIGRAVITY_MASTER_TASKS.md` Still Contains the Original T33-R01 Matrix
- `RENTA_ANTIGRAVITY_MASTER_TASKS.md` Section 2 (line `84`) documents the **historical T33-R01 frozen release baseline** (*when only IDs `2`, `5`, `6` were enabled and `1`, `3`, `4`, `7`, `8` were unavailable*).
- Later, in Section 3 (lines `95–98`), **T-LD02**, **T29**, **T30**, and **T26** were separately implemented, device-QA'd, and marked **ACCEPTED** on branch `devs`, enabling IDs `1`, `3`, `4`, and `8` in `legalDocuments.ts` and `test_t33r01_legal_document_availability.mjs` (15/15 passing), while Section 2's historical paragraph was never annotated to distinguish *"Frozen T33 release baseline (`2, 5, 6`)"* from *"Current accepted `devs` application baseline (`1, 2, 3, 4, 5, 6, 8`; `7` unavailable)"*.
- **Recommended Documentation-Only Correction (Held for Owner Approval):** Add a one-sentence cross-reference in `RENTA_ANTIGRAVITY_MASTER_TASKS.md` Section 2 line `84` clarifying that `2, 5, 6` was the frozen T33 release baseline while `1, 3, 4, 8` were subsequently enabled by accepted milestones T-LD02/T29/T30/T26 on `devs`, with Card `7` and unknown IDs remaining guarded.

---

## 4. Track A Safety Verification

All five Track A safety invariants were verified directly against HEAD `61bd919`:

1. **Receipt preview does not issue until explicit confirmation:** **CONFIRMED.** `RentReceiptFormView.tsx` calls `validateBeforePreview()` (pure validation only) to open `RentReceiptPreviewModal` (`DRAFT` badge, explicit non-official disclaimer). `POST /documents/rent-receipt` (`handleSubmit`) executes **only** inside `handleConfirmIssue` after tapping **Confirm & Issue Receipt**, protected by `isSubmittingRef` + `isSubmitting`.
2. **Receipt & Inventory success Vault navigation uses real ID or safe list fallback:** **CONFIRMED.** Both `RentReceiptSuccessView` and `PropertyInventorySuccessView` call `resolveDocumentVaultRoute(issuedDocument?.id)` → routes to `/(app)/profile/legal-doc/vault/[id]` with the real server-returned ID, or falls back to `/(app)/profile/legal-doc/vault` when empty/missing. Zero fabricated IDs.
3. **Property Inventory HTML accessible without weakening WebView security:** **CONFIRMED.** `sanitizeDocumentHtmlForPreview()` retains all stripping (`<script>`, `<iframe>`, `<object>`, `<embed>`, `<applet>`, `<form>`, `on*`, `javascript:`, `<a href>` neutralization) and `DocumentHtmlPreviewModal.tsx` retains `javaScriptEnabled={false}`, `domStorageEnabled={false}`, `allowFileAccess={false}`, `allowUniversalAccessFromFileURLs={false}`, `setSupportMultipleWindows={false}`, and `onShouldStartLoadWithRequest`. Tables are wrapped in `.taprent-table-scroll` (`overflow-x: auto`) with `maximum-scale=4.0`, `scalesPageToFit`, and `nestedScrollEnabled`.
4. **Card 3 & Card 4 exact approved titles:** **CONFIRMED.** Card `3` = `"Initial Notice to Quit"`, Card `4` = `"Notice of Owner's Intention to Recover Possession"` (`legalDocuments.ts` lines `78, 87`).
5. **Track B remains untouched:** **CONFIRMED.** Zero Mode B manual notice forms, zero signature uploaders, zero interactive inventory editing, zero legal-doc billing changes, zero Legal Practitioner mobile UI.

---

## 5. Confirmed Blockers & Recommendation

- **Confirmed Runtime / Release Blockers for Device QA:** **None (`0`).**
- **Non-blocking Cleanup Items (Require Owner Authorization Before Editing):**
  1. Update outdated assertion line `823` in `scripts/test_rent_receipt.mjs` (`T18.16`) to check Card `7` instead of `final-notice-to-vacate`.
  2. Add a documentation-only note in `RENTA_ANTIGRAVITY_MASTER_TASKS.md` Section 2 distinguishing the frozen T33 baseline (`2, 5, 6`) from the current accepted `devs` baseline (`1, 2, 3, 4, 5, 6, 8`; `7` unavailable).
- **Recommendation:** **`READY FOR DEVICE QA`** — proceed with physical-device Manual QA (`QA-01` through `QA-10`).

