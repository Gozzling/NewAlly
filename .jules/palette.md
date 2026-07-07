## 2026-06-15 - [Search UX Pattern]
**Learning:** UX enhancements for search interfaces in this application require prop forwarding in custom wrappers like `SearchInputWithSuggestions`. Without explicit forwarding of `onKeyDown` and `inputProps` to the native input element, parent-level keyboard interactions and accessibility attributes will fail to apply.
**Action:** When creating or modifying input wrappers, always ensure a "spread" of `inputProps` or specific interaction handlers is passed to the underlying native element to maintain accessibility and interaction parity.
