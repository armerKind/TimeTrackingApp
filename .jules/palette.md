## 2024-05-24 - Missing Accessible Names on Icon-Only Buttons
**Learning:** This app's icon-only components (like inline SVGs for edit/delete/save/cancel) routinely lack `aria-label` attributes and tooltip (`title`) text, rendering them completely inaccessible to screen reader users and unclear to some sighted users.
**Action:** When adding new interactive components that lack descriptive text content, always ensure they are paired with appropriate `aria-label` and `title` attributes to maintain accessibility and clarity.

## 2026-08-04 - Missing Accessible Names on Form Inputs
**Learning:** This app's form fields (such as inputs and selects) initially lacked `aria-label` attributes or explicit associated `<label>` elements, rendering them inaccessible or unclear to screen reader users.
**Action:** When adding new form elements (like text inputs, number inputs, or dropdown selects), always ensure they either have an explicitly associated visible label (`<label htmlFor="...">`) or a descriptive `aria-label` attribute if a visible label is visually omitted for design reasons.

## 2024-08-06 - Missing Disabled States on Action Buttons
**Learning:** This app's primary action buttons (like Create Project, Add Manual Entry, or Export) lacked disabled states when their underlying actions were invalid (e.g., empty form inputs or no data to export), leading to a confusing user experience when clicks silently failed.
**Action:** When adding new form submissions or primary actions, ensure buttons use the `disabled` attribute along with visual indicators (`opacity-50`, `cursor-not-allowed`) and a `title` explaining why the action is currently unavailable.
