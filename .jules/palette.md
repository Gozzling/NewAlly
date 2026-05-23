## 2025-05-21 - Unique ARIA Labels for Redundant Entry Points
**Learning:** When the UI provides multiple entry points for the same functional area (e.g., a Top Bar 'Settings' icon and a Sidebar 'Settings' tab), giving them identical `aria-label` values causes ambiguity for screen readers and can trigger "strict mode" violations in automated testing tools like Playwright.
**Action:** Use slightly specialized labels for redundant entry points (e.g., 'Settings Menu' vs 'Settings') to maintain unique accessible names while preserving user intent.
