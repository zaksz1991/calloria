# CALLORIA v8.20.18 — GUI installation

## What this fixes

The uploaded GitHub Actions diagnostic archive shows the complete test run on commit `8406dee` is not a single isolated failure. Node reports 3,592 assertions: 2,977 passed and 615 failed across 93 test files. A large, consistent group of failures comes from browser classic-script UMD engines being loaded by Node as ESM because the root project is `type: module`.

This package adds a Node 22 test-only module loader for an explicit list of classic UMD files. It fixes the test harness import boundary; it does not modify how the browser application loads those engines.

## Install using GitHub's web editor or a GUI text editor

1. Open the existing `zaksz1991/calloria` repository on the branch containing the source tested in the diagnostic run (commit `8406dee`, or a later branch that preserves the same files).
2. Add `tests/helpers/calloria-public-umd-loader-v82018.mjs` from this package. Create `tests/helpers/` if it does not exist.
3. Add `tests/calloria-public-umd-loader-v82018.test.mjs`.
4. Apply the exact line replacements in `PATCH-INSTRUCTIONS-v8.20.18.md` to the five existing source/test files. Use the included `tests/npm-install-policy-v703.test.mjs` as a complete replacement for the same path.
5. Review all seven changed paths. The package must not remove any tests or change application runtime files.
6. Commit the complete change set together so `package.json`, the preflight, and the diagnostic runner all use the same test command.

## Why both runners are changed

`npm test` and the CI diagnostic runner are separate entry points. Both must preload the UMD compatibility hook. The diagnostic runner also launches one child process per test file when the aggregate run fails; those isolated child runs must receive the same `--import` hook.

## What not to do

- Do not add `.skip` or remove test files from the wildcard.
- Do not convert every file in `public/` to CommonJS.
- Do not change the actual browser scripts or Vite plugin chain for this fix.
- Do not treat the UMD fix as a complete repair of all remaining failures.

## After the commit

The production workflow will install the package, run the complete serial Node test command and, if it still fails, produce a new artifact with refreshed aggregate and per-file results. The next diagnosis must use that new artifact; old failure counts must not be carried forward as though they were current.

The full GitHub Actions run, Vite build after this patch, live deployment, mobile acceptance and commercial certification are not claimed by this package.
