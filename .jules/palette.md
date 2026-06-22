## 2026-06-12 - Icon-only Button Accessibility
**Learning:** Icon-only buttons in the sidebar and top bar were missing `aria-label` attributes. Sibling `div` elements used as tooltips are only visible on hover and are not correctly associated with the buttons for screen readers.
**Action:** Always include explicit `aria-label` on icon-only buttons. For dropdown triggers, also use `aria-haspopup="true"` and `aria-expanded` to communicate state.
