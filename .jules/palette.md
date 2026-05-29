## 2025-05-15 - Improving Accessibility and Search UX

**Learning:** Navigation sidebars with icon-only buttons are inaccessible to screen readers without explicit `aria-label` and `aria-current` attributes. Additionally, providing visual feedback and disabling buttons during async operations (like searching for a live game) prevents redundant requests and improves perceived performance.

**Action:** Always include `aria-label` on icon-only buttons and `aria-pressed` or `aria-current` to communicate state. Use loading states (spinners + text) for async buttons to provide immediate feedback.
