const TARGET = /[\/]js[\/]production-world\.js(?:\?.*)?$/;
const MARKER = 'CALLORIA v8.19.4 multi-touch look ownership';

const CORE_IMPORT = "import { canStartLookPointer, ownsLookPointer, releaseLookPointer } from './calloria-gameplay-pointer-core-v8194.mjs';";
const STATE_ANCHOR = '  let dragging = false;';
const CANVAS_ANCHOR = '  const canvas = renderer.domElement;';
const POINTER_DOWN_GUARD_ANCHOR = "  listen(canvas, 'pointerdown', (event) => {";
const POINTER_DOWN_SET_ANCHOR = '    dragging = true; lastPointer = { x: event.clientX, y: event.clientY };';
const POINTER_MOVE_GUARD_ANCHOR = '    if (!dragging) return;';
const END_DRAG_ANCHOR = '  const endDrag = () => { dragging = false; };';
const IMMERSIVE_STATE_ANCHOR = '    immersive = Boolean(value);';
const VISIBILITY_ANCHOR = "    if (document.hidden) { stopLoop(); keys.clear(); resetJoystick(); touchMove.sprinting = false; }";

function count(source, value) {
  return source.split(value).length - 1;
}

export function transformGameplayPointerOwnership(source) {
  if (typeof source !== 'string') throw new TypeError('CALLORIA pointer ownership transform requires source text.');
  if (source.includes(MARKER)) return source;

  const anchors = [
    STATE_ANCHOR,
    CANVAS_ANCHOR,
    POINTER_DOWN_GUARD_ANCHOR,
    POINTER_DOWN_SET_ANCHOR,
    POINTER_MOVE_GUARD_ANCHOR,
    END_DRAG_ANCHOR,
    IMMERSIVE_STATE_ANCHOR,
    VISIBILITY_ANCHOR
  ];
  const counts = anchors.map((anchor) => count(source, anchor));
  if (counts.some((value) => value !== 1)) {
    throw new Error(`CALLORIA v8.19.4 pointer-ownership transform refused to patch production-world.js: expected anchors exactly once; found ${counts.join(', ')}.`);
  }

  let result = source.replace(
    STATE_ANCHOR,
    `${STATE_ANCHOR}\n  // ${MARKER}\n  let lookPointerId = null;`
  );

  result = result.replace(
    CANVAS_ANCHOR,
    `${CANVAS_ANCHOR}\n  function resetLookGesture() {\n    const activePointerId = lookPointerId;\n    dragging = false;\n    lookPointerId = null;\n    if (activePointerId !== null) {\n      try {\n        if (canvas.hasPointerCapture?.(activePointerId)) canvas.releasePointerCapture(activePointerId);\n      } catch { /* Releasing capture is best-effort during focus loss and exit. */ }\n    }\n  }\n  listen(window, 'blur', resetLookGesture);`
  );

  result = result.replace(
    POINTER_DOWN_GUARD_ANCHOR,
    `${POINTER_DOWN_GUARD_ANCHOR}\n    if (!canStartLookPointer(lookPointerId, event.pointerId)) return;`
  );
  result = result.replace(
    POINTER_DOWN_SET_ANCHOR,
    '    dragging = true; lookPointerId = event.pointerId; lastPointer = { x: event.clientX, y: event.clientY };'
  );
  result = result.replace(
    POINTER_MOVE_GUARD_ANCHOR,
    '    if (!dragging || !ownsLookPointer(lookPointerId, event.pointerId)) return;'
  );
  result = result.replace(
    END_DRAG_ANCHOR,
    `  const endDrag = (event) => {\n    if (!ownsLookPointer(lookPointerId, event.pointerId)) return;\n    dragging = false;\n    lookPointerId = releaseLookPointer(lookPointerId, event.pointerId);\n  };`
  );
  result = result.replace(IMMERSIVE_STATE_ANCHOR, '    resetLookGesture();\n    immersive = Boolean(value);');
  result = result.replace(VISIBILITY_ANCHOR, "    if (document.hidden) { resetLookGesture(); stopLoop(); keys.clear(); resetJoystick(); touchMove.sprinting = false; }");

  return `${CORE_IMPORT}\n${result}`;
}

export function calloriaGameplayPointerOwnershipPlugin() {
  return {
    name: 'calloria-gameplay-pointer-ownership-v8194',
    enforce: 'post',
    transform(source, id) {
      const cleanId = String(id || '').split('?')[0];
      if (!TARGET.test(cleanId.replace(/\\/g, '/'))) return null;
      return { code: transformGameplayPointerOwnership(source), map: null };
    }
  };
}
