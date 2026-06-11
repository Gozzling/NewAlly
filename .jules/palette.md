## 2025-05-15 - Improving Accessibility with ARIA Labels and States
**Learning:** Icon-only buttons and search inputs often lack descriptive labels for screen reader users, making complex desktop-like interfaces difficult to navigate.
**Action:** Always provide `aria-label` to icon-only buttons. Use `aria-current="page"` for active navigation elements and `aria-haspopup`/`aria-expanded` for toggleable menus (like settings) to communicate state to assistive technologies.
