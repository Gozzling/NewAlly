## 2025-05-15 - [Title Bar Accessibility]
**Learning:** Icon-only buttons in the title bar (window controls, utility links) lack both screen reader context and native tooltips. For Overwolf apps, where standard title bars are often replaced, this is a significant UX gap.
**Action:** Implement both 'aria-label' and 'title' with identical descriptive values for all top-bar action buttons.

## 2025-05-15 - [Settings Label Collision]
**Learning:** When multiple 'Settings' triggers exist (e.g., a top-bar menu and a sidebar tab), using identical 'Settings' aria-labels causes ambiguity for screen readers and strict-mode failures in automated testing (Playwright).
**Action:** Use specific labels like 'Settings Menu' for the top-bar dropdown and 'Settings' for the primary navigation tab to provide clear context and unique targeting.
