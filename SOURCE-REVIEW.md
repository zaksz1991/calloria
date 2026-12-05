# Source Review — CALLORIA v8.18.4

## Baseline
Built cumulatively from the v8.18.3 package workspace, retaining the existing five-item dock, 12-item More menu, all 17 route identifiers, assessment mobile layout, keyboard viewport handling and accessibility support.

## New implementation
- `js/calloria-mobile-navigation-search-core-v8184.mjs` contains pure search normalisation, filtering and status-message helpers.
- `js/calloria-mobile-navigation-v8176.js` now creates a labelled search control within the existing More dialog, filters the existing secondary navigation clones, hides empty groups and updates an accessible polite status region.
- The focus trap excludes descendants of hidden groups and hidden destination buttons.
- `calloria-mobile-nav-search-v8184.css` styles the search input only in the existing mobile navigation sheet and retains visible focus / forced-colour treatment.
- `index.html` updates the release label. No additional HTML entry point or script entry was introduced; the runtime imports the new stylesheet and helper from the existing mobile-navigation module.

## Preserved boundaries
- No route, permission, source sidebar, primary dock or desktop navigation changes.
- No recruitment, scoring, assessment, CRM, workforce or 3D gameplay changes.
- No dependencies, APIs, persistence, local storage, database migrations, Supabase or environment changes.

## Limitations
Tests validate deterministic helper logic and source integration contracts. Full Vite production build, in-browser behavior, screen-reader experience, physical-device behavior and production deployment are not claimed.
