# Core Simulator Mobile Acceptance — v8.16.7

## Navigation

- At widths ≤760px, hide the horizontal/bottom-strip navigation and expose a Menu control in the topbar.
- Drawer contains the existing navigation items in their existing order; it scrolls vertically within the viewport.
- Each navigation item has at least a 44px touch target.
- Menu has an accessible name and accurate `aria-expanded` state.
- Escape, backdrop press and navigation selection close the drawer; Escape/backdrop restore focus to the trigger.
- The menu is absent while the game-first launch or immersive 3D floor is active.
- At widths >760px, original desktop sidebar remains visible and the mobile menu control stays hidden.

## 3D HUD

- Existing joystick, sprint and interact controls are visible on touch/coarse-pointer phones, including landscape, and coarse-pointer tablets.
- Controls respect safe-area insets and retain touch-friendly targets.
- Station operation sheet remains fully inside the immersive view, below its header and above the active movement controls.
- Short landscape sheets scroll internally to reveal all workstation actions.
- Keyboard movement reminder does not overlap touch controls.
- Proximity hint/pointer-lock prompt does not overlap the open station sheet and can return after it closes.

## Functional preservation

- Existing `production-world.js` keeps ownership of movement, camera, sprint, nearest-station detection and interaction events.
- Existing `main.js` keeps ownership of recruitment eligibility, employment status, station access and operations routing.
- No change to authentication, cloud/local saves, Supabase, Three.js, model assets or server logic.

## Acceptance evidence

The v8.16.7 automated suite validates the layout/state contract using synthetic fixtures. Actual live and physical-device acceptance remains separate and is not claimed by this document.
