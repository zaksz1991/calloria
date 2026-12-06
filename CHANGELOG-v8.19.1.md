# CALLORIA v8.19.1 — Gameplay Keyboard-Aware Workstations

## Problem addressed

On touch devices, the on-screen keyboard can cover workstation inputs while the immersive gameplay joystick and action dock continue occupying the bottom of the screen. The form may be technically scrollable but still difficult to use because the touch dock competes for the same visible area.

## Changes

- Detects a software keyboard when an editable field inside `#stationPanel` has focus and the VisualViewport or VirtualKeyboard API reports meaningful occlusion.
- Hides the touch-control dock and station hint while the keyboard is open.
- Releases the dock's bottom-space reservation so the workstation panel can use the available viewport.
- Constrains the station panel to the visible viewport and preserves internal vertical scrolling.
- Scrolls a focused field into the visible portion of the station panel when necessary.
- Restores the touch dock after the keyboard closes.
- Tracks focus, viewport, rotation, fullscreen and browser lifecycle changes.
- Does not intercept text entry, submit forms, change game movement or alter workstation business logic.

## Compatibility

The feature is touch-device-only and restricted to editable controls inside the in-game `#stationPanel`. Desktop keyboard usage and normal page forms are not affected. Keyboard detection uses a focused editable field plus viewport occlusion to avoid mistaking ordinary browser toolbar changes for a software keyboard.

## Files

- Added `js/calloria-gameplay-keyboard-core-v8191.mjs`
- Added `calloria-gameplay-keyboard-v8191.css`
- Updated `js/calloria-gameplay-layout-recovery-v8190.js` to coordinate keyboard-aware dock and panel state
- Updated `index.html` with the stylesheet and v8.19.1 release label
- Added `tests/calloria-gameplay-keyboard-v8191.test.mjs`
- Updated previous release-marker assertions
