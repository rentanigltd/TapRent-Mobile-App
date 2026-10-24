# RENTA MOBILE — ARCHITECTURE PLAN REVIEW & CONTROLLED PHASE A PILOT

I have reviewed your architecture audit and refactoring plan.

The overall direction is accepted, but the full implementation roadmap is NOT approved for execution.

You are authorized to perform only a limited Phase A pilot under the conditions below.

## 1. CORRECT THE PLAN FIRST

Before implementation:

- Remove unsupported claims of zero regression risk.
- Revalidate the proposed shared components against all existing alternatives.
- Do not classify components as unused based on grep alone.
- Verify imports, barrel exports, indirect references, tests, and actual feature usage.
- Distinguish observed code facts from inferred runtime risks.
- Treat estimated line-count reductions and performance gains as estimates, not measured results.
- Preserve all current functionality and existing design.

Do not delete wallet components during this pilot.

## 2. PHASE A PILOT — SHARED COMPONENT REUSE

Select:

- One existing screen with a repeated custom header.
- One existing screen with a repeated empty-state UI.

First verify that equivalent reusable components do not already exist.

Then:

1. Create or extend a reusable `ScreenHeader` only if justified.
2. Create or extend a reusable `EmptyState` only if justified.
3. Replace the corresponding inline implementations in the two selected screens.
4. Preserve the exact existing visual appearance, navigation, spacing, accessibility, and behavior.
5. Avoid introducing unnecessary props or abstractions.
6. Do not modify additional screens.

Do not replace all `TouchableOpacity` or `TextInput` instances globally.

## 3. CUSTOM HOOKS AND REDUCERS

Do not extract custom hooks or migrate state to `useReducer` during this pilot.

Those changes require separate approval after the shared-component pilot has been reviewed.

In subsequent phases:
- Create hooks only when they meaningfully separate logic from presentation.
- Reuse existing hooks where possible.
- Use `useReducer` for cohesive, interdependent state transitions.
- Use `useMemo`, `useCallback`, and `React.memo` only when technically justified.
- Do not rewrite existing working functionality.

## 4. REGRESSION PROTECTION

Before editing, record the existing behavior of the selected screens.

After editing:

- Run TypeScript checks.
- Run targeted ESLint.
- Run relevant existing tests.
- Verify navigation and rendering.
- Compare the UI and behavior before and after.
- Report anything that could not be tested on a running app.

Do not claim physical Android verification unless it actually occurred.

## 5. REPORTING

Return:

- The two selected screens and why they were chosen.
- Existing components inspected before creating new ones.
- Exact files added or modified.
- Before/after component structure.
- Any duplicated JSX removed.
- Test commands and results.
- Known regression risks.
- `git diff --check`.
- `git diff --stat`.
- Final Git status, including branch and ahead/behind information.

Do not modify the architecture audit to claim implementation success before verification.

## 6. STRICT RESTRICTIONS

- Do not touch chat, authentication, wallet, billing, property editing, or API integration logic.
- Do not delete existing components.
- Do not redesign screens.
- Do not introduce dependencies.
- Do not implement Phase B, C, D, or E.
- Do not commit.
- Do not push.
- Do not deploy.
- Do not build an APK.

Stop after the two-screen pilot and wait for my review before proceeding.