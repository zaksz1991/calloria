# Verification Report — v8.17.0

## Scope

Supervisor Desk and Customer Promise Control responsive presentation, Vite plugin contract tests, CSS parsing and synthetic Chromium fixtures. This report distinguishes local fixture verification from production/deployment verification.

## Results

| Check | Result |
|---|---:|
| Node regression/integration tests | 27 passed, 0 failed |
| Chromium browser assertions | 128 passed, 0 failed |
| Pages/fixtures | 2 |
| Viewport configurations | 9 |
| Document horizontal overflow | 0 failures |
| Promise portfolio field cards | 7 labelled fields per populated row |
| Owner workload cards | 6 labelled fields per populated row |
| Empty-state layouts | Risk portfolio and owner workload passed |
| CSS parser | 0 errors in the retained Organisation and new Supervisor stylesheets |
| JavaScript syntax checks | Passed for `vite.config.js` and both build plugins |
| ZIP integrity | Checked after packaging |

### Viewports

320×740, 360×800, 375×812, 390×844, 430×932, 844×390 landscape, 768×1024 tablet, 1024×768 compact desktop and 1280×800 desktop.

### Browser checks

The Playwright Chromium runner checked document/body overflow, supervisor KPI grid columns, intake control layout, triage form reflow, mobile action-button height, handover-history presence, Promise KPI layout, mobile card/table restoration, generated labels for every field, six-column owner exposure cards, seven-column promise cards, and both table empty states.

## Files verified

- `build/calloria-supervisor-command-centre-mobile-v8170.mjs`
- `build/calloria-organization-admin-mobile-v8168.mjs` (v8.16.9 correction)
- `vite.config.js`
- `public/calloria-supervisor-command-centre-mobile-v8170.css`
- `public/calloria-organization-admin-mobile-v8168.css`
- Node test files and browser fixtures under `tests/`

## Test limitations

The browser tests load **synthetic HTML fixtures** shaped from the inspected production renderer. They do not run the live CALLORIA application, live session state, or real Supabase operations. Screenshots under `evidence/` are fixture screenshots, not production screenshots.

The complete repository and its production dependency graph were not present in this package workspace. Therefore:

- No full `vite build` was run.
- No GitHub Actions workflow was run.
- No Vercel deployment was triggered or confirmed.
- No live authenticated supervisor workflow was exercised.
- No physical Android/iPhone test was performed.

A successful local plugin-contract test is not a substitute for the next Vercel production build. Check that the plugin validation passes and then confirm that Vite finishes bundling all entries.
