## 2025-05-22 - [Accessibility Name Collisions]
**Learning:** Having multiple interactive elements with the same `aria-label` (e.g., 'Settings' in both Top Bar and Sidebar) creates ambiguity for screen reader users and can cause strict mode violations in automated testing tools like Playwright.
**Action:** Use distinct labels like 'Settings Menu' for dropdown triggers and 'Settings' for page navigation to provide clearer context and ensure testability.
