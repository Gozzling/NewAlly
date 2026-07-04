## 2025-05-15 - [Dashboard Accessibility]
**Learning:** In `DesktopApp.tsx`, multiple entry points for 'Settings' (top bar menu vs. sidebar tab) require unique `aria-label` values to avoid accessibility name collisions and ensure precise targeting in automated tests.
**Action:** Use distinct labels like 'Settings Menu' and 'Settings' for redundant UI controls, and ensure icon-only buttons always have 'title' attributes for native tooltips unless a custom UI tooltip is already present.
