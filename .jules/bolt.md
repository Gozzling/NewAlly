## 2025-05-15 - Memoization of Heavy UI Cards
**Learning:** Even when documentation or memory suggests components are memoized, they might not be in the actual source code. Heavy components like `CompCard` and `StatCard` that are rendered in lists (e.g., in `Dashboard.tsx`) cause significant performance degradation during state updates (like typing in a search box) if not wrapped in `React.memo`. Furthermore, `React.memo` is only effective if all props, including event handlers, maintain stable references using `useCallback`.
**Action:** Always verify memoization in the source code for list items. When applying `React.memo`, ensure parent components use `useCallback` for all passed functions.

## 2025-06-15 - (N)$ Array Searches in Nested History Loops
**Learning:** In match history aggregation, helper functions like `canonicalUnitName` and `traitCountsFromUnitNames` are often called inside loops that iterate over dozens of matches. When these helpers use `array.find()` on large rosters (champions, traits), the overall complexity becomes (M \cdot U \cdot (C + T))$, which scales poorly.
**Action:** Always pre-compute lookup Maps for static data rosters at the entry point of aggregation functions and pass them down to helpers. This reduces complexity to (M \cdot U)$ and provides a measurable speedup (~92% in this case).

## 2026-05-28 - Redundant Array Traversals in Player Stats
**Learning:** Aggregation functions that perform multiple $O(N)$ passes over the same dataset (e.g., separate filters for wins, top-4s, and placement extraction) can often be consolidated into a single $O(N)$ loop. More critically, performing a full array filter inside a loop over unique keys (e.g., `matches.filter(m => m.comp === comp && m.placement === 1)`) creates an $O(M \cdot C)$ complexity where $M$ is matches and $C$ is unique compositions.
**Action:** Consolidate multiple passes and nested lookups into a single loop using local counters/accumulators. This simple refactor achieved a ~74% performance improvement in `playerStatsService.ts`.
