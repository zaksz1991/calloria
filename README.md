# FLOORSHIFT 3D v8.16.1 — Support Router Mobile

Targeted mobile upgrade for the public guest Support Router and private request-status page.

## Verified in this package

- Node integration checks: 14/14 passed.
- Chromium responsive viewport cases: 9/9 passed across 9 viewports.
- Browser assertions: 178.
- CSS parser errors: 0.
- JavaScript syntax checks: passed.
- ZIP integrity: passed.

## Scope and limitation

This preserves the existing support routing workbench, request validation, privacy redaction, storage consent, and one-time status token. Browser checks use a synthetic fixture based on inspected source and do not execute the live Supabase Edge Function. The full app build, GitHub Actions, Vercel deployment and physical devices were not tested.

See `INSTALL-GITHUB-v8.16.1.md` before applying. This is not a full repository replacement.
