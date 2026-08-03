## 2024-05-18 - Icon-Only Buttons Accessibility Pattern
**Learning:** This app extensively uses icon-only buttons for important actions (stop timer, edit, delete, restore, color picking). Without explicit `aria-label` or `title` attributes, screen readers announce these buttons as "button" with no context, and sighted users lack context on hover. This is a common pattern in desktop-like web apps trying to minimize UI clutter.
**Action:** When adding new icon-only controls, always provide an `aria-label` for screen readers and a `title` attribute for native browser tooltips to ensure both sighted users and screen reader users can understand the button's purpose without guessing based on the icon.

## 2024-05-24 - Missing Accessible Names on Icon-Only Buttons
**Learning:** This app's icon-only components (like inline SVGs for edit/delete/save/cancel) routinely lack `aria-label` attributes and tooltip (`title`) text, rendering them completely inaccessible to screen reader users and unclear to some sighted users.
**Action:** When adding new interactive components that lack descriptive text content, always ensure they are paired with appropriate `aria-label` and `title` attributes to maintain accessibility and clarity.
