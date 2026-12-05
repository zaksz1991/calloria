const clean = (value) => String(value ?? '').replace(/[\s\u00a0]+/g, ' ').trim();

export function buildPageAnnouncement({ activeLabel = '', heading = '' } = {}) {
  const active = clean(activeLabel);
  const title = clean(heading);
  if (active && title && !title.toLowerCase().includes(active.toLowerCase())) {
    return `${active}: ${title}`;
  }
  return title || (active ? `${active} view loaded` : 'CALLORIA workspace updated');
}

export function chooseContentTarget({ viewRootVisible = false, launchScreenVisible = false, mainVisible = false } = {}) {
  if (viewRootVisible) return '#viewRoot';
  if (launchScreenVisible) return '#gameLaunchScreen';
  if (mainVisible) return '.main-area';
  return null;
}

export function shouldAnnounceView({ bodyClasses = [], hasViewRoot = true } = {}) {
  const classes = new Set(bodyClasses);
  if (!hasViewRoot) return false;
  return !classes.has('calloria-game-launch') && !classes.has('calloria-game-playing')
    && !classes.has('calloria-immersive');
}

export function normaliseAccessibleLabel(value) {
  return clean(value).replace(/[\u200b-\u200d\ufeff]/g, '');
}
