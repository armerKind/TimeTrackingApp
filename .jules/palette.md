## 2024-05-24 - Missing Accessible Names on Icon-Only Buttons
**Learning:** This app's icon-only components (like inline SVGs for edit/delete/save/cancel) routinely lack `aria-label` attributes and tooltip (`title`) text, rendering them completely inaccessible to screen reader users and unclear to some sighted users.
**Action:** When adding new interactive components that lack descriptive text content, always ensure they are paired with appropriate `aria-label` and `title` attributes to maintain accessibility and clarity.

## 2026-08-04 - Missing Accessible Names on Form Inputs
**Learning:** This app's form fields (such as inputs and selects) initially lacked `aria-label` attributes or explicit associated `<label>` elements, rendering them inaccessible or unclear to screen reader users.
**Action:** When adding new form elements (like text inputs, number inputs, or dropdown selects), always ensure they either have an explicitly associated visible label (`<label htmlFor="...">`) or a descriptive `aria-label` attribute if a visible label is visually omitted for design reasons.
## 2024-05-18 - Missing Disabled States on Form Submissions
**Learning:** This app's form submission buttons (like "Create" and "Add") previously lacked visual and programmatic disabled states when required fields were missing, leading to silent failures and a confusing user experience. Users rely on immediate visual feedback to understand if an action is available.
**Action:** Always ensure that form submission buttons have an explicitly defined `disabled` state with accompanying visual feedback (`disabled:opacity-50 disabled:cursor-not-allowed`) and a `title` tooltip explaining *why* the action is currently unavailable when preconditions are not met.
