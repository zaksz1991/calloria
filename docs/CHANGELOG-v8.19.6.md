# CALLORIA v8.19.6 — Native Touch Ownership

## Changes

- Added explicit pointer ownership to camera drag, movement joystick, and sprint input.
- Prevented later pointers from taking over an active joystick or sprint control.
- Filtered pointer-move, pointer-up, pointer-cancel, and lost-pointer-capture events by the active control owner.
- Kept camera, joystick, and sprint pointer ownership independent so simultaneous multi-touch actions can coexist.
- Added forced control cleanup for browser blur, hidden pages, pagehide, immersive transitions, and WebGL context loss.
- Moved pointer ownership primitives into a small importable module for isolated regression testing.

## Compatibility

- Existing workstation approach and interaction callbacks are unchanged.
- Existing WASD / arrow-key movement and desktop pointer-lock look are retained.
- No additional runtime dependency, Vite plugin registration, database change, or environment variable is required.
