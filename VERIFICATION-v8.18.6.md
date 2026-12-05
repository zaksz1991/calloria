# Verification — CALLORIA v8.18.6

## Automated regression tests

Command: `node --test tests/*.test.mjs`

- Tests: 98
- Passed: 98
- Failed: 0
- Skipped: 0

The cumulative suite includes the v8.17.6–v8.18.5 mobile navigation, assessment and accessibility coverage plus 10 v8.18.6 empty-state/focus regression tests.

## Static checks

- JavaScript/MJS syntax: 23 files checked, 0 syntax errors.
- Relative imports in JavaScript/MJS runtime modules: 12 checked, 0 missing.
- HTML IDs: 35 checked, 0 duplicates.
- Existing navigation route identifiers: 17 unique.
- CSS files: 6 checked, 0 brace mismatches.
- ZIP integrity: checked after packaging.

## New regression coverage

- A search query with zero matches makes the empty-state message visible.
- The empty-state message stays hidden when one or more destinations match.
- A zero-destination inventory produces the inventory empty-state wording.
- Whitespace-only query is treated as an empty search.
- Focus is restored to the search input if the active destination becomes filtered out.
- Both `Set` and array match collections are handled by the pure focus helper.
- Runtime uses matched-destination count, not group-container count, to determine empty-state visibility.
- The empty-state CSS respects the HTML `hidden` attribute and forced-colour mode.
- The release marker advances to v8.18.6 while retaining all 17 route IDs.

## Not verified

- Full project `npm run check`, `npm test` or `npm run build` (the package does not include the complete app and dependency manifest).
- Vite/Rollup production bundle.
- Browser DOM integration, screen-reader usability or physical-device behaviour.
- Live deployment.

No production deployment is claimed by this package.
