# Source Review — CALLORIA v8.19.3

## Source inspected

The available `production-world.js` source record was materialized from the CALLORIA Library file `production-world.js` (74,641 bytes). SHA-256: `9e67aa9191fa070f72a523d525e6c977eed6b53f250ce3907a9d58ebdb94ed97`.

It contains the first-person camera drag controller with exact touch yaw and pitch expressions. The current code already supports dragging the 3D scene to look around on touch devices; this release does not claim to add touch-look itself. It adds user-adjustable sensitivity to that existing capability.

## Transform anchors

- Touch movement state: exactly one match.
- Existing coarse-pointer yaw gain expression: exactly one match.
- Existing pitch gain expression: exactly one match.

The Vite plugin adds one import from the new sensitivity core and multiplies the existing mobile yaw and pitch deltas by the selected preset. Desktop gain remains 1.0. If any anchor is missing or duplicated in the current renderer, the plugin throws and stops the build before a partial transform can be emitted.

## Scope limits

The source record was available in the Library and is not a live checkout of the production branch. The actual repository's Vite configuration must register the supplied plugin, and its production build must verify that the current `production-world.js` still matches the guarded anchors. No full application source, renderer file or GLB asset is replaced by this overlay.
