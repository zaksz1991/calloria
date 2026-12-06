const TARGET = /[\/]js[\/]production-world\.js(?:\?.*)?$/;
const MARKER = 'CALLORIA v8.19.5 touch-control pointer ownership';

const CORE_IMPORT = "import { canAcquireTouchControl, ownsTouchControl } from './calloria-gameplay-touch-control-core-v8195.mjs';";
const STATE_ANCHOR = 'const touchMove = { x: 0, y: 0, pointerId: null, sprinting: false };';
const RESET_JOYSTICK_ANCHOR = `  function resetJoystick() {
    touchMove.x = 0; touchMove.y = 0; touchMove.pointerId = null;
    if (joystickKnob) joystickKnob.style.transform = 'translate(0px, 0px)';
  }`;
const JOYSTICK_DOWN_ANCHOR = "  listen(joystick, 'pointerdown', (event) => {\n    if (!immersive) return; event.preventDefault(); touchMove.pointerId = event.pointerId;";
const JOYSTICK_RELEASE_ANCHOR = "  ['pointerup','pointercancel','lostpointercapture'].forEach((type) => listen(joystick, type, resetJoystick));";
const SPRINT_DOWN_ANCHOR = "  listen(sprintButton, 'pointerdown', (event) => {\n    if (immersive) { event.preventDefault(); touchMove.sprinting = true; try { sprintButton.setPointerCapture?.(event.pointerId); } catch { /* Optional. */ } }\n  });";
const SPRINT_RELEASE_ANCHOR = "  ['pointerup','pointercancel','lostpointercapture'].forEach((type) => listen(sprintButton, type, () => { touchMove.sprinting = false; }));";
const IMMERSIVE_ANCHOR = '    immersive = Boolean(value);';
const VISIBILITY_ANCHOR = "    if (document.hidden) { resetLookGesture(); stopLoop(); keys.clear(); resetJoystick(); touchMove.sprinting = false; }";
const CONTEXT_LOST_ANCHOR = "    event.preventDefault(); contextLost = true; stopLoop(); keys.clear();";
const PAGEHIDE_ANCHOR = "  listen(window, 'pagehide', stopLoop);";

function count(source, value) {
  return source.split(value).length - 1;
}

export function transformGameplayTouchControlOwnership(source) {
  if (typeof source !== 'string') throw new TypeError('CALLORIA touch-control ownership transform requires source text.');
  if (source.includes(MARKER)) return source;

  const anchors = [
    STATE_ANCHOR,
    RESET_JOYSTICK_ANCHOR,
    JOYSTICK_DOWN_ANCHOR,
    JOYSTICK_RELEASE_ANCHOR,
    SPRINT_DOWN_ANCHOR,
    SPRINT_RELEASE_ANCHOR,
    IMMERSIVE_ANCHOR,
    VISIBILITY_ANCHOR,
    CONTEXT_LOST_ANCHOR,
    PAGEHIDE_ANCHOR
  ];
  const counts = anchors.map((anchor) => count(source, anchor));
  if (counts.some((value) => value !== 1)) {
    throw new Error(`CALLORIA v8.19.5 touch-control transform refused to patch production-world.js: expected anchors exactly once; found ${counts.join(', ')}.`);
  }

  let result = source.replace(
    STATE_ANCHOR,
    `${STATE_ANCHOR}\n  // ${MARKER}\n  let sprintPointerId = null;`
  );

  result = result.replace(
    RESET_JOYSTICK_ANCHOR,
    `  function resetJoystick(event) {
    if (event && !ownsTouchControl(touchMove.pointerId, event.pointerId)) return;
    const activePointerId = touchMove.pointerId;
    touchMove.x = 0; touchMove.y = 0; touchMove.pointerId = null;
    if (activePointerId !== null) {
      try {
        if (joystick?.hasPointerCapture?.(activePointerId)) joystick.releasePointerCapture(activePointerId);
      } catch { /* Capture may already have been released by the browser. */ }
    }
    if (joystickKnob) joystickKnob.style.transform = 'translate(0px, 0px)';
  }`
  );

  result = result.replace(
    JOYSTICK_DOWN_ANCHOR,
    `  listen(joystick, 'pointerdown', (event) => {\n    if (!immersive) return; event.preventDefault();\n    if (!canAcquireTouchControl(touchMove.pointerId, event.pointerId)) return;\n    touchMove.pointerId = event.pointerId;`
  );

  result = result.replace(
    SPRINT_DOWN_ANCHOR,
    `  listen(sprintButton, 'pointerdown', (event) => {\n    if (!immersive) return;\n    event.preventDefault();\n    if (!canAcquireTouchControl(sprintPointerId, event.pointerId)) return;\n    sprintPointerId = event.pointerId;\n    touchMove.sprinting = true;\n    try { sprintButton.setPointerCapture?.(event.pointerId); } catch { /* Optional. */ }\n  });`
  );

  result = result.replace(
    SPRINT_RELEASE_ANCHOR,
    `  function resetSprint(event) {
    if (event && sprintPointerId !== event.pointerId) return;
    const activePointerId = sprintPointerId;
    sprintPointerId = null;
    touchMove.sprinting = false;
    if (activePointerId !== null) {
      try {
        if (sprintButton?.hasPointerCapture?.(activePointerId)) sprintButton.releasePointerCapture(activePointerId);
      } catch { /* Capture may already have been released by the browser. */ }
    }
  }
  function resetTouchControls() { resetJoystick(); resetSprint(); }
  ['pointerup','pointercancel','lostpointercapture'].forEach((type) => listen(sprintButton, type, resetSprint));
  listen(window, 'blur', resetTouchControls);`
  );

  result = result.replace(IMMERSIVE_ANCHOR, '    resetTouchControls();\n    immersive = Boolean(value);');
  result = result.replace(VISIBILITY_ANCHOR, '    if (document.hidden) { resetTouchControls(); }');
  result = result.replace(CONTEXT_LOST_ANCHOR, '    event.preventDefault(); resetTouchControls(); contextLost = true; stopLoop(); keys.clear();');
  result = result.replace(PAGEHIDE_ANCHOR, "  listen(window, 'pagehide', () => { resetTouchControls(); stopLoop(); });");

  return `${CORE_IMPORT}\n${result}`;
}

export function calloriaGameplayTouchControlOwnershipPlugin() {
  return {
    name: 'calloria-gameplay-touch-control-ownership-v8195',
    enforce: 'post',
    transform(source, id) {
      const cleanId = String(id || '').split('?')[0];
      if (!TARGET.test(cleanId.replace(/\\/g, '/'))) return null;
      return { code: transformGameplayTouchControlOwnership(source), map: null };
    }
  };
}
