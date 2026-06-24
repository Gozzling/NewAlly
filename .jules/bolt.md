## 2025-05-15 - Memoization of Heavy UI Cards
**Learning:** Even when documentation or memory suggests components are memoized, they might not be in the actual source code. Heavy components like `CompCard` and `StatCard` that are rendered in lists (e.g., in `Dashboard.tsx`) cause significant performance degradation during state updates (like typing in a search box) if not wrapped in `React.memo`. Furthermore, `React.memo` is only effective if all props, including event handlers, maintain stable references using `useCallback`.
**Action:** Always verify memoization in the source code for list items. When applying `React.memo`, ensure parent components use `useCallback` for all passed functions.

## 2025-06-15 - (N)$ Array Searches in Nested History Loops
**Learning:** In match history aggregation, helper functions like `canonicalUnitName` and `traitCountsFromUnitNames` are often called inside loops that iterate over dozens of matches. When these helpers use `array.find()` on large rosters (champions, traits), the overall complexity becomes (M \cdot U \cdot (C + T))$, which scales poorly.
**Action:** Always pre-compute lookup Maps for static data rosters at the entry point of aggregation functions and pass them down to helpers. This reduces complexity to (M \cdot U)$ and provides a measurable speedup (~92% in this case).

## 2025-06-25 - Redundant Array Passes in Stats Calculation
**Learning:** Functions that aggregate multiple metrics (like `calculatePlayerStats`) often grow to include multiple `.map`, `.filter`, and `.reduce` calls over the same dataset. This can also lead to accidental $O(N^2)$ or $O(M \cdot C)$ complexity if a filter is nested inside a loop over unique categories. Consolidating these into a single `for...of` loop with manual accumulation significantly reduces execution time.
**Action:** When calculating more than two derived metrics from a list, consolidate into a single pass `for` loop to minimize iteration overhead and avoid nested complexity. Measured ~60% improvement (~3.18ms to ~1.25ms for 1000 items).
