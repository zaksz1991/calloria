# CALLORIA v8.18.9 — Mobile Gameplay HUD and Viewport

A cumulative mobile/accessibility source overlay based on the v8.18.8 package, adding a VisualViewport-aware touch HUD layout for the immersive 3D workplace.

## Main improvements

- Safe-area-aware immersive header and touch dock.
- Live viewport measurement when the browser's visible area changes.
- Separate portrait, landscape and desktop viewport modes.
- Scrollable station interaction panel above the touch dock.
- Compact landscape controls without removing touch actions.
- No replacement of the game input or simulation engines.

## Included

This release retains prior v8.18.4–v8.18.8 overlay assets, source modules, tests and release notes, plus the v8.18.9 files documented in `CHANGELOG-v8.18.9.md`.

## Important

This is not the full CALLORIA project. Merge the overlay into the existing application and preserve all unlisted files, models, configuration, secrets and database settings. The supplied tests are focused source-level regression tests; they do not establish a full Vite build, physical-device rendering or production deployment.

## Verification summary

- Focused v8.18.9 tests: 16 passed, 0 failed.
- Cumulative overlay suite: 137 passed, 0 failed.
- 30 JavaScript/MJS syntax checks passed.
- 35 HTML IDs are unique; no duplicates.
- 16 relative imports were checked; none were missing.
- Eight root CSS files passed brace-balance checks.

The full Vite build and live device deployment are not claimed as verified.
