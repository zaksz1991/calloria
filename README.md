# CALLORIA v8.20.3 — Independent Production Build Gate

## Purpose

The latest publicly visible CALLORIA production-build and regression-gate workflows fail at the complete Node test-suite step. The exact test assertion was not available through the public Actions page, so this release does not guess at an application-code fix.

This release changes CI execution so that three gates run independently:

1. Complete Node test suite — serial cross-file concurrency with the existing redacted diagnostics runner.
2. Source checks — `npm run check`.
3. Production build — `npm run build`, including the repository's existing prebuild and postbuild hooks; the regression gate additionally checks required GLB output files and catalogue count.

The build and source-check jobs do not depend on the Node test job. A failing test suite therefore remains a failed release gate but no longer prevents the Vite build from running and producing its own diagnostic result.

## Included files

Replace:

- `.github/workflows/calloria-production-build.yml`
- `.github/workflows/calloria-production-gate.yml`
- `tools/calloria-node-test-diagnostic-v8172.mjs`

Add:

- `tests/calloria-independent-build-gate-v8203.test.mjs`
- `docs/CHANGELOG-v8.20.3.md`
- `SOURCE-REVIEW-v8.20.3.md`
- `VERIFICATION-v8.20.3.md`

The diagnostic runner incorporates the v8.20.2 serial test-gate behaviour, so this package can be applied directly to the currently visible v8.20.1 source baseline without requiring v8.20.2 to be installed first.

## No changes

No application runtime code, database schema, Supabase Edge Function, Vercel setting, environment variable, dependency version, asset or deployment target is changed.

## Release boundary

This is a CI observability and independent-build-gate improvement. It does not claim to repair the unknown failing Node assertion. The complete test suite must pass before release readiness can be approved. A successful CI build is not the same as a live Vercel deployment or mobile-device acceptance.
