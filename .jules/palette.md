## 2025-05-15 - Desktop Shell Accessibility and Micro-UX Parity

**Learning:** When implementing accessibility for icon-only buttons in the desktop shell, providing both `aria-label` (for screen readers) and the native `title` attribute (for mouse tooltips) ensures micro-UX parity across input methods. However, the `title` attribute should be omitted if a custom UI tooltip is already implemented to avoid "double tooltips".

**Action:** Always check for existing custom tooltip components before adding the `title` attribute. For dynamic icon injection (e.g., mapping over navigation definitions), use `React.cloneElement` wrapped in `React.isValidElement` to safely inject `aria-hidden="true"` into SVGs.
