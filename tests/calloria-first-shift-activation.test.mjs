import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { calloriaGLBWorldPlugin } from '../build/calloria-glb-world-plugin.js';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');
const failFast = { error(message) { throw new Error(message); } };

test('actual production-world satisfies the current GLB-first and mission plugin anchor contract', async () => {
  const source = await read('../js/production-world.js');
  const result = calloriaGLBWorldPlugin().transform.call(failFast, source, '/repo/js/production-world.js');
  assert.ok(result?.code);
  for (const capability of ['integrateCalloriaGLBStaff', 'integrateCalloriaGLBOfficeAssets', 'createCalloriaWorldMission', 'createCalloriaGLBHealthPanel']) {
    assert.ok(result.code.includes(capability), `Missing transformed capability ${capability}`);
  }
  assert.match(result.code, /GLB STAFF:/);
});

test('player spawn and camera height match the current workplace player contract', async () => {
  const source = await read('../js/production-world.js');
  assert.match(source, /player\.x = 0; player\.z = 15\.0; player\.yaw = 0; player\.pitch = -0\.04/);
  assert.match(source, /camera\.position\.set\(player\.x, 1\.68, player\.z\)/);
  assert.match(source, /setImmersive\(value\)/);
});

test('transformed world publishes station-access and immersive-state events', async () => {
  const source = await read('../js/production-world.js');
  const result = calloriaGLBWorldPlugin().transform.call(failFast, source, '/repo/js/production-world.js');
  assert.match(result.code, /calloria:world-nearest-station/);
  assert.match(result.code, /calloria:world-station-accessed/);
  assert.match(result.code, /calloria:world-immersive/);
});

test('the current mission copy covers workstation, briefing, first customer and after-contact work', async () => {
  const mission = await read('../js/world-gameplay-mission.js');
  for (const step of ['Reach an agent workstation', 'Access your workstation', 'Choose Inbound Desk', 'Attend briefing and start your shift', 'Accept your first customer', 'Complete after-contact work']) {
    assert.ok(mission.includes(step), `Missing first-shift step: ${step}`);
  }
  assert.match(mission, /case-saved/);
});

test('plugin lifecycle updates and disposes every GLB/mission sublayer', async () => {
  const source = await read('../js/production-world.js');
  const result = calloriaGLBWorldPlugin().transform.call(failFast, source, '/repo/js/production-world.js');
  for (const marker of ['glbWorldLayer?.update?.(delta)', 'glbOfficeLayer?.update?.(delta)', 'glbWorldLayer?.dispose?.()', 'glbOfficeLayer?.dispose?.()', 'worldMissionLayer?.dispose?.()']) {
    assert.ok(result.code.includes(marker), `Missing lifecycle marker ${marker}`);
  }
});

test('plugin is scoped to production-world and idempotent', async () => {
  const source = await read('../js/production-world.js');
  const plugin = calloriaGLBWorldPlugin();
  assert.equal(plugin.transform.call(failFast, source, '/repo/js/main.js'), null);
  const first = plugin.transform.call(failFast, source, '/repo/js/production-world.js');
  assert.ok(first?.code);
  assert.equal(plugin.transform.call(failFast, first.code, '/repo/js/production-world.js'), null);
});
