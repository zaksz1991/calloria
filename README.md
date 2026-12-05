# FLOORSHIFT 3D v8.16.0 — Sales Desk Mobile

A cumulative targeted overlay for the Sales Desk (`sales-desk.html`). It provides mobile Pipeline / New Opportunity / Detail views and responsive forms/actions while preserving original application logic.

## Verified in this package

- Node integration checks: 12/12 passed.
- Chromium responsive viewport cases: 8/8 passed.
- CSS parser errors: 0.
- Node syntax checks: passed.
- ZIP integrity: passed after packaging.

## Important boundary

Browser tests use a synthetic fixture based on the inspected Sales Desk markup, selectors and workflow contract. They do not authenticate with Supabase or execute the live Edge Function. The full repository build, live deployment and physical mobile devices were not tested.

See `INSTALL-GITHUB-v8.16.0.md` before applying. This is not a full repository replacement.
