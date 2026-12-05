# v8.16.9 — Organisation Admin Build-Gate Hotfix

## Fixed

- Fixed a false-negative static contract in the v8.16.8 organisation admin Vite plugin.
- Recognises required class names as tokens inside multi-class attributes such as `class="grid two org-grid"` and `class="ops-summary-grid org-summary-grid"`.
- Supports double-quoted, single-quoted and template-literal class attributes.
- Ignores dynamic `${...}` template expressions when checking static class tokens.

## Preserved

- Existing Vite plugin name and registration contract.
- Plugin ordering after `calloria-core-simulator-mobile-v8167`.
- Organisation local/cloud renderers, role permissions, policy enforcement and audit history.
- Existing mobile CSS and HTML injection behaviour.

## Scope

One production file replacement. No Vite config, app logic, database, Supabase or environment changes.
