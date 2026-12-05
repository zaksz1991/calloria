# Verification — FLOORSHIFT 3D v8.15.8

## Package checks

- Node integration/regression tests: see `TEST-NODE-RESULTS-v8.15.8.txt`.
- Chromium responsive fixture checks: see `TEST-BROWSER-SMOKE-v8.15.8.json` and `TEST-RESULTS-v8.15.8.txt`.
- CSS parser: see `CSS-PARSER-RESULT-v8.15.8.txt`.
- JavaScript syntax checked for Vite config, the new plugin and runtime.
- ZIP integrity checked after packaging.

## Browser fixture scope

The synthetic fixture reproduces the source page's static voice studio structure and representative `.message`, `.action-button`, `.criterion` and `.history-row` renderer classes. It checks phone portrait (320/360/390/430), phone landscape (844×390), tablet (768×1024), compact desktop (980×900) and desktop (1024×768 and 1280×800). It tests navigation, coaching drawer, Escape, focus return, scrim dismissal, action selection, horizontal overflow and desktop restoration.

It does not authenticate to Supabase, call the Edge Function, use the actual scenario engine, exercise speech synthesis or write local practice history. The screenshots are from the synthetic fixture, not the live deployed page.

## Not run

- Full Vite production build: complete repository source/dependencies are not present in this package workspace.
- GitHub Actions, Vercel deployment, live authenticated staff workflows or physical iOS/Android devices.

## Outcome boundary

The package checks support the overlay's own HTML/plugin contracts and responsive presentation. They do not establish that the production build passes or that every CALLORIA page is mobile-ready. Confirm the full repository build and test the live staff workflow after installation.
