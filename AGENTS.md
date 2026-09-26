# AGENT INSTRUCTIONS (READ CAREFULLY)

**Version:** 2.0  
**Focus:** High-Performance Mobile Apps  
**Core Stack:** React Native, Expo, TypeScript, Native Wind

## 1. STACK & TOOLS

- **Framework:** Expo (Managed Workflow)
- **Language:** TypeScript ( Strict mode, NO 'any' type unless absolutely necessary)
- **Styling:** Native Wind (Design System)
- **State Management:** Redux Toolkit + Redux Persist (Persist ONLY auth + theme)
- **Routing:** TanStack Navigation (v7)
- **Modals:** Native Stack Modals (Keep UX native)
- **Data Fetching:** TanStack Query (React Query)
- **Offline Support:** Expo SQLite (with migrations)
- **Code Quality:** ESLint + Prettier (Ensure strict formatting)
- **UI Library:** Paper (Strictly for core components like Buttons, Inputs)

## 2. ARCHITECTURE PATTERNS

### Folder Structure (Flat-First, Atomic Components)

```
/src
├── api/          # API hooks and types
├── assets/       # Images, fonts, vectors
├── components/   # Reusable UI components (Grouped by feature)
│   ├── common/   # Generic buttons, inputs, cards
│   └── features/ # Feature-specific components
├── config/       # Constants, env, API config
├── hooks/        # Custom hooks (fetch*, use*)
├── navigation/   # Navigation stacks and routes
├── stores/       # Redux slices
├── services/     # Third-party integrations
├── screens/      # Full-screen views
├── utils/        # Helpers, formatters
└── types/        # Global TypeScript interfaces
```

### Styling & Design System (Native Wind Rules)

**ALWAYS use Native Wind.**

- **Base Typography:** `text-base`, `font-normal`, `tracking-tight`
- **Colors:** Use theme variables (e.g., `text-primary`, `bg-secondary`)
- **Shadows:** Use `shadow-elevation-*` classes
- **Margins:** Use multiples of 4 (`m-4`, `mb-2`)

**When NOT to use Native Wind:**

- Very specific/custom animations or layout structures that Native Wind doesn't cover.
- You MUST justify this with a comment explaining why Native Wind wasn't sufficient.

**Paper Library Rules:**

- **USE:** For standard form inputs (`<TextInputMode />`), buttons (`<ButtonMode />`), and basic UI elements.
- **NEVER:** Don't wrap Paper components in complex custom containers if a Native Wind solution exists.
- **Customization:** If a Paper component looks wrong, style it with Native Wind classes, do NOT fork the Paper component.

### State Management

- **Redux:** Use for:
  - Auth tokens & user profile
  - Theme preference
- **TanStack Query:** Use for:
  - API data caching
  - Mutation handling
  - Query invalidation

### Navigation

- Use **Native Stack Modals** for:
  - Detail views
  - Filters
  - Forms
- Keep screens "flat" where possible, but use modals for better UX.

### TypeScript Rules

- **Strict Mode:** Always enabled.
- **No 'any'**: Only use 'any' when dealing with API responses from un-typed external sources (and even then, cast immediately to a defined interface).
- **Interfaces:** Define interfaces for all API responses and complex component props.

## 3. CODING STANDARDS

- **Brevity:** Keep functions short and focused.
- **Naming:** Use `camelCase` for variables, `PascalCase` for components, `kebab-case` for file names.
- **Memoization:** Use `React.memo`, `useCallback`, and `useMemo` aggressively to prevent unnecessary re-renders in list items and complex components.
- **Performance:**
  - Use `FlatList` or `SectionList` for long lists.
  - Use `optimizeMemo` for heavy calculations.
  - Ensure `keyExtractor` is stable in lists.

### Error Handling

- **API Errors:** Always catch errors in `TanStack Query`.
- **User Feedback:** Always show a `Toast` or `Snackbar` for network errors.
- **UI Errors:** Use error boundaries if necessary.

## 4. ANIMATIONS & EFFECTS

- Use **React Native Reanimated** for all non-trivial animations.
- Use **Layout Animations** for transitions between screens/modals.
- **Never block the UI thread** with heavy calculations inside an animation loop.

## 5. THEME & BRANDING

- **Theme:** Native Wind Theme.
- **Colors:**
  - Primary: `#5856D6` (Purple)
  - Secondary: `#171717` (Dark)
  - Accent: `#00D68F` (Green)
- **Fonts:** System fonts (`font-sans`). Do NOT load custom fonts unless explicitly requested.

## 6. SECURITY

- **Storage:** Use `Expo SecureStore` for sensitive tokens.
- **Data:** Encrypt sensitive data stored in SQLite.
- **API:** Use HTTPS, implement proper authentication headers.

## 7. CHANGELOG

- Keep `CHANGELOG.md` updated with every feature or bug fix.
- Use Conventional Commits format.
