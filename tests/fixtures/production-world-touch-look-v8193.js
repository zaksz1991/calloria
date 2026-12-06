const preview = {};
const player = { yaw: 0, pitch: 0 };
const touchMove = { x: 0, y: 0, pointerId: null, sprinting: false };
const coarsePointer = true;
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
listen(canvas, 'pointermove', (event) => {
  if (immersive && document.pointerLockElement === canvas) return;
  if (!dragging) return;
  const dx = event.clientX - lastPointer.x, dy = event.clientY - lastPointer.y;
  if (immersive) {
    player.yaw -= dx * (coarsePointer ? 0.0045 : 0.0038);
    player.pitch = clamp(player.pitch - dy * 0.0030, -0.68, 0.42);
    camera.rotation.order = 'YXZ'; camera.rotation.set(player.pitch, player.yaw, 0);
  }
});
