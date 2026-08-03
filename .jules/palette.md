## 2024-08-03 - Inline SVG Icon Accessibility
**Learning:** The inline SVG icon components in this application (e.g. `<SquareIcon />`, `<EditIcon />`, etc.) do not accept props or have built-in accessibility features like `<title>`. They are purely decorative SVGs.
**Action:** Any icon-only button using these components MUST have explicit `aria-label` and `title` attributes applied at the parent `<button>` level to ensure they are accessible to screen readers and provide hover tooltips for mouse users.
