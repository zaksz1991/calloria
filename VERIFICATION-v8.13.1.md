# Verification — v8.13.1 Vite Ledger Entry Fix

## Source evidence reviewed

- User-supplied Vercel log for commit `659c498`.
- Public commit `659c498` and its `index.html`, `vite.config.js`, `build/calloria-shift-performance-ledger-v813.mjs`, `js/shift-performance-ledger-v813.mjs`, `package.json` and existing ledger plugin tests.

## Confirmed build sequence

- Node 22 selected; install preflight passed.
- npm install completed; 0 vulnerabilities reported.
- Build preflight, navigation audit and v8 integration audit passed.
- Cumulative v8.9–v8.12 regression suite: 52 passed, 0 failed.
- Vite transformed 203 modules and completed its production bundle in 8.01 seconds.
- `postbuild` then failed because `dist/index.html` retained a direct reference to `/js/shift-performance-ledger-v813.mjs`, but that file was not emitted at `dist/js/`.

## Root cause

The v8.13 plugin adds the ledger script in its `transformIndexHtml` hook. The plugin is `enforce: 'post'`, and the script was not present in the source `index.html` before Vite processed its module scripts. As a result, the late-added raw path was copied into the output HTML rather than bundled as a Vite module entry. The post-build audit correctly rejected the missing output asset.

## Fix included

The complete replacement `index.html` declares the ledger script directly before `/js/main.js`, with the marker expected by the existing plugin. That allows Vite to process and bundle the module and its CSS/engine imports. The plugin's existing marker guard prevents a duplicate injection. A regression test checks the single entry, script order, source module presence and duplicate guard.

## Verification performed on this package

- HTML structure and script-order checks: passed.
- Regression test syntax: passed.
- ZIP CRC and SHA-256 integrity: passed.

## Not claimed

The complete repository `npm test`, Vite production build, post-build artifact audit, browser runtime, physical-device testing, Vercel deployment and public production behaviour have not been run from this preparation package. Those checks must be performed against the merged repository.
