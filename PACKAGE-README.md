# FLOORSHIFT 3D v8.14.3 — Cross-page Header Navigation Repair

This cumulative targeted overlay carries forward the v8.14.2 mobile-layer activation and phone workspace work, then fixes a confirmed header selector mismatch: the runtime enhanced generic header navigation elements, but the shared CSS only styled a subset of named nav classes.

The overlay is not a full repository replacement. Merge the included Vite/mobile base with the exact v8.14.3 shared CSS/runtime and add the new regression fixture/test/documentation. Preserve `.git`, all unlisted code, `public/assets/`, GLB models, Supabase migrations/functions, `.env` files and Vercel settings.

Package verification: 15 Node tests passed, JavaScript syntax passed, CSS parsed with zero errors, and a headless Chromium fixture passed at six viewport sizes (320, 360, 390, 430, 844 and 1100px widths). This browser run used a synthetic fixture, not the production pages or a physical handset.

This release repairs navigation presentation and interaction. It does not claim the entire application is now mobile responsive. Full mobile route acceptance remains open.
