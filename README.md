# CALLORIA v8.19.8 — Station Wayfinding

A focused 3D navigation upgrade for the existing CALLORIA workplace world.

## What changes

- Adds a nearest-workstation direction HUD with a live relative-direction arrow.
- Shows the nearest agent station and an approach distance while in immersive gameplay.
- Adds a restrained animated 3D beacon at the station's safe approach point.
- Changes the HUD to an interaction-ready cue when the player enters the existing 2.9-unit interaction radius.
- Preserves the existing `onNearestStation` and `onStation` callback contract. Station access is not automatic; the existing `E` key / INTERACT control is still required.
- Adds a screen-reader announcement only when the target station or ready/approach state changes. The distance readout itself is not a live region.
- HUD does not intercept joystick, sprint, camera or interact input and is hidden outside immersive mode.

The runtime continues to use v8.19.6 pointer ownership and v8.19.7 swept collision helpers.

## Package boundary

This is a cumulative source overlay, not a complete CALLORIA application or repository replacement. It contains the full `js/production-world.js` runtime replacement from the available v8.19.7 overlay base, its three required helper modules, focused regression tests and installation notes. It does not contain the rest of the project, `.git`, `public/assets/`, GLB assets, environment files or deployment configuration.

## Verification boundary

The bundled Node tests and syntax checks are local verification. They do not replace a full Vite production build, browser rendering test, physical Android/iOS test or Vercel deployment.
