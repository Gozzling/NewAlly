## 2025-06-12 - [A11y] Missing attributes on icon-only buttons
**Learning:** Icon-only buttons in the shell (top bar and sidebar) consistently lacked `aria-label`, `aria-current`, and `aria-expanded` attributes, making them inaccessible to screen readers and keyboard users who need state feedback.
**Action:** Always verify that icon-only buttons have descriptive `aria-label` and relevant state attributes like `aria-current` for navigation or `aria-expanded` for dropdowns.
