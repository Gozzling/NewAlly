## 2026-06-18 - [Top Bar Accessibility]
**Learning:** Icon-only buttons in the top bar (Discord, Notifications, Window Controls) lacked descriptive accessible names and tooltips, which is a common accessibility anti-pattern in desktop shells.
**Action:** Always implement both 'aria-label' and 'title' attributes with identical descriptive values for icon-only buttons to ensure screen reader parity and native tooltips, while also adding 'aria-hidden="true"' to internal SVGs.
