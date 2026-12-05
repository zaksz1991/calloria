# Build Failure Analysis — v8.16.9

## Deployment evidence

The supplied Vercel log for commit `a0f1b7a` shows that all of the following completed successfully:

- Node 22 installation preflight.
- Navigation integrity audit: 20 pages, 17 home views and 206 local references.
- v8 integration audit: 11 ordered workforce plugins, 20 HTML pages and 74 import-graph files.
- Configuration checks for plugins v8.14 through v8.16.7.

The first failure was:

`[calloria-organization-admin-mobile-v8168] js/main.js no longer satisfies contract: class="org-grid".`

The Vite error occurred during plugin `configResolved()` before production bundling began.

## Confirmed cause

At commit `a0f1b7a`, the actual `js/main.js` organisation renderer emits the wrapper with this class attribute:

`<div class="grid two org-grid">`

It also emits its metrics wrapper as:

`<div class="ops-summary-grid org-summary-grid">`

The v8.16.8 plugin checked `source.includes('class="org-grid"')`. This only matches when `org-grid` is the entire class attribute. It cannot match a valid class list containing additional classes.

The original source also contains the expected local and cloud render functions and all the static organisation class names used by the validation contract.

Source inspected:

- `js/main.js` at commit `a0f1b7a`: https://raw.githubusercontent.com/zaksz1991/calloria/a0f1b7a/js/main.js
- Organisation renderer, local layout: lines 1910–1961.
- Cloud organisation renderer: lines 1962–2014.
- `styles.css` organisation rules: line 326: https://raw.githubusercontent.com/zaksz1991/calloria/a0f1b7a/styles.css

## Fix

The v8.16.9 replacement keeps the same plugin name so the current Vite config continues to register it exactly once. It now parses class attributes and validates each required class as a static token. It removes `${...}` dynamic segments before token comparison, so dynamically computed classes cannot satisfy static layout requirements accidentally.

It does not weaken the validation of renderer functions, HTML navigation hooks, CSS selectors, stylesheet presence, Vite base path or plugin order.

## Scope and next build

The supplied patch changes only:

`build/calloria-organization-admin-mobile-v8168.mjs`

The local regression suite validates the actual multi-class attribute shape and negative cases. A complete Vite build has not been run here because the complete repository/dependency tree is not present in this hotfix workspace. The next Vercel deployment is required to confirm that Vite proceeds beyond this plugin gate and completes bundling.
