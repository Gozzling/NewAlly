## 2025-05-15 - Memoization of Heavy UI Cards
**Learning:** Even when documentation or memory suggests components are memoized, they might not be in the actual source code. Heavy components like `CompCard` and `StatCard` that are rendered in lists (e.g., in `Dashboard.tsx`) cause significant performance degradation during state updates (like typing in a search box) if not wrapped in `React.memo`. Furthermore, `React.memo` is only effective if all props, including event handlers, maintain stable references using `useCallback`.
**Action:** Always verify memoization in the source code for list items. When applying `React.memo`, ensure parent components use `useCallback` for all passed functions.

## 2025-06-15 - (N)$ Array Searches in Nested History Loops
**Learning:** In match history aggregation, helper functions like `canonicalUnitName` and `traitCountsFromUnitNames` are often called inside loops that iterate over dozens of matches. When these helpers use `array.find()` on large rosters (champions, traits), the overall complexity becomes (M \cdot U \cdot (C + T))$, which scales poorly.
**Action:** Always pre-compute lookup Maps for static data rosters at the entry point of aggregation functions and pass them down to helpers. This reduces complexity to (M \cdot U)$ and provides a measurable speedup (~92% in this case).

## 2026-06-09 - App-wide Re-renders from Animation Hooks
**Learning:** React hooks that update state on a fast timer (like typewriter or blink animations) should be localized to the smallest possible component. Calling such hooks in top-level page components (e.g., Guide pages or App shells) triggers React reconciliation for the entire tree every few milliseconds, even when the UI is mostly static. In this codebase, `useTypewriterPlaceholder` was causing ~12 re-renders per second of complex guide lists.
**Action:** Always internalize animation state within the specific UI component (like `SearchInputWithSuggestions`) instead of passing animated strings down from parents.
