# CALLORIA v8.17.6 — Verification Record

## Source audit finding

The existing mobile stylesheet changes the full desktop sidebar into a horizontal, scrollable bottom row. The current sidebar contains 17 `data-view` destinations. At the existing 45px minimum width per item, that row needs at least 765px before gaps and padding, so a typical 360px phone viewport cannot see all destinations at once. The user has to discover and horizontally scroll the tiny navigation strip.

The existing application uses delegated click routing on `.nav-item[data-view]`. The new navigation deliberately preserves those classes and `data-view` values and does not introduce a parallel route/state system.

## Additional release-governance findings

- The previous root `README.md` was a short v8.17.5 CI diagnostic note rather than a product/developer README.
- The previous `PRODUCT-ROADMAP.md` still presented v1.5–v1.8 as the next roadmap phases despite the source being in the v8.17.x series.
- The in-app sidebar footer still displayed `BUILD 1.4.0`. The replacement `index.html` now displays the v8.17.6 source release label.
- The NPM manifest currently remains at version `0.3.0`; this package does not change that value because it may be referenced by existing manifest/integration checks. The application release label and npm package version remain separate metadata fields and should be reconciled in a dedicated manifest-version change only after those checks are updated.

## Automated checks in this package

Run with the existing repository's Node test runner after merging:

`node --test tests/calloria-mobile-navigation-v8176.test.mjs`

The tests cover:

1. The five primary destinations.
2. All 12 current secondary destinations.
3. Complete destination coverage with no omissions.
4. Duplicate source destination handling.
5. Forward compatibility for future destinations.
6. Malformed input handling.
7. Group ownership and primary/secondary separation.
8. Script ordering in the replacement `index.html`.
9. Mobile CSS, assessment-mode suppression and safe-area support.

## Verification boundary

The package's nine focused Node tests and JavaScript syntax checks pass under Node.js 22.16.0 in the preparation workspace. They are not a substitute for the full CALLORIA test suite, Vite production build, browser testing, physical-device testing or production deployment. Those broader checks are not represented as passed by this package.
