# FLOORSHIFT 3D v8.15.5 — Verification report

## Checks completed

| Check | Result |
|---|---:|
| Node integration tests | 12 passed, 0 failed |
| Chromium fixture checks | 93 passed, 0 failed |
| Viewports | 9 |
| Page-level horizontal overflow | 0 failures |
| JavaScript syntax checks | Passed |
| CSS parser errors | 0 |

The browser matrix used 320×740, 360×800, 390×844, 430×932, 844×390 landscape, 768×1024, 960×800, 1024×768, and 1280×800.

## Scope of browser checks

- Phone navigation opens/closes and maintains `aria-expanded`.
- Escape closes the menu and restores focus to its toggle.
- Opening navigation does not introduce horizontal overflow.
- All nine activity controls remain at least 44px high.
- Six roster fields render as labeled mobile cards, including after simulated `tbody` replacement by the workbench.
- Desktop navigation and the native table-row presentation are retained.
- Shift planning dialog fits the tested viewport; paired form fields stack; Publish/Cancel remain reachable after dialog scrolling.
- No uncaught browser runtime errors in the fixture.

## Important limitations

The test fixture mirrors the inspected `workforce.html` structure and the six-cell renderer contract from `js/wfm-workbench.js`, with sample data. It is not a screenshot or execution of the live authenticated production app.

The full repository was not available as a local checkout in this run, so `npm run build` / `vite build` was not executed against the complete app. GitHub Actions, Vercel deployment, live staff sign-in, Supabase permissions and actions, real attendance changes, and physical Android/iPhone behavior remain unverified. Do not interpret the fixture pass as deployment certification or as a statement that every CALLORIA page is mobile-ready.
