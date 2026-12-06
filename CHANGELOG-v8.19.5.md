# CALLORIA v8.19.5 — Touch-Control Pointer Ownership

## Mobile gameplay controls

- The movement joystick now has strict single-pointer ownership. A second finger cannot overwrite its active pointer.
- The RUN button now has an independent `sprintPointerId` and strict single-pointer ownership.
- Unrelated pointer-up, pointer-cancel and lost-pointer-capture events cannot stop another finger's active joystick or RUN input.
- The joystick and RUN button can be held simultaneously by separate fingers while another pointer controls scene look.
- Both controls release pointer capture on reset when capture is still active.
- Held touch input resets on window blur, page hide, document visibility loss, immersive-state changes and WebGL context loss.

## Compatibility

- Preserves the v8.19.3 touch-look sensitivity presets.
- Preserves the v8.19.4 camera-look pointer ownership layer.
- Does not change player movement speed, collision rules, joystick geometry, look sensitivity, workstation actions, keyboard controls or desktop pointer lock.

## Release handling

- Added a fail-closed Vite transform with ten exact anchors.
- Added 19 focused regression tests.
- Updated cumulative release-marker tests to expect v8.19.5.
- The Vite transform must be registered after v8.19.4 in the exact order documented in `VITE-CONFIG-REGISTRATION-v8.19.5.md`.
