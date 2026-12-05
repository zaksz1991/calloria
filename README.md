# FLOORSHIFT 3D v8.16.8 — Organisation Administration Mobile Upgrade

This is a cumulative, targeted source overlay for the Organisation administration view inside `index.html`.

## Download contents
- `vite.config.js` — full configuration replacement based on the v8.16.7 integration chain, with v8.16.8 registered after `calloria-core-simulator-mobile-v8167`.
- `build/calloria-organization-admin-mobile-v8168.mjs` — source-contract guard and HTML CSS injector.
- `public/calloria-organization-admin-mobile-v8168.css` — mobile/tablet presentation rules.
- `tests/` — Node integration tests, synthetic organisation fixture and Chromium smoke runner.
- `evidence/` — screenshots captured from the synthetic fixture.
- `docs/` — source inspection and mobile acceptance criteria.

## Core interaction areas covered
Organisation profile and selection; local/cloud metrics; staff directory and member actions; organisation creation; staff invitation; policy configuration; department catalogue; role permission matrix; administrative audit history; cloud tenant banner and data-boundary notice.

## Verification boundary
The checks in this package prove the plugin contract and the responsive behavior of a synthetic fixture based on the currently inspected production markup. They do not prove the full production bundle, authenticated Supabase behavior, RLS, a Vercel deployment or physical device behavior. See `VERIFICATION-v8.16.8.md`.
