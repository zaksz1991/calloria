# v8.20.18 file change manifest

## Add
- `tests/helpers/calloria-public-umd-loader-v82018.mjs`
- `tests/calloria-public-umd-loader-v82018.test.mjs`

## Replace
- `tests/npm-install-policy-v703.test.mjs` — supplied full replacement for the stale synthetic preflight fixture.

## Edit surgically (exact snippets in PATCH-INSTRUCTIONS-v8.20.18.md)
- `package.json`
- `tools/calloria-build-preflight.mjs`
- `tools/calloria-node-test-diagnostic-v8172.mjs`
- `tests/package-manifest.test.mjs`

No browser engine, page, Vite plugin, migration, environment setting or binary asset is replaced.
