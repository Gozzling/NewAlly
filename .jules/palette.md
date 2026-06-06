## 2025-05-15 - Synchronizing UX across split implementations
**Learning:** In projects where components are duplicated or split between standalone pages and embedded shell definitions (like `InGamePage`), UX and accessibility enhancements must be applied to both locations to ensure a consistent user experience regardless of entry point.
**Action:** When modifying a feature that has both a standalone page and an embedded version, always grep for the component name or key logic to identify and update all occurrences.
