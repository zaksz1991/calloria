/**
 * CALLORIA v8.19.5 — independent pointer ownership for touch controls.
 * The joystick and sprint button each accept one active pointer and ignore
 * unrelated fingers when moving or releasing the held control.
 */
export function canAcquireTouchControl(activePointerId, incomingPointerId) {
  return activePointerId === null || activePointerId === incomingPointerId;
}

export function ownsTouchControl(activePointerId, incomingPointerId) {
  return activePointerId !== null && activePointerId === incomingPointerId;
}

export function releaseTouchControl(activePointerId, releasedPointerId) {
  return ownsTouchControl(activePointerId, releasedPointerId) ? null : activePointerId;
}
