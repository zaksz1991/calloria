# CALLORIA v8.19.2 — Source Review

## Baseline inspected

The v8.19.1 overlay provides keyboard-aware mobile workstation layouts. Its inherited 3D workplace already has a touch joystick (`#touchJoystick`) and RUN/USE controls. The existing world runtime consumes `KeyW`, `KeyA`, `KeyS` and `KeyD` through its document-level keyboard handler and applies held keys in the existing player update loop. The joystick itself is drag-only and is not a simple set of direction buttons.

## Improvement

The new runtime adds an opt-in four-way D-pad inside the existing `.touch-movement` control area. It dispatches the same WASD key transitions that the existing world runtime consumes, so no movement engine rewrite or duplicate movement loop is introduced. A button-mode toggle hides the original joystick only while the D-pad mode is selected.

The pure helper tracks multiple sources per direction. This prevents one finger releasing a direction still held by another finger. It also supports short, bounded movement pulses for assistive-technology activations that expose click without a sustained pointer sequence.

## Safety and preservation

- Existing joystick event handlers are not rebound or replaced.
- Existing RUN and USE button handlers are not changed.
- No game movement formulas, camera control, physics, collision, workstation routing or career state are modified.
- Held directions release on pointerup, pointercancel, lost pointer capture, window blur, pagehide, visibility loss, game exit, workstation text focus and software-keyboard activation.
- D-pad mode is opt-in; joystick remains the default.
- The new UI is created only when the page has a coarse pointer or touch points.
- No network request, persistence, telemetry or backend call is introduced.

## Integration

`index.html` links the new stylesheet from the document root and loads the D-pad runtime after the existing gameplay layout recovery runtime. The runtime imports its pure controller helper from `js/`. The stylesheet is not imported through a JavaScript relative CSS path.

## Known limits

Synthetic WASD keyboard events rely on the current world runtime's existing document-level keyboard contract. A future replacement of that input contract would require updating the adapter. Click-only assistive activation creates a short 180ms movement pulse; actual TalkBack/VoiceOver gestures and movement feel require physical-device validation.

## Verification boundary

The cumulative packaged test suite and static source checks passed. The full Vite production build, actual browser WebGL playtest, Android/iOS devices, screen readers and production deployment were not run in this workspace.
