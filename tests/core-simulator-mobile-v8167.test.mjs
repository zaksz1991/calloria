import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  calloriaCoreSimulatorMobileV8167Plugin,
  CALLORIA_CORE_SIMULATOR_MOBILE_V8167
} from '../build/calloria-core-simulator-mobile-v8167.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const fixtureRoot = path.join(here, 'fixtures/core-simulator');
const html = fs.readFileSync(path.join(fixtureRoot, 'index.html'), 'utf8');
const mainContracts = [
  'async function initWorld()', 'function enter3dFloor()', 'function exit3dFloor()',
  'function open3dWorkView(view)', 'productionWorld.enter()',
  "document.body.classList.add('calloria-game-playing')",
  "document.body.classList.remove('calloria-game-launch','calloria-game-playing')"
];
const worldContracts = [
  "document.getElementById('touchJoystick')", "document.getElementById('touchSprintButton')",
  "document.getElementById('touchInteractButton')", "listen(joystick, 'pointerdown'",
  "listen(joystick, 'pointermove'", "listen(interactButton, 'click', useNearestStation)"
];
const baseStyles = '.touch-controls .touch-joystick .station-panel .world-panel.is-immersive @media(max-width:760px){}';

function project() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'calloria-core-mobile-v8167-'));
  const write = (relative, content) => {
    const target = path.join(root, relative);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, content);
  };
  write('index.html', html);
  write('styles.css', baseStyles);
  write('js/main.js', mainContracts.join('\n'));
  write('js/production-world.js', worldContracts.join('\n'));
  write(`public/${CALLORIA_CORE_SIMULATOR_MOBILE_V8167.cssFile}`, fs.readFileSync(path.join(here, `../public/${CALLORIA_CORE_SIMULATOR_MOBILE_V8167.cssFile}`)));
  write(`public/${CALLORIA_CORE_SIMULATOR_MOBILE_V8167.runtimeFile}`, fs.readFileSync(path.join(here, `../public/${CALLORIA_CORE_SIMULATOR_MOBILE_V8167.runtimeFile}`)));
  return root;
}
function makeConfig(root, plugin = calloriaCoreSimulatorMobileV8167Plugin(), plugins = null, overrides = {}) {
  const list = plugins || [{ name: 'calloria-voice-operations-mobile-v8166' }, plugin];
  return {
    root, base: '/', publicDir: 'public', plugins: list,
    build: { rollupOptions: { input: { main: path.join(root, 'index.html') } } },
    ...overrides
  };
}
function withProject(run) {
  const root = project();
  try { return run(root); } finally { fs.rmSync(root, { recursive: true, force: true }); }
}

test('registers the v8.16.7 plugin after Voice Operations', () => {
  const plugin = calloriaCoreSimulatorMobileV8167Plugin();
  assert.equal(plugin.name, CALLORIA_CORE_SIMULATOR_MOBILE_V8167.pluginName);
  assert.equal(plugin.enforce, 'post');
  withProject((root) => assert.doesNotThrow(() => plugin.configResolved(makeConfig(root, plugin))));
});

test('validates the real core shell, game launch, main workflow, touch controls and base CSS contracts', () => {
  withProject((root) => assert.doesNotThrow(() => calloriaCoreSimulatorMobileV8167Plugin().configResolved(makeConfig(root))));
});

test('injects only one stylesheet/runtime pair into index.html', () => {
  const transform = calloriaCoreSimulatorMobileV8167Plugin().transformIndexHtml;
  const first = transform.handler('<html><head></head><body></body></html>', { filename: '/repo/index.html' });
  assert.equal(first.tags.length, 2);
  assert.equal(first.tags[0].attrs.href, '/calloria-core-simulator-mobile-v8167.css');
  assert.equal(first.tags[1].attrs.src, '/calloria-core-simulator-mobile-v8167.js');
  const second = transform.handler(`<html ${CALLORIA_CORE_SIMULATOR_MOBILE_V8167.marker}="css"><body ${CALLORIA_CORE_SIMULATOR_MOBILE_V8167.marker}="runtime"></body></html>`, { filename: '/repo/index.html' });
  assert.equal(second.tags.length, 0);
  assert.equal(transform.handler('<html></html>', { filename: '/repo/voice-console.html' }).tags.length, 0);
});

test('rejects registration before Voice Operations', () => {
  withProject((root) => {
    const plugin = calloriaCoreSimulatorMobileV8167Plugin();
    assert.throws(() => plugin.configResolved(makeConfig(root, plugin, [plugin, { name: 'calloria-voice-operations-mobile-v8166' }])), /Must run after/);
  });
});

test('rejects duplicate plugin registration', () => {
  withProject((root) => {
    const plugin = calloriaCoreSimulatorMobileV8167Plugin();
    assert.throws(() => plugin.configResolved(makeConfig(root, plugin, [{ name: 'calloria-voice-operations-mobile-v8166' }, plugin, plugin])), /exactly once/);
  });
});

test('rejects non-root Vite base', () => {
  withProject((root) => {
    const plugin = calloriaCoreSimulatorMobileV8167Plugin();
    assert.throws(() => plugin.configResolved(makeConfig(root, plugin, null, { base: '/calloria/' })), /base '.*'/);
  });
});

test('rejects an incorrect main Rollup entry', () => {
  withProject((root) => {
    const plugin = calloriaCoreSimulatorMobileV8167Plugin();
    const cfg = makeConfig(root, plugin);
    cfg.build.rollupOptions.input.main = path.join(root, 'voice-console.html');
    assert.throws(() => plugin.configResolved(cfg), /main must point to index.html/);
  });
});

test('rejects missing touch-interaction markup instead of silently attaching inert UI', () => {
  withProject((root) => {
    fs.writeFileSync(path.join(root, 'index.html'), html.replace('id="touchInteractButton"', 'id="touchButtonRemoved"'));
    const plugin = calloriaCoreSimulatorMobileV8167Plugin();
    assert.throws(() => plugin.configResolved(makeConfig(root, plugin)), /index.html no longer satisfies contract: id="touchInteractButton"/);
  });
});

test('rejects missing world touch runtime contracts', () => {
  withProject((root) => {
    fs.writeFileSync(path.join(root, 'js/production-world.js'), 'export function initProductionWorld() {}');
    const plugin = calloriaCoreSimulatorMobileV8167Plugin();
    assert.throws(() => plugin.configResolved(makeConfig(root, plugin)), /js\/production-world.js no longer satisfies contract/);
  });
});

test('rejects a missing or changed main workflow contract', () => {
  withProject((root) => {
    fs.writeFileSync(path.join(root, 'js/main.js'), mainContracts.filter((x) => x !== 'function enter3dFloor()').join('\n'));
    const plugin = calloriaCoreSimulatorMobileV8167Plugin();
    assert.throws(() => plugin.configResolved(makeConfig(root, plugin)), /main.js no longer satisfies contract: function enter3dFloor/);
  });
});

test('rejects missing base styles required by the touch HUD', () => {
  withProject((root) => {
    fs.writeFileSync(path.join(root, 'styles.css'), '.touch-controls .station-panel {}');
    const plugin = calloriaCoreSimulatorMobileV8167Plugin();
    assert.throws(() => plugin.configResolved(makeConfig(root, plugin)), /styles.css no longer satisfies contract/);
  });
});

test('rejects absent CSS or runtime assets', () => {
  withProject((root) => {
    fs.unlinkSync(path.join(root, 'public', CALLORIA_CORE_SIMULATOR_MOBILE_V8167.cssFile));
    const plugin = calloriaCoreSimulatorMobileV8167Plugin();
    assert.throws(() => plugin.configResolved(makeConfig(root, plugin)), /Required mobile asset is missing/);
  });
});

test('Vite config carries forward the quoted Authorization fix and registers the core plugin last', () => {
  const vite = fs.readFileSync(path.join(here, '../vite.config.js'), 'utf8');
  const ops = fs.readFileSync(path.join(here, '../build/calloria-operations-intelligence-mobile-v8162.mjs'), 'utf8');
  assert.ok(ops.includes('SESSION_BEARER_AUTHORIZATION = /') && ops.includes('session\\.access_token'));
  assert.match(vite, /calloriaCoreSimulatorMobileV8167Plugin/);
  assert.ok(vite.indexOf('calloriaVoiceOperationsMobileV8166Plugin()') < vite.indexOf('calloriaCoreSimulatorMobileV8167Plugin()'));
});
