# CALLORIA Unity 6.3 LTS simulation integration — v8.20.23

This is a targeted integration package for the CALLORIA repository. It is not a full repository replacement.

## Engine and platform pin

- Unity Editor: **6.3 LTS `6000.3.30f1`**.
- Input System: **`com.unity.inputsystem` `1.20.2`**.
- Browser target: Unity Web / `BuildTarget.WebGL` scripting API.
- Generated player destination: `public/unity/calloria/CALLORIA/`.
- Generated manifest: `public/unity/calloria/calloria-unity-config.json`.

Unity lists the selected Editor as released December 3, 2026 and the 6.3 LTS support period through December 2027. Unity's package documentation lists Input System 1.20.2 as released for Editor 6000.3.

## What is included

### Unity 6 workplace simulation

- Procedurally generated 3D contact-centre floor with 11 operational areas.
- Third-person player movement, keyboard/mouse controls, touchscreen movement/look/run/use controls.
- Player role and employment context passed from CALLORIA's existing JavaScript application.
- Station interaction using proximity, E key or touch USE.
- Candidate and employee route-based floor orientation mission.
- Direction, distance, current objective and step counter.
- Existing business operations open in the CALLORIA HTML operation panel after a station is selected.

### Guided simulation routes

Applicant route:
1. Reception & recruitment.
2. Training & OJT preview. Candidates see an informational preview only; employee training records remain locked until employment is accepted.

Employee route:
1. Training & OJT.
2. Inbound customer care.
3. Quality assurance.
4. Knowledge & service guide.

The route advances only when the current required stop is interacted with. The browser receives a typed, bounded `calloria:unity-simulation-event` event.

### Existing CALLORIA business engines stay authoritative

Unity provides the 3D environment, player movement, navigation, stations, tutorial guidance and scene interaction. Existing JavaScript engines remain responsible for employment, shifts, queues, customer interactions, telephony simulation, CRM, cases, OJT evidence, trainer approval, QA, performance and persistence.

The guided orientation mission does not award OJT evidence, employment status, certification, salary, XP or persistent progress. It is a floor navigation tutorial only. No live calls or real outbound communications are performed by this Unity scene.

### Browser integration and fallback

- Unity host loads only when a player chooses Play; recruitment pages do not eagerly download the Unity runtime.
- Existing Three.js world remains the fallback when the Unity Web player is absent or fails to initialise.
- The Vite plugin validates the Unity manifest and all required player files.
- Set `CALLORIA_REQUIRE_UNITY6_WEB=1` only after a real Unity player has been built, committed and accepted in browsers. Otherwise, the default optional fallback remains enabled.
- The Unity host validates message type, mission identity, event names and numeric bounds before forwarding orientation events.

## Repository paths

Copy folders into matching repository paths:

- `build/` → repository `build/`
- `js/` → repository `js/`
- `tests/` → repository `tests/`
- `unity/CALLORIA/` → repository `unity/CALLORIA/`
- `public/unity/calloria/` → repository `public/unity/calloria/`

Replace the root `vite.config.js` with `replacements/vite.config.js`. This file is a complete replacement based on the public repository configuration inspected for this package. Reconcile it first if the repository's current Vite configuration has changed since this integration was prepared.

## Build the actual Web player in Unity Editor

1. Install Unity Hub and Editor **6000.3.30f1** with the **Web Build Support** module.
2. Open the project at `unity/CALLORIA` using Unity Hub.
3. Let Package Manager resolve Input System 1.20.2.
4. Set Player → Other Settings → Configuration → Active Input Handling to **Input System Package (New)** or **Both**.
5. Confirm there are no C# compiler errors.
6. In the Editor select **CALLORIA → Build → Build Web Player for Vercel**.
7. Confirm the generated `public/unity/calloria/CALLORIA/Build/` folder contains the loader JS, data, framework JS and WASM files, plus the generated manifest.
8. Commit the generated player together with the integration sources.
9. Run the full CALLORIA Node regression suite and production build before changing the Vercel environment enforcement variable.

The build script also has a separate optional Android APK menu. Android Build Support is needed only for that separate target.

## Validation status

The included Node-side checks pass: 14 new guided-simulation tests and 9 base Unity integration tests. The archive ZIP integrity check also passes.

Not verified by this packaging environment: Unity C# compilation, Unity Web player generation, WebGL runtime, full CALLORIA 373-file regression suite, production Vite build with these files applied, production Vercel deploy, or physical-device browser acceptance. The package does not contain a compiled `.wasm` player. Until the Unity Editor build is generated and accepted, CALLORIA continues to use the existing Three.js simulation.
