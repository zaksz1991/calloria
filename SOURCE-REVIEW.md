# Source Review — CALLORIA v8.18.5

## Baseline inspected

The v8.18.4 package builds its mobile navigation from the desktop sidebar once during module initialisation. A `MutationObserver` calls `syncNavigation()` later, but the original `sourceByView` map and mobile groups were not rebuilt when destination buttons were added, removed, hidden or assigned a new `data-view`. That could leave the mobile navigation stale after late route registration or permission changes.

## Implementation

- `js/calloria-navigation-inventory-core-v8185.mjs` provides deterministic inventory normalisation, unique route handling, order-sensitive structure signatures and non-sensitive empty-state wording.
- `js/calloria-mobile-navigation-v8176.js` now re-reads the sidebar inventory, reconciles the source map and route plan, rebuilds the mobile dock / More groups when the route structure changes, and updates destination clones when only labels, counts, active state or permission state changes.
- The observer now watches `style`, `aria-disabled`, `aria-hidden`, `hidden` and `data-view` in addition to existing state and text mutations. Visibility checks exclude the sidebar container itself because the established mobile stylesheet intentionally hides that desktop container.
- Mutation bursts are coalesced with `queueMicrotask` to avoid repeated full reconciliation in one DOM update cycle.
- Focused More-menu and dock items regain focus after a rebuild when the destination still exists; otherwise focus returns to the search field or More trigger, depending on where focus originated.
- `calloria-navigation-resilience-v8185.css` styles the empty-state message and supports forced-colour mode.
- `index.html` advances the visible release marker to v8.18.5. The existing module entry point remains unchanged.

## Safety and compatibility checks

- The desktop sidebar remains authoritative; this module only creates mobile clones.
- Existing `data-view` values and the established mobile group plan are preserved.
- Unknown future destinations are routed into the existing `Other` group from `calloria-mobile-navigation-core-v8176.mjs`.
- Hidden, aria-hidden, CSS-hidden and visibility-hidden source items are not copied into mobile navigation.
- Native `disabled` and `aria-disabled` states are synchronised to clones.
- No new routes, permissions, API calls, persistence, network requests, database changes, credentials or dependencies are introduced.

## Limitations

Tests cover deterministic inventory logic and source integration contracts. A real browser/DOM integration run, full Vite production build, live app deployment, screen-reader interaction and physical-device testing were not available in this package workspace and are not claimed.
