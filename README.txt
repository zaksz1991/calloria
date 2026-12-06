CALLORIA regression harness Batch 4

Replacement file:
  .github/workflows/calloria-production-gate.yml

Purpose:
The current main-branch production regression workflow runs the diagnostic runner
without loading the test-only UMD compatibility preloader. The committed loader
at tools/calloria-umd-test-loader.cjs is therefore not activated in the regression
job. This replacement adds NODE_OPTIONS only to the Node regression-test step.

The existing 3-job workflow is preserved:
- node-tests (diagnostics + artifact upload)
- source-check (npm run check)
- production-build (npm run build + GLB delivery + dist artifact)
- release-gate (combined outcome)

No application source, package.json, dependency, build configuration, or other
workflow is changed by this ZIP.

Installation:
Extract at the repository root and replace the single workflow file. Ensure the
previous Batch 3 file tools/calloria-umd-test-loader.cjs is already present.
Commit to main and let GitHub Actions run.

Verification boundary:
The YAML structure and workflow invariants were checked locally. The full Node
regression suite has not yet been rerun with NODE_OPTIONS active. This patch does
not claim that all 91 isolated failures are fixed.
