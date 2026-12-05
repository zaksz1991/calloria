# FLOORSHIFT 3D / CALLORIA v8.16.7

## Core Simulator Mobile Navigation & 3D HUD

### Added
- A mobile Menu control for the core `index.html` operations shell. The original 17-destination sidebar becomes a vertically scrolling off-canvas drawer on phone widths.
- Accessible menu state with `aria-expanded`, focus on the first destination, Escape/backdrop dismissal, focus restoration, close-on-navigation and breakpoint handling.
- Responsive mobile launch screen spacing and touch-sized launch actions.
- Explicit touch HUD support for coarse-pointer landscape phones and coarse-pointer tablets, including movement joystick, sprint and interact controls. Existing `production-world.js` pointer handlers remain authoritative.
- Station work panel sizing that keeps the operation sheet between the immersive header and the touch controls, with internal scrolling on short landscape screens.
- State observation that suppresses the proximity hint and pointer-lock prompt while the station operation sheet is open, then restores them when the sheet closes.
- Hiding keyboard-only movement instructions on coarse-pointer displays so they do not overlap the touch HUD.

### Preserved
- The existing game launch, recruitment, employment, station access and operations desk workflows.
- Existing Three.js scene, renderer, graphics-quality profile, joystick pointer handling, sprint state and station interaction logic.
- Existing authentication, local/cloud employment saves, Supabase integrations, workstation permissions, customer/call/case logic and asset files.
- Desktop sidebar and desktop operations shell.

### Build integration
- New Vite plugin: `build/calloria-core-simulator-mobile-v8167.mjs`.
- New stylesheet: `public/calloria-core-simulator-mobile-v8167.css`.
- New menu/state runtime: `public/calloria-core-simulator-mobile-v8167.js`.
- Vite plugin validates the root shell, game-state transitions, original 3D touch input hooks and required CSS contracts before injecting assets into `index.html` only.
- Carries forward the v8.16.3 quoted `Authorization` validator correction and the v8.16.4–v8.16.6 mobile plugin chain.
