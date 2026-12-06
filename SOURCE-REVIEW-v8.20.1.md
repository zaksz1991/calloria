# CALLORIA v8.20.1 — Source Review

## Source basis

The v8.20.1 runtime extends the included v8.20.0 cumulative runtime snapshot.

| File | Purpose | SHA-256 |
|---|---|---|
| `js/production-world.js` | Integrated off-route re-planning runtime | `926c2e5db987eab40e622d27811945488a647ef918ef6675e957f0e9d1432920` |
| `js/calloria-route-recovery-core-v8201.mjs` | Remaining-route distance and cooldown policy | `066891f94278afe67705078cb73d8565c8b3e155bf49d1aa62a6318f8059dc40` |
| `tests/calloria-route-deviation-recovery-v8201.test.mjs` | New focused tests | `8d3cc7032172ba9a96472615fe0bbdcfd1ef5a6f94d105326357e5438cd68588` |

Expected v8.20.0 base runtime SHA-256: `d30f0a43f22f24f39c41e8f46a7efbb9892ac442975022cf2e42c4f19b647884`.

## Engineering review

- Deviation is measured to the remaining route, beginning at the segment immediately before the next guidance waypoint.
- Completed segments are excluded, so the system does not treat proximity to a path already passed as evidence that the player is still on course.
- Point-to-segment distance uses a clamped projection and safely handles zero-length segments.
- Invalid player or path coordinates return `null`; malformed values cannot trigger a bogus recovery decision.
- Recovery uses a default 0.95 m deviation threshold and a 900 ms minimum interval between deviation-triggered A* searches.
- The previous material-movement and destination-change replan triggers are preserved.
- A replacement route is calculated from the player's actual current X/Z position to the existing collision-safe approach point.
- Movement remains manual. Route recovery does not move or rotate the player, nor does it automatically open a station.
- On immersive exit, route state and recovery timestamp are reset.

## Compatibility

The existing route planner, collision core, waypoint guidance, route ribbon, pointer ownership and touch controls are carried forward. The new module is a local `.mjs` import. No new dependency, build plugin, environment variable, database migration or remote service is introduced.

## Limitations

This overlay does not include the full application package/build configuration. A full Vite production build, real browser/WebGL visual run, physical mobile test and Vercel deployment are not verified here.
