# FLOORSHIFT 3D / CALLORIA v8.13.2 — Ledger Module Bundling Repair

## Problem fixed

The Vercel build at commit `83a0e2b` passed the preflight, navigation audit, integration audit, all 52 cumulative recovery tests, and Vite compilation. The post-build artifact audit then failed because the built `index.html` still referenced `/js/shift-performance-ledger-v813.mjs`, while `dist/js/shift-performance-ledger-v813.mjs` did not exist.

The previous v8.13.1 change added a standalone absolute-path module script to `index.html`. The deployment evidence proves that this did not put the ledger module into Vite's emitted artifact graph.

## v8.13.2 change

- Removes the standalone `/js/shift-performance-ledger-v813.mjs` script reference from `index.html`.
- Updates the existing v8.13 ledger Vite plugin to insert `import './shift-performance-ledger-v813.mjs';` into the transformed `js/main.js` source.
- The ledger module is now a dependency of the actual Vite main application entry, allowing Vite to bundle its JavaScript and CSS dependencies through the normal module graph.
- Keeps outbound, digital-case and shift-close evidence event bridges unchanged.
- Keeps the plugin idempotent and fails the build transform if an already-marked main module has lost its required ledger import.
- Removes the late HTML injection behavior so the plugin cannot recreate the raw `/js/...` asset reference.
- Updates the existing plugin regression tests and adds focused entry-point contract coverage.

## Scope preserved

No recruitment, application, assessment, employment, 3D workplace, avatar, contact queue, customer dialogue, CRM, dialler, email, live chat, supervisor, QA, workforce, career, Supabase, Edge Function, environment variable or Vercel project behavior is intentionally changed.

No database migration or new secret is required.
