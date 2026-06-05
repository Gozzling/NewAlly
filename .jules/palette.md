## 2025-05-15 - Icon-only Button Accessibility
**Learning:** Icon-only buttons (like window controls and top-bar utilities) require both `aria-label` for screen readers and `title` for mouse tooltips to ensure accessibility parity. Decorative SVGs inside these buttons must be hidden with `aria-hidden="true"`.
**Action:** Always implement the `aria-label` + `title` + `aria-hidden` trio for icon-only interactive elements.

## 2025-05-15 - Search Input Accessibility
**Learning:** Global search inputs should have descriptive `aria-label` values (e.g., "Search items, units, and traits") even if they have placeholders, as placeholders are not reliable accessible names. Clear buttons within search inputs should also have `title` attributes for tooltips.
**Action:** Ensure all `SearchInputWithSuggestions` instances have explicit `aria-label` and their internal clear buttons have `title`.
