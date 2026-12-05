const finitePositive = (value, fallback = 0) => {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : fallback;
};

/**
 * Convert a rendered overlay measurement into a safe CSS length.
 * Hidden, inert, zero-sized, or invalid elements must not reserve screen space.
 */
export function measureGameplayOverlay({
  height = 0,
  visible = true,
  viewportHeight = 0
} = {}) {
  if (!visible) return 0;
  const measured = Number(height);
  if (!Number.isFinite(measured) || measured <= 0) return 0;

  const viewport = finitePositive(viewportHeight, 0);
  const ceiling = viewport ? Math.max(0, viewport - 1) : measured;
  return Math.max(0, Math.min(Math.ceil(measured), Math.floor(ceiling)));
}

/**
 * Produce a complete layout snapshot. Every CSS variable is returned on every
 * update so a previously visible dock/panel cannot leave a stale offset behind.
 */
export function buildGameplayLayoutRecoveryState({
  viewportHeight,
  dockHeight,
  stationPanelHeight,
  dockVisible = true,
  stationPanelVisible = true
} = {}) {
  const height = finitePositive(viewportHeight, 1);
  const dock = measureGameplayOverlay({
    height: dockHeight,
    visible: dockVisible,
    viewportHeight: height
  });
  const maxPanelHeight = Math.max(0, height - dock);
  const panel = Math.min(
    measureGameplayOverlay({
      height: stationPanelHeight,
      visible: stationPanelVisible,
      viewportHeight: height
    }),
    maxPanelHeight
  );

  return {
    dockHeight: dock,
    stationPanelHeight: panel,
    dockVisible: dock > 0,
    stationPanelVisible: panel > 0,
    availablePanelHeight: maxPanelHeight,
    css: {
      '--calloria-gameplay-touch-dock-height': `${dock}px`,
      '--calloria-gameplay-station-panel-height': `${panel}px`,
      '--calloria-gameplay-panel-available-height': `${maxPanelHeight}px`
    }
  };
}
