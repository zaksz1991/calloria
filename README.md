# CALLORIA v8.19.2 — Accessible Button Movement

This cumulative enhancement adds an optional four-direction button control mode to the existing mobile 3D workplace HUD.

## Player experience

During an immersive touch-device shift, a **BUTTON MOVE** option appears above the existing movement joystick. Selecting it replaces the joystick with four large, labelled direction buttons:

- Forward
- Left
- Backward
- Right

Press and hold a direction for continuous movement. Two directions can be held simultaneously for diagonal movement. The **JOYSTICK** toggle restores the original drag control. Assistive-technology activations that arrive as click-only events receive a short movement pulse so a user is not required to perform a sustained drag gesture.

## Input safety

The new controller sends the same WASD key transitions that the existing 3D world already consumes. It does not change the world engine's movement implementation. It tracks each active input source independently and only releases a direction when its final source releases it. All held directions are cleared when the game exits, the page loses visibility or focus, a pointer is cancelled, a workstation text field takes focus, or the in-game software keyboard opens.

## Files added or updated

- `calloria-gameplay-dpad-v8192.css` — optional control layout and focus/pressed styling.
- `js/calloria-gameplay-dpad-core-v8192.mjs` — deterministic multi-source key controller.
- `js/calloria-gameplay-dpad-v8192.js` — touch HUD integration and existing WASD event bridge.
- `tests/calloria-gameplay-dpad-v8192.test.mjs` — focused controller/integration regression tests.
- `index.html` — loads the stylesheet/runtime and updates the visible release label.
- Release documentation and verification records.

## Integration boundary

This is a cumulative overlay based on the supplied v8.19.1 overlay workspace. It is not a full copy of the CALLORIA application. Merge the included files into the current project and preserve all unlisted files, the original `js/main.js`, `js/production-world.js`, `public/assets/`, GLB files, `.git`, environment values, Vercel/Supabase configuration, APIs and backend functions.

No database migration, dependency, environment variable, API, provider integration, authentication or persistence change is included.

## Verification boundary

The cumulative Node test suite, JavaScript syntax scan, local-import check, HTML ID scan, CSS brace scan and ZIP integrity check passed. This environment did not run the full Vite application build, a real browser WebGL session, Android/iOS hardware or assistive-technology device tests, or a production deployment. Those are not claimed as completed.
