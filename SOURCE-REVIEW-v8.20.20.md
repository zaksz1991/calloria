# CALLORIA v8.20.20 — Source Review

## Baseline and evidence

- The user-provided diagnostic archive from run 47603909940 reported 370 test files discovered, 277 isolated passes and 93 isolated failures at commit `8406dee`.
- The public `main` `package.json` observed at the time of preparation still used `node --test tests/*.test.mjs tests/commitment-engine-v69.test.cjs` without the UMD preload.
- The current `production-world.js`, GLB integration modules, mobile runtime, policy modules and Vite plugin registration were reviewed as the basis for the updated test contracts.

## Exact scope

- Carries forward the v8.20.18 Node UMD loader and v8.20.19 aggregate/per-file diagnostic wiring.
- Reconciles 18 test files with current exports, runtime lifecycle, office asset policy ownership, first-shift mission wording, Vite transform targets and mobile navigation installers.
- Keeps 22 test-related `.mjs` files in the package, including existing harness/manifest tests.
- Adds no application runtime changes, dependency versions, Supabase migrations or secrets.

## Review notes

- The lobby model URL/licence/triangle budget is asserted from `js/cc0-office-lobby-policy.js`; the integration module owns merge/lifecycle/fallback behaviour.
- Chair URL/licence/triangle limits and tier station IDs are asserted from `js/office-chair-policy.js`; the integration module owns runtime restoration and placement.
- First-shift tests use the live production-world source and current mission module rather than a synthetic fixture that omitted newly required plugin anchors.
- GLB workstation coverage tests exercise the active `calloriaGLBWorldPlugin()` transform against the actual office integration module.
- Mobile-first tests recognise the currently installed `installGameDock`, `installHeaderDrawers` and `installTableScrollRegions` functions instead of the retired `installResponsiveNavigation` helper.

## Limitations

The package workspace does not contain all 370 application test source files, the complete runtime tree, `vite.config.js`, `public/`, or installed Vite dependencies. Therefore it does not independently execute the full application suite or production build. Tests that read existing project modules must run after the overlay is merged into the complete repository.
