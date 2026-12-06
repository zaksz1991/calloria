# CALLORIA Unity 6 QA calibration overlay — v8.20.29

This incremental overlay extends the v8.20.28 Unity 6.3 LTS CALLORIA workplace simulation with a training-only QA calibration exercise at the existing Quality Assurance workstation (station 7).

## New capability

A hired employee can walk to **Quality Assurance** and select the station to review a fictional sample contact. The learner classifies five behaviours against an explicit quality rubric:

1. Empathy and acknowledgement.
2. Identity and data protection.
3. Evidence-based investigation.
4. Accurate promises and expectations.
5. Ownership and case closure.

The sample contains two critical control failures: the agent requests an OTP and makes an unsupported refund guarantee. Learners must identify both. Calibration points are awarded for correct judgements; missing a critical control applies an additional penalty. The practice threshold is 75/100, with both critical controls required.

On completion, the bridge emits only the scenario ID and bounded score. The browser host validates the event, the existing OJT overlay stores it as supplementary practice history, and the integration routes the employee back to the Quality Assurance workspace.

## Integrity boundaries

- The call is a fixed fictional transcript. No real calls, audio, customers or agent records are accessed.
- The score measures the learner's calibration accuracy, not the sample agent's QA score.
- This exercise does not create a production QA scorecard, live contact, CRM case, customer KPI, required OJT completion, trainer sign-off, certification, salary or incentive record.
- Existing employment gating for employee-only workstations remains in place.
- The existing Unity 6 browser host, voice practice runtime, OJT bridge and Three.js fallback remain intact.

## Package contents

- `unity/CALLORIA/Assets/Calloria/Scripts/CalloriaQaCalibrationPractice.cs` — new responsive in-world QA exercise.
- `unity/CALLORIA/Assets/Calloria/Scripts/CalloriaPlayerController.cs` — station 7 routing, movement lock and overlay lifecycle.
- `unity/CALLORIA/Assets/Calloria/Scripts/CalloriaUnityBridge.cs` — bounded allow-list extension.
- `build/calloria-unity6-integration-v82026.mjs` — result routing to Quality Assurance.
- `js/calloria-unity6-host.js` — browser-side scenario allow-list and product metadata.
- `js/calloria-unity6-ojt-evidence-runtime.js` — QA calibration row in supplementary OJT history.
- `tests/` — accumulated Unity integration checks plus the new QA calibration contract suite.
- Updated Unity build metadata and acceptance documentation.

## Apply the overlay

This is an **incremental overlay**, not a full repository replacement.

1. Back up the current CALLORIA project.
2. Copy the contents of `build/`, `js/`, `tests/` and `unity/CALLORIA/` into the matching repository folders, replacing files with matching paths. Do not remove unrelated assets or repository files. Unity may regenerate missing `.meta` files.
3. This package is based on the existing v8.20.28 Unity integration. Keep the registered `calloriaUnity6IntegrationPlugin()` and `calloriaUnity6OjtEvidencePlugin()` entries exactly once in `vite.config.js`. No new Vite plugin registration is required for the QA scenario.
4. Open `unity/CALLORIA/` with Unity Editor `6000.3.30f1`; resolve packages and confirm there are no C# compiler errors.
5. Use **CALLORIA → Build → Build Web Player for Vercel**. Confirm the generated manifest reports product version `8.20.29` and the Unity player loader, data, framework and WASM files exist in `public/unity/calloria/`.
6. Commit the overlay together with the generated Unity Web player. Until the player is generated and deployed, the live site continues using the existing Three.js fallback.
7. Run the full CALLORIA regression gate and production build. Test the QA station on desktop and physical mobile browsers.

## Validation boundary

The accumulated targeted Node suite passed 89 tests, including 10 new QA calibration checks. JavaScript syntax checks, Vite plugin contract tests and ZIP integrity passed. Unity C# compilation, Unity Web player generation, real browser/device testing, the full CALLORIA repository regression suite and Vercel deployment were not performed. See `VALIDATION-RESULTS.txt`.
