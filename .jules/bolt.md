## 2026-07-31 - [Array Filtering in Render Loop]
**Learning:** The application heavily relies on array `.filter()` and nested `.reduce()`+`.some()` over the entire `timeEntries` dataset during the render cycle (e.g., calculating totals per day and week). As time entries grow, this creates an O(N*Days) bottleneck for every re-render.
**Action:** Replace repeated array scans with a single pass that groups items into a memoized `Map` by date. Use the map for O(1) lookups during render.
