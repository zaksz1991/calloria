# FLOORSHIFT 3D v8.16.5 — Asset Inspector Mobile Upgrade

A cumulative targeted overlay for `asset-inspector.html`.

The phone layout is a two-step workflow: **Asset Library → Selected Model**. The original Three.js GLB preview, model scanning, technical report and explicit workplace approval functions remain in the existing workbench. This release adds only the responsive layout and focus-aware navigation between the library and selected model.

## Included production files

- `vite.config.js` — cumulative config with Asset Inspector plugin registration.
- `build/calloria-asset-inspector-mobile-v8165.mjs` — page/source contract validation and page-specific asset injection.
- `public/calloria-asset-inspector-mobile-v8165.css` — mobile/tablet responsive layout.
- `public/calloria-asset-inspector-mobile-v8165.js` — progressive enhancement for library/detail navigation.
- `build/calloria-operations-intelligence-mobile-v8162.mjs` — carries forward the v8.16.3 auth-validator correction.
- `build/calloria-customer-care-mobile-v8164.mjs` — retains the previous Customer Care plugin in the cumulative config.

## Installation

Follow `INSTALL-GITHUB-v8.16.5.md`. This package assumes v8.16.0–v8.16.4 layers are already installed. It is not a full repository replacement. Preserve all unlisted application files.

## Verification boundary

See `VERIFICATION-v8.16.5.md`. Browser checks use a synthetic fixture; no real GLB transfer, WebGL model rendering, production build or deployment is claimed.
