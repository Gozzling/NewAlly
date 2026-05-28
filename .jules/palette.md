## 2025-05-14 - Loading States for Async Actions
**Learning:** For asynchronous operations like searching, providing both visual (spinner) and textual (label change) feedback directly on the trigger element (button) improves user confidence and prevents redundant clicks.
**Action:** Always include a loading state in buttons for async actions, using `disabled` to prevent concurrent requests and `AllySpinner` for visual feedback.

## 2025-05-14 - Shell Accessibility in Icon-Heavy Apps
**Learning:** In apps with icon-only navigation, `aria-label` is critical for screen reader users to understand the destination of each button. Additionally, `aria-current="page"` helps orient users within the navigation structure.
**Action:** Enforce `aria-label` on all icon-only buttons and ensure the active route is marked with `aria-current="page"` in the sidebar.
