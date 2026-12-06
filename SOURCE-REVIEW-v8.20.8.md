# Source Review — CALLORIA v8.20.8

## Defect corrected

The supplied Vercel install log reports seven failures from `tools/calloria-build-preflight.mjs --install`. The preflight's exact script expectations were checked against the public `de0ddbc` source:

- `verify:build-manifest` must invoke `calloria-build-preflight.mjs --manifest`.
- `verify:build-artifacts` must invoke `calloria-build-artifact-audit.mjs`.
- `verify:integration` must invoke `calloria-v8-integration-audit.mjs`.
- Three workforce verification script commands must point at their existing named test files.
- A `verify:navigation` script must exist; this patch maps it to the navigation integrity audit.

## Files changed

- `package.json`: restores the seven scripts without changing any existing script, dependency version, Node engine, or install-script approval.
- `tests/package-manifest.test.mjs`: retains the existing manifest tests and adds an exact contract assertion for the seven scripts so this omission is caught in the test suite.

## Explicitly not changed

No runtime/gameplay code, Vite config, workflows, database schema, Supabase functions, secrets, asset files, dependency versions or package-lock file is changed.
