/**
 * CALLORIA v8.19.6 — isolated pointer ownership rules.
 * `null` is the only unowned sentinel; browser pointer IDs are numeric.
 */
export function isPointerSlotAvailable(ownerPointerId) {
  return ownerPointerId === null;
}

export function isPointerOwner(ownerPointerId, eventPointerId) {
  return ownerPointerId !== null && ownerPointerId === eventPointerId;
}

export function releasePointerOwner(ownerPointerId, eventPointerId, force = false) {
  return force || isPointerOwner(ownerPointerId, eventPointerId) ? null : ownerPointerId;
}
