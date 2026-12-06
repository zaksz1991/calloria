import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  TOUCH_LOOK_PRESETS,
  TOUCH_LOOK_STORAGE_KEY,
  normalizeTouchLookPreset,
  getTouchLookGain,
  getTouchLookPresetLabel,
  nextTouchLookPreset,
  readStoredTouchLookPreset,
  writeStoredTouchLookPreset
} from '../js/calloria-gameplay-look-sensitivity-core-v8193.mjs';
import { calloriaGameplayTouchLookPlugin, transformGameplayTouchLook } from '../build/calloria-gameplay-touch-look-plugin-v8193.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

function memoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem(key) { return map.has(key) ? map.get(key) : null; },
    setItem(key, value) { map.set(key, String(value)); },
    snapshot() { return Object.fromEntries(map); }
  };
}

test('touch look presets provide soft, normal and fast sensitivity gains', () => {
  assert.deepEqual(TOUCH_LOOK_PRESETS.map(({ id, gain }) => [id, gain]), [
    ['soft', 0.7], ['normal', 1], ['fast', 1.35]
  ]);
});

test('preset normalisation safely defaults unknown values to normal', () => {
  assert.equal(normalizeTouchLookPreset('FAST'), 'fast');
  assert.equal(normalizeTouchLookPreset('invalid'), 'normal');
  assert.equal(normalizeTouchLookPreset(null), 'normal');
  assert.equal(getTouchLookPresetLabel('soft'), 'SOFT');
});

test('sensitivity gains are finite and correspond to the selected preset', () => {
  assert.equal(getTouchLookGain('soft'), 0.7);
  assert.equal(getTouchLookGain('normal'), 1);
  assert.equal(getTouchLookGain('fast'), 1.35);
  assert.ok(Number.isFinite(getTouchLookGain('unexpected')));
});

test('cycling advances soft to normal to fast and wraps', () => {
  assert.equal(nextTouchLookPreset('soft'), 'normal');
  assert.equal(nextTouchLookPreset('normal'), 'fast');
  assert.equal(nextTouchLookPreset('fast'), 'soft');
});

test('stored preference uses the documented device-local key', () => {
  const storage = memoryStorage({ [TOUCH_LOOK_STORAGE_KEY]: 'fast' });
  assert.equal(readStoredTouchLookPreset(storage), 'fast');
  assert.equal(writeStoredTouchLookPreset('soft', storage), 'soft');
  assert.equal(storage.snapshot()[TOUCH_LOOK_STORAGE_KEY], 'soft');
});

test('storage errors fall back safely without breaking the setting model', () => {
  const broken = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } };
  assert.equal(readStoredTouchLookPreset(broken), 'normal');
  assert.equal(writeStoredTouchLookPreset('fast', broken), 'fast');
});

test('Vite plugin transforms only the production workplace source', () => {
  const plugin = calloriaGameplayTouchLookPlugin();
  assert.equal(plugin.name, 'calloria-gameplay-touch-look-v8193');
  assert.equal(plugin.transform('export const x = 1;', '/repo/js/main.js'), null);
  const fixture = read('tests/fixtures/production-world-touch-look-v8193.js');
  const result = plugin.transform(fixture, '/repo/js/production-world.js');
  assert.equal(result.map, null);
  assert.match(result.code, /getTouchLookGain/);
});

test('renderer transform imports the sensitivity core and applies it to yaw and pitch', () => {
  const fixture = read('tests/fixtures/production-world-touch-look-v8193.js');
  const transformed = transformGameplayTouchLook(fixture);
  assert.match(transformed, /import \{ getTouchLookGain \} from '\.\/calloria-gameplay-look-sensitivity-core-v8193\.mjs'/);
  assert.match(transformed, /coarsePointer\s*\?\s*getTouchLookGain\(document\.documentElement\?\.dataset\?\.calloriaTouchLookPreset\)/);
  assert.match(transformed, /player\.yaw\s*-=?\s*dx[\s\S]*readCalloriaTouchLookGain\(\)/);
  assert.match(transformed, /player\.pitch\s*=\s*clamp\(player\.pitch\s*-\s*dy[\s\S]*readCalloriaTouchLookGain\(\)/);
  assert.equal((transformed.match(/CALLORIA v8\.19\.3 touch look sensitivity/g) || []).length, 1);
});

test('renderer transform is idempotent and rejects changed source anchors without partial edits', () => {
  const fixture = read('tests/fixtures/production-world-touch-look-v8193.js');
  const once = transformGameplayTouchLook(fixture);
  assert.equal(transformGameplayTouchLook(once), once);
  assert.throws(() => transformGameplayTouchLook(fixture.replace('0.0045', '0.0050')), /refused to patch/);
  assert.equal(fixture.includes('getTouchLookGain'), false);
});

test('runtime exposes a labelled, persistent touch-only sensitivity control', () => {
  const runtime = read('js/calloria-gameplay-look-sensitivity-v8193.js');
  assert.match(runtime, /getElementById\('touchLookCaption'\)/);
  assert.match(runtime, /calloriaTouchLookSensitivity/);
  assert.match(runtime, /aria-label/);
  assert.match(runtime, /nextTouchLookPreset/);
  assert.match(runtime, /writeStoredTouchLookPreset/);
  assert.match(runtime, /calloriaTouchLookPreset/);
});

test('entrypoint adds the stylesheet and runtime once and advances release marker', () => {
  const html = read('index.html');
  assert.match(html, /calloria-gameplay-look-sensitivity-v8193\.css/);
  assert.match(html, /calloria-gameplay-look-sensitivity-v8193\.js/);
  assert.match(html, /CALLORIA · RELEASE v8\.19\.4/);
  assert.equal((html.match(/calloria-gameplay-look-sensitivity-v8193\.css/g) || []).length, 1);
  assert.equal((html.match(/calloria-gameplay-look-sensitivity-v8193\.js/g) || []).length, 1);
});

test('look sensitivity stylesheet preserves dock hit-testing and keyboard focus', () => {
  const css = read('calloria-gameplay-look-sensitivity-v8193.css');
  assert.match(css, /pointer-events:\s*none/);
  assert.match(css, /pointer-events:\s*auto/);
  assert.match(css, /:focus-visible/);
  assert.match(css, /prefers-reduced-motion/);
});

test('Vite registration note names the required plugin and exact config hook', () => {
  const note = read('VITE-CONFIG-REGISTRATION-v8.19.3.md');
  assert.match(note, /calloriaGameplayTouchLookPlugin\(\)/);
  assert.match(note, /vite\.config\.js/);
});
