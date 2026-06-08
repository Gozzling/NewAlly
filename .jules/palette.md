## 2025-05-15 - [ARIA labels for app shell and interactive search]
**Learning:** Icon-only buttons in the app shell (Discord, Notifications, Settings, Profile, Window Controls) and navigation tabs were missing descriptive `aria-label` and `aria-current` attributes, hindering accessibility. Additionally, long-running search operations lacked visual feedback and interaction prevention.
**Action:** Always provide `aria-label` for icon-only buttons, use `aria-current="page"` for active navigation, and implement clear loading states (disabling buttons and updating labels) for async operations.
