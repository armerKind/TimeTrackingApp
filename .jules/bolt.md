## 2026-07-31 - [Array Filtering in Render Loop]
**Learning:** The application heavily relies on array `.filter()` and nested `.reduce()`+`.some()` over the entire `timeEntries` dataset during the render cycle (e.g., calculating totals per day and week). As time entries grow, this creates an O(N*Days) bottleneck for every re-render.
**Action:** Replace repeated array scans with a single pass that groups items into a memoized `Map` by date. Use the map for O(1) lookups during render.

## 2024-06-25 - [Derived Data in Render Loop]
**Learning:** The frontend uses React `useMemo` for single structures, but multiple derived data functions were being called directly within the render method and array iteration over `weekDates`, causing repeated object allocations (`getAccumulatedTimeForDate`) and duplicate O(N) filtering via `getTotalTimeForDate` mapping inside `map`. This compounded overhead as entries grew, during the frequent 250ms render loop.
**Action:** Always group derived values that share iteration targets into a single memoized structure, and ensure loop iterations during render only read from these memoized caches instead of calculating state dynamically.
