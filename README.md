# FLOORSHIFT 3D / CALLORIA v8.15.1

## Agent Desk mobile navigation and interaction composer

This is a targeted cumulative overlay for the existing CALLORIA repository. It adds two changes to `agent-desk.html` only:

1. A compact mobile menu with an accessible expanded/collapsed state, keyboard Escape handling, focus return, outside-click closing and link-triggered closing.
2. A mobile create-interaction dialog whose content scrolls independently from a separate action footer. The submit button remains associated with the original form and continues to use the existing submit handler. The form fields are stacked and sized for touch input.

The v8.15.1 runtime does not call Supabase, perform network requests, modify queue records, or change authentication, permissions, CRM, case references, field validation or work-item state. On desktop, the original navigation and in-form submit button are restored. The navigation also wraps on compact desktop widths to prevent page-wide horizontal overflow.

## Package boundary

The package is not a complete repository. It replaces the root `vite.config.js` and adds the two new build/public assets. It assumes the existing repository retains all other source and plugin files, including the v8.15.0 Agent Desk mobile plugin and assets, shared mobile plugins, Vite entries, application JavaScript, CSS, models, Supabase functions, environment settings and `.git` directory.

The included root Vite config is based on the current public `main` branch config inspected on 5 December 2026, with v8.15.1 registered after v8.15.0. Do not replace a newer local config without reconciling its additional changes.

## Test evidence

- 9 Node plugin/integration tests passed.
- 166 Chromium fixture checks passed across 8 viewport sizes/orientations.
- CSS parsing and JavaScript syntax checks passed.
- Browser fixture structure follows the current Agent Desk HTML, including the dialog being a sibling of `.desk-shell`, not a descendant.

The browser fixture is synthetic. It is not a live production page or full application build.
