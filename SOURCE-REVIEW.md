# Source Review — CALLORIA v8.18.6

## Baseline inspected

The immediately preceding v8.18.5 package and its mobile-navigation runtime, search helper, CSS, index entry point and regression suite were inspected. The runtime's `applyDestinationFilter()` set `emptyState.hidden` according to whether any `.calloria-mobile-more-group` elements existed. Those group elements remain in the DOM when their child destinations are all hidden by a no-match query. This caused a blank visible results region while the separate live search status announced zero matches.

## Implementation

- Added `js/calloria-navigation-search-state-core-v8186.mjs` to calculate empty-state visibility and wording from match count, total destinations and query state.
- Replaced group-count-based visibility with actual matched-destination state.
- Added focus recovery when a live filter update hides the currently focused destination button.
- Added `calloria-navigation-search-state-v8186.css` so the `hidden` state is explicit and visible empty-state styling remains usable in forced-colour mode.
- Updated the root HTML's visible release marker to v8.18.6.
- Updated cumulative marker assertions and added ten focused tests.

## Safety and compatibility

- The desktop sidebar remains the authoritative destination inventory.
- All 17 existing `data-view` identifiers remain present and unique.
- Search matching and result-count announcements continue to use the existing v8.18.4 core helper.
- The change adds no routes, permissions, persistence, API calls, network requests, database changes, dependencies or secrets.
- Recruitment, score calculation, customer records, shift operations and 3D gameplay code are not changed by this package.

## Verification boundary

The cumulative focused Node test suite, JavaScript syntax, relative-import existence, HTML ID uniqueness, navigation route count, CSS brace balance and ZIP integrity were checked in this package workspace. The complete project dependency manifest and full application source are not included, so a full Vite production build, browser DOM integration, screen-reader session, physical-device test and live deployment are not claimed.
