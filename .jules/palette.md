## 2026-06-27 - Semantic Refactoring of CompCardNew
**Learning:** Nested interactive elements (e.g., clickable divs inside other clickable divs) are a severe accessibility anti-pattern that breaks keyboard navigation and screen reader behavior. Even with `e.stopPropagation()`, the DOM structure remains invalid.
**Action:** Always use separate semantic `<button>` elements for distinct actions. When refactoring to `<button>`, ensure internal elements are changed from `div` to `span` (using `display: block` if needed) to maintain HTML5 validation where buttons only contain phrasing content.
