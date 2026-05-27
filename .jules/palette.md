## 2025-05-27 - Accessible Loading States & Icon Button Clarity
**Learning:** Found a pattern of icon-only buttons in the main shell (sidebar, window controls) lacking ARIA labels, making them inaccessible to screen readers despite having hover tooltips. Also, async actions like searching lacked inline loading states, causing potential layout shift or user confusion.
**Action:** Always pair `aria-label` with icon-only buttons even if they have tooltips. Use `AllySpinner` with descriptive loading text (e.g., "Searching...") inside buttons to provide immediate feedback for async operations.
