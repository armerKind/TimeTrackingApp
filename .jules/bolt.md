## 2026-07-31 - [Array Filtering in Render Loop]
**Learning:** The application heavily relies on array `.filter()` and nested `.reduce()`+`.some()` over the entire `timeEntries` dataset during the render cycle (e.g., calculating totals per day and week). As time entries grow, this creates an O(N*Days) bottleneck for every re-render.
**Action:** Replace repeated array scans with a single pass that groups items into a memoized `Map` by date. Use the map for O(1) lookups during render.

## 2024-06-25 - [Derived Data in Render Loop]
**Learning:** The frontend uses React `useMemo` for single structures, but multiple derived data functions were being called directly within the render method and array iteration over `weekDates`, causing repeated object allocations (`getAccumulatedTimeForDate`) and duplicate O(N) filtering via `getTotalTimeForDate` mapping inside `map`. This compounded overhead as entries grew, during the frequent 250ms render loop.
**Action:** Always group derived values that share iteration targets into a single memoized structure, and ensure loop iterations during render only read from these memoized caches instead of calculating state dynamically.

## 2024-05-18 - [IPC Event Listener Leak in Render Loop]
**Learning:** The application has a 250ms render loop for its timer. In `src/renderer.js`, `useEffect` is used to register an IPC event listener (`onGlobalShortcut`), but the dependency array includes a function (`handleGlobalShortcut`) that is recreated on every render because its dependencies (`projects`, `addDebugLog`) are not stable. Specifically, `addDebugLog` lacks `useCallback`. Since the `useEffect` does not return a cleanup function, this results in a new IPC listener being added every 250ms while the timer runs, causing a geometric leak of listeners that severely degrades performance and memory over time.
**Action:** Always ensure functions passed to `useEffect` dependency arrays are stable (using `useCallback` and refs for dynamic state), and ideally always provide a cleanup function for event listeners (e.g., `removeListener`).
