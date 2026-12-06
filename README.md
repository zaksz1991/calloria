# CALLORIA v8.20.1 — Off-Route Recovery

This cumulative source overlay extends v8.20.0 with route-deviation detection and controlled route recovery in the 3D workplace.

## User-facing change

When the player walks away from the active collision-safe route, CALLORIA measures their distance from the uncompleted route. Once the deviation reaches 0.95 metres and the 900 ms recovery cooldown has elapsed, the runtime recalculates an A* route from the player's current position to the workstation's safe approach point. The floor trail, arrow and distance then follow the replacement route.

Earlier, already-passed route segments are excluded from the deviation calculation. This prevents a player who has passed a turn from being considered on-route merely because they remain near an old segment. Existing movement remains manual; recovery does not teleport or steer the player.

## Package contents

- `js/production-world.js` — updated runtime integrating throttled off-route recovery.
- `js/calloria-route-recovery-core-v8201.mjs` — pure remaining-path distance and recovery policy helpers.
- `tests/calloria-route-deviation-recovery-v8201.test.mjs` — focused unit and runtime integration tests.
- Prior v8.19.6–v8.20.0 support modules and cumulative regression tests.
- Installation, source review, changelog and verification records.

## Compatibility

No new npm dependency, Vite plugin registration, database migration, environment variable, Supabase function or remote service is required. The new helper is imported directly by `js/production-world.js`.

## Verification boundary

All included Node tests, JavaScript syntax checks, relative import checks and archive integrity checks are executed against this overlay. The full application package/build configuration is not part of this source overlay, so a full Vite production build, live WebGL visual validation, physical Android/iOS testing and production deployment are not claimed.
