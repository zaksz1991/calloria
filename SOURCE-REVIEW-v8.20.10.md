# Source Review — v8.20.10

## Evidence reviewed

- `package.json` from GitHub commit `80a6dee`.
- `build/calloria-workforce-cloud-recovery-portability-v809.mjs`, especially its `buildStart()` hook which runs `tools/calloria-v812-recovery-integration-audit.mjs` during production builds.
- `tools/calloria-v812-recovery-integration-audit.mjs`, which defines the exact missing package script contracts and launches the cumulative v8.9–v8.12 regression tests plus v8.9 portability audit.
- `tools/calloria-v89-recovery-portability-audit.mjs`, which defines the exact dedicated portability command.
- `tests/package-manifest.test.mjs` from commit `80a6dee`.

## Files changed

- `package.json`: restores five recovery-chain script entries; all existing scripts, dependencies, versions, Node 22 engine, and `allowScripts` remain intact.
- `tests/package-manifest.test.mjs`: adds explicit assertions for the five recovery-chain script contracts while preserving the existing manifest tests.

## No changes

- No application runtime module or Vite plugin.
- No Vercel/GitHub Actions workflow.
- No database migration, Edge Function, secret, environment variable, dependency, model asset or public route.
