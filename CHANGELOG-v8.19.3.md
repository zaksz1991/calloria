# CALLORIA v8.19.3 — Touch Look Sensitivity

## Purpose

Make first-person camera movement comfortable across phones and tablets with different screen sizes and touch preferences.

## Changes

- Adds Soft (0.70×), Normal (1.00×) and Fast (1.35×) touch-look presets.
- Adds an accessible sensitivity cycle button to the existing mobile look caption.
- Saves the user's preference locally on the current device.
- Applies sensitivity consistently to horizontal yaw and vertical pitch during first-person touch drag.
- Leaves desktop mouse sensitivity, player movement, collision, sprint, interaction and workstation logic unchanged.
- Uses a fail-closed Vite transform: changed or missing renderer anchors stop the build rather than producing a partially patched renderer.

## Scope

No new dependency, API, database migration, server endpoint, environment variable, secret or provider integration. This remains a source overlay and requires one plugin registration in the existing Vite configuration.
