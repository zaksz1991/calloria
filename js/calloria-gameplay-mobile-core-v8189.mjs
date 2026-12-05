const finitePositive = (value, fallback) => {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : fallback;
};

export function readGameplayViewport({ innerWidth, innerHeight, visualViewport = null } = {}) {
  const width = finitePositive(visualViewport?.width, finitePositive(innerWidth, 1));
  const height = finitePositive(visualViewport?.height, finitePositive(innerHeight, 1));
  const offsetTop = Number.isFinite(Number(visualViewport?.offsetTop)) ? Number(visualViewport.offsetTop) : 0;
  const offsetLeft = Number.isFinite(Number(visualViewport?.offsetLeft)) ? Number(visualViewport.offsetLeft) : 0;
  return { width, height, offsetTop, offsetLeft, aspectRatio: width / height };
}

export function classifyGameplayViewport({ width, height, coarsePointer = false, maxTouchPoints = 0 } = {}) {
  const safeWidth = finitePositive(width, 1);
  const safeHeight = finitePositive(height, 1);
  const touch = Boolean(coarsePointer || Number(maxTouchPoints) > 0 || safeWidth <= 760);
  if (!touch) return 'desktop';
  if (safeHeight <= 520 || safeWidth > safeHeight) return 'touch-landscape';
  return 'touch-portrait';
}

export function buildGameplayViewportState(snapshot, input = {}) {
  const viewport = readGameplayViewport(snapshot);
  const mode = classifyGameplayViewport({
    width: viewport.width,
    height: viewport.height,
    coarsePointer: input.coarsePointer,
    maxTouchPoints: input.maxTouchPoints
  });
  return {
    mode,
    width: Math.round(viewport.width),
    height: Math.round(viewport.height),
    offsetTop: Math.round(viewport.offsetTop),
    offsetLeft: Math.round(viewport.offsetLeft),
    css: {
      '--calloria-gameplay-visual-vh': `${Math.round(viewport.height)}px`,
      '--calloria-gameplay-visual-vw': `${Math.round(viewport.width)}px`
    }
  };
}
