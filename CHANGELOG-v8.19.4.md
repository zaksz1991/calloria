# CALLORIA v8.19.4 — Multi-Touch Look Control

## Purpose

Stabilise touch camera-look gestures when players use more than one finger. The previous scene drag handler used a single boolean for every pointer, so an unrelated pointer-up or pointer-move could take over or cancel the camera gesture.

## Changes

- Track the exact pointer ID that owns an active camera-look drag.
- Ignore additional scene pointers while another pointer owns camera-look.
- Ignore pointer-move events from non-owner fingers.
- Ignore pointer-up, pointer-cancel and lost-pointer-capture events from non-owner fingers.
- Allow a separate finger to continue operating the movement joystick or alternative D-pad while the scene finger controls camera look.
- Release pointer ownership on window blur, page visibility loss and immersive mode changes.
- Best-effort release pointer capture when a gesture is reset.
- Preserve the v8.19.3 touch-look sensitivity setting and desktop mouse/pointer-lock behaviour.

## Scope

No movement physics, workstation proximity, interaction action, player speed, camera limits or persistence formats are changed. The new logic is limited to ownership of the existing scene pointer gesture.
