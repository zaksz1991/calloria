# CALLORIA Unity 6 simulation increment — v8.20.25

This is an overlay on top of the previous `calloria-unity6-integration-v82022` package. It adds a guided, playable floor-orientation loop to the Unity 6.3 LTS workplace simulation.

## Added gameplay

- Applicant route: Reception & recruitment (station 1) → Training & OJT (station 2).
- Employee route: Inbound customer care (station 3) → Quality assurance (station 7) → Knowledge & service guide (station 9).
- A current objective panel displays the next stop, distance and relative direction, and tells the player when to press E or tap USE.
- Using the correct station advances the orientation route and reports a bounded event to the browser host.
- Using another station does not skip the required objective.
- Applicant access restrictions run before orientation progress is recorded.
- Browser receives `calloria:unity-simulation-event` and completion feedback.

## Authority and safety boundary

This is an exploration/orientation tutorial only. It does **not** award OJT evidence, trainer approval, employment status, certification, salary, XP or persistent player progress. The current CALLORIA JavaScript business engines remain authoritative. The event bridge accepts only three allow-listed event names, two known mission IDs and bounded integer progress values. Existing station interactions still open the existing CALLORIA HTML operation panel.

## Apply overlay

Copy the contents of this package into the matching existing repository paths, replacing same-named files:

- `unity/CALLORIA/Assets/Calloria/Scripts/CalloriaOrientationMission.cs` — new file.
- `unity/CALLORIA/Assets/Calloria/Scripts/CalloriaPlayerController.cs` — replacement.
- `unity/CALLORIA/Assets/Calloria/Scripts/CalloriaUnityBridge.cs` — replacement.
- `js/calloria-unity6-host.js` — replacement.
- `build/calloria-unity6-integration-v82025.mjs` — replacement (the existing Vite import path remains unchanged).
- `tests/calloria-unity6-simulation-v82023.test.mjs` — new test.

This overlay assumes the v8.20.25 integration kit is already installed, including its Vite plugin registration, Unity project, host CSS and Unity Web build menu. It does not replace `vite.config.js` or include a compiled Unity player.

## Verification

Run the new Node test using the existing project test loader and test command. Also rerun the full CALLORIA serial suite and production build. Open the Unity project in Editor `6000.3.30f1`, confirm there are no C# errors, rebuild the Web player, and complete the orientation acceptance checks in a browser and on physical mobile devices.

The packaging environment cannot run the Unity Editor or generate the `.wasm` player. Do not mark this integration as Unity-compiled or commercially release-ready until those checks are completed.
