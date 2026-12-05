# CALLORIA v8.18.9 — Mobile Gameplay HUD and Viewport

## Purpose

Improve the touch-first 3D gameplay HUD on phones and compact landscape displays. The change addresses viewport-height shifts, safe-area collisions and overlap between the interaction panel and on-screen movement controls.

## Changes

- Adds a VisualViewport-aware runtime that measures the visible screen when browser chrome expands/collapses or the device rotates.
- Exposes the measured visible width and height as CSS custom properties.
- Classifies desktop, touch-portrait and touch-landscape layouts without changing game input handling.
- Reserves iOS/Android safe areas around the immersive header and touch HUD.
- Gives movement and action controls stable touch targets.
- Separates the 3D station panel from the bottom touch-control dock and keeps the panel independently scrollable.
- Reduces the control footprint on short landscape screens while preserving the controls.
- Leaves keyboard/gamepad/touch input handlers, player movement, collision logic, workstation logic, recruitment and assessment scoring unchanged.

## Files added

- `calloria-gameplay-mobile-v8189.css`
- `js/calloria-gameplay-mobile-core-v8189.mjs`
- `js/calloria-gameplay-mobile-v8189.js`
- `tests/calloria-gameplay-mobile-v8189.test.mjs`

## Files replaced

- `index.html` — registers the new stylesheet and runtime and updates the in-app release label.

The cumulative v8.18.4–v8.18.8 mobile navigation and accessibility overlay files are retained in this package.

## Scope boundaries

This package adjusts HUD layout and viewport measurement only. It does not change Three.js rendering, the world model, character assets, joystick input math, camera movement, gameplay progression or backend services. It is an overlay package, not a standalone copy of the complete CALLORIA application.
