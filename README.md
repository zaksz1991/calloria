# CALLORIA Unity 6 + OJT Practice History — v8.20.27

This package extends the v8.20.26 Unity 6.3 LTS workplace simulation. It connects the three existing in-world practice scenarios to the employee's CALLORIA onboarding profile as a separate, supplementary practice-history panel.

## What changes

When a hired employee with onboarding status `in_progress` completes an allow-listed Unity practice scenario, the CALLORIA browser application validates the result and saves a small record in `state.onboarding.unityPracticeSessions`:

- Inbound delayed-delivery customer care.
- Outbound service follow-up.
- Digital account-access support.

Each record stores the scenario, channel, score, 75/100 practice threshold, result, completion timestamp, source and explicit non-production flags. Failed attempts are retained as coaching history. Only the latest 20 are kept. A short replay window prevents an immediate duplicate completion event from being recorded twice.

The OJT overview displays the last/best result and attempt count for each practice scenario.

## Important training and authority boundary

These are **supplementary practice-history records**, not official OJT module completions. They do not set any of the four required onboarding flags (`knowledge`, `logging`, `shadowing`, `supervised`), do not populate `evidence.supervised`, and do not unlock trainer review, certification, workstation allocation or an independent shift. The existing four-module OJT path and trainer attestations remain authoritative.

The Unity scenarios remain synthetic. No live telephone call, email, chat, social message, production CRM case, production QA result, customer KPI, salary, incentive or customer data is created or changed. The saved record contains no customer transcript or free-text response.

Records are saved inside the employee's existing CALLORIA application profile via its existing `saveState()` mechanism. This package does not claim that this new field is cloud-synchronised or available across devices.

## Included files

- `build/calloria-unity6-ojt-evidence-v82027.mjs` — post-order Vite transform for the main application module.
- `js/calloria-unity6-ojt-evidence-runtime.js` — bounded result validation, local profile storage helper and safe OJT history renderer.
- `tests/calloria-unity6-ojt-evidence-v82027.test.mjs` — validation, eligibility, retention, duplicate, rendering and transform tests.
- `patches/vite.config.from-current-main.patch` — add both v8.20.26 Unity and v8.20.27 OJT evidence plugins when starting from the current repository Vite configuration without the Unity integration.
- `patches/vite.config.from-v82026.patch` — add only the v8.20.27 plugin when v8.20.26 is already registered.
- `replacements/vite.config.js` — full Vite configuration snapshot for review; do not blindly replace a newer configuration.
- `unity/CALLORIA/` — carried-forward Unity 6.3 project source from v8.20.26.

## Apply

1. Preserve the existing repository files.
2. Add/replace the package's `build/calloria-unity6-ojt-evidence-v82027.mjs` and `js/calloria-unity6-ojt-evidence-runtime.js` at those exact repository paths.
3. Add `tests/calloria-unity6-ojt-evidence-v82027.test.mjs` under `tests/`.
4. Choose exactly one Vite patch. Use `from-current-main` only when the v8.20.26 Unity plugin has not yet been registered. Use `from-v82026` when it is already registered. Do not apply both.
5. Keep `calloriaUnity6OjtEvidencePlugin()` after `calloriaUnity6IntegrationPlugin()` in Vite's plugin array. Both use post transforms; the OJT evidence bridge must run after the Unity message bridge and OJT runtime have been injected.
6. Commit the overlay, run the targeted tests and then run the full serial CALLORIA regression suite and production build.

The `unity/CALLORIA/` folder is included as reference continuity from v8.20.26; this v8.20.27 web/OJT change does not modify the Unity C# project and does not require a new Unity WebGL player build.

## Validation boundary

The 67 Unity integration tests (including 15 new v8.20.27 OJT bridge tests) and Node syntax checks pass in the packaging environment. Both Vite patches pass `patch --dry-run` against their stated base configurations. The complete 373-file CALLORIA regression suite, full project Vite build, live browser deployment, physical mobile testing and Vercel deployment have not been run. The earlier production regression gate remains a separate release blocker.
