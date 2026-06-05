## 2025-05-15 - Improving app-wide accessibility
**Learning:** Icon-only buttons (sidebar, window controls, top bar) and toggleable filters (FilterPill) are common patterns in this app that initially lacked ARIA attributes, making them inaccessible to screen readers.
**Action:** Always include `aria-label` for icon-only buttons, `aria-current="page"` for active navigation tabs, and `aria-pressed` for toggleable filter buttons to ensure a consistent and accessible experience.
