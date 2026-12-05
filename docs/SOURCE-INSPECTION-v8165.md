# Source Inspection — v8.16.5 Asset Inspector

Inspected public production source paths:

- `asset-inspector.html`
- `styles/glb-asset-inspector.css`
- `js/glb-asset-inspector.js`

## Existing page structure

`asset-inspector.html` contains the sticky `.topbar`, `.intro-row`, `.summary-grid`, `.scan-status`, `.workspace`, `.asset-sidebar`, `#assetSearch`, `#categoryFilters`, `#assetList`, `.detail-column`, `.preview-panel`, `#previewHost`, `.preview-toolbar`, `#animationSelect`, `#playAnimationButton`, `#resetCameraButton`, `#approveModelButton`, `.metrics-grid` and `.report-panel`.

## Existing workbench behavior

- `createViewer()` creates the Three.js renderer, scene, camera and `OrbitControls`.
- `resizeViewer()` reads `#previewHost` dimensions, updates the camera aspect and renderer size; the original window resize handler calls it.
- `renderAssetList()` regenerates the asset buttons from the registry and attaches selection handlers.
- `selectAsset(id)` stores the selected ID and calls `renderAssetList()` before awaiting GLB loading. This means the clicked list button can be replaced before the click reaches the document bubble phase. The mobile runtime therefore captures the asset ID during the document capture phase, then resolves the newly rendered active row after the existing workbench handler has run.
- `runFullScan()` downloads the registry sequentially and disposes GLTF resources after each item.
- `downloadReport()` exports the current scan/report results.
- `canApproveForWorkplace(report)` and `updateApprovalButton(report)` keep approval restricted to agent characters meeting the existing rig, animation, triangle-count and dimension rules. Approval remains explicit and is stored in browser-local inspection state.

## Why the mobile detail switch is presentation-only

The runtime does not call `selectAsset`, change asset state, modify scan state, generate reports or approve models. It waits for the workbench's selected row to be rerendered as active, then changes the visible mobile panel. Returning to the library restores focus to that active row. The `resize` event is dispatched after the preview becomes visible so the original viewer's existing resize handler recalculates its canvas size.

## Responsive behavior

At widths up to 720px, the workspace becomes a library/detail flow. While the selected-model view is active, the introductory copy, four summary cards and scan banner are hidden to prioritize the preview; they reappear when returning to the library. The original two-panel layout remains at wider widths.
