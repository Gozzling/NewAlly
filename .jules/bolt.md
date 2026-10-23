## 2025-05-15 - Memoization of Heavy UI Cards
**Learning:** Even when documentation or memory suggests components are memoized, they might not be in the actual source code. Heavy components like `CompCard` and `StatCard` that are rendered in lists (e.g., in `Dashboard.tsx`) cause significant performance degradation during state updates (like typing in a search box) if not wrapped in `React.memo`. Furthermore, `React.memo` is only effective if all props, including event handlers, maintain stable references using `useCallback`.
**Action:** Always verify memoization in the source code for list items. When applying `React.memo`, ensure parent components use `useCallback` for all passed functions.

## 2025-06-15 - (N)$ Array Searches in Nested History Loops
**Learning:** In match history aggregation, helper functions like `canonicalUnitName` and `traitCountsFromUnitNames` are often called inside loops that iterate over dozens of matches. When these helpers use `array.find()` on large rosters (champions, traits), the overall complexity becomes (M \cdot U \cdot (C + T))$, which scales poorly.
**Action:** Always pre-compute lookup Maps for static data rosters at the entry point of aggregation functions and pass them down to helpers. This reduces complexity to (M \cdot U)$ and provides a measurable speedup (~92% in this case).

## 2025-07-15 - Redundant Service Object Reconstruction
**Learning:** Functions that provide "fallback" or "static" data (like `getFallbackSetData`) can become silent bottlenecks if they perform enrichment or object reconstruction on every call. In this codebase, `getFallbackSetData` was re-running `enrichChampionIcons` (which performs HUD heuristic regex/normalization) every time it was accessed by basic utilities like `resolveCanonicalUnitName`.
**Action:** Memoize results of data-fetching services that involve any level of processing or enrichment, even if the source data is a static JSON file.

## 2025-07-15 - Circular Dependency Performance Tax
**Learning:** Circular dependencies between utilities (`unitDisplay.ts`) and services (`cdnDataService.ts`) often force utilities to call high-level service methods that do more work than necessary. By breaking the cycle and having the utility read the raw data source (e.g., `fallback-seed.json`) directly, we can implement lean, targeted optimizations like $O(1)$ Map lookups without inheriting the service's enrichment overhead.
**Action:** Keep core utilities "pure" and independent of the service layer to allow for high-performance, low-level data access.
