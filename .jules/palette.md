## 2025-05-15 - [Accessibility & Tooltip Parity for Icon-Only Buttons]
**Learning:** Icon-only buttons without labels are inaccessible. Using both `aria-label` (for screen readers) and `title` (for native tooltips) ensures parity across input methods. For dynamic icons (e.g., in a map loop), `React.cloneElement` is an efficient way to inject `aria-hidden="true"` into SVGs to prevent redundant announcements.

**Action:** Always provide unique `aria-label` and matching `title` for utility buttons. Use `aria-current="page"` for active navigation items and `aria-hidden` for decorative icons. Avoid `title` if a custom tooltip implementation already exists to prevent "double tooltips".
