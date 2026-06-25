## 2026-06-25 - Fixing Nested Interactive Elements in CompCardNew
**Learning:** Nested interactive elements (e.g., buttons inside other buttons or clickable divs) are a severe accessibility anti-pattern. They cause unpredictable behavior for screen readers and keyboard users, and often require fragile 'stopPropagation' logic.
**Action:** Always use separate semantic <button> elements for main expansion toggles and child actions. Ensure the DOM structure remains flat for interactive elements and use <span> instead of <div> inside buttons to maintain HTML validity.
