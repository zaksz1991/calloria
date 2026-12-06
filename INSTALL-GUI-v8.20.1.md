# CALLORIA v8.20.1 — GUI Installation

## Package type

Cumulative source overlay based on the v8.20.0 source package. It is not a complete application replacement.

## Protect the existing source

The updated runtime was built from the included v8.20.0 `js/production-world.js` file. Before replacing the existing file, compare its SHA-256 with the expected base checksum:

`d30f0a43f22f24f39c41e8f46a7efbb9892ac442975022cf2e42c4f19b647884`

If the hash differs, do not overwrite the file blindly. The project may contain later changes that need to be reconciled first.

## Install using File Explorer

1. Extract `CALLORIA-v8.20.1-Route-Deviation-Recovery.zip`.
2. Open the existing CALLORIA project folder.
3. Confirm the current `js/production-world.js` matches the v8.20.0 base checksum above.
4. Copy the package contents into the existing project root, merging the `js`, `tests` and `docs` folders. Do not copy an extra wrapper folder into the project.
5. Replace `js/production-world.js` and add `js/calloria-route-recovery-core-v8201.mjs`.
6. Add `tests/calloria-route-deviation-recovery-v8201.test.mjs` and `docs/CHANGELOG-v8.20.1.md`.
7. Keep `.git`, `public/assets/`, approved GLB models, `.env` files, Supabase configuration, Vite configuration, package files and unrelated source unchanged.
8. Review the changed-file list before committing.

## Included changes

| File | Action |
|---|---|
| `js/production-world.js` | Replace after checksum comparison |
| `js/calloria-route-recovery-core-v8201.mjs` | Add |
| `tests/calloria-route-deviation-recovery-v8201.test.mjs` | Add |
| `docs/CHANGELOG-v8.20.1.md` | Add |
| Cumulative v8.19.6–v8.20.0 support modules and tests | Preserve / add if absent |
| `README.md`, source review, verification and test results | Add / update release records |

No Vite plugin registration, dependency installation, environment variable, Supabase migration or Edge Function deployment is introduced.

## Acceptance checks

1. Enter immersive mode and follow the route to a workstation.
2. Walk laterally away from the visible floor route by approximately one metre. The system should recalculate after its short cooldown and draw a new route from the player's updated position.
3. Walk normally along a route. It should not continuously flash or replan every frame.
4. Pass a waypoint and move back near a completed segment. Confirm that the passed segment does not mask deviation from the remaining route.
5. Confirm the arrow, distance label and floor ribbon follow the replacement route.
6. Verify that the player is never teleported and still has to use E / INTERACT to open the workstation.
7. Repeat with touch movement on a physical mobile device after the full application build succeeds.
