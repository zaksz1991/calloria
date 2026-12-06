/**
 * CALLORIA v8.19.4 — one owner for each active camera-look pointer gesture.
 * A movement joystick/button may be held by another finger while the scene
 * pointer remains the sole owner of camera-look movement.
 */
export function canStartLookPointer(activePointerId, incomingPointerId) {
  return activePointerId === null || activePointerId === incomingPointerId;
}

export function ownsLookPointer(activePointerId, incomingPointerId) {
  return activePointerId !== null && activePointerId === incomingPointerId;
}

export function releaseLookPointer(activePointerId, releasedPointerId) {
  return ownsLookPointer(activePointerId, releasedPointerId) ? null : activePointerId;
}
