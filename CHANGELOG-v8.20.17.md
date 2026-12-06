# CALLORIA v8.20.17 — GLB Workflow Hardening

- Changed the GLB asset workflow to read-only repository permissions.
- Disabled optimization by default for manual dispatch.
- Restricted optimizer installation and execution to an explicit manual opt-in.
- Isolated generated copies under `artifacts/` for human review.
- Removed automated promotion, commit and push behaviour from the workflow.
- Added regression tests for workflow permissions, conditions, output paths and publication safety.
- Left production GLB assets and runtime integration unchanged.
