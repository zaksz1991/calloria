# CALLORIA v8.17.8 — Accessibility and Keyboard UX

## User-facing improvements

- Keyboard users can reveal **Skip to main content** with the Tab key.
- The skip link targets the visible workspace, launch screen or main area.
- Screen readers receive a short announcement when a new workspace loads. Focus remains where the user placed it.
- Keyboard focus has a clear outline.
- Increased-contrast, forced-colour and reduced-motion preferences are respected.

## Technical scope

The release adds one scoped CSS layer, a small DOM adapter, dependency-free helper functions and focused tests. It carries forward the v8.17.6 mobile navigation and v8.17.7 mobile assessment layers. Existing application handlers and business logic are not replaced.

## Files

- `index.html` — updates release label and loads the new accessibility resources.
- `calloria-accessibility-v8178.css` — focus, skip-link, contrast and motion rules.
- `js/calloria-accessibility-v8178.js` — skip-link and page-announcement adapter.
- `js/calloria-accessibility-core-v8178.mjs` — pure helper functions.
- `tests/calloria-accessibility-v8178.test.mjs` — focused tests.
- Previous v8.17.6 and v8.17.7 files — carried forward unchanged except their documentation's release context.

No dependency, migration, API key, environment variable or provider integration is introduced.
