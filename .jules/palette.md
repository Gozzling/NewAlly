## 2025-06-02 - Desktop Shell Accessibility & Feedback

**Learning:** Icon-only buttons in the application shell (sidebar, top bar, window controls) require descriptive `aria-label` attributes for screen reader support. Navigation elements should utilize `aria-current="page"` to programmatically identify the active view, and toggles like settings should maintain `aria-expanded` state.

**Action:** Always audit icon-only buttons for missing ARIA labels and ensure navigation state is communicated via standard ARIA attributes. Apply `disabled:cursor-not-allowed` to loading buttons to ensure consistent interaction feedback.
