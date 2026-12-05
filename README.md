# FLOORSHIFT 3D v8.16.7 — Core Simulator Mobile Upgrade

This is a cumulative targeted overlay for the CALLORIA core simulator at `index.html`.

The release addresses the core game's narrow-screen navigation and the 3D floor's touch HUD. It replaces the cramped mobile navigation strip with a focused accessible drawer, makes the existing launch actions mobile-sized, ensures the original joystick/sprint/interact controls are exposed on coarse-pointer portrait/landscape/tablet screens, and positions the station operation sheet clear of the touch controls.

The original `js/main.js`, `js/production-world.js`, `styles.css`, game state, Three.js renderer, business logic and Supabase integrations remain authoritative and are not replaced.

## Package type

Cumulative targeted overlay — **not** a complete repository replacement. It carries the v8.16.6 build configuration and the v8.16.3 Operations Intelligence validator correction. Follow `INSTALL-GITHUB-v8.16.7.md` and preserve all unlisted project files, the `.git` directory, model assets and configuration.

## Verification summary

- 13 Node integration tests passed.
- 353 Chromium browser assertions passed across nine viewport configurations.
- 0 CSS parser errors.
- JavaScript syntax checks passed.
- ZIP archive integrity passed.

The browser tests use a synthetic fixture based on inspected production DOM/source contracts. They do not constitute a live production build, real GLB/WebGL test or physical-device certification. See `VERIFICATION-v8.16.7.md` for the exact boundary.
