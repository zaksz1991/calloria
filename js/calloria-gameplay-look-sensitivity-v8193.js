import {
  nextTouchLookPreset,
  readStoredTouchLookPreset,
  writeStoredTouchLookPreset,
  getTouchLookPresetLabel
} from './calloria-gameplay-look-sensitivity-core-v8193.mjs';

const caption = document.getElementById('touchLookCaption');
const root = document.documentElement;
const touchDevice = Boolean(
  window.matchMedia?.('(pointer: coarse)').matches
  || Number(navigator.maxTouchPoints || 0) > 0
  || window.innerWidth <= 760
);

if (caption && touchDevice && !document.getElementById('calloriaTouchLookSensitivity')) {
  let currentPreset = readStoredTouchLookPreset();
  root.dataset.calloriaTouchLookPreset = currentPreset;
  caption.textContent = 'DRAG TO LOOK';
  caption.classList.add('calloria-look-sensitivity-ready');

  const button = document.createElement('button');
  button.id = 'calloriaTouchLookSensitivity';
  button.className = 'calloria-touch-look-sensitivity';
  button.type = 'button';
  button.textContent = `LOOK · ${getTouchLookPresetLabel(currentPreset)}`;
  button.title = 'Change touch camera-look sensitivity';
  button.setAttribute('aria-label', `Touch look sensitivity: ${getTouchLookPresetLabel(currentPreset).toLowerCase()}. Activate to change.`);
  button.setAttribute('aria-describedby', 'calloriaTouchLookHelp');

  const help = document.createElement('span');
  help.id = 'calloriaTouchLookHelp';
  help.className = 'calloria-touch-look-sr-only';
  help.textContent = 'Cycles through soft, normal and fast camera-look sensitivity. The choice is saved on this device.';

  function renderPreset() {
    const label = getTouchLookPresetLabel(currentPreset);
    button.textContent = `LOOK · ${label}`;
    button.setAttribute('aria-label', `Touch look sensitivity: ${label.toLowerCase()}. Activate to change.`);
    root.dataset.calloriaTouchLookPreset = currentPreset;
  }

  button.addEventListener('click', () => {
    currentPreset = nextTouchLookPreset(currentPreset);
    currentPreset = writeStoredTouchLookPreset(currentPreset);
    renderPreset();
  });

  caption.append(button, help);
  renderPreset();
}
