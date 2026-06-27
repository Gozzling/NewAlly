## 2025-05-14 - [A11y] Tooltip Parity and Label Uniqueness
**Learning:** In the Overwolf dashboard, using native 'title' attributes on elements with existing custom hover tooltips (like sidebar icons) causes "double tooltips" for mouse users. Additionally, multiple "Settings" entry points (top bar vs sidebar) require unique aria-labels ('Settings Menu' vs 'Settings') to prevent accessibility name collisions and testing ambiguity.
**Action:** Omit 'title' when custom UI tooltips are present; ensure unique functional labels for redundant navigation entry points.
