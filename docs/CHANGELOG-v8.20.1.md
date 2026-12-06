# CALLORIA v8.20.1 — Off-Route Recovery

## Added

- Remaining-route distance measurement against the active, not-yet-completed waypoint segments.
- Lateral off-route detection with a 0.95 m default threshold.
- Throttled A* recalculation with a 900 ms cooldown to avoid per-frame pathfinding on mobile.
- Recovery route generated from the player's current position to the same collision-safe workstation approach point.

## Preserved

- Player-controlled movement; no teleportation or automatic steering.
- Collision-aware A* routing and route simplification.
- Direction arrow, route distance, safe approach beacon and visible floor ribbon.
- Native multi-touch ownership, joystick, sprint, camera look and workstation interaction.

## Dependencies / configuration

No new external dependency, Vite plugin registration, environment variable, database change or remote integration.
