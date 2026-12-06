# CALLORIA Unity 6.3 LTS integration — v8.20.22

This is a targeted integration kit for the CALLORIA repository, not a replacement for the whole repository.

Unity version is pinned to **Unity 6.3 LTS 6000.3.30f1**, a currently supported LTS line. Unity lists support through December 2027. The Input System package is pinned to **1.20.2**, released for Editor 6000.3.

## What this incorporates

- A Unity 6.3 LTS (`6000.3.30f1`) Web player project pinned for the CALLORIA workplace simulator.
- An Input System (`com.unity.inputsystem` 1.20.2) player controller for keyboard, mouse and touchscreen.
- A third-person 3D contact-centre floor with 11 operational zones, staff placeholders, desks, monitors, lighting, collision and station prompts.
- A browser bridge that opens CALLORIA's existing station operation panel when a Unity station is selected.
- A Vite integration plugin that swaps the Unity Web player into the current game canvas after the player chooses Play, with the existing Three.js workplace retained as a fallback.
- A Vite build audit that rejects an incomplete Unity Web player when a manifest is present.
- A separate optional Android APK build menu. This does not replace the WebGL release.

## Runtime boundary

Unity is the 3D world, player movement, spatial navigation and station interaction layer. The existing CALLORIA JavaScript engines remain authoritative for recruitment, employment access, shifts, queues, customer interactions, CRM, cases, QA, performance and saved progress. Selecting a station opens the existing CALLORIA operation panel. The Unity scene does not make live telephone calls, send real outbound communications, or create a second independent employment database.

The included office and staff are procedural prototype geometry. No third-party character packs, paid assets, or unverified stock models are bundled. Import approved/licensed GLB characters and environment assets in a later art pass; do not represent the procedural placeholders as finished photorealistic assets.

## Integration paths

Copy the folders into the matching locations in the CALLORIA repository:

- `build/` → repository `build/`
- `js/` → repository `js/`
- `tests/` → repository `tests/`
- `unity/CALLORIA/` → repository `unity/CALLORIA/`
- `public/unity/calloria/` → repository `public/unity/calloria/`

Replace the repository root `vite.config.js` with `replacements/vite.config.js`. This is a complete 178-line replacement reconstructed from the repository public `main` branch source inspected for this integration, with only the Unity integration import and final plugin registration added. The matching minimal diff is also supplied at `patches/vite.config.patch`. Do not use this replacement against a newer or modified Vite config without reconciling its differences first.

## Build Unity Web player in the Editor

1. Install Unity Hub and Unity Editor **6000.3.30f1**. Add the **Web Build Support** module (Unity 6 labels the browser target Web; the Editor scripting API retains the `WebGL` build target name). Add **Android Build Support** only for the optional APK build.
2. Open Unity Hub → **Add** → **Add project from disk** and select `unity/CALLORIA` from the repository.
3. Let Unity Package Manager resolve `com.unity.inputsystem` 1.20.2.
4. Open **Edit → Project Settings → Player → Other Settings → Configuration**. Set **Active Input Handling** to **Input System Package (New)** or **Both**. Do not set it to **Input Manager (Old)**.
5. In Unity Editor, select **CALLORIA → Build → Build Web Player for Vercel**.
6. The menu creates the WebGL player and `calloria-unity-config.json` under `public/unity/calloria/`. Keep the entire generated folder, including `CALLORIA/Build/` and `CALLORIA/StreamingAssets/`, in the repository.
7. Commit the integration sources and generated player files. After the player is committed, set the Vercel environment variable `CALLORIA_REQUIRE_UNITY6_WEB` to `1` so a missing/incomplete Unity player fails the production build instead of silently falling back.

The build script enables Unity Web data caching for repeat visits. The build script creates the bootstrap scene when missing. A runtime bootstrap adds the procedural Calloria world automatically, so no manual scene assembly is required for this vertical slice.

## Browser behavior

- If the compiled Unity player is present and passes the manifest check, Play launches Unity.
- If the compiled Unity player is absent and `CALLORIA_REQUIRE_UNITY6_WEB` is not enabled, Play uses the existing Three.js simulator.
- If the Unity player fails to initialize, CALLORIA falls back to the existing Three.js simulator and logs the Unity failure to the browser console.
- On a successful Unity station interaction, the existing CALLORIA HTML station panel opens and the existing JavaScript workflow continues.

## Test coverage

`tests/calloria-unity6-integration-v82022.test.mjs` covers exact source anchors, safe failure when anchors change, script injection order, plugin targeting, Web build manifest/file validation and the Input System/host contract.

The Node-side integration test is not a substitute for opening the Unity project, compiling C#, building WebGL, or testing on physical phones. The Unity Editor build and browser/device tests have not been run in this environment. The kit does not contain a compiled `.wasm` Web player; until the Unity Editor build is generated and committed, CALLORIA deliberately continues to use its existing Three.js world.
