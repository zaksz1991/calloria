# CALLORIA v8.19.1 — Gameplay Keyboard-Aware Workstations

This cumulative mobile gameplay overlay builds on v8.19.0 and addresses form usability inside in-game workstations when a phone's software keyboard is open.

## User-facing behaviour

When a candidate or employed player focuses a text field inside the in-game workstation panel on a touch device, CALLORIA checks whether the visible viewport is being reduced by a software keyboard. If detected, it hides the joystick/action dock and station hint, releases their reserved space, constrains the panel to the visible viewport and scrolls the focused field into view. When the keyboard closes, the dock and normal panel spacing return.

Detection is limited to editable controls inside `#stationPanel`; it does not change normal desktop keyboard controls or unrelated page forms. The runtime supports VisualViewport resizing and the browser VirtualKeyboard API when available.

## Included changes

- Keyboard detection helper with deterministic, unit-tested geometry.
- Updated v8.19.0 gameplay layout recovery runtime.
- Keyboard-aware station-panel stylesheet.
- Updated `index.html` and release label.
- Focused keyboard/workstation regression tests.
- Retained v8.18.4–v8.19.0 overlay files, prior tests and release documentation.

## Integration boundary

This is an overlay, not a full CALLORIA application backup. Merge it into the existing project. Preserve unlisted application source, `public/assets/`, GLB files, environment files, Vercel/Supabase configuration, server/API modules and all existing game/CRM data.

No dependency, database migration, API endpoint, provider secret, authentication or Supabase setting is changed.

## Verification boundary

The packaged Node regression tests and static syntax/import checks cover the overlay source. They do not substitute for the full Vite production build, in-browser WebGL playtest, Android/iOS physical-device test or production deployment.
