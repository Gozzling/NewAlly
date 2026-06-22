## 2026-06-22 - [Dashboard Accessibility]
**Learning:** Icon-only buttons and navigation elements in a desktop dashboard environment require strict ARIA parity (aria-label + title) for mixed input modes (mouse + screen reader). Implementing `role="navigation"` and `aria-current="page"` significantly improves keyboard focus flow and screen reader orientation in SPA layouts.
**Action:** Always implement `aria-label`, `title`, and `aria-hidden` (for SVGs) on icon-only interactive elements. Use `React.cloneElement` to safely inject accessibility props into dynamic data-driven icon components.
