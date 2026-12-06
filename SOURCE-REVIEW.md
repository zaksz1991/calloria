# CALLORIA v8.19.1 — Source Review

## Baseline inspected

The v8.19.0 gameplay layout recovery runtime already observes touch controls and workstation panel visibility and clears stale dock/panel offsets. However, it did not distinguish an in-game text field opening a software keyboard from an ordinary viewport resize. The joystick/action dock could therefore remain visible and compete with the station form for the reduced phone viewport.

## Correction

The layout recovery runtime now detects a software keyboard only when an editable element inside `#stationPanel` has focus and viewport occlusion exceeds a conservative threshold. It uses VisualViewport resizing and the VirtualKeyboard API where available. While open, it writes a keyboard state, sets the dock reservation to zero, hides touch controls/station hints, constrains the workstation panel to the visible viewport and scrolls the focused control into the panel's visible area.

## Safety and preservation

- The runtime does not intercept or rewrite input values.
- It does not submit, cancel or validate workstation forms.
- It does not bind new joystick, RUN or USE handlers.
- It does not modify game movement, workstation actions, assessment scoring, recruitment, CRM, Supabase, APIs or authentication.
- Keyboard mode does not activate for desktop devices or unrelated page-level forms.

## Integration

`index.html` loads the new CSS after the v8.19.0 recovery stylesheet. The existing v8.19.0 runtime entry remains in place and its implementation is updated to import the pure v8.19.1 keyboard-state helper. The stylesheet is linked from the document root rather than imported through a relative JavaScript CSS path.

## Known limits

Keyboard visibility depends on the browser exposing viewport shrinkage or VirtualKeyboard geometry. Devices that display a floating keyboard without reporting either signal may not activate automatic dock suppression. Android/iOS real-device testing is still required.

This package is a cumulative v8.18.4–v8.19.1 source overlay, not a full CALLORIA application snapshot. A full Vite build, browser WebGL test, physical-device test and production deployment are not claimed.

## Focus/keyboard dismissal race handling

A focusout event can occur just before the operating system finishes collapsing its software keyboard. The runtime retains the keyboard-open state while reported viewport occlusion remains above the detection threshold, so the touch dock does not flash back over a keyboard that is still visible. The state automatically clears once viewport/VirtualKeyboard occlusion recovers.
