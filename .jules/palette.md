## 2025-05-14 - Redundant Component Implementations
**Learning:** The application contains duplicated component logic (e.g., `InGamePage`) between standalone pages and the main `DesktopApp.tsx` shell. UX improvements must be applied to both or centralized to ensure consistency.
**Action:** Always check both `src/pages/` and `src/windows/` for duplicated view logic when applying UI enhancements.
