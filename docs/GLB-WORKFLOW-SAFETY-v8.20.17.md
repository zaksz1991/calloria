# CALLORIA GLB workflow safety policy — v8.20.17

## Default path

Push-triggered workflow runs only `tools/glb-audit.mjs` against `public/assets/models`. Repository permissions are read-only. Checkout does not retain a write credential. The audit report is uploaded as an artifact.

## Optional optimization path

Optimization is available only through manual workflow dispatch with `optimize_assets=true`. The default is `false`. Optimized copies and the report are written to `artifacts/optimized/models` and `artifacts/glb-optimization-report.json`, then uploaded for human review.

## Promotion boundary

This workflow does not modify original GLBs, write candidates into `public/`, promote candidates into the deployed asset tree, create commits, or push branches. Asset promotion requires a separate reviewed source change after binary integrity, structural compatibility, licence, visual quality, animation, fallback behaviour and target-device performance have been checked.

## Release evidence

A successful audit artifact is evidence of container/scene inspection only. It is not evidence of successful browser download, Three.js decoding, visual placement, animation correctness, commercial licence clearance or mobile frame rate. Those require separate production and device acceptance.
