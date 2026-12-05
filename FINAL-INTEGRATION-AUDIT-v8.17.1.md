# FLOORSHIFT 3D — Final Integration Audit (5 December 2026)

## Decision

**Release remains blocked.** The immediate blocker is now identified at the workflow-step level: the latest public production-build workflow stops during the complete Node test suite. Vite's integration checks and production bundling are downstream and therefore have not been reached by that run.

## Evidence observed

1. GitHub Actions production build `8.17 #81` ran on 5 December 2026 at 17:05 against commit `c55556e` and failed. The job annotation identifies **Run the complete Node test suite** as the failed step. The job had not proceeded to the later build-manifest check or Vite build.
2. The previous production build `8.16.9 #80` at commit `9ab9df6` also failed at **Run the complete Node test suite**.
3. `package.json` defines `npm test` as `node --test tests/*.test.mjs tests/commitment-engine-v69.test.cjs`; `npm run check` runs build-manifest, navigation and v8 integration audits; `npm run build` invokes `vite build`, with a postbuild artifact audit.
4. The current `vite.config.js` source registers the mobile plugins through v8.17.0 and defines 20 HTML entries plus the `calloriaChatWidget` build entry.
5. The Organisation Admin plugin at commit `c55556e` contains the individual class-token extraction correction. The Operations Intelligence plugin at the same commit accepts quoted/unquoted `Authorization` keys and requires `Bearer ${session.access_token}`.
6. The live root URL responds and exposes the guest-play entry, career entry and 3D workplace shell. This is only a public entry-page reachability check, not proof of interactive runtime correctness.

## Independent checks run for this audit

- Extracted v8.17.0 overlay Node tests for the Organisation Admin validator and Supervisor Command Centre plugin were executed under Node `v22.16.0`.
- Result: **27 tests passed, 0 failed** across those two new test files.
- This isolated result does not represent the full repository suite. The complete source repository and its full `node_modules` installation were not available in the execution workspace, so the full `npm test`, `npm run check`, `npm run build` and Vercel build could not be rerun here.

## Required next gate

Install the two-file diagnostics overlay in this package, push it, and inspect the uploaded `calloria-node-test-diagnostics-<run number>` artifact. That artifact will isolate the exact failing test file and assertion. Fix the actual failing source/test—not the test gate—then require the workflow to pass these stages in order:

1. dependency install and preinstall checks;
2. complete Node test suite (all files pass);
3. `npm run check` (manifest, navigation and integration audits pass);
4. `npm run build` and postbuild artifact audit;
5. Vercel production build/deployment for the same commit;
6. live desktop/mobile walkthrough of guest application, recruitment assessment/offer, OJT, employed-agent interactions, CRM/cases, knowledge, channels, supervisor, organisation permissions, and 3D model loading.

Supabase and provider-backed workflows require authenticated test accounts and a staging-safe test dataset. Do not use real customer records or send real provider messages during acceptance.

## Known limits

- Public GitHub run summaries expose the failed step but the full test stdout was not publicly accessible to this audit session; the workflow log itself requires an authenticated session.
- No GitHub or Vercel write action was performed.
- No full repository clone was possible from this workspace, so no full production build can be claimed.
- Synthetic browser tests from the v8.14–v8.17 overlays are module-level checks only; they are not a substitute for testing the merged production app.

## Current release status

| Gate | Status | Evidence |
|---|---|---|
| Public repository and current configuration inspected | Pass | `vite.config.js`, `package.json` |
| 20 HTML entries + chat widget declared | Pass (static inspection) | Vite Rollup input map |
| Organisation class-token validator correction present at `c55556e` | Pass (static inspection) | v8.16.8 plugin source |
| Operations Intelligence quoted Bearer-header check present at `c55556e` | Pass (static inspection) | v8.16.2 plugin source |
| New v8.16.9 + v8.17.0 isolated tests | Pass | 27/27 local tests |
| Full Node suite | **Fail / unresolved exact test** | GitHub Actions #81 and #80 annotations |
| Navigation/integration audit | Not reached in failed Actions run | Blocked by test step |
| Full Vite build/postbuild audit | Not reached in failed Actions run | Blocked by test step |
| Vercel deployment for final candidate | Not verified | No successful deployment evidence supplied |
| Live authenticated workflow acceptance | Not run | Requires staging test access |
| Physical Android/iPhone/WebGL acceptance | Not run | Device testing required |

**Do not declare FLOORSHIFT 3D complete until all release gates above are green.**
