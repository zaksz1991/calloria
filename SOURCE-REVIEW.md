# CALLORIA v8.19.0 — Source Review

## Baseline inspected

The v8.18.9 overlay supplied the current gameplay HUD coordinator and stylesheet. The runtime measured `#touchControls` and `#stationPanel`, but only wrote the touch-dock CSS variable when the measured height was positive. When the dock became hidden or measured zero, the previous nonzero value could remain on the root element and continue reserving screen space. The station-panel measurement also needed a consistent reset path.

## Correction

The new v8.19.0 layout-recovery core computes bounded dimensions and a complete CSS-variable snapshot. The runtime writes every variable on every update. A hidden/zero-sized overlay therefore explicitly writes `0px`. The runtime also recognises hidden and assistive-technology-hidden states and refreshes after browser lifecycle changes.

## Protected areas

The change does not bind pointer/touch events to the joystick, modify game movement state, change workstation actions, modify candidate assessment/scoring, or touch CRM, Supabase, APIs, authentication or customer data.

## Integration

`index.html` links the new root stylesheet and loads the new runtime after the existing v8.18.9 gameplay HUD module. The runtime has no CSS import; this avoids resolving a root-level stylesheet relative to the `js/` directory.

## Limits

The package is cumulative for the available v8.18.4–v8.18.9 overlays, not a complete application snapshot. No production Vite build, browser WebGL test, physical-device test or live deployment is claimed.
