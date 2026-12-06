# CALLORIA v8.20.16 — Source Review

## Finding 1 — Product/deployment identity drift

The source release manifest declares `v8.20.10`, while the current homepage contains `CALLORIA · RELEASE v8.19.5`. The production HTTP smoke checks both the source manifest and deployed page and fails when they disagree. The consolidated install includes an exact one-line correction for `index.html`.

## Finding 2 — Missing production HTTP acceptance workflow

The public repository's visible workflow list contained the GLB audit/optimization workflow, production build and production regression gate. A separate production HTTP verification workflow was not present. This package adds a daily and manual check for all 20 Vite HTML routes, referenced same-origin resources, the release manifest, staff diagnostics and five build-bundled staff GLB binaries.

## Finding 3 — GLB optimizer had unnecessary write privileges

The existing GLB workflow allowed `contents: write`, optimized assets on a normal matching push and defaulted manual optimization to true. This package replaces it with repository read-only permissions, a manual opt-in defaulting to false, review-only artifacts and no Git commit/push step.

## Finding 4 — Asset gap documentation was stale

The repository asset register already distinguished locally bundled staff models and externally configured office assets, but the root asset-gap report still stated that several already-integrated office categories were missing. This package reconciles the gap report and CC0 provenance with the active policy files and asset register.

## Change scope

- Replace customer-facing README, root asset gap report, staff provenance, asset register/checklist, source release manifest and GLB optimizer workflow.
- Add the production HTTP smoke workflow, runner, regression tests and operator documentation.
- Add the safer GLB optimization workflow regression test, fixture references, policy and changelog.
- Update only the displayed `index.html` release label from v8.19.5 to v8.20.10, as documented in the patch note.
- No gameplay runtime, Vite plugin registration, package dependencies, package scripts, Supabase migration, secret or environment variable changes.
