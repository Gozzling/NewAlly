## 2025-05-31 - [Shell Accessibility & Interaction Feedback]
**Learning:** Icon-only buttons without labels or state indicators (like `aria-expanded`) create a "silent" UI for screen readers. Adding `aria-current="page"` to sidebar navigation provides essential context about the user's location within the app hierarchy.
**Action:** Always include `aria-label` for icon-only buttons and use `aria-current` for navigation state. Use loading spinners with descriptive labels (e.g., "Searching...") to provide immediate visual and semantic feedback for async actions.
