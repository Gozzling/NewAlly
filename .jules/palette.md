
## 2025-06-20 - Global Desktop Accessibility
**Learning:** Screen reader users need clear context for icon-only navigation and window controls. Adding 'aria-label' is mandatory, and pairing it with 'title' ensures parity for mouse users while 'aria-hidden' on SVGs reduces noise. When multiple entry points for 'Settings' exist, unique labels (e.g., 'Settings Menu' vs 'Settings') are required to avoid locator collisions in automated tests.
**Action:** Always implement 'aria-label' + 'title' for utility buttons and 'aria-current' for active navigation states. Use 'React.cloneElement' to inject 'aria-hidden' into icons within mapping functions.
