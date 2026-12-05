# v8.13.2 Verification Report — Ledger Module Bundling Repair

## Evidence-driven diagnosis

The Vercel log supplied after v8.13.1 is for commit `83a0e2b`. It records:

- Node 22 preflight passed.
- Navigation audit passed: 20 pages, 17 home views and 207 local references.
- v8 integration audit passed.
- Cumulative v8.9–v8.12 recovery suite passed: 52/52.
- Vite transformed 206 modules and completed compilation.
- The post-build artifact audit failed because built `index.html` referenced `/js/shift-performance-ledger-v813.mjs` but `dist/js/shift-performance-ledger-v813.mjs` was missing.

## v8.13.2 source changes

- The standalone ledger script tag is removed from `index.html`.
- The v8.13 build plugin adds the ledger module as a static relative import in `js/main.js`.
- Late HTML transform injection is disabled.
- Regression coverage asserts the import, import order, idempotence, existing event bridges, plugin registration order and absence of a raw standalone HTML reference.

## Focused verification completed

A focused Node.js fixture run completed with:

- Ledger plugin and integration contract tests: 8 passed, 0 failed.
- Existing shift-ledger engine regression tests: 6 passed, 0 failed.
- Total focused tests: **14 passed, 0 failed**.
- JavaScript syntax checks for the updated plugin and both updated/new test files: passed.

The fixture used the actual updated plugin, index file, ledger engine/UI/CSS and Vite configuration snapshot. The fixture supplied a synthetic `js/main.js` containing the existing source-anchor strings so the transform contract could be exercised. This is a focused source-level test, not the complete repository. The exact TAP output is included as `FOCUSED-TEST-RESULTS.txt`.

The complete repository and installed Vite dependency set were not available in the preparation workspace, so a full Vite production build and post-build artifact audit are not claimed.

## Not run / not established

- Full repository test suite against the complete `main` checkout.
- Actual Vite production build against the full repository.
- Post-build artifact audit against generated `dist/`.
- GitHub Actions after merge.
- Vercel production deployment.
- Browser walkthrough or physical Android/iPhone acceptance.

## Release status

**Prepared source patch — not committed, pushed or deployed.**

Production acceptance requires a successful Vercel build in which the post-build artifact audit passes with no missing ledger asset reference.
