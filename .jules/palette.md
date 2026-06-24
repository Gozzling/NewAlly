## 2025-06-24 - Top Bar Accessibility Pattern
**Learning:** Icon-only utility buttons in the top bar (Discord, Notifications, Window Controls) lacked descriptive names for screen readers and tooltips for mouse users. Decorative SVGs were also being announced.
**Action:** Implement both `aria-label` and `title` attributes with identical descriptive values for icon-only buttons to ensure parity between screen readers and mouse tooltips. Add `aria-hidden="true"` to the internal SVGs. Use `aria-haspopup` and `aria-expanded` for togglable menus like Settings.
