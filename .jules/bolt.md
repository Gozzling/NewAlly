## 2025-05-15 - Memoization of Heavy UI Cards
**Learning:** Even when documentation or memory suggests components are memoized, they might not be in the actual source code. Heavy components like `CompCard` and `StatCard` that are rendered in lists (e.g., in `Dashboard.tsx`) cause significant performance degradation during state updates (like typing in a search box) if not wrapped in `React.memo`. Furthermore, `React.memo` is only effective if all props, including event handlers, maintain stable references using `useCallback`.
**Action:** Always verify memoization in the source code for list items. When applying `React.memo`, ensure parent components use `useCallback` for all passed functions.

## 2025-06-15 - (N)$ Array Searches in Nested History Loops
**Learning:** In match history aggregation, helper functions like `canonicalUnitName` and `traitCountsFromUnitNames` are often called inside loops that iterate over dozens of matches. When these helpers use `array.find()` on large rosters (champions, traits), the overall complexity becomes (M \cdot U \cdot (C + T))$, which scales poorly.
**Action:** Always pre-compute lookup Maps for static data rosters at the entry point of aggregation functions and pass them down to helpers. This reduces complexity to (M \cdot U)$ and provides a measurable speedup (~92% in this case).

## 2025-07-20 - Consolidated Pass for Stat Aggregation
**Learning:** Aggregating player statistics across hundreds of matches often involves multiple passes (e.g., `filter` for top-4, `reduce` for averages, and nested loops for comp win rates). This results in redundant iterations and $O(M \cdot C)$ complexity where $M$ is matches and $C$ is unique compositions. Consolidating these into a single $O(N)$ loop where all counters and maps are updated simultaneously can yield significant performance gains.
**Action:** Identify functions performing multiple `filter`/`map`/`reduce` operations on the same large array and consolidate them into a single `for...of` loop with manual accumulation. This reduced execution time by ~62% in `playerStatsService.ts`.
