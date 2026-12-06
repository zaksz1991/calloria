# v8.19.8 — Station Wayfinding

## Added

- Pure nearest-workstation cue calculation using the authored safe approach point at `station.z + 2.05`.
- Player-relative direction calculation aligned with the existing YXZ camera yaw / movement convention.
- Nearest-workstation HUD with station label, distance readout, approach/ready state and direction arrow.
- Animated floor ring, vertical light beam and beacon at the selected station approach point.
- Limited live announcement for target changes and entering/leaving interaction range.

## Preserved

- Twelve existing station records and interaction callbacks.
- Existing 2.9-unit interaction range.
- `E` key and touch INTERACT behavior.
- v8.19.6 independent camera, joystick and sprint pointer ownership.
- v8.19.7 player collision, swept movement and workstation approach positions.

## Not included

- Automatic pathfinding or movement.
- New database, account, network, npm or environment requirements.
