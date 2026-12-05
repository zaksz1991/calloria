# FLOORSHIFT 3D / CALLORIA v8.13.3 — Mobile Camera Contract Repair

## Scope

This is a targeted source overlay following the v8.13.2 Shift Evidence Ledger bundling repair. It updates the existing mobile-responsive Vite plugin and adds a focused regression suite.

## Change

The current Phase-3 `production-world.js` already places the camera at the player's eye height and updates its yaw/pitch directly. The older mobile repair plugin only recognised a legacy `if (immersive && playerAvatarLayer?.active)` branch and emitted a warning when that branch was absent, even when the native first-person camera was already implemented.

The updated plugin now recognises the native camera contract and treats it as a supported no-op. It retains the legacy mobile guard for older source versions, preserves the desktop GLB avatar path, and continues to use the lightweight first-person adapter on touch devices.

## Not included

- No new 3D player body or third-person camera implementation.
- No change to staff models, animation, recruitment, agent operations, CRM or career progression.
- No claim that player GLBs, real telephony or external enterprise systems are active.
- No database migration, secret, provider credential or environment-variable change.
