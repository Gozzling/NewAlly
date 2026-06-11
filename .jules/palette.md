## 2026-06-11 - [Accessibility] Button Attribute Parity and Collision Avoidance
**Learning:** For icon-only utility buttons (e.g., header actions), using both `aria-label` and `title` with identical values ensures accessibility for screen readers and tooltips for mouse users. However, when multiple entry points exist for the same logical destination (e.g., 'Settings' in both the Top Bar and Sidebar), using unique labels like 'Settings Menu' vs 'Settings' prevents accessibility name collisions and satisfies strict automation tests.
**Action:** Always implement unique, descriptive labels for duplicate entry points and maintain parity between label and title for icon-only actions.

## 2026-06-11 - [UX] Preventing Double Tooltips
**Learning:** If a component already uses a custom visual tooltip implementation (like the sidebar navigation in this app), the native 'title' attribute should be omitted to avoid 'double tooltips' (native + custom) which clutter the UX for mouse users.
**Action:** Audit for existing tooltip systems before applying the 'title' attribute to icon buttons.
