# CALLORIA v8.19.9 — Obstacle-Aware Workstation Routing

- Added grid-based A* routing against the production collision world.
- Added collision-safe route endpoint snapping and sampled line-of-sight simplification.
- Prohibited diagonal corner cutting around obstacle corners.
- Routed to the confirmed safe standing position behind each station chair (`station.z + 2.18`).
- Added next-waypoint steering, turn instruction and remaining-route distance to the existing wayfinding HUD.
- Moved the 3D beacon to the safe route endpoint.
- Cached route success and failure; route recalculation occurs on target change or 1.6-unit player displacement.
- Preserved existing movement controls and manual workstation interaction.
