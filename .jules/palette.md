## 2024-05-24 - Missing Accessible Names on Icon-Only Buttons
**Learning:** This app's icon-only components (like inline SVGs for edit/delete/save/cancel) routinely lack `aria-label` attributes and tooltip (`title`) text, rendering them completely inaccessible to screen reader users and unclear to some sighted users.
**Action:** When adding new interactive components that lack descriptive text content, always ensure they are paired with appropriate `aria-label` and `title` attributes to maintain accessibility and clarity.

## 2026-08-04 - Missing Accessible Names on Form Inputs
**Learning:** This app's form fields (such as inputs and selects) initially lacked `aria-label` attributes or explicit associated `<label>` elements, rendering them inaccessible or unclear to screen reader users.
**Action:** When adding new form elements (like text inputs, number inputs, or dropdown selects), always ensure they either have an explicitly associated visible label (`<label htmlFor="...">`) or a descriptive `aria-label` attribute if a visible label is visually omitted for design reasons.

## 2024-08-08 - Missing Disabled States on Primary Actions
**Learning:** Primary action buttons in forms (like "Create" project or "Add" manual entry) lack disabled states when preconditions (like a non-empty name, or a selected project with non-zero time) are not met. This forces the user to click the button and wonder why nothing happens, as the underlying functions just silently abort.
**Action:** Always provide explicit disabled states (with visual feedback like `opacity-50 cursor-not-allowed`) and a `title` tooltip explaining *why* the button is disabled when form preconditions are not met.
