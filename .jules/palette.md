## 2025-05-14 - Dashboard Shell Accessibility and Tooltips
**Learning:** Icon-only buttons in the main dashboard shell lacked descriptive labels for screen readers and tooltips for mouse users. Decorative SVGs were also being announced, causing redundancy.
**Action:** Always implement 'aria-label' and 'title' for global utility buttons. Use 'aria-current="page"' for active sidebar tabs and 'aria-hidden="true"' for SVGs inside labeled buttons.
