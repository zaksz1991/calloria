import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  measureGameplayOverlay,
  buildGameplayLayoutRecoveryState
} from '../js/calloria-gameplay-layout-recovery-core-v8190.mjs';

const root = process.cwd();
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

test('hidden touch dock releases all reserved height', () => {
  assert.equal(measureGameplayOverlay({ height: 132, visible: false, viewportHeight: 640 }), 0);
});

test('zero-sized or invalid overlays never reserve layout space', () => {
  assert.equal(measureGameplayOverlay({ height: 0, viewportHeight: 640 }), 0);
  assert.equal(measureGameplayOverlay({ height: Number.NaN, viewportHeight: 640 }), 0);
  assert.equal(measureGameplayOverlay({ height: -10, viewportHeight: 640 }), 0);
});

test('visible measurements are rounded upward without exceeding viewport', () => {
  assert.equal(measureGameplayOverlay({ height: 132.2, viewportHeight: 640 }), 133);
  assert.equal(measureGameplayOverlay({ height: 900, viewportHeight: 640 }), 639);
});

test('layout snapshot returns zero dock and panel values when both are hidden', () => {
  const state = buildGameplayLayoutRecoveryState({
    viewportHeight: 640,
    dockHeight: 132,
    stationPanelHeight: 420,
    dockVisible: false,
    stationPanelVisible: false
  });
  assert.equal(state.dockHeight, 0);
  assert.equal(state.stationPanelHeight, 0);
  assert.equal(state.dockVisible, false);
  assert.equal(state.stationPanelVisible, false);
  assert.equal(state.css['--calloria-gameplay-touch-dock-height'], '0px');
  assert.equal(state.css['--calloria-gameplay-station-panel-height'], '0px');
});

test('visible dock reduces available station panel space', () => {
  const state = buildGameplayLayoutRecoveryState({
    viewportHeight: 640,
    dockHeight: 120,
    stationPanelHeight: 420
  });
  assert.equal(state.dockHeight, 120);
  assert.equal(state.stationPanelHeight, 420);
  assert.equal(state.availablePanelHeight, 520);
  assert.equal(state.css['--calloria-gameplay-panel-available-height'], '520px');
});

test('panel height is capped to the available area above the dock', () => {
  const state = buildGameplayLayoutRecoveryState({
    viewportHeight: 500,
    dockHeight: 140,
    stationPanelHeight: 480
  });
  assert.equal(state.dockHeight, 140);
  assert.equal(state.stationPanelHeight, 360);
  assert.equal(state.availablePanelHeight, 360);
});

test('invalid viewport values remain bounded and non-negative', () => {
  const state = buildGameplayLayoutRecoveryState({
    viewportHeight: 0,
    dockHeight: 20,
    stationPanelHeight: 20
  });
  assert.equal(state.dockHeight, 0);
  assert.equal(state.stationPanelHeight, 0);
  assert.equal(state.availablePanelHeight, 1);
});

test('runtime always writes dock and panel CSS variables to clear stale offsets', () => {
  const source = read('js/calloria-gameplay-layout-recovery-v8190.js');
  assert.match(source, /for \(const \[property, value\] of Object\.entries\(state\.css\)\)/);
  assert.doesNotMatch(source, /if \(dockHeight\) root\.style\.setProperty/);
  assert.match(source, /root\.dataset\.calloriaGameplayDock/);
  assert.match(source, /root\.dataset\.calloriaGameplayStationPanel/);
});

test('runtime treats hidden, aria-hidden and computed display states as not visible', () => {
  const source = read('js/calloria-gameplay-layout-recovery-v8190.js');
  assert.match(source, /element\.hidden/);
  assert.match(source, /getAttribute\('aria-hidden'\)/);
  assert.match(source, /style\.display === 'none'/);
  assert.match(source, /style\.visibility === 'hidden'/);
});

test('runtime resynchronises after page restore, tab visibility and fullscreen changes', () => {
  const source = read('js/calloria-gameplay-layout-recovery-v8190.js');
  assert.match(source, /addEventListener\('pageshow'/);
  assert.match(source, /addEventListener\('fullscreenchange'/);
  assert.match(source, /addEventListener\('visibilitychange'/);
  assert.match(source, /visualViewport\?\.addEventListener\('resize'/);
});

test('stylesheet releases station panel bottom gap when touch dock is hidden', () => {
  const css = read('calloria-gameplay-layout-recovery-v8190.css');
  assert.match(css, /data-calloria-gameplay-dock="hidden"/);
  assert.match(css, /bottom:\s*calc\(env\(safe-area-inset-bottom, 0px\) \+ 12px\)/);
  assert.match(css, /--calloria-gameplay-panel-available-height/);
});

test('index loads the recovery layer once after v8.18.9 gameplay HUD and advances release label', () => {
  const html = read('index.html');
  assert.equal((html.match(/calloria-gameplay-layout-recovery-v8190\.css/g) || []).length, 1);
  assert.equal((html.match(/calloria-gameplay-layout-recovery-v8190\.js/g) || []).length, 1);
  assert.match(html, /calloria-gameplay-mobile-v8189\.js[\s\S]*calloria-gameplay-layout-recovery-v8190\.js/);
  assert.match(html, /CALLORIA · RELEASE v8\.19\.4/);
});

test('runtime leaves root CSS loading to the explicit index stylesheet link', () => {
  const source = read('js/calloria-gameplay-layout-recovery-v8190.js');
  const html = read('index.html');
  assert.doesNotMatch(source, /import\s+['"][^'"]+\.css['"]/);
  assert.match(html, /href="\/calloria-gameplay-layout-recovery-v8190\.css"/);
});

test('runtime observes the parent immersive HUD so ancestor visibility changes trigger recovery', () => {
  const source = read('js/calloria-gameplay-layout-recovery-v8190.js');
  assert.match(source, /querySelector\('#immersiveHud'\)/);
  assert.match(source, /observer\.observe\(immersiveHud\)/);
  assert.match(source, /\[immersiveHud, touchControls, stationPanel\]/);
});
