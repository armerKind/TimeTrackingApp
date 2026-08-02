## 2026-08-02 - [Timer Re-render Loop]
**Learning:** The TimeTrackingApp updates its timer state every 250ms which causes full re-renders of the top-level React component.
**Action:** Any derived data, especially groupings or reductions over arrays, must be memoized using useMemo to avoid performance blocking the main thread during this loop.
