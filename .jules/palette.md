## 2026-06-15 - Top Bar Accessibility Polish
**Learning:** Icon-only buttons in the application shell (header/sidebar) often lack `aria-label` and `title` attributes, making them inaccessible to screen readers and providing no visual tooltips for mouse users. Additionally, decorative SVGs should be hidden from assistive technologies.
**Action:** Always add descriptive `aria-label` and matching `title` attributes to icon-only buttons. Use `aria-hidden="true"` on internal SVGs. For dropdown triggers, include `aria-haspopup` and `aria-expanded`.
