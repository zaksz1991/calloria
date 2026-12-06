import { GameplayDpadKeyController, movementCodeForDirection } from './calloria-gameplay-dpad-core-v8192.mjs';

const root = document.documentElement;
const body = document.body;
const touchControls = document.getElementById('touchControls');
const movementHost = touchControls?.querySelector('.touch-movement');
const joystick = document.getElementById('touchJoystick');
const touchMedia = window.matchMedia?.('(pointer: coarse)');
const touchCapable = Boolean(touchMedia?.matches || navigator.maxTouchPoints > 0);

if (body && touchCapable && touchControls && movementHost && joystick && !document.getElementById('calloriaGameplayDpad')) {
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'calloria-gameplay-dpad-toggle';
  toggle.textContent = 'BUTTON MOVE';
  toggle.setAttribute('aria-pressed', 'false');
  toggle.setAttribute('aria-label', 'Switch to button movement controls');
  toggle.setAttribute('aria-controls', 'calloriaGameplayDpad');

  const dpad = document.createElement('div');
  dpad.id = 'calloriaGameplayDpad';
  dpad.className = 'calloria-gameplay-dpad';
  dpad.setAttribute('role', 'group');
  dpad.setAttribute('aria-label', 'Alternative movement buttons');
  const help = document.createElement('span');
  help.id = 'calloriaGameplayDpadHelp';
  help.className = 'calloria-gameplay-dpad-help';
  help.textContent = 'Press and hold a direction to move. Press two directions together to move diagonally. Screen-reader activation gives a short movement pulse.';
  dpad.setAttribute('aria-describedby', help.id);
  dpad.hidden = true;
  dpad.innerHTML = `
    <button type="button" class="calloria-dpad-button up" data-direction="forward" aria-label="Move forward">▲</button>
    <button type="button" class="calloria-dpad-button left" data-direction="left" aria-label="Move left">◀</button>
    <button type="button" class="calloria-dpad-button down" data-direction="backward" aria-label="Move backward">▼</button>
    <button type="button" class="calloria-dpad-button right" data-direction="right" aria-label="Move right">▶</button>
  `;
  dpad.append(help);

  movementHost.insertBefore(toggle, joystick);
  movementHost.insertBefore(dpad, joystick);

  const buttons = [...dpad.querySelectorAll('[data-direction]')];
  const activeKeyboardSources = new Map();
  const lastPointerAt = new Map();
  const lastKeyboardAt = new Map();
  const pointerSource = (pointerId, code) => `pointer:${pointerId}:${code}`;
  const keyboardSource = (key, code) => `keyboard:${key}:${code}`;

  function dispatchMovementKey(type, code) {
    const key = ({ KeyW: 'w', KeyA: 'a', KeyS: 's', KeyD: 'd' })[code];
    if (!key) return;
    document.dispatchEvent(new KeyboardEvent(type, {
      key,
      code,
      bubbles: true,
      cancelable: true
    }));
  }

  const controller = new GameplayDpadKeyController({
    onKeyDown: (code) => dispatchMovementKey('keydown', code),
    onKeyUp: (code) => dispatchMovementKey('keyup', code)
  });

  function gameIsActive() {
    return body.classList.contains('calloria-immersive') || body.classList.contains('calloria-game-playing');
  }

  function controlsAvailable() {
    return gameIsActive()
      && root.dataset.calloriaGameplayKeyboard !== 'open'
      && !touchControls.hidden
      && !touchControls.classList.contains('hidden');
  }

  function refreshPressedState() {
    for (const button of buttons) {
      const code = movementCodeForDirection(button.dataset.direction);
      const pressed = controller.isPressed(code);
      button.setAttribute('aria-pressed', String(pressed));
      button.classList.toggle('is-pressed', pressed);
    }
  }

  function releaseEverything() {
    controller.releaseAll();
    activeKeyboardSources.clear();
    refreshPressedState();
  }

  function setButtonMode(enabled) {
    const active = Boolean(enabled);
    root.dataset.calloriaGameplayDpad = active ? 'active' : 'inactive';
    toggle.setAttribute('aria-pressed', String(active));
    toggle.textContent = active ? 'JOYSTICK' : 'BUTTON MOVE';
    toggle.setAttribute('aria-label', active
      ? 'Switch back to joystick movement controls'
      : 'Switch to button movement controls');
    dpad.hidden = !active;
    if (!active) releaseEverything();
    requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
  }

  toggle.addEventListener('click', () => setButtonMode(toggle.getAttribute('aria-pressed') !== 'true'));

  for (const button of buttons) {
    const code = movementCodeForDirection(button.dataset.direction);
    if (!code) continue;

    button.addEventListener('pointerdown', (event) => {
      if (!controlsAvailable() || event.button !== undefined && event.button !== 0) return;
      event.preventDefault();
      lastPointerAt.set(code, Date.now());
      const source = pointerSource(event.pointerId, code);
      controller.press(source, code);
      try { button.setPointerCapture?.(event.pointerId); } catch { /* Pointer capture is optional. */ }
      refreshPressedState();
    });

    const releasePointer = (event) => {
      controller.release(pointerSource(event.pointerId, code));
      refreshPressedState();
    };
    button.addEventListener('pointerup', releasePointer);
    button.addEventListener('pointercancel', releasePointer);
    button.addEventListener('lostpointercapture', releasePointer);

    button.addEventListener('keydown', (event) => {
      if (!['Enter', ' '].includes(event.key) || event.repeat || !controlsAvailable()) return;
      event.preventDefault();
      lastKeyboardAt.set(code, Date.now());
      const source = keyboardSource(event.key, code);
      activeKeyboardSources.set(`${event.key}:${code}`, source);
      controller.press(source, code);
      refreshPressedState();
    });
  }

  window.addEventListener('keyup', (event) => {
    if (!['Enter', ' '].includes(event.key)) return;
    for (const [sourceKey, source] of activeKeyboardSources) {
      if (sourceKey.startsWith(`${event.key}:`)) {
        const code = source.split(':').at(-1);
        lastKeyboardAt.set(code, Date.now());
        controller.release(source);
        activeKeyboardSources.delete(sourceKey);
      }
    }
    refreshPressedState();
  });

  // Some screen readers expose a button activation as click without pointer
  // events. Give that activation a short, bounded movement pulse.
  for (const button of buttons) {
    const code = movementCodeForDirection(button.dataset.direction);
    button.addEventListener('click', (event) => {
      if (event.detail !== 0 || !controlsAvailable()) return;
      const now = Date.now();
      if (now - (lastPointerAt.get(code) || 0) < 500) return;
      if (now - (lastKeyboardAt.get(code) || 0) < 500) return;
      controller.pulse(code, 180);
      refreshPressedState();
      window.setTimeout(refreshPressedState, 200);
    });
  }

  window.addEventListener('blur', releaseEverything);
  window.addEventListener('pagehide', releaseEverything);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) releaseEverything();
  });
  document.addEventListener('focusin', (event) => {
    if (touchControls.contains(event.target) === false && event.target?.matches?.('input, textarea, select, [contenteditable="true"]')) {
      releaseEverything();
    }
  }, true);

  const stateObserver = new MutationObserver(() => {
    if (!gameIsActive() || root.dataset.calloriaGameplayKeyboard === 'open' || touchControls.hidden || touchControls.classList.contains('hidden')) {
      releaseEverything();
    }
  });
  stateObserver.observe(body, { attributes: true, attributeFilter: ['class'] });
  stateObserver.observe(root, { attributes: true, attributeFilter: ['data-calloria-gameplay-keyboard'] });
  stateObserver.observe(touchControls, { attributes: true, attributeFilter: ['class', 'hidden', 'style'] });

  touchMedia?.addEventListener?.('change', (event) => {
    if (!event.matches && Number(navigator.maxTouchPoints || 0) <= 0) {
      setButtonMode(false);
      releaseEverything();
    }
  });

  window.addEventListener('beforeunload', () => controller.dispose(), { once: true });
}
