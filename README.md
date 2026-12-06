# CALLORIA v8.20.9 — Workforce Audit Contract Repair

This is the next targeted repair following the Vercel 2026-12-06 build log for commit `757e5b3`.

The install preflight now passes and the navigation audit passes. The remaining `prebuild` failure is the v8 integration audit requiring two package script entries that were not restored by v8.20.8:

- `verify:workforce-cloud-history`
- `verify:workforce-cloud-health`

This package adds the exact command strings required by `tools/calloria-v8-integration-audit.mjs` and extends `tests/package-manifest.test.mjs` to enforce both contracts.

## Scope

Replace only:
- `package.json`
- `tests/package-manifest.test.mjs`

No application runtime, database, credentials, environment variables, dependencies, Vite plugin registrations or workflow files are changed. This is a cumulative patch on top of the already-integrated v8.20.8 baseline, not a full repository replacement.
