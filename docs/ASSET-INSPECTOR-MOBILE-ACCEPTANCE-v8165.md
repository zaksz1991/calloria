# Asset Inspector Mobile Acceptance — v8.16.5

1. At phone widths, the page opens on the asset library.
2. Search and category filters remain accessible without document horizontal scrolling.
3. Selecting a model opens a focused detail view after original workbench selection has rerendered the active asset row.
4. Detail view includes a visible Back to asset library control, model preview surface, animation controls, approval state, technical metrics and report.
5. Returning restores the selected row and keyboard focus.
6. Escape returns to the library.
7. Hidden panels are removed from the accessibility tree and made inert where supported.
8. The original workbench remains responsible for GLB load, scan, reporting and approval decisions.
9. The existing Three.js preview receives a resize event when its panel becomes visible.
10. Desktop shows the library and detail panels together; phone/tablet viewport transitions return to a safe library-first state.
11. Document width never exceeds the viewport in the tested fixture.
12. Successful GLB parsing remains distinct from visual, licensing and device-performance approval.
