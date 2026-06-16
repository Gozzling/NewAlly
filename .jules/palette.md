## 2026-06-12 - App Shell Accessibility and Search UX Polish

**Learning:** Component-heavy app entry points like `DesktopApp.tsx` often overlook basic accessibility attributes for icon-only buttons and search inputs, relying solely on visual cues or placeholders. Additionally, inline `cursor: pointer` styles on buttons override Tailwind's `disabled:cursor-not-allowed` pseudo-classes, leading to confusing interaction feedback during loading states.

**Action:** Always use `aria-label` for icon-only buttons and search inputs. Prefer Tailwind `cursor-pointer` and `disabled:cursor-not-allowed` over inline styles to ensure proper state-based cursor feedback.
