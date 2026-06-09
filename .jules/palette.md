
## 2026-06-09 - [Accessible Sidebar Navigation]
**Learning:** Icon-only sidebar navigation requires explicit 'aria-label' and 'aria-current="page"' on the buttons, while internal SVGs should be 'aria-hidden="true"'. When icons are passed as React elements in data structures, 'React.cloneElement' can safely inject these attributes.
**Action:** Always wrap sidebar navigation in a role="navigation" container and ensure each icon button has a unique, descriptive aria-label.
