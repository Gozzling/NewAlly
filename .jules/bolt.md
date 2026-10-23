## 2025-05-15 - Memoization of Heavy UI Cards
**Learning:** Even when documentation or memory suggests components are memoized, they might not be in the actual source code. Heavy components like `CompCard` and `StatCard` that are rendered in lists (e.g., in `Dashboard.tsx`) cause significant performance degradation during state updates (like typing in a search box) if not wrapped in `React.memo`. Furthermore, `React.memo` is only effective if all props, including event handlers, maintain stable references using `useCallback`.
**Action:** Always verify memoization in the source code for list items. When applying `React.memo`, ensure parent components use `useCallback` for all passed functions.

## 2025-06-15 - (N)$ Array Searches in Nested History Loops
**Learning:** In match history aggregation, helper functions like `canonicalUnitName` and `traitCountsFromUnitNames` are often called inside loops that iterate over dozens of matches. When these helpers use `array.find()` on large rosters (champions, traits), the overall complexity becomes (M \cdot U \cdot (C + T))$, which scales poorly.
**Action:** Always pre-compute lookup Maps for static data rosters at the entry point of aggregation functions and pass them down to helpers. This reduces complexity to (M \cdot U)$ and provides a measurable speedup (~92% in this case).

## 2025-05-20 - Redundant String Normalization in Search Loops
**Learning:** In search components that filter a large corpus (e.g., units, items, traits) on every keystroke, performing `toLowerCase()` and regex-based punctuation stripping inside the `.filter()` loop is a significant performance bottleneck. For a corpus of ~500 items, this results in thousands of redundant operations per keystroke.
**Action:** Pre-calculate normalized labels (`_n`) and alphanumeric match keys (`_k`) during the initial corpus construction phase. Update search filtering logic to prioritize these cached values, reducing search complexity from (N \cdot S)$ to (N)$ string comparisons, where $ is the cost of normalization.
