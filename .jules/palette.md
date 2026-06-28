## 2026-06-28 - Centralized Accessibility for Icon-Only Navigation
**Learning:** Icon-only navigation (sidebar and top bar) requires not just `aria-label` but also state-specific indicators like `aria-current="page"` and `aria-expanded` to be fully accessible. Using `aria-current` on mapped nav tabs provides immediate context for screen reader users on which section is active.
**Action:** Always include `aria-current` for active navigation links and `aria-expanded`/`aria-haspopup` for menu triggers when implementing icon-heavy UIs.
