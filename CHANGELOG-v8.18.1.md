# CALLORIA v8.18.1 — Mobile Keyboard and Assessment Viewport

## Changes

- Added a small viewport coordinator for the existing recruitment assessment UI.
- Measures the sticky action rail with `getBoundingClientRect()` and `ResizeObserver`.
- Uses the browser VisualViewport API to detect substantial on-screen keyboard obstruction; small browser-chrome movements are ignored.
- Moves the sticky action rail above the detected keyboard.
- Sets dynamic scroll-padding and question scroll-margin so the last answer and current question can be brought clear of the action rail.
- Clears measurements when the assessment UI is inactive or the viewport is wider than 760px.
- Retains the existing assessment renderer, scoring, answer state, route and persistence behaviour.

## No backend change

No database migration, Supabase function, environment variable, API, external provider, secret or dependency is added.
