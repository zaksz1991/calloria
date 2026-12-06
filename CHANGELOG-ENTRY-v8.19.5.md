# v8.19.5 — Touch-Control Pointer Ownership

- Added independent pointer ownership to the mobile movement joystick and RUN control.
- A second finger cannot take over an active joystick or sprint press.
- An unrelated pointer-up, pointer-cancel or lost-pointer-capture event cannot release another finger's control.
- Added best-effort pointer-capture release when controls reset.
- Reset held touch controls on window blur, visibility loss, immersive-state changes, WebGL context loss and page hide.
- Preserved separate simultaneous use of joystick, RUN and scene camera-look controls.
