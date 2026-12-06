# Source review — CALLORIA v8.19.5

## Source basis

The patch is composed against the available `js/production-world.js` source fixture at `tests/fixtures/production-world-v8193.js`, first transformed by v8.19.3 and then v8.19.4. Its Vite transform must therefore be registered after both previous transforms.

## Defects addressed

The joystick already tracked `touchMove.pointerId` for movement updates, but any pointer-down could overwrite that identifier and any pointer-up/cancel/lost-capture event reset the joystick. The RUN button had no pointer owner: a second finger could press or release it and change the sprint state belonging to the first finger.

## Changes

- Joystick acquisition is allowed only when there is no owner or the incoming pointer is the current owner.
- Joystick release events reset movement only when they belong to the active pointer.
- RUN tracks a dedicated `sprintPointerId` and ignores unrelated pointer acquisition and release events.
- Both controls use best-effort pointer-capture release when reset.
- Both controls reset on blur, visibility loss, immersive changes, WebGL context loss and page hide.
- The joystick and RUN controls remain independent, allowing simultaneous use by separate fingers while another pointer controls camera look.
- Ten source anchors are checked exactly once. The transform is idempotent and fails closed if the source shape changes.

## Protected behaviour

The patch does not change player speed, movement physics, collision logic, joystick dead-zone calculations, look sensitivity, scene pointer ownership, workstation activation, desktop keyboard input or pointer-lock behaviour.
