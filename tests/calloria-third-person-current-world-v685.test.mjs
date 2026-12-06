import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { __calloriaThirdPersonV704Test as api } from '../build/calloria-third-person-player-plugin.mjs';
const here = path.dirname(new URL(import.meta.url).pathname);
const worldPath = path.resolve(here, '../js/production-world.js');
const rawSource = fs.readFileSync(worldPath, 'utf8');
function transform(source = rawSource) { return api.transformWorld({ warn() {} }, source)?.code ?? null; }
function syntaxCheck(source) {
  const file = path.join(os.tmpdir(), `calloria-current-world-${process.pid}-${Date.now()}.mjs`);
  try { fs.writeFileSync(file, source); return spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' }); }
  finally { fs.rmSync(file, { force: true }); }
}

test('current production world exposes each active v7.04 transform anchor exactly once', () => {
  for (const anchor of [api.RENDER_READY, api.UPDATE, api.CURRENT_DISPOSE, api.IMMERSIVE_CALLBACK]) {
    assert.equal(rawSource.split(anchor).length - 1, 1, `anchor count: ${anchor}`);
  }
});

test('current production world transforms using asynchronous post-render desktop avatar startup', () => {
  const output = transform();
  assert.ok(output?.includes(api.MARKER));
  assert.ok(output.includes(api.IMPORT));
  assert.ok(output.includes('void createCalloriaPlayerAvatar('));
  assert.ok(output.includes("PLAYER VIEW: FIRST-PERSON TOUCH"));
  assert.ok(output.includes('const operationMode = calloriaWorkstationBusy'));
  assert.ok(output.includes('playerAvatarLayer?.dispose?.();'));
  assert.equal(syntaxCheck(output).status, 0);
});

test('avatar startup is injected after renderStill and remains non-blocking', () => {
  const output = transform();
  const ready = output.indexOf('  renderStill();');
  const start = output.indexOf('const calloriaStartPlayerAvatar = () => {');
  assert.ok(ready >= 0);
  assert.ok(start > ready);
  assert.ok(output.includes('window.requestIdleCallback(calloriaStartPlayerAvatar, { timeout: 1400 })'));
  assert.ok(output.includes('if (disposed) {\n        layer?.dispose?.();'));
});

test('v6.84 disposal and immersive event fallback remain transform-compatible', () => {
  const legacy = rawSource
    .replace(api.CURRENT_DISPOSE, api.V684_DISPOSE)
    .replace(api.IMMERSIVE_CALLBACK, api.IMMERSIVE_EVENT);
  assert.equal(legacy.split(api.V684_DISPOSE).length - 1, 1);
  assert.equal(legacy.split(api.IMMERSIVE_EVENT).length - 1, 1);
  const output = transform(legacy);
  assert.ok(output?.includes('worldMissionLayer?.dispose?.();\n      calloriaCancelPlayerAvatarStart();'));
  assert.ok(output.includes(api.MARKER));
  assert.equal(syntaxCheck(output).status, 0);
});

test('duplicate and unrelated transforms are ignored', () => {
  const output = transform();
  assert.equal(api.transformWorld({}, output), null);
  assert.equal(api.transformWorld({}, 'export function unrelated(){ return true; }'), null);
});
