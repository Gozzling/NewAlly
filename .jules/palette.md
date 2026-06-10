## 2026-06-10 - App shell accessibility and keyboard navigation
**Learning:** Icon-only buttons and interactive elements in the app shell (top bar, sidebar) must have explicit `aria-label` attributes to be accessible to screen readers. Navigation elements should use `aria-current="page"` to indicate the active view. Keyboard shortcuts (like `/` for search) significantly improve power-user UX.
**Action:** Always include accessibility labels for decorative/icon buttons and implement standard keyboard shortcuts for primary interactions like search.

## 2026-06-10 - Visual feedback for async operations
**Learning:** Buttons triggering async operations (like search) should provide clear visual feedback by changing their text (e.g., "Searching...") and disabling themselves to prevent duplicate requests. Inline styles that override pseudo-classes (like `cursor: pointer` on a disabled button) should be avoided in favor of utility classes.
**Action:** Implement loading states and proper cursor feedback for all primary action buttons.
