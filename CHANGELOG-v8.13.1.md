# FLOORSHIFT 3D / CALLORIA v8.13.1 — Vite Ledger Entry Build Fix

## Verified issue

The Vercel build for commit `659c498` completed dependency installation, prebuild audits, all 52 cumulative v8.9–v8.12 tests and Vite's production bundle. The `postbuild` artifact audit then failed because the built `dist/index.html` referred to `/js/shift-performance-ledger-v813.mjs`, but that source module had not been emitted into `dist/js/`.

The v8.13 bridge plugin injects this module script through `transformIndexHtml` while the plugin is registered with `enforce: 'post'`. The source `index.html` did not declare the module script before Vite processed the HTML. The post-build audit correctly identified the dangling reference.

## Fix

- Declare the v8.13 shift-ledger module directly in the source `index.html` as a normal Vite module entry.
- Place it before `/js/main.js` so the ledger event listeners are ready before the main application dispatches shift events.
- Retain the existing marker. The existing bridge plugin sees the marker and does not inject a duplicate reference.
- Add regression coverage for the single static entry, ordering before `main.js`, existing module source presence and no-duplicate transform behaviour.

## Scope preserved

This hotfix does not change the ledger engine, customer handling, queue logic, QA scoring, performance awards, career progression, recruitment, database schema, Edge Functions, secrets or external integrations. It does not turn the ledger into an official employment or payroll record.
