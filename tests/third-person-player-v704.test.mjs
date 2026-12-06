import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { calloriaThirdPersonPlayerPlugin, __calloriaThirdPersonV704Test as api } from '../build/calloria-third-person-player-plugin.mjs';
const root = process.cwd();
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
function fixture({ disposal = 'current', immersive = 'callback' } = {}) {
  const dispose = disposal === 'v684' ? api.V684_DISPOSE : api.CURRENT_DISPOSE;
  const state = immersive === 'event' ? api.IMMERSIVE_EVENT : api.IMMERSIVE_CALLBACK;
  return `export async function initProductionWorld(THREE, host, callbacks = {}) {\n let disposed = false;\n let mobile = false;\n let immersive = false;\n let playerAvatarLayer = null;\n const touchMove = {x:0,y:0,sprinting:false};\n const keys = new Set();\n const player = {x:0,z:0,yaw:0,pitch:0};\n const camera = {position:{set(){}},rotation:{order:'YXZ',set(){}}};\n function updatePlayer(delta){}\n function renderStill(){}\n${api.RENDER_READY}\n${api.UPDATE}\n${dispose}\n${state}\n}`;
}
function transformed() { return api.transformWorld({ warn() {} }, fixture()); }
function syntaxCheck(code) {
  const file = path.join(os.tmpdir(), `calloria-third-person-${process.pid}-${Date.now()}.mjs`);
  try { fs.writeFileSync(file, code); return spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' }); }
  finally { fs.rmSync(file, { force: true }); }
}

test('third-person plugin export, target and post-order remain explicit', () => {
  const plugin = calloriaThirdPersonPlayerPlugin();
  assert.equal(plugin.enforce, 'post');
  assert.equal(api.TARGET, '/js/production-world.js');
  assert.equal(plugin.transform.call({}, fixture(), '/repo/js/main.js'), null);
});

test('desktop avatar initialization remains asynchronous and follows the initial render', () => {
  const result = transformed();
  assert.ok(result?.code);
  assert.ok(result.code.indexOf('const calloriaStartPlayerAvatar = () => {') > result.code.indexOf(api.RENDER_READY));
  assert.match(result.code, /requestIdleCallback\(calloriaStartPlayerAvatar, \{ timeout: 1400 \}\)/);
  assert.match(result.code, /setTimeout\(calloriaStartPlayerAvatar, 240\)/);
  assert.equal(syntaxCheck(result.code).status, 0);
});

test('coarse-pointer and mobile remain first-person with no camera-body overlap', () => {
  const result = transformed();
  assert.match(result.code, /if \(mobile\)/);
  assert.match(result.code, /PLAYER VIEW: FIRST-PERSON TOUCH/);
  assert.match(result.code, /Boolean\(immersive && !mobile\)/);
});

test('world disposal removes avatar listeners and cancels deferred initialization', () => {
  const result = transformed();
  assert.match(result.code, /calloriaCancelPlayerAvatarStart\(\)/);
  assert.match(result.code, /playerAvatarLayer\?\.dispose\?\.\(\)/);
  assert.match(result.code, /removeEventListener\('calloria:world-immersive'/);
  assert.match(result.code, /playerAvatarLayer = null/);
});

test('both current and v6.84 disposal variants transform cleanly', () => {
  const result = api.transformWorld({ warn() {} }, fixture({ disposal: 'v684', immersive: 'event' }));
  assert.ok(result?.code.includes('worldMissionLayer?.dispose?.();\n      calloriaCancelPlayerAvatarStart();'));
  assert.match(result.code, /calloria:world-immersive/);
  assert.equal(syntaxCheck(result.code).status, 0);
});

test('source drift warns and skips instead of failing the Vite build', () => {
  const warnings = [];
  const plugin = calloriaThirdPersonPlayerPlugin();
  const result = plugin.transform.call({ warn: (message) => warnings.push(String(message)), error(message) { throw new Error(message); } }, fixture().replace(api.RENDER_READY, '  callbacks.onDifferentStatus?.();'), '/repo/js/production-world.js');
  assert.equal(result, null);
  assert.equal(warnings.length, 1);
  assert.match(warnings[0], /skipped safely/);
});

test('Node/npm and CI contracts match the actual diagnostic workflow', () => {
  const workflow = read('.github/workflows/calloria-production-build.yml');
  const npmrc = read('.npmrc');
  const pkg = JSON.parse(read('package.json'));
  assert.match(workflow, /node-version-file: \.nvmrc/);
  assert.match(workflow, /npm install --global npm@11/);
  assert.match(workflow, /node tools\/calloria-node-test-diagnostic-v8172\.mjs/);
  assert.match(workflow, /run: npm run check/);
  assert.match(workflow, /run: npm run build/);
  assert.match(workflow, /needs: \[node-tests, source-check, production-build\]/);
  assert.match(npmrc, /^strict-allow-scripts=true\s*$/m);
  assert.deepEqual(pkg.allowScripts, { 'esbuild@0.25.12': true });
});
