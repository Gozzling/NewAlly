## 2026-06-12 - Icon-only Button Accessibility
**Learning:** Icon-only buttons in the shell (top bar and sidebar) were missing ARIA labels, making them invisible to screen readers despite having tooltips for sighted users.
**Action:** Always provide `aria-label` for icon-only buttons, even if they have hover tooltips, and use `aria-current="page"` for sidebar navigation.
