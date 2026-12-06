# UMD test harness notes

The browser runtime files in `public/` remain classic UMD scripts. The Node test loader maps only the named allowlisted files to CommonJS during tests. It does not alter browser delivery or all `public/*.js` files.

The diagnostic-runner contract must be consistent across both modes:
- Aggregate: `node --import tests/helpers/calloria-public-umd-loader-v82018.mjs --test --test-concurrency=1 ...`
- Per-file isolation: `node --import tests/helpers/calloria-public-umd-loader-v82018.mjs --test --test-reporter=spec <file>`

If either invocation omits `--import`, UMD-dependent tests can fail during isolation even when the npm script is corrected.
