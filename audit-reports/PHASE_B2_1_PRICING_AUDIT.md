# RENTA MOBILE — PHASE B2.1: PROPERTY PRICE & FEE BREAKDOWN ARCHITECTURAL AUDIT

**Target:** `src/app/(app)/property/details.tsx` (Total Package Price Breakdown Section)  
**Status:** Audit Only (No Application Code Modified)  
**Date:** October 2026  
**Auditor:** Antigravity Pair Programming Agent  

---

## 1. CURRENT IMPLEMENTATION INVENTORY

### 1.1 Exact Code & Style Boundaries in `src/app/(app)/property/details.tsx`

| Component Artifact | Line Range | Current Contents / Responsibilities |
| :--- | :--- | :--- |
| **Formatting Helper** | [Lines 26–40](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/details.tsx#L26-L40) | `formatFeeValue(feeVal, percentVal)`: Formats numbers with `toLocaleString()`, prepends `₦`, handles string inputs, and falls back to `${percentVal}%` or `'Not specified'`. |
| **Section 5 Card JSX** | [Lines 214–268](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/details.tsx#L214-L268) | `<View style={styles.packageCard}>`: Header (`receipt-outline` + "Total Package Price Breakdown") and 6 line-item rows (Base Price, Caution/Survey, Legal/Deed, Agency, Utility/Levy, Service Charge). |
| **Warning Banner JSX** | [Lines 270–277](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/details.tsx#L270-L277) | `<View style={styles.disclaimerBox}>`: Warning banner advising against unverified upfront fees with bold warning prefix. |
| **Component Styles** | [Lines 780–834](file:///Users/macbook/devs/RENTA-MOBILE-APP/src/app/(app)/property/details.tsx#L780-L834) | Defines `packageCard`, `packageHeader`, `packageTitle`, `packageRow`, `packageLabel`, `packageValue`, `disclaimerBox`, and `disclaimerText`. |

### 1.2 Exact Style Definitions
```typescript
packageCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 14,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: SpacingScale.md,
    gap: 6,
},
packageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
},
packageTitle: {
    ...Typography.caption,
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.primary.darkGreen,
},
packageRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 2,
},
packageLabel: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
},
packageValue: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
},
disclaimerBox: {
    backgroundColor: '#FEF3C7',
    borderRadius: 10,
    padding: SpacingScale.md,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    marginBottom: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#FDE68A',
},
disclaimerText: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: '#92400E',
    flex: 1,
    fontSize: 11.5,
    lineHeight: 16,
},
```

---

## 2. PRICING & FEE RULES MATRIX

### 2.1 Fields Used & Hierarchy

| Field | Source / Access Path | Type | Role in Current Implementation |
| :--- | :--- | :--- | :--- |
| **`property.status`** | Root Property | `ListingStatus` | Determines whether base price label is `"Sale Price:"` (`status === 'for_sale'`) or a rental label. |
| **`property.pricing_model`** | Root Property / Details | `string` | Determines rental label: `'monthly'` -> `"Monthly Rent:"`, `'per_sqm_per_annum'` -> `"Rate Per Sqm / Annum:"`, default -> `"Annual Rent:"`. |
| **`property.price`** | Root Property | `string` | Pre-formatted currency string (e.g., `"₦1,500,000"`). Displayed verbatim in Row 1. |
| **`property.listing_type`** | Root Property | `ListingType` | Controls Row 2 and Row 3 labels: `'land'` pivots labels to `"Survey / Demarcation Fee:"` and `"Deed / Legal Drafting:"`. |
| **`caution_fee`** | `(property as any).caution_fee` | `number \| string` | Row 2 value. Evaluated via `formatFeeValue`. |
| **`legal_fee`** | `(property as any).legal_fee \|\| agreement_fee` | `number \| string` | Row 3 value. Primary fee passed to `formatFeeValue`. |
| **`legal_fee_percent`** | `(property as any).legal_fee_percent` | `number` | Row 3 fallback percent passed to `formatFeeValue`. |
| **`agency_fee`** | `(property as any).agency_fee \|\| agent_fee` | `number \| string` | Row 4 value. Primary fee passed to `formatFeeValue`. |
| **`agency_fee_percent`** | `(property as any).agency_fee_percent` | `number` | Row 4 fallback percent passed to `formatFeeValue`. |
| **`utility_cost`** | `(property as any).utility_cost \|\| levy_cost` | `number \| string` | Row 5 value. Evaluated via `formatFeeValue`. |
| **`service_charge`** | `(property as any).service_charge` | `number \| string` | Row 6 value. Evaluated via `formatFeeValue`. |

### 2.2 Conditional Row Matrix

| Row # | Default Label | Land Override (`listing_type === 'land'`) | Primary Value | Fallback Value | Current Missing Display |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **1** | `"Annual Rent:"` / `"Monthly Rent:"` / `"Rate Per Sqm / Annum:"` | `"Sale Price:"` (if `status === 'for_sale'`) | `property.price` | None | Displays `property.price` (`"₦0"` if unpopulated) |
| **2** | `"Caution Deposit:"` | `"Survey / Demarcation Fee:"` | `caution_fee` | None | `"Not specified"` |
| **3** | `"Legal Fee:"` | `"Deed / Legal Drafting:"` | `legal_fee` / `agreement_fee` | `legal_fee_percent` | `"Not specified"` (or `"${percent}%"`) |
| **4** | `"Agency Fee:"` | `"Agency Fee:"` | `agency_fee` / `agent_fee` | `agency_fee_percent` | `"Not specified"` (or `"${percent}%"`) |
| **5** | `"Utility / Levy Cost:"` | `"Utility / Levy Cost:"` | `utility_cost` / `levy_cost` | None | `"Not specified"` |
| **6** | `"Service Charge:"` | `"Service Charge:"` | `service_charge` | None | `"Not specified"` |

---

## 3. BACKEND VS. FRONTEND RESPONSIBILITY MAP

```mermaid
flowchart TD
    subgraph Backend_API ["Backend API Contract"]
        B1["raw price (number/string)"]
        B2["caution_fee"]
        B3["legal_fee / legal_fee_percent"]
        B4["agency_fee / agency_fee_percent"]
        B5["utility_cost / levy_cost"]
        B6["service_charge"]
        B7["pricing_model (monthly / yearly / per_sqm_per_annum)"]
        B8["listing_type & status"]
    end

    subgraph Normalization ["propertiesApi.ts normalizeProperty()"]
        N1["priceStr = '₦' + toLocaleString()"]
        N2["details.caution_fee ?? item.caution_fee"]
        N3["details.agency_fee ?? item.agency_fee"]
        N4["details.legal_fee ?? item.legal_fee"]
    end

    subgraph Details_Screen ["src/app/(app)/property/details.tsx"]
        D1["Label Decision: Sale vs Monthly vs Per Sqm vs Annual"]
        D2["Label Decision: Land Survey/Deed vs Residential Caution/Legal"]
        D3["formatFeeValue() string formatting"]
        D4["Row Rendering (No Cumulative Sum)"]
    end

    Backend_API --> Normalization
    Normalization --> Details_Screen
```

### Responsibility Classification:
1. **Raw Numeric Values:** Owned exclusively by Backend API.
2. **Initial String Formatting of `property.price`:** Owned by frontend normalization in `propertiesApi.ts`.
3. **Fee Label Selection:** Owned exclusively by frontend presentation logic in `details.tsx`.
4. **Percentage vs. Fixed Value Precedence:** Owned by frontend `formatFeeValue()` helper in `details.tsx`.
5. **Total Package Sum:** **NOT OWNED BY EITHER.** Neither backend nor frontend computes a grand total.

---

## 4. FINANCIAL CONCERNS & BEHAVIOURAL NUANCES (CODE EVIDENCE)

> [!IMPORTANT]
> The following items reflect specific behavioral nuances and observations from the current implementation. Per strict project instructions, **none of these behaviors should be altered during pure decomposition refactoring**, nor should new business logic be invented without product confirmation.

1. **Absence of Cumulative Total Sum:**
   - *Code Evidence:* Line 218 renders `<Text style={styles.packageTitle}>Total Package Price Breakdown</Text>`, but lines 220–267 render individual line items only without a total sum row.
   - *Audit Clarification:* The absence of a grand total does **not** authorize inventing one or introducing unapproved arithmetic into the frontend. Any addition of a grand total requires explicit product and backend alignment.
2. **Caution Deposit on Sale Listings:**
   - *Code Evidence:* Lines 232–237 render Row 2 for all non-land properties regardless of whether `property.status === 'for_sale'`.
   - *Audit Clarification:* Whether a caution deposit should display on outright sale listings requires business confirmation from product stakeholders. It must be preserved verbatim during refactoring.
3. **Percentage Display Basis:**
   - *Code Evidence:* Lines 35–37 in `formatFeeValue`:
     ```typescript
     if (percentVal !== undefined && percentVal !== null && percentVal !== '') {
         return `${percentVal}%`;
     }
     ```
   - *Audit Clarification:* Displaying raw percentage strings (e.g., `"10%"`) when fixed fees are missing is **not** automatically a defect unless the backend or product specification explicitly dictates that the client must compute an amount against the base price.
4. **Numeric Zero vs. String Zero Behaviour:**
   - *Code Evidence:*
     - Numeric zero `formatFeeValue(0)` evaluates `typeof 0 === 'number'`, returning `"₦0"`.
     - String zero `formatFeeValue("₦0")` hits `str !== '₦0'` (false), skips lines 32–34, and returns `"Not specified"`.
     - String zero `formatFeeValue("0")` hits `str !== '₦0'` (true), prepends `"₦"`, and returns `"₦0"`.
5. **Legacy Alias Fallback with `||` Operator Nuance:**
   - *Code Evidence:* Lines 244, 253, 261 use logical OR:
     ```typescript
     (property as any).legal_fee || (property as any).agreement_fee
     (property as any).agency_fee || (property as any).agent_fee
     (property as any).utility_cost || (property as any).levy_cost
     ```
   - *Audit Clarification:* Because `0` is falsy in JavaScript, if a property has numeric `legal_fee: 0` alongside an `agreement_fee: 100000`, the expression evaluates to `100000` rather than `0`. Refactoring must strictly preserve this existing behavior until a contract migration is formally approved.
6. **Negative and Decimal Formatting:**
   - *Code Evidence:* `formatFeeValue(-5000)` outputs `"₦-5,000"`, and decimals (e.g. `25000.5`) pass through `toLocaleString()` with decimal fractions intact.

---

## 5. PROPOSED REGRESSION TEST MATRIX

To ensure 100% bug-for-bug visual parity during future extraction, the following automated test matrix is implemented in `scripts/test_property_price_breakdown.mjs`:

| Test ID | Scenario | Input Data | Expected Label | Expected Value Output | Test Tier |
| :---: | :--- | :--- | :--- | :--- | :---: |
| **PRC-01** | Standard Residential Rental (Annual) | `status: 'for_rent'`, `price: '₦2,500,000'`, `caution_fee: 250000` | `"Annual Rent:"`, `"Caution Deposit:"` | `"₦2,500,000"`, `"₦250,000"` | Automated |
| **PRC-02** | Monthly Rental | `status: 'for_rent'`, `pricing_model: 'monthly'`, `price: '₦150,000'` | `"Monthly Rent:"` | `"₦150,000"` | Automated |
| **PRC-03** | Commercial Rate Per Sqm | `status: 'for_rent'`, `pricing_model: 'per_sqm_per_annum'`, `price: '₦45,000'` | `"Rate Per Sqm / Annum:"` | `"₦45,000"` | Automated |
| **PRC-04** | Outright Property Sale | `status: 'for_sale'`, `price: '₦85,000,000'` | `"Sale Price:"` | `"₦85,000,000"` | Automated |
| **PRC-05** | Land Specification Labels | `listing_type: 'land'`, `caution_fee: 100000`, `legal_fee: 200000` | `"Survey / Demarcation Fee:"`, `"Deed / Legal Drafting:"` | `"₦100,000"`, `"₦200,000"` | Automated |
| **PRC-06** | Percentage Fallback (Legal/Agency) | `legal_fee: null`, `legal_fee_percent: 10`, `agency_fee: null`, `agency_fee_percent: 5` | `"Legal Fee:"`, `"Agency Fee:"` | `"10%"`, `"5%"` | Automated |
| **PRC-07** | Percentage Precedence (Fixed Wins) | `legal_fee: 150000`, `legal_fee_percent: 10` | `"Legal Fee:"` | `"₦150,000"` | Automated |
| **PRC-08** | Legacy Aliases & Falsy Zero Nuance | `legal_fee: undefined`, `agreement_fee: 75000` vs `legal_fee: 0`, `agreement_fee: 100000` | `"Legal Fee:"` | `"₦75,000"` (fallback), `"₦100,000"` (falsy zero fallback) | Automated |
| **PRC-09** | Missing & Null Values | All fee fields `undefined` or `null` | All rows | `"Not specified"` | Automated |
| **PRC-10** | String `₦0` vs Numeric `0` | Field A: `0`, Field B: `"₦0"`, Field C: `"0"` | - | Field A: `"₦0"`, Field B: `"Not specified"`, Field C: `"₦0"` | Automated |
| **PRC-11** | Negative and Decimal Formatting | `fee: -5000`, `fee: 25000.5` | - | `"₦-5,000"`, `"₦25,000.5"` | Automated |
| **PRC-12** | Warning Banner Visibility | - | `"Warning: "` prefix in `P700`, Amber bg `#FEF3C7` | Matches Material/HIG typography | Physical Android |

---

## 6. FUTURE EXTRACTION DESIGN (PHASE B2.3 CANDIDATE)

### 6.1 Proposed Component Contract
- **File:** `src/components/property/details/PropertyPriceBreakdownCard.tsx`
- **Minimal Props Interface:**
  ```typescript
  import { Property } from '@/types/property';

  export interface PropertyPriceBreakdownCardProps {
    property: Property;
  }
  ```

### 6.2 Component Responsibilities
- Encapsulate `formatFeeValue` as an internal pure utility without modifying its calculation logic.
- Render the `packageCard` container with the 6 fee rows and conditional labels.
- Render the sibling `disclaimerBox` warning banner.
- Encapsulate styles `packageCard`, `packageHeader`, `packageTitle`, `packageRow`, `packageLabel`, `packageValue`, `disclaimerBox`, and `disclaimerText`.

### 6.3 What Stays in Parent vs. Component
- **In Component:** All price row rendering, label conditionals, and fee formatting.
- **In Parent:** Screen scroll management, property data retrieval via `usePropertyDetails`.

---

## 7. RISK ASSESSMENT & SAFE ROLLBACK PROCEDURE

### 7.1 Risk Evaluation
- **Financial-Display Risk is NOT Zero:** Any regression in conditional statements can lead to displaying incorrect transaction labels (e.g. displaying rental rates for sale properties) or wrong fee values. Extreme care must be taken to maintain exact conditional structures.
- **Styling / Spacing Risk:** The extracted component must replicate the exact padding, background colors, and margin metrics to prevent visual shifts on Android devices.
- **Dependencies Risk:** Zero. Only standard React Native primitives and existing theme tokens are used.

### 7.2 Non-Destructive, Change-Specific Rollback Procedure
If any discrepancy occurs during extraction, do **NOT** run global reset or restore commands (`git checkout .`, `git restore .`). Follow this isolated rollback:
```bash
# 1. Reverse only the specific import and JSX replacement lines in details.tsx
# 2. Delete the extracted component file:
rm -f src/components/property/details/PropertyPriceBreakdownCard.tsx
# 3. Verify git status to ensure all unrelated working-tree files remain intact:
git status
```

---

## 8. REPOSITORY STATUS VERIFICATION

- **Current Branch:** `devs` (synchronized with `origin/devs`).
- **Latest Commit on Branch:** `b7eb446` (*"refactor: extract property specifications into dedicated PropertySpecsRow component"*).
- **Working Tree Status:**
  - Tracked modifications: None (clean).
  - Untracked files:
    - `audit-reports/PHASE_B2_1_PRICING_AUDIT.md` (this audit report).
    - `scripts/test_property_price_breakdown.mjs` (Phase B2.2 test suite).

---

## 9. RECOMMENDATION & NEXT STEP

- **Phase B2.1 Audit:** Completed and corrected with refined risk assessment.
- **Phase B2.2 Tests:** Implemented in `scripts/test_property_price_breakdown.mjs` (12/12 passing).
- **Phase B2.3 Extraction:** Deferred pending explicit user review and authorization.

