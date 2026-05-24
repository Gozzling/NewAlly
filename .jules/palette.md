## 2025-05-14 - [Shell Accessibility]
**Learning:** Icon-only buttons in complex desktop shells often lack text alternatives, making them invisible to screen readers despite having visual tooltips or hover states. Visual "active" states (like background color changes) are not sufficient for non-visual users.
**Action:** Always audit the main shell navigation, window controls, and global utility icons (Settings, Profile) for `aria-label` and `aria-current` state indicators to ensure screen reader users can navigate and understand their location.
