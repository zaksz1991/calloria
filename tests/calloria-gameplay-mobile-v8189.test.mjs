import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  readGameplayViewport,
  classifyGameplayViewport,
  buildGameplayViewportState
} from '../js/calloria-gameplay-mobile-core-v8189.mjs';

const root = process.cwd();
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

test('viewport snapshot prefers VisualViewport dimensions when available', () => {
  assert.deepEqual(readGameplayViewport({
    innerWidth: 390,
    innerHeight: 844,
    visualViewport: { width: 390, height: 612, offsetTop: 32, offsetLeft: 0 }
  }), { width: 390, height: 612, offsetTop: 32, offsetLeft: 0, aspectRatio: 390 / 612 });
});

test('viewport snapshot safely falls back to window dimensions', () => {
  assert.deepEqual(readGameplayViewport({ innerWidth: 1280, innerHeight: 720 }), {
    width: 1280, height: 720, offsetTop: 0, offsetLeft: 0, aspectRatio: 1280 / 720
  });
});

test('portrait touch viewport is classified separately', () => {
  assert.equal(classifyGameplayViewport({ width: 390, height: 844, coarsePointer: true }), 'touch-portrait');
});

test('landscape touch viewport is classified separately', () => {
  assert.equal(classifyGameplayViewport({ width: 844, height: 390, coarsePointer: true }), 'touch-landscape');
});

test('short touch viewport is treated as landscape/compact', () => {
  assert.equal(classifyGameplayViewport({ width: 600, height: 500, maxTouchPoints: 5 }), 'touch-landscape');
});

test('desktop pointer stays on desktop mode above the mobile width breakpoint', () => {
  assert.equal(classifyGameplayViewport({ width: 1366, height: 768 }), 'desktop');
});

test('narrow viewport is treated as touch-capable even when pointer metadata is absent', () => {
  assert.equal(classifyGameplayViewport({ width: 720, height: 960 }), 'touch-portrait');
});

test('state returns rounded CSS viewport dimensions', () => {
  const state = buildGameplayViewportState({
    innerWidth: 390,
    innerHeight: 844,
    visualViewport: { width: 389.6, height: 611.7, offsetTop: 0, offsetLeft: 0 }
  }, { coarsePointer: true });
  assert.equal(state.mode, 'touch-portrait');
  assert.equal(state.css['--calloria-gameplay-visual-vh'], '612px');
  assert.equal(state.css['--calloria-gameplay-visual-vw'], '390px');
});

test('invalid viewport values fall back to non-zero dimensions', () => {
  const state = readGameplayViewport({ innerWidth: 0, innerHeight: NaN });
  assert.equal(state.width, 1);
  assert.equal(state.height, 1);
});

test('runtime binds resize, orientation, VisualViewport and safe ResizeObserver hooks', () => {
  const source = read('js/calloria-gameplay-mobile-v8189.js');
  assert.match(source, /window\.visualViewport\?\.addEventListener\('resize'/);
  assert.match(source, /window\.visualViewport\?\.addEventListener\('scroll'/);
  assert.match(source, /orientationchange/);
  assert.match(source, /typeof ResizeObserver === 'function'/);
  assert.match(source, /requestAnimationFrame/);
});

test('runtime does not bind to joystick movement or alter game input handlers', () => {
  const source = read('js/calloria-gameplay-mobile-v8189.js');
  assert.doesNotMatch(source, /touchJoystick|touchStick|touchSprintButton|touchInteractButton/);
  assert.doesNotMatch(source, /addEventListener\(['"](pointerdown|pointermove|touchstart|touchmove)/);
});

test('CSS respects safe areas and viewport variables on touch displays', () => {
  const css = read('calloria-gameplay-mobile-v8189.css');
  assert.match(css, /env\(safe-area-inset-top/);
  assert.match(css, /env\(safe-area-inset-bottom/);
  assert.match(css, /--calloria-gameplay-visual-vh/);
  assert.match(css, /overscroll-behavior:\s*contain/);
});

test('compact landscape layout reduces control footprint without hiding controls', () => {
  const css = read('calloria-gameplay-mobile-v8189.css');
  assert.match(css, /orientation:\s*landscape/);
  assert.match(css, /min-height:\s*94px/);
  assert.match(css, /min-width:\s*46px/);
});

test('touch target controls remain at least 52px in normal mobile orientation', () => {
  const css = read('calloria-gameplay-mobile-v8189.css');
  assert.match(css, /\.touch-game-button[\s\S]*?min-width:\s*52px/);
  assert.match(css, /min-height:\s*52px/);
});

test('station panel remains independently scrollable above touch controls', () => {
  const css = read('calloria-gameplay-mobile-v8189.css');
  assert.match(css, /\.station-panel[\s\S]*?overflow:\s*auto/);
  assert.match(css, /touch-action:\s*pan-y/);
  assert.match(css, /var\(--calloria-gameplay-touch-dock-height/);
});

test('index includes the new gameplay overlay exactly once and updates release label', () => {
  const html = read('index.html');
  assert.equal((html.match(/calloria-gameplay-mobile-v8189\.css/g) || []).length, 1);
  assert.equal((html.match(/calloria-gameplay-mobile-v8189\.js/g) || []).length, 1);
  assert.match(html, /CALLORIA · RELEASE v8\.19\.3/);
});
