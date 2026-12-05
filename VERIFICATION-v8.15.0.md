# v8.15.0 verification report

## Scope

Targeted mobile layout and focus navigation for `agent-desk.html`. The Vite plugin checks that the production integration gate, shared mobile plugin, assessment plugin and Agent Desk plugin are registered exactly once and in the expected order. It checks the configured `agentDesk` HTML input and required CSS/runtime files. It injects the new stylesheet and runtime only into the Agent Desk HTML entry.

## Results

- Node regression tests: **32 passed, 0 failed** (v8.15 Agent Desk tests plus carried-forward v8.14 assessment, shared mobile and header-navigation regression tests).
- Chromium fixture tests: **8 passed, 0 failed** across 320×740, 360×800, 390×844, 430×932, 844×390 landscape, 768×1024, 1024×768 and 1280×800.
- No document-level horizontal overflow was detected in the eight tested viewports.
- Selected-item promotion, return-to-queue control, selected-card visibility in the horizontal queue strip (at least 95%), keyboard focus restoration and second-item selection passed in the browser fixture.
- JavaScript syntax checks passed for the Vite config and changed/new plugin/runtime modules.
- New Agent Desk CSS parsed with **0 syntax errors**.
- ZIP archive integrity check passed.

## Test fixture boundary

Chromium tests use a synthetic fixture based on the current `agent-desk.html`, `styles/agent-desk.css` and `js/agent-desk-workbench.js` structure. Queue data and work-item content in the fixture are static. The browser suite does not sign in, connect to Supabase, call Edge Functions, execute server-side workflow actions, or test the live production page. Evidence screenshots are from this fixture, not production.

## Not performed

The full Vite production build was not run because the complete repository checkout and dependency tree were not available in this package workspace. GitHub Actions, Vercel deployment, deployed-route validation, and physical Android/iPhone testing were also not performed. The release is therefore not represented as deployed or as certification of whole-app mobile responsiveness.

## Package type

This is a **cumulative targeted overlay**, not a full repository replacement. It contains the v8.14 mobile and assessment layers, the v8.15 Agent Desk addition, tests, fixtures, documentation and evidence. Preserve unlisted project source, `.git`, assets/models, Supabase files, environment settings and other application routes.
