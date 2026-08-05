## 2024-05-24 - Missing Accessible Names on Icon-Only Buttons
**Learning:** This app's icon-only components (like inline SVGs for edit/delete/save/cancel) routinely lack `aria-label` attributes and tooltip (`title`) text, rendering them completely inaccessible to screen reader users and unclear to some sighted users.
**Action:** When adding new interactive components that lack descriptive text content, always ensure they are paired with appropriate `aria-label` and `title` attributes to maintain accessibility and clarity.

## 2024-05-24 - Missing Accessible Names on Form Fields
**Learning:** This app's input and select elements routinely lack explicit labels or `aria-label` attributes, relying solely on placeholder text for context. This makes form interactions inaccessible to screen reader users.
**Action:** When adding new form fields like `<input>` and `<select>`, always ensure they are paired with a descriptive `aria-label` attribute (or an explicitly associated `<label>` element) to maintain accessibility and clarity.
