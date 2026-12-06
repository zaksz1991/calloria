# Source review — CALLORIA v8.19.4

## Source basis

The transform was developed against the available Library copy of `js/production-world.js` (74,641 bytes), saved in `tests/fixtures/production-world-v8193.js` for reproducible focused checks. It composes after the v8.19.3 touch-look transform and expects the v8.19.3 transform to be registered first in Vite.

Fixture SHA-256: `9e67aa9191fa070f72a523d525e6c977eed6b53f250ce3907a9d58ebdb94ed97`.

## Defect addressed

The existing scene look controller used `let dragging = false` without tracking which pointer started the drag. Its pointer-move handler accepted every pointer while `dragging` was true, and any pointer-up/pointer-cancel/lost-pointer-capture event ended the drag. With concurrent touch pointers this allowed a non-owner finger to move the camera or cancel the active camera gesture.

## Changes

- `lookPointerId` tracks the pointer that acquired camera-look ownership.
- `canStartLookPointer` prevents a second scene pointer from taking ownership while another pointer is active.
- `ownsLookPointer` gates pointer movement and release events.
- `releaseLookPointer` clears ownership only for the matching pointer.
- `resetLookGesture` clears pointer capture/ownership on focus loss, visibility loss and immersive state changes.
- Vite plugin checks eight source anchors exactly once and is idempotent.

## Protected behaviour

The patch does not rewrite movement controls, touch joystick logic, D-pad handlers, sprint/use controls, camera sensitivity values, player physics, workstation selection or desktop pointer-lock handling. The v8.19.3 touch sensitivity plugin remains earlier in the Vite transform sequence.
