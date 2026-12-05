# v8.14.2 Verification Report

## Inspected source basis

The public `main` branch was inspected for `vite.config.js`, `package.json`, `index.html`, `styles.css`, `performance-mobile.css`, `agent-desk.html`, `customer-care.html`, `performance.html`, `workforce.html` and `styles/agent-desk.css`.

The current Vite input contains 20 HTML application entries plus the separate chat-widget JavaScript entry. The simulator sidebar contains fifteen navigation actions grouped under Game Menu, Career and Management. Agent Desk uses a three-column `.desk-grid`; Performance, Workforce and Customer Care use independent shells, headers, navigation and layout classes.

The v8.14.1 integration plugin is retained in this package and registered after `calloriaProductionIntegrationGatePluginV8()`. It checks that the plugin is registered exactly once, that there are 20 HTML entries and that both public mobile assets exist.

## Checks run in this package workspace

- Focused Node regression tests: **7 passed, 0 failed**.
- Mobile plugin HTML injection/idempotency contract: **passed**.
- Vite plugin registration and order contract: **passed**.
- Route-specific selector coverage contract: **passed**.
- Mobile navigation drawer/runtime contract: **passed**.
- JavaScript syntax checks: **passed**.
- CSS parsing with `tinycss2`: **49 top-level rules, 0 parse errors**.
- ZIP integrity: see package checksum manifest.

## Not run / not established

- Full repository Node test suite.
- Full Vite production build and post-build artifact audit.
- GitHub Actions or Vercel deployment.
- Visual browser testing of the live application at 320/360/390/430px.
- Physical Android/iPhone touch testing.
- Successful task completion across every production route.

The isolated mobile layout fixture is included to help inspect the shared responsive layer; it is not a copy of the live app and does not substitute for acceptance on actual application screens.

## Release status

**Prepared, not deployed.** The previous user-provided Vercel logs established a successful Vite compile but a later post-build artifact audit failure for the v8.13 shift ledger. This v8.14.2 package does not claim to fix that separate artifact-audit failure. That failure must be retested against the current repository after the relevant v8.13.2 ledger bundling repair has been merged.
