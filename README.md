# FLOORSHIFT 3D v8.15.5 — Workforce Control Mobile

A cumulative, page-scoped mobile upgrade for Workforce Control.

## Package type
Targeted overlay, not a full repository replacement. See `INSTALL-GITHUB-v8.15.5.md`.

## Files
- `vite.config.js` — complete current Vite config with v8.15.5 plugin registered.
- `build/calloria-case-crm-mobile-v8152.mjs` — retains the v8.15.3 correction for dynamically generated `.case-editor`.
- `build/calloria-workforce-control-mobile-v8155.mjs` — page-scoped Vite validator/injector.
- `public/calloria-workforce-control-mobile-v8155.css` and `.js` — phone layout and menu/roster behavior.
- `tests/` and `docs/` — regression, browser fixture, acceptance and source inspection records.

The package assumes the existing CALLORIA repository and prior v8.14/v8.15 layers are present. Preserve all unlisted source, app assets and configuration.
