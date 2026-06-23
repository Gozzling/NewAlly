## 2026-06-23 - [Accessibility of Shell Navigation]
**Learning:** For hybrid interfaces (Desktop/Web) like Overwolf apps, icon-only buttons require both `aria-label` for screen readers and `title` for mouse users to provide parity in experience. However, native `title` should be avoided if a custom UI tooltip is already implemented (e.g., in the sidebar) to prevent 'double tooltips'.
**Action:** Always verify if a custom tooltip exists before adding a `title` attribute. Use `React.cloneElement` to programmatically inject `aria-hidden` into dynamic icon sets.
