# CALLORIA v8.19.0 — Gameplay HUD Layout Recovery

## Purpose

Repair stale mobile gameplay overlay spacing when touch controls or workstation panels become hidden, collapse to zero height, or return after page/device state changes.

## Changes

- Added a pure layout measurement core that normalises rendered overlay heights, rejects hidden/invalid measurements and caps values to the visible viewport.
- Added a runtime coordinator that always writes dock and station-panel CSS variables, including explicit `0px` values when those overlays are hidden. This clears stale offsets instead of retaining the last visible measurement.
- Added live visibility checks for the `hidden` property, `.hidden` class, `aria-hidden`, computed `display` and computed `visibility`.
- Added resynchronisation on `pageshow`, `visibilitychange`, fullscreen changes, viewport resize/scroll, orientation changes and element size/visibility mutations.
- Added CSS recovery rules so workstation panels and station hints can use the screen area again when the touch dock is hidden.
- Kept gameplay movement, joystick, RUN/USE handlers, station business logic, recruitment, assessment, data persistence and backend operations unchanged.
- Advanced the visible application label to v8.19.0 and preserved all prior v8.17.6–v8.18.9 overlay modules and tests.

## Scope

This is a cumulative source overlay for the existing CALLORIA application. It is not the full application repository. No game engine, model, backend, database, environment setting or dependency is replaced.
