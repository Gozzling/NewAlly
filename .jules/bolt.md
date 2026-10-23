## 2025-05-15 - Memoization of Heavy UI Cards
**Learning:** Even when documentation or memory suggests components are memoized, they might not be in the actual source code. Heavy components like `CompCard` and `StatCard` that are rendered in lists (e.g., in `Dashboard.tsx`) cause significant performance degradation during state updates (like typing in a search box) if not wrapped in `React.memo`. Furthermore, `React.memo` is only effective if all props, including event handlers, maintain stable references using `useCallback`.
**Action:** Always verify memoization in the source code for list items. When applying `React.memo`, ensure parent components use `useCallback` for all passed functions.

## 2025-06-15 - (N)$ Array Searches in Nested History Loops
**Learning:** In match history aggregation, helper functions like `canonicalUnitName` and `traitCountsFromUnitNames` are often called inside loops that iterate over dozens of matches. When these helpers use `array.find()` on large rosters (champions, traits), the overall complexity becomes (M \cdot U \cdot (C + T))$, which scales poorly.
**Action:** Always pre-compute lookup Maps for static data rosters at the entry point of aggregation functions and pass them down to helpers. This reduces complexity to (M \cdot U)$ and provides a measurable speedup (~92% in this case).

## 2026-05-21 - Redundant String Normalization in Search Filtering
**Learning:** In interactive search components, the filtering logic often runs on every keystroke. When this logic includes regex-based normalization (`toLowerCase`, `replace`) on every item in a large corpus (e.g., 500+ items), the overhead accumulates quickly. Re-calculating these values for each comparison is a classic (N \cdot K)$ bottleneck where $ is the number of keystrokes.
**Action:** Pre-calculate normalized search keys (`_n`, `_k`) when the corpus is built. This moves the expensive work out of the hot path and reduces filtering time by over 90% (~0.39ms to ~0.03ms per operation).
