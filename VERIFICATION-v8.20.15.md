# Verification — CALLORIA v8.20.15

## Package-local checks

- Focused workflow-safety regression tests: **8 passed, 0 failed**.
- YAML syntax validation using PyYAML BaseLoader: passed.
- Workflow structure assertions: read-only repository permission, manual optimization default false, all three optimization steps explicitly gated, candidate outputs restricted to `artifacts/`, no commit/push steps, optimizer CLI pinned to 4.5.0.
- JavaScript syntax (`node --check`): passed.
- ZIP integrity: passed.

## Not run / not claimed

- The complete repository `npm test` suite.
- The actual GitHub Actions workflow run after installation.
- The full Vite production build or post-build asset audit.
- Any optimization run against production GLB files.
- Visual comparison, browser/device rendering or measured mobile performance gains.
- Vercel deployment or commercial release certification.
