# v8.15.6 verification report

## Completed checks
- Node integration tests: **9 passed, 0 failed**.
- Chromium fixture checks: **136 passed, 0 failed** across 8 viewports.
- JavaScript syntax checks passed for the root Vite config, retained Case/CRM validator, new Vite plugin and browser runtime.
- CSS parser validation: **0 parser/declaration errors**.
- ZIP archive integrity: passed.
- SHA-256 checksums generated for package files and archive.

## Chromium viewports
320×740, 360×800, 390×844, 430×932, 844×390 landscape, 768×1024 tablet, 1024×768 desktop and 1280×800 desktop.

## Coverage
Mobile navigation open/close, Escape and focus restoration; desktop navigation restoration; no document horizontal overflow; personal and manager scorecard table card labels; QA rubric control containment; scorecard/review dialog bounds and action reachability after internal scrolling; promotion exam options; browser runtime errors.

## Limits
The browser page is a synthetic fixture using the inspected source page's IDs/classes and representative content. It does not execute the actual Supabase backend, staff access map, live performance workbench or promotion/QA database workflows. The plugin configuration test uses a synthetic minimal project fixture.

The complete Vite production build and GitHub Actions were not run because the complete source repository and installed dependency tree are not present in this package workspace. No Vercel deployment, live authenticated workflow, or physical Android/iPhone test was performed.

## Release boundary
This is a cumulative targeted overlay, not a full repository replacement. It does not certify every Calloria route as responsive.
