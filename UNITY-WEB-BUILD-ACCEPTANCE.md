# CALLORIA Unity 6.3 LTS browser build acceptance — v8.20.26

## Build identity

- Editor: Unity 6.3 LTS `6000.3.30f1`.
- Input package: `com.unity.inputsystem` `1.20.2`.
- Target: Web / browser (Unity `BuildTarget.WebGL`).
- Output: `public/unity/calloria/CALLORIA/`.
- Product version: `8.20.26`.
- Compression: Disabled for the configured static hosting path; do not change without configuring and verifying correct response headers.

## Unity Editor acceptance

| Area | Required result |
|---|---|
| Project import | Opens with the pinned Editor and resolves the Input System package. |
| Input configuration | Input System Package (New) or Both is active. |
| C# compile | No red compiler errors. |
| Bootstrap | Runtime creates one CALLORIA world, bridge and player. |
| Web build | Build menu generates loader JS, data, framework JS, WASM and manifest. |
| Product metadata | Generated manifest says productVersion `8.20.26` and Editor 6000.3.x. |

## Runtime acceptance

| Test | Required result |
|---|---|
| Play start | Unity loads only after the user selects Play. |
| Desktop movement | WASD/arrows move; right mouse drag looks; Shift runs; E interacts. |
| Mobile movement | Left-side touch moves; right-side touch looks; RUN and USE areas work without accidental page scrolling. |
| Candidate floor route | Reception → Training & OJT preview. |
| Candidate access | Candidate can preview training but employee training records remain locked until offer acceptance. |
| Employee floor route | Training & OJT → Inbound customer care → QA → Knowledge & service guide. |
| Route order | Correct current stop advances the tour; another station does not skip an objective. |
| Guidance | Mission panel shows current stop, direction, approximate distance and nearby USE prompt. |
| Inbound Customer Care (station 3) | A hired employee starts the Unity delayed-delivery practice loop; the HTML inbound workflow panel opens after the practice result. |
| Outbound Campaigns (station 4) | A hired employee starts the Unity service-follow-up practice loop; the outbound workspace opens after the practice result. |
| Digital Support (station 5) | A hired employee starts the Unity live-chat account-access practice loop; the Digital Support workspace opens after the practice result. |
| Other operational stations | Interacting with QA, knowledge and other permitted stations still opens the existing CALLORIA station panel and JavaScript workflows. |
| Employment context | Current hired/not-hired status from JavaScript selects the correct route. |
| Event validation | Only allow-listed orientation and the three known practice scenarios with bounded fields are forwarded by the browser host. |
| Business authority | Unity practice creates no live call, employment, OJT evidence, certification, salary, saved QA score or CRM record. |
| Exit/re-entry | Unity pauses and resumes without duplicate worlds or player instances. |
| Fallback | Missing manifest falls back to Three.js unless Unity release enforcement is explicitly enabled. |
| Device checks | Test current desktop Chrome/Edge, Android Chrome and iOS Safari on physical devices. |

## Commercial-release blockers

- Unity Editor C# compilation has not been run in this packaging environment.
- The actual browser player has not been built; no compiled WASM player is supplied.
- Browser/WebGL rendering, memory, initial-load size, runtime stability and mobile thermal/battery behavior are unverified.
- Full CALLORIA Node suite, production build and Vercel deployment have not been run with this package applied.
- Procedural office and staff geometry are greybox placeholders, not final art assets.
- The inbound, outbound and digital exercises are choice-based practice simulations; live voice/digital telephony and persistent scored OJT are not part of these increments.

Do not describe the Unity build as compiled, deployed or commercially certified until the required acceptance checks pass.
