# Verification — CALLORIA v8.18.5

## Automated regression tests

Command: `node --test tests/*.test.mjs`

- Tests: 88
- Passed: 88
- Failed: 0
- Skipped: 0

The cumulative suite includes the v8.17.6–v8.18.4 navigation, assessment and accessibility tests plus 14 v8.18.5 inventory/reconciliation tests.

## Static checks

- JavaScript/MJS syntax: 21 files checked, 0 syntax errors.
- Relative import resolution: 17 relative imports checked, 0 missing.
- HTML structure: 35 IDs checked, 0 duplicates; 17 existing route identifiers retained.
- CSS structural balance: 5 stylesheets checked, 0 brace mismatches.
- ZIP integrity: checked after packaging.

## New regression coverage

- Normalises route identifiers and labels.
- Filters malformed, duplicate, hidden and aria-hidden entries.
- Detects added, removed, hidden and reordered route identities.
- Does not rebuild route structure for ordinary label/disabled state changes.
- Synchronises native and ARIA permission changes plus hidden, CSS-hidden and visibility-hidden source items.
- Rebuilds dock and More groups from the current sidebar.
- Preserves focus for surviving destinations.
- Keeps future unknown routes reachable in **Other**.
- Advances only the visible release marker to v8.18.5.

## Not verified

- Full repository `npm run check`, `npm test` or `npm run build` (the full application and package manifest are not included in this overlay workspace).
- Actual Vite/Rollup production bundle.
- Browser DOM integration, screen-reader usability or physical-device behaviour.
- Live Vercel deployment.

No production deployment is claimed by this package.
