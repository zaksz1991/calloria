const MOVEMENT_CODES = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD']);

/**
 * Tracks simultaneous movement sources and emits one key transition per
 * direction. Pointer, keyboard and assistive click inputs can safely overlap.
 */
export class GameplayDpadKeyController {
  constructor({
    onKeyDown = () => {},
    onKeyUp = () => {},
    setTimer = setTimeout,
    clearTimer = clearTimeout
  } = {}) {
    this.onKeyDown = onKeyDown;
    this.onKeyUp = onKeyUp;
    this.setTimer = setTimer;
    this.clearTimer = clearTimer;
    this.sources = new Map();
    this.owners = new Map();
    this.pulseTimers = new Map();
    this.disposed = false;
  }

  press(source, code) {
    if (this.disposed || typeof source !== 'string' || !source || !MOVEMENT_CODES.has(code)) return false;

    const previousCode = this.sources.get(source);
    if (previousCode === code) return true;
    if (previousCode) this.release(source);

    let owners = this.owners.get(code);
    if (!owners) {
      owners = new Set();
      this.owners.set(code, owners);
      this.onKeyDown(code);
    }

    owners.add(source);
    this.sources.set(source, code);
    return true;
  }

  release(source) {
    const code = this.sources.get(source);
    if (!code) return false;

    this.sources.delete(source);
    const owners = this.owners.get(code);
    owners?.delete(source);
    if (owners?.size === 0) {
      this.owners.delete(code);
      this.onKeyUp(code);
    }
    return true;
  }

  /** Produce a short movement pulse for assistive technologies that activate
   * a button with a click but do not expose a press-and-hold pointer sequence. */
  pulse(code, duration = 180) {
    if (this.disposed || !MOVEMENT_CODES.has(code)) return false;
    const source = `assistive-pulse:${code}`;
    this.press(source, code);

    const previousTimer = this.pulseTimers.get(source);
    if (previousTimer !== undefined) this.clearTimer(previousTimer);
    const timer = this.setTimer(() => {
      this.pulseTimers.delete(source);
      this.release(source);
    }, Math.max(80, Math.min(500, Number(duration) || 180)));
    this.pulseTimers.set(source, timer);
    return true;
  }

  isPressed(code) {
    return Boolean(this.owners.get(code)?.size);
  }

  releaseAll() {
    for (const timer of this.pulseTimers.values()) this.clearTimer(timer);
    this.pulseTimers.clear();

    const pressedCodes = [...this.owners.keys()];
    this.sources.clear();
    this.owners.clear();
    for (const code of pressedCodes) this.onKeyUp(code);
  }

  dispose() {
    if (this.disposed) return;
    this.releaseAll();
    this.disposed = true;
  }
}

export function movementCodeForDirection(direction) {
  const map = {
    forward: 'KeyW',
    left: 'KeyA',
    backward: 'KeyS',
    right: 'KeyD'
  };
  return map[direction] || null;
}
