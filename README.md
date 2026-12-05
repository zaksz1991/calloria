# CALLORIA v8.18.6 — Mobile Navigation Empty-State Repair

This cumulative overlay repairs the mobile More-menu zero-results state.

In v8.18.5, the no-results paragraph was hidden whenever any group container existed. Group containers remain present even when every destination in them is filtered out, so the search could announce zero matches while leaving a blank results area. v8.18.6 bases the empty state on the actual matched-destination count.

The update also preserves keyboard access by moving focus to the search box when a live update hides the currently focused destination. All previous mobile navigation, assessment and accessibility overlay modules remain in the package.

## Package contents

- Updated `index.html` release marker.
- Updated `js/calloria-mobile-navigation-v8176.js`.
- New `js/calloria-navigation-search-state-core-v8186.mjs`.
- New `calloria-navigation-search-state-v8186.css`.
- Updated cumulative release-marker assertions.
- New focused regression tests and release documentation.

See `INSTALL-GITHUB-v8.18.6.md` for the exact merge list and `VERIFICATION-v8.18.6.md` for tested scope.

This is an additive source overlay, not the complete CALLORIA application. It does not include the full game runtime, project dependency manifest, base application styles, GLB asset library or deployment configuration.
