## MANDATORY CORRECTIONS PLAN

The following findings must be explicitly addressed in the architecture plan before their implementation is approved:

- **REF-01:** Do not delete wallet modals based on grep results alone. Verify all direct and indirect consumers, exports, tests, and feature flows.
- **REF-02/03:** Introduce shared `ScreenHeader` and `EmptyState` components incrementally, starting with only two selected screens.
- **REF-04:** Do not replace every raw `TouchableOpacity` or `TextInput`. Preserve specialized interactions and only adopt shared components where behavior is equivalent.
- **REF-06:** Treat chat decomposition as high-risk. Preserve WebSocket delivery, optimistic messages, retries, reconciliation, and existing messaging behavior.
- **REF-13:** Do not remove `propertiesSlice` immediately. Map every consumer and migrate incrementally to an appropriate RTK Query source before considering removal.
- **REF-14:** Do not combine all 66 listing-form state variables into one reducer automatically. Identify cohesive state groups and justify each reducer.
- **REF-15/16:** Apply memoization and TypeScript hardening incrementally. Do not claim performance improvements without measurements or change hundreds of types in a single pass.

For every item, document the evidence, risks, dependencies, and testing requirements. Do not treat these as authorization to implement them.

**Only the previously defined two-screen Phase A pilot is authorized. All other refactoring work requires my explicit approval.**