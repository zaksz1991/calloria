# FLOORSHIFT 3D / CALLORIA v8.15.0 — Cumulative Mobile Workflow Upgrade

This is a cumulative, targeted overlay package. It carries forward the v8.14.2 shared mobile and header-navigation work, the v8.14.4 recruitment assessment mobile flow, and adds the v8.15.0 employed-agent Agent Desk mobile workflow.

## v8.15.0 addition

- `build/calloria-agent-desk-mobile-v8150.mjs` — Vite integration checks and Agent Desk-only asset injection.
- `public/calloria-agent-desk-mobile-v8150.css` — phone/tablet queue, interaction, metadata, controls, wrap-up, activity and service-knowledge layouts.
- `public/calloria-agent-desk-mobile-v8150.js` — focus navigation between a selected interaction and the queue; it does not change the workbench's business logic.
- `tests/agent-desk-mobile-v8150.test.mjs` and the fixture/browser runner — integration, regression and responsive-layout coverage.
- `docs/AGENT-DESK-MOBILE-ACCEPTANCE-v8150.md` — manual acceptance requirements.

## Carried-forward v8.14 components

- `build/calloria-mobile-first-rebuild-v814.mjs`
- `public/calloria-mobile-first-v814.css`
- `public/calloria-mobile-first-v814.js`
- `build/calloria-assessment-mobile-v8144.mjs`
- `public/calloria-assessment-mobile-v8144.css`
- Previous regression suites, fixtures, evidence and acceptance documentation.

## Verification summary

- Node regression tests: 32 passed, 0 failed.
- Chromium Agent Desk fixture checks: 8 passed, 0 failed across phone, landscape, tablet and desktop viewports.
- New Agent Desk stylesheet parse: 0 syntax errors.
- JavaScript syntax checks: passed.
- Full Vite production build, GitHub Actions, Vercel deployment, live production route and physical-device testing: not performed.

This package does not certify the whole application as mobile responsive. It is not a full repository replacement. Follow `INSTALL-GITHUB-v8.15.0.md`; preserve all unlisted source files, `.git`, public assets/GLBs, Supabase configuration and environment settings.
