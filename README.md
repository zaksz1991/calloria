# CALLORIA Unity 6.3 LTS integration — v8.20.24

This is a targeted integration package for the existing CALLORIA repository. It is not a full repository replacement.

## New in v8.20.24: in-world inbound customer-care practice

A hired employee can walk to the Inbound Customer Care station (station 3) and launch a four-turn simulated delayed-delivery conversation inside the Unity workplace.

The exercise covers:

1. Identity verification and customer privacy.
2. Empathy, acknowledgement and ownership.
3. Evidence-based investigation using verified order/CRM information.
4. A clear resolution, realistic update and next step.

Each decision receives immediate coaching feedback. The exercise has a 100-point practice rubric and a 75-point practice threshold. Players can repeat the scenario. Keyboard users can select answers with 1/2/3; touch users can tap the response buttons.

When completed, Unity sends a bounded result to the browser host. CALLORIA then opens its existing Inbound Customer Care workflow panel. The Unity score is session-only practice feedback. It is not a live customer interaction, saved QA score, CRM case, OJT evidence, trainer approval, certification, employment decision, salary or XP award. Existing JavaScript business engines remain authoritative.

## Included

- Complete Unity project source based on Unity 6.3 LTS `6000.3.30f1`.
- Input System package `1.20.2`.
- Runtime-generated 3D office floor, staff, stations, third-person movement and camera.
- Applicant and employee floor-orientation route.
- New inbound customer-care practice scenario and scoring rubric.
- Browser bridge with allow-listed event types, scenario identity and numeric bounds.
- Vite integration plugin, complete Vite configuration replacement and patch.
- Node contract tests for the Unity host, source transform and simulation contracts.
- Unity Web build menu for Vercel and Android APK output.

## Apply

Copy the package contents into the matching repository paths, replacing same-named files. The key files are:

- `build/calloria-unity6-integration-v82024.mjs`
- `js/calloria-unity6-host.js` and `js/calloria-unity6-host.css`
- `replacements/vite.config.js` (complete Vite config replacement)
- `patches/vite.config.patch` (reference patch only; do not apply both the patch and full replacement)
- `unity/CALLORIA/` (Unity project source)
- `tests/` (targeted Unity integration tests)

The package overlays the Unity 6 integration onto CALLORIA; it does not replace the full CALLORIA application repository. Review the provided Vite replacement against any newer application changes before replacing the live `vite.config.js`.

## Build and release requirements

Open `unity/CALLORIA` with Unity Editor `6000.3.30f1` and install the matching Web Build Support module. Use `CALLORIA → Build → Build Web Player for Vercel` to generate the loader, data, framework and WASM player under `public/unity/calloria/`. The package intentionally contains no compiled Unity player.

Run the included Node tests, the full CALLORIA serial regression suite and production build. Then test keyboard/mouse, touch controls, applicant access restrictions, employee-only practice access, scenario scoring, fallback to Three.js, and the Inbound Customer Care panel on real browsers and devices.

Unity C# compilation, the Unity Web player build, physical-device QA, the complete repository regression suite and live Vercel deployment have not been run by the packaging environment. Do not claim commercial release readiness until those checks pass.
