
## 2025-06-07 - Accessibility Parity for Icon-Only Buttons
**Learning:** Icon-only utility buttons in the top-bar (Discord, Notifications, Settings) often lack descriptive labels, making them inaccessible to screen readers and lacking tooltips for mouse users. Implementing both 'aria-label' and 'title' with identical values ensures parity between visual and non-visual assistive contexts.
**Action:** Always pair 'aria-label' with 'title' for global icon-only actions unless a custom tooltip component is already in use.
