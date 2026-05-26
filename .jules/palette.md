## 2025-05-15 - [Accessibility & Tooltip Parity]
**Learning:** Icon-only buttons for critical actions (window controls, global links) require both `aria-label` for screen readers and `title` for mouse tooltips to ensure equitable information access. Decorative SVGs within these buttons should be explicitly hidden via `aria-hidden="true"`.
**Action:** Always pair `aria-label` and `title` for icon-only buttons.

## 2025-05-15 - [Unique ARIA Labels for Repeated UI Patterns]
**Learning:** When the same semantic feature (e.g., 'Settings') appears in multiple UI regions (top bar and sidebar), unique `aria-label` values (e.g., 'Settings Menu' vs 'Settings') are necessary to distinguish entry points for assistive technology and prevent strict-mode automated testing failures.
**Action:** Audit for duplicate accessibility names when common features appear in different global navigation regions.
