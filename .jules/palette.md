## 2025-05-15 - Accessible Icon-only Sidebar Navigation
**Learning:** Icon-only navigation buttons in the app shell lack semantic meaning for screen readers. Using `aria-label` from the tab's metadata and `aria-current="page"` for the active route provides necessary context for non-visual users.
**Action:** Always apply `aria-label` and `aria-current` to navigation icons in the sidebar and top bar to ensure the "where am I" and "what does this do" questions are answered.
