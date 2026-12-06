# CALLORIA v8.19.4 — Multi-Touch Look Control

This cumulative overlay fixes pointer ownership in the mobile 3D scene camera controller.

A single pointer ID now owns camera-look movement for the duration of a drag. Other fingers cannot move the camera or cancel the owner gesture by sending unrelated pointer-move or pointer-release events. A player can therefore keep one finger on the existing joystick or D-pad and use another finger to look around the workplace.

The previous mobile navigation, recruitment assessment, accessibility, gameplay HUD, keyboard-aware workstation, alternative movement and touch-look sensitivity layers are carried forward.

See `INSTALL-GITHUB-v8.19.4.md`, `VITE-CONFIG-REGISTRATION-v8.19.4.md`, `SOURCE-REVIEW.md` and `VERIFICATION-v8.19.4.md`.

This is not a full repository replacement. A full Vite build, device test and production deployment are not claimed.
