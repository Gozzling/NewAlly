## 2025-05-15 - Memoization of Heavy UI Cards
**Learning:** Even when documentation or memory suggests components are memoized, they might not be in the actual source code. Heavy components like `CompCard` and `StatCard` that are rendered in lists (e.g., in `Dashboard.tsx`) cause significant performance degradation during state updates (like typing in a search box) if not wrapped in `React.memo`. Furthermore, `React.memo` is only effective if all props, including event handlers, maintain stable references using `useCallback`.
**Action:** Always verify memoization in the source code for list items. When applying `React.memo`, ensure parent components use `useCallback` for all passed functions.

## 2025-06-15 - (N)$ Array Searches in Nested History Loops
**Learning:** In match history aggregation, helper functions like `canonicalUnitName` and `traitCountsFromUnitNames` are often called inside loops that iterate over dozens of matches. When these helpers use `array.find()` on large rosters (champions, traits), the overall complexity becomes (M \cdot U \cdot (C + T))$, which scales poorly.
**Action:** Always pre-compute lookup Maps for static data rosters at the entry point of aggregation functions and pass them down to helpers. This reduces complexity to (M \cdot U)$ and provides a measurable speedup (~92% in this case).

## 2026-06-25 - Single-Pass Aggregation for Match Statistics
**Learning:** Consolidating multiple O(N) array passes (filter, map, reduce) into a single `for` loop and tracking sub-metrics (like wins per composition) within that same loop eliminates nested O(N) operations. This reduced execution time for 1,000 matches by ~55% (1.7ms to 0.75ms). Pre-allocating arrays with `new Array(count)` also avoids re-allocation overhead for large datasets.
**Action:** When aggregating complex statistics from a flat list, prioritize a single-pass loop with intermediate accumulator objects over chaining multiple higher-order array functions.
