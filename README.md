# CALLORIA v8.20.6 — Test Manifest Contract Repair

## Finding

The live `main` branch workflow run for v8.20.5 (`c7e273c`, production build run #117) shows:

- Complete Node test suite: failed.
- Source manifest/navigation/integration checks: succeeded.
- Independent Vite production build and output audit: succeeded.

Inspection of the live `package.json`, `.nvmrc`, and `tests/package-manifest.test.mjs` identifies stale test expectations in the manifest test:

1. It expects an old `check` command rather than the current preflight/navigation/integration command.
2. It expects `node --test tests/*.test.mjs` rather than the current command, which also includes `tests/commitment-engine-v69.test.cjs`.
3. It expects Node `>=22.12.0` rather than the current declared engine `22.x`.

Those assertions contradict the actual live package manifest and are guaranteed to fail when this test file runs.

## Repair

This overlay replaces only `tests/package-manifest.test.mjs`. The replacement tests the current package contract and checks that `.nvmrc` is a Node 22 patch release matching the declared Node major. It also checks the Vite, Three.js and pinned esbuild versions and the pinned esbuild install-script approval.

No application runtime file, package dependency, lockfile, Vite config, database migration, environment variable, Supabase function, or workflow file is changed.
