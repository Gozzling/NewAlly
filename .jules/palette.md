## 2026-06-14 - Desktop App Accessibility and Keyboard Navigation

**Learning:** Large monolithic entry point components like `DesktopApp.tsx` often accumulate "UX debt" where accessibility (ARIA labels, roles) and keyboard ergonomics are overlooked compared to isolated feature pages. Specifically, icon-only buttons in the shell were missing `aria-label`s, and the main sidebar lacked `aria-current` to indicate the active view.

**Action:** When working on application "shells" or main layouts, perform a dedicated pass for icon accessibility and ensure that global navigation elements correctly signal state (active/expanded) to assistive technologies. Implement global keyboard shortcuts (like `/` for search) at the shell level to provide a consistent power-user experience across all sub-pages.
