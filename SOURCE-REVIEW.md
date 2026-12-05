# Source Review — CALLORIA v8.18.9

## Reviewed baseline

Reviewed the cumulative v8.18.8 overlay, including the app shell, mobile navigation runtime, modal focus containment, recruitment assessment mobile/accessibility layers and release tests.

## Confirmed gameplay viewport gap

The existing app shell already defines an immersive HUD with movement joystick, look caption, RUN/USE actions, station hint and station interaction panel. The source package did not include a dedicated VisualViewport coordinator for immersive gameplay, and no touch-first layout layer was registered specifically for these elements. On mobile browsers, viewport height can change as browser chrome expands/collapses; compact landscape layouts also have less vertical room for the control dock and workstation panel.

## Change

- Added a small pure viewport model that uses VisualViewport dimensions when available and safely falls back to window dimensions.
- Added touch-portrait, touch-landscape and desktop mode classification.
- Added a runtime that updates CSS viewport variables on resize, orientation, VisualViewport and relevant element-size changes.
- Added safe-area-aware placement for the immersive header and touch dock.
- Added compact landscape sizing while keeping the joystick and action controls visible.
- Constrained the station panel between the header and control dock and made it independently scrollable.
- Deliberately did not attach pointer/touch handlers or alter the existing game input subsystem.
- Registered the stylesheet/runtime in `index.html` and advanced the release marker.

## Validation performed

- Focused v8.18.9 tests: **16 passed, 0 failed**.
- Cumulative overlay suite: **137 passed, 0 failed**.
- JavaScript/MJS syntax: **30 files passed**.
- Static relative imports: **16 checked, 0 missing**.
- Top-level CSS structural balance: **8 files checked**.
- HTML: **35 IDs, 0 duplicates**.
- Two new index references resolve to packaged files.

## Limitations

This is a cumulative source overlay, not the complete CALLORIA repository. The full Vite production build, browser WebGL rendering, Android/iOS physical-device tests, safe-area verification across browsers and production deployment were not performed. The viewport and CSS contracts are covered by source-level tests; actual device acceptance remains necessary.
