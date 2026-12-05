# FLOORSHIFT 3D v8.14.4 — Assessment Mobile Flow

This package addresses one high-impact section of the mobile rebuild: recruitment aptitude questions, practical customer-call assessment, final answer review, employment offer and assessment-not-passed screens.

## Main files

- `vite.config.js` — complete Vite configuration with the v8.14.4 plugin registered after the production gate and shared mobile layer.
- `build/calloria-assessment-mobile-v8144.mjs` — checks registration order and required files; injects the stylesheet into the simulator entry only.
- `public/calloria-assessment-mobile-v8144.css` — responsive layout for the actual recruitment render classes.
- `build/calloria-mobile-first-rebuild-v814.mjs`, `public/calloria-mobile-first-v814.css`, `public/calloria-mobile-first-v814.js` — carried-forward shared mobile layer.
- `tests/` — Node regression tests, realistic assessment DOM fixtures and a Playwright/Chromium viewport test runner.
- `evidence/` — screenshots from those DOM fixtures; the evidence note explains the limits of these screenshots.

## Verification summary

- Node regression tests: 22 passed, 0 failed.
- Chromium layout checks: 35 passed, 0 failed across five assessment states and seven viewport sizes/orientations.
- Recursive CSS declaration parsing: 0 syntax errors.
- JavaScript syntax checks: passed for the modified Vite configuration and relevant plugin/runtime modules.
- Full Vite production build: not run; a complete working repository checkout and its dependencies were not present in this package workspace.
- Physical phone / live production route: not tested.

The mobile acceptance milestone remains open. This is a focused assessment-flow release, not a claim that every application route is now mobile-ready.
