# CALLORIA v8.19.0 — Gameplay HUD Layout Recovery

A cumulative mobile/accessibility source overlay based on the v8.18.9 gameplay HUD package.

## What changed

- Hidden or zero-height touch controls now release their reserved bottom-screen space.
- Hidden workstation panels no longer leave stale panel measurements behind.
- Dock and panel CSS variables are set on every update, including `0px` states.
- Overlay measurements are bounded to the current VisualViewport height.
- Visibility checks include `hidden`, `.hidden`, `aria-hidden`, computed `display` and computed `visibility`.
- Layout rechecks after browser page restore, tab visibility changes, fullscreen changes, viewport changes and observed element changes.
- Existing joystick and game input handlers remain untouched.

## Included

This package retains the previous v8.18.4–v8.18.9 overlay files, including their tests and documentation, and adds:

- `calloria-gameplay-layout-recovery-v8190.css`
- `js/calloria-gameplay-layout-recovery-core-v8190.mjs`
- `js/calloria-gameplay-layout-recovery-v8190.js`
- `tests/calloria-gameplay-layout-recovery-v8190.test.mjs`
- updated `index.html`
- v8.19.0 release documentation and verification output

## Integration boundary

This is an overlay, not a full CALLORIA backup. Merge it into the existing project and preserve unlisted files, `public/assets/`, GLB models, environment files, Vercel/Supabase configuration and backend modules. The new stylesheet is loaded with an explicit root-level `<link>` in `index.html`; the runtime does not import a root stylesheet through a relative JavaScript import.

## Verification summary

- Focused v8.19.0 tests: 14 passed, 0 failed.
- Cumulative packaged overlay tests: 151 passed, 0 failed (`TEST-RESULTS-CUMULATIVE-v8.19.0.txt`).
- JavaScript/MJS syntax, local imports, HTML duplicate IDs, CSS balance and ZIP integrity are reported in `VERIFICATION-v8.19.0.md`.
- Full production Vite build, WebGL browser playtest, physical Android/iOS testing and deployment are not claimed as completed.
