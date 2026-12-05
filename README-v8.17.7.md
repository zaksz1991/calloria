# CALLORIA v8.17.7 — Mobile Assessment Flow

**Purpose:** improve the recruitment and aptitude assessment experience on phones and narrow tablets.

## What changes for applicants

- Answer choices become a readable, single-column list on phone screens.
- Each choice has a larger touch area and clearer selected/focus state.
- Long answers wrap instead of pushing the page wider than the screen.
- Back and Next/Continue/Submit controls remain easier to reach during scrolling.
- The bottom action area respects device safe-area insets.
- Short landscape screens avoid a fixed/sticky action area that could consume the available height.
- Wide assessment tables scroll inside their own container.

## Technical scope

The release adds a small browser adapter and scoped stylesheet. The adapter watches the existing `#viewRoot` and assessment-mode class, then decorates detected choice groups and action controls. It does not replace the assessment engine, modify scoring, change question content or introduce dependencies.

## Files

- `index.html` — exact replacement based on the v8.17.6 package; retains the improved mobile navigation and adds the new stylesheet and module script and updates the release label.
- `calloria-mobile-navigation-v8176.css`, `js/calloria-mobile-navigation-v8176.js`, `js/calloria-mobile-navigation-core-v8176.mjs` — v8.17.6 navigation code carried forward.
- `tests/calloria-mobile-navigation-v8176.test.mjs` — retained navigation regression suite with the release-label assertion updated to v8.17.7.
- `calloria-assessment-mobile-v8177.css` — scoped responsive rules.
- `js/calloria-assessment-mobile-v8177.js` — browser DOM adapter.
- `js/calloria-assessment-mobile-core-v8177.mjs` — dependency-free detection helpers.
- `tests/calloria-assessment-mobile-v8177.test.mjs` — focused regression tests.
- `CHANGELOG-v8.17.7.md`, `SOURCE-REVIEW.md`, `VERIFICATION-v8.17.7.md`, `TEST-RESULTS-v8.17.7.txt` — release records.

## Installation

Use the GUI instructions in `INSTALL-GITHUB-v8.17.7.md`. Keep the existing `.git` folder, `public/assets/`, environment files, Supabase configuration and all application files not named in this package.

## Verification

The focused v8.17.7 suite and JavaScript syntax checks were run in Node.js 22.16.0. The complete project test suite, Vite production build, browser/device testing and production deployment are separate release gates and are not represented as passed by this package.
