# CALLORIA Unity 6 Web build — acceptance record

## Build identity

- Editor: Unity 6.3 LTS `6000.3.30f1` (supported through December 2027)
- Input package: `com.unity.inputsystem` `1.20.2` (released for Editor 6000.3)
- Target: Web / browser (Unity BuildTarget.WebGL scripting enum)
- Output: `public/unity/calloria/`
- Web compression: Disabled in this integration to avoid requiring special `.br` / `.gz` / `.unityweb` response headers on the static hosting path. Browser data caching is enabled for repeat visits.
- Engine-side product label: `CALLORIA`

## Required GUI checks

| Area | Required result |
|---|---|
| Unity project import | Unity Hub opens project on the pinned 6000.3.30f1 editor; Package Manager resolves Input System without errors. |
| Input setting | Player → Other Settings → Configuration shows Input System Package (New) or Both. |
| Editor compile | No red C# compiler errors; bootstrap scene opens. |
| Web build | CALLORIA → Build → Build Web Player for Vercel succeeds and creates all four expected artifacts: loader JS, data, framework JS and WASM. |
| Initial load | The Unity player loads only after Play is selected; the page does not download Unity during the recruitment landing screen. |
| Desktop movement | WASD/arrow keys move; hold right mouse and move to look; Shift runs; E interacts with a nearby station. |
| Touch movement | Left-side drag moves with a visible joystick; right-side drag looks; hold the lower-right RUN area to sprint; tap USE near a station. |
| Recruitment access | Applicants remain on the recruitment access path; employee-only station selections show the existing secured access panel. |
| Employee access | A hired profile can use the station panel and launch the existing CALLORIA operations screens. |
| Persistence | Employment, shift, customer, queue and CRM state continues to come from the existing CALLORIA JavaScript state layer. |
| Exit/re-entry | Exit returns to CALLORIA; re-enter resumes the existing Unity instance without creating duplicate player worlds. |
| Fallback | Removing the Unity manifest while release enforcement is off returns to Three.js; with `CALLORIA_REQUIRE_UNITY6_WEB=1`, the Vite build fails intentionally. |
| Device validation | Test current desktop Chrome/Edge and Android Chrome/iOS Safari on physical devices at narrow and wide viewport sizes. |

## Known limitations before commercial sign-off

- The included environment and staff are procedural greybox/prototype art, not the finished visual asset set.
- No Unity Editor compilation or Web player build has been executed by this packaging environment. The included sources and build menu are integration scaffolding, not proof of a compiled player.
- No real device performance, battery, browser memory, accessibility or thermal tests have been executed.
- WebGL build size and first-load time must be measured after the Unity build; do not enable mandatory Unity release enforcement until the player has been built, committed and tested.
- The integration bridges station selection and preserves the current JavaScript business logic. It does not yet add Unity-native call simulation, bespoke animation state machines, multiplayer networking, voice capture or persistent database writes.
