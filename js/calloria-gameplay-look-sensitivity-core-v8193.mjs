export const TOUCH_LOOK_PRESETS = Object.freeze([
  Object.freeze({ id: 'soft', label: 'SOFT', gain: 0.7 }),
  Object.freeze({ id: 'normal', label: 'NORMAL', gain: 1 }),
  Object.freeze({ id: 'fast', label: 'FAST', gain: 1.35 })
]);

export const TOUCH_LOOK_STORAGE_KEY = 'calloria.touch-look-sensitivity.v1';

const PRESET_BY_ID = new Map(TOUCH_LOOK_PRESETS.map((preset) => [preset.id, preset]));

export function normalizeTouchLookPreset(value) {
  const id = String(value ?? '').trim().toLowerCase();
  return PRESET_BY_ID.has(id) ? id : 'normal';
}

export function getTouchLookPresetLabel(value) {
  const id = normalizeTouchLookPreset(value);
  return PRESET_BY_ID.get(id).label;
}

export function getTouchLookGain(value) {
  const id = normalizeTouchLookPreset(value);
  return PRESET_BY_ID.get(id).gain;
}

export function nextTouchLookPreset(value) {
  const current = normalizeTouchLookPreset(value);
  const index = TOUCH_LOOK_PRESETS.findIndex((preset) => preset.id === current);
  return TOUCH_LOOK_PRESETS[(index + 1) % TOUCH_LOOK_PRESETS.length].id;
}

export function readStoredTouchLookPreset(storage = globalThis.localStorage) {
  try {
    return normalizeTouchLookPreset(storage?.getItem?.(TOUCH_LOOK_STORAGE_KEY));
  } catch {
    return 'normal';
  }
}

export function writeStoredTouchLookPreset(value, storage = globalThis.localStorage) {
  const preset = normalizeTouchLookPreset(value);
  try {
    storage?.setItem?.(TOUCH_LOOK_STORAGE_KEY, preset);
  } catch {
    // The current page remains usable when storage is unavailable.
  }
  return preset;
}
