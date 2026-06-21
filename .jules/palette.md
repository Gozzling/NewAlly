
## 2025-05-14 - Standardizing Accessibility in DesktopApp Shell
**Learning:** Icon-only buttons in the main dashboard shell (sidebar and top bar) were missing ARIA labels and had decorative SVGs visible to screen readers. Multiple search inputs (in-game vs global) required unique labels to avoid context confusion.
**Action:** Always implement 'aria-label' and 'title' for global utility buttons for parity. Use 'aria-hidden="true"' on all decorative SVGs. Ensure multiple search inputs have distinct labels (e.g., 'Search summoners' vs 'Search items, units, and traits').
