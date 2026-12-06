# Source review — CALLORIA v8.20.15

## Public source facts reviewed

- `vite.config.js` registers the source GLB world/runtime plugins, CC0 staff bundle, office lobby, ergonomic chair, lobby greenery, glazed partitions and OJT activation plugins.
- `js/glb-asset-registry.js` sets `GLB_ASSET_BASE` to `/assets/models/`.
- `build/calloria-optimized-glb-runtime-plugin.js` contains a separate Meshopt/optimized-copy runtime transform, but the current `vite.config.js` does not import or register it.
- The existing `.github/workflows/calloria-glb-asset-optimization.yml` had push-triggered optimization, workflow-level `contents: write`, output under `public/assets/models-optimized`, and a bot commit/push step.
- The public Actions page showed zero runs for the GLB asset audit and optimization workflow at the time of this review.

## Change made

The workflow now:
- audits on matching `main` pushes without modifying repository content;
- defaults manual optimization to false;
- runs optimizer and candidate promotion only after explicit manual opt-in;
- writes candidates under `artifacts/promoted/models` rather than the deployable `public/` folder;
- uploads output as a temporary Actions artifact;
- has only `contents: read` permission and no Git write-back commands.

## Important boundary

This release does not activate optimized GLB files in the production runtime. It reduces risk from unused generated copies and makes optimization results reviewable before any future runtime integration.
