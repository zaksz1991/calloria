# CALLORIA v8.19.5 — Touch-Control Pointer Ownership

This cumulative source overlay hardens the mobile 3D movement controls. The joystick and RUN button now each track their own active pointer. A second finger cannot take over a held control, and an unrelated finger releasing cannot stop another finger's movement or sprint input.

Held controls are reset on focus loss, page hide, visibility loss, immersive-state changes and WebGL context loss. Each control releases pointer capture on reset when the browser still reports that capture as active.

The v8.19.3 touch-look sensitivity and v8.19.4 scene-look pointer ownership transforms remain in the release and must stay registered before the v8.19.5 transform.

This is a cumulative source overlay, not a full repository replacement. Full-project build, physical-device behaviour and production deployment are not claimed.
