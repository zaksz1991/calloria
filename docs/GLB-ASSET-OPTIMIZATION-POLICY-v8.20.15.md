# CALLORIA v8.20.15 — GLB Asset Workflow Safety

## Purpose

Separate source-asset auditing from optional optimization. The previous workflow performed optimization automatically on matching `main` pushes, granted repository write permission to the job, and committed generated copies under `public/assets/models-optimized`.

The current runtime registry uses `/assets/models/`, and the current `vite.config.js` does not register `calloriaOptimizedGLBRuntimePlugin()`. Therefore, optimized copies must be treated as review candidates, not as production runtime assets or an established performance improvement.

## New behaviour

- A matching push to `main` runs the source GLB audit only.
- Manual workflow dispatch defaults `optimize_assets` to `false`.
- Optimization runs only when an operator explicitly dispatches the workflow and selects `optimize_assets: true`.
- The pinned `@gltf-transform/cli@4.5.0` creates candidates from `public/assets/models`.
- Promoted candidates are written under `artifacts/promoted/models`, never into `public/`.
- Audit and optional candidate files are uploaded as a 14-day GitHub Actions artifact.
- The workflow has read-only repository permissions and never commits or pushes generated files.
- Original source GLBs remain untouched.

## What this does not claim

This change does not activate the optimized GLBs in the production renderer, certify model suitability, prove mobile frame-rate improvement, or approve the assets for deployment. The production registry still points at `/assets/models/`. The optimized runtime plugin exists in the source tree but is not currently registered in the Vite plugin list.

## Required review before optimized runtime activation

1. Inspect the source audit and optimization report; reject any model with invalid structure or poor savings.
2. Open each optimized model in a GLB viewer and compare visually with the original.
3. Verify textures, PBR materials, node transforms, skinning and animation behaviour where applicable.
4. Confirm optimized Meshopt/WebP support and that the runtime fallback retrieves the original model on failure.
5. Integrate the optimized runtime in a separate source change with regression tests; do not activate it merely because candidate files were generated.
6. Run the full Vite build and deployed asset smoke checks.
7. Test reception, office props and staff on low-tier Android, balanced Android, iOS Safari and desktop hardware.
8. Record before/after bytes, decoded triangle counts, render behaviour and mobile frame-time evidence.

## Installation scope

Replace `.github/workflows/calloria-glb-asset-optimization.yml` and add:

- `tests/calloria-glb-optimization-workflow-safety-v82015.test.mjs`
- `docs/GLB-ASSET-OPTIMIZATION-POLICY-v8.20.15.md`
- `CHANGELOG-ENTRY-v8.20.15.md`

No Vite config, asset registry, runtime loader, source GLB, npm dependency, database migration or environment variable is changed.
