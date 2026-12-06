# CALLORIA v8.19.2 — Accessible Button Movement

## Added
- Optional button-based movement as an alternative to the mobile joystick.
- Clearly labelled Forward, Left, Backward and Right controls with visible pressed states.
- Simultaneous direction ownership so diagonal movement works without one pointer releasing another pointer's key.
- Short bounded movement pulses for assistive-technology button activation that exposes click without a press-and-hold pointer sequence.
- Automatic held-key release on pointer cancellation, game exit, window blur, page hiding, workstation text entry and software-keyboard activation.
- Compact landscape layout and visible keyboard focus styles.

## Preserved
- Existing joystick movement and its pointer handlers.
- Existing RUN and USE action handlers.
- Original WASD and arrow-key movement implementation.
- Game simulation, workstation actions, assessment, recruitment, CRM, persistence and backend logic.

## Scope
This is a cumulative mobile/accessibility source overlay through v8.19.2. It is not a complete CALLORIA application backup. No dependency, database migration, environment variable, API endpoint, provider secret or Vercel setting is changed.
