# Source inspection — v8.16.7

The mobile layer is scoped to the existing core simulator entry page `index.html` and its existing shared runtime/style files.

## Inspected application contracts

- `index.html`: `.app-shell`, `.topbar`, `.brand-lockup`, `.sidebar`, 17 navigation destinations, `#gameLaunchScreen`, launch actions, `.world-panel`, `#worldCanvas`, `#immersiveHud`, `#touchControls`, `#touchJoystick`, `#touchSprintButton`, `#touchInteractButton` and `#stationPanel`.
- `styles.css`: original game-first launch styling, root shell/sidebar, `.world-panel.is-immersive`, HUD, touch controls, station sheet and existing mobile breakpoints.
- `js/main.js`: `initWorld`, `enter3dFloor`, `exit3dFloor`, `open3dWorkView`, `open3dStationPanel` and the existing menu/station/workstation state transitions.
- `js/production-world.js`: Three.js world and joystick `pointerdown`/`pointermove`, sprint pointer handling, canvas look/drag and station interaction callbacks.

## Design boundary

The runtime adds only the mobile menu/backdrop and a class observer for the existing station sheet. CSS handles layout. The original world engine remains responsible for actual movement, camera look, sprint, interaction eligibility, station approach detection, station callbacks and rendering.

The plugin validates the required files and source contracts before injecting CSS/runtime assets into `index.html` only. It does not alter or rewrite production source files.

Source inspection references: `index.html`, `styles.css`, `js/main.js` and `js/production-world.js` in `https://github.com/zaksz1991/calloria` (public `main` branch as inspected for this release). The Vercel log shared earlier identified deployed commit `984beda`; this package's local synthetic test does not prove that the current live branch has identical source or that it has been built.
