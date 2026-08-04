## 2026-07-31 - [Array Filtering in Render Loop]
**Learning:** The application heavily relies on array `.filter()` and nested `.reduce()`+`.some()` over the entire `timeEntries` dataset during the render cycle (e.g., calculating totals per day and week). As time entries grow, this creates an O(N*Days) bottleneck for every re-render.
**Action:** Replace repeated array scans with a single pass that groups items into a memoized `Map` by date. Use the map for O(1) lookups during render.

## 2024-05-24 - [Memoizing Derived Week Data in Render Loop]
**Learning:** The application recalculates week overview data (`getAccumulatedTimeForDate`, `getTotalTimeForDate`, and `getTotalWeekTime`) for every day in the week during the 250ms render loop. This creates unnecessary overhead and O(N) operations inside the React render cycle, degrading performance.
**Action:** Memoize the entire week's overview data using `useMemo` based on `weekDates` and `entriesByDate` to compute the derived data once per dependency change instead of continuously on every render.
