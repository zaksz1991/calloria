# FLOORSHIFT 3D v8.16.5 — Asset Inspector Mobile

## Scope

Mobile presentation enhancement for the existing `asset-inspector.html` GLB/GLTF quality-control workspace.

## Changes

- Phone-first asset-library and selected-asset detail views.
- Selecting an asset opens the detail view after the original workbench updates selection state and rerenders the asset list.
- Back to Asset Library returns to the list and restores focus to the selected model row.
- Escape returns from detail to the asset library.
- On small screens the page introduction, summary cards and scan-status banner are suppressed while inspecting a selected model, preserving vertical space. They return in library view.
- Touch-sized search, category filters, model rows, animation selector and viewer controls.
- 3D preview height scales with the mobile viewport; the canvas retains gesture input for OrbitControls.
- Metrics become two columns; technical report values wrap safely.
- Landscape/tablet and desktop retain the original two-panel library/preview layout.
- Viewport transitions reset to a safe library-first phone state and restore both desktop panels.
- Includes the v8.16.3 Operations Intelligence Bearer-header validator correction and v8.16.4 Customer Care plugin/config state.

## Preserved

No change to Three.js scene setup, GLB loader/decoder behavior, file downloads, sequential scan, scan cancellation, report generation, local inspection history, or explicit workplace approval criteria. The original GLB inspector remains the source of truth for model selection and inspection results.

## Verification

- 10 Node integration tests passed.
- 153 Chromium responsive/accessibility/layout assertions passed across 9 viewport sizes plus a phone/tablet resize transition.
- Recursive CSS parser inspection: 74 qualified rules, zero parser errors.
- JavaScript syntax checks passed for the new plugin/runtime, carried-forward plugins and Vite config.
- ZIP integrity checked.

The browser fixture mirrors the inspected HTML structure and simulates the existing workbench's list rerender on selection. It does not load real GLB files or run the production Three.js scene.
