# Source review — CALLORIA v8.19.6

## Reviewed runtime areas

- `initProductionWorld` module import and existing public return contract.
- First-person camera drag pointerdown / move / end handlers.
- Pointer-lock transition handling.
- Joystick pointerdown / move / release handlers.
- Sprint pointerdown / release handlers.
- Immersive enter / exit cleanup.
- Browser visibility, blur, pagehide, and WebGL context-loss cleanup.

## Findings addressed

The available source used a shared `dragging` boolean without identifying the pointer that started the drag. Joystick release listeners also reset movement for any pointer, and sprint release listeners cleared sprint regardless of which pointer started it. A second or unrelated finger could therefore interrupt another active control.

The replacement gives each input path an owner pointer ID and only allows the owner to move or release its control. Global lifecycle interruptions force-clear all owners and release active pointer captures after clearing ownership state.

## Scope boundary

Only the supplied `production-world.js` module was directly inspected and changed. The entire CALLORIA repository, complete Vite configuration, assessment flow, CRM, workforce modules, remote services, and deployment were not available for a full-project audit in this release.
