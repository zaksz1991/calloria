# CALLORIA v8.20.15 — GLB Asset Workflow Safety

- Changed push-triggered GLB workflow runs to source audit only.
- Changed manual optimization default from enabled to disabled.
- Required explicit `workflow_dispatch` opt-in before installing glTF Transform or creating optimized copies.
- Changed optimized candidates to an Actions-artifact-only destination outside `public/`.
- Removed repository write permission and automated commit/push behaviour.
- Added regression tests guarding workflow permissions, opt-in conditions, output paths and the current runtime integration boundary.

No original asset, application runtime, asset registry, Vite plugin, database or deployment configuration is modified.
