## 2025-05-15 - Sidebar Filter Standardization
**Learning:** Found inconsistent sidebar filter implementations using hardcoded hex colors and custom buttons instead of design tokens. The app has a `SectionHeader` (variant="sidebar") and `FilterPill` component designed specifically for this purpose.
**Action:** Always use `SectionHeader` and `FilterPill` for sidebar filters to ensure visual consistency and accessibility (aria-pressed/aria-label).

## 2025-05-15 - Icon-only Button Accessibility
**Learning:** Multiple icon-only buttons in the `CompCard` and main navigation sidebar relied solely on `title` attributes, which are not sufficient for screen readers.
**Action:** Always provide an `aria-label` that matches or improves upon the `title` attribute for all icon-only buttons.
