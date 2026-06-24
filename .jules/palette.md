## 2025-05-25 - [Loading feedback for async actions]
**Learning:** Users expect immediate visual feedback when triggering long-running asynchronous operations like game searches. Simply disabling the button is insufficient; a loading indicator (spinner) and clear textual status ("Searching...") significantly improve the perceived responsiveness and clarity of the interface.
**Action:** Always implement a dedicated loading state for async buttons, combining a spinner, descriptive text, and proper `disabled` handling via Tailwind's `disabled:` utilities.

## 2025-05-25 - [Repository Cleanup and Hygiene]
**Learning:** Leaving temporary development artifacts like `dev_server.log` in the repository can lead to "partially correct" code reviews and pollutes the codebase.
**Action:** Ensure all temporary logs and verification scripts are deleted before requesting a code review or final submission.
