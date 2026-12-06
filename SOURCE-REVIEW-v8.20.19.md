# Source review — v8.20.19

## Evidence used
- GitHub Actions diagnostic artifact for commit `8406dee`: 370 test files; 277 pass and 93 fail in isolated runs.
- The diagnostic runner source spawned tests without `--import`, even though v8.20.18 added a Node 22 UMD loader.
- The package manifest and build preflight still declared the pre-loader `npm test` command.
- `tests/package-manifest.test.mjs` still asserted the old `node --test` prefix.
- `tests/npm-install-policy-v703.test.mjs` expected the loader-enabled test command but did not include the loader file in its required-source fixture list.

## Changes
- Updated `package.json` test script.
- Replaced `tools/calloria-build-preflight.mjs` with the same source contract plus exact loader-aware npm test command and required-file checks.
- Replaced `tools/calloria-node-test-diagnostic-v8172.mjs`; both the aggregate suite and isolated file reruns now pass `--import <loader>`.
- Updated `tests/package-manifest.test.mjs`.
- Updated the v7.03 synthetic npm policy fixture's required-file list.
- Added an end-to-end regression test for diagnostic loader propagation.

## Non-changes
- No test is skipped or weakened.
- No UMD source is modified or transformed for browser execution.
- No Vite config, browser runtime, database, secrets or binary model assets are changed.
