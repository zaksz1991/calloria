# FLOORSHIFT 3D v8.16.4 — Customer Care Mobile Upgrade

A cumulative, targeted overlay for the public Customer Care page in the CALLORIA repository.

## Purpose

Make guest Customer Care usable on narrow phones by opening directly into the assistant, making the product/privacy directory an explicit secondary view, providing clear shortcuts for support-case creation and tracking, and improving the full-height case dialog and composer.

## Important carried-forward correction

This package also carries the v8.16.3 fix for the v8.16.2 Operations Intelligence build-gate false positive. The corrected Operations Intelligence plugin accepts quoted or unquoted `Authorization` object keys while still requiring the authenticated `session.access_token` Bearer header.

## Package contents

- `vite.config.js` — updated cumulative Vite registration, with Customer Care plugin after Operations Intelligence.
- `build/calloria-operations-intelligence-mobile-v8162.mjs` — corrected v8.16.3 auth-header validator.
- `build/calloria-customer-care-mobile-v8164.mjs` — source contracts and page-scoped asset injection.
- `public/calloria-customer-care-mobile-v8164.css` — responsive page and case-dialog styles.
- `public/calloria-customer-care-mobile-v8164.js` — mobile navigation, Products & Privacy view, and quick action controls.
- `tests/` — Node tests, production-structure fixtures, and Chromium fixture tests.
- `evidence/` — screenshots from the synthetic responsive fixture.

## Scope boundary

This is not a full repository replacement. It assumes the repository already contains the earlier v8.14–v8.16.2 layers and original CALLORIA sources. Preserve all unlisted files, `.git`, assets, GLB models, Supabase migrations/functions, environment variables and original workbench code.

## Verification summary

- Node tests: 16 passed.
- Chromium fixture assertions: 82 passed across eight viewport sizes.
- CSS parser: 0 errors.
- JavaScript syntax checks: passed.
- ZIP integrity: passed.
- Full Vite production build / Vercel deployment: not performed from this isolated overlay workspace.

See `VERIFICATION-v8.16.4.md` and `INSTALL-GITHUB-v8.16.4.md` before applying.
