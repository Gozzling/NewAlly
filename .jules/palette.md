## 2026-06-13 - Targeted Accessibility for Desktop Layouts
**Learning:** In icon-heavy desktop shells (like Overwolf apps), adding descriptive `aria-label` and state indicators (`aria-current`, `aria-expanded`) provides immediate accessibility wins without visual impact. Specifically, search inputs with animated placeholders should have a static `aria-label` to provide consistent labeling for screen readers when the placeholder is in flux.
**Action:** Always perform a sweep of icon-only buttons for ARIA labels and ensure navigation menus use `aria-current` to indicate the active page.
