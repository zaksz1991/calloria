import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { calloriaGLBWorldPlugin } from '../build/calloria-glb-world-plugin.js';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');
const failFast = { error(message) { throw new Error(message); } };

test('current production world passes the registered GLB-first transform', async () => {
  const source = await read('../js/production-world.js');
  const result = calloriaGLBWorldPlugin().transform.call(failFast, source, '/repo/js/production-world.js');
  assert.ok(result?.code);
  for (const marker of ['integrateCalloriaGLBStaff', 'integrateCalloriaGLBOfficeAssets', 'createCalloriaWorldMission', 'createCalloriaGLBHealthPanel', 'GLB STAFF:']) {
    assert.ok(result.code.includes(marker), `Missing GLB-first transform marker: ${marker}`);
  }
});

test('staff runtime accepts only rigged, correctly scaled models and appropriate idle behaviour', async () => {
  const source = await read('../js/glb-world-integration.js');
  const result = calloriaGLBWorldPlugin().transform.call(failFast, source, '/repo/js/glb-world-integration.js');
  assert.ok(result?.code);
  assert.match(result.code, /loadCalloriaGLBWithPathFallback/);
  assert.match(source, /metrics\.skinnedMeshCount > 0 && metrics\.skeletonCount > 0 && metrics\.boneCount >= 15/);
  assert.match(source, /const candidateClip = chooseClip\(candidate\.gltf\.animations, Boolean\(person\.seated\)\)/);
  assert.match(source, /createProceduralIdlePose\(candidate\.gltf\.scene\)/);
  assert.match(source, /if \(!clip && !idleProfile\)/);
});

test('standing support staff may use procedural skeletal idle while seated staff require a seated clip', async () => {
  const source = await read('../js/glb-world-integration.js');
  assert.match(source, /if \(!person\.seated\)/);
  assert.match(source, /const idleAvailable = Boolean\(createProceduralIdlePose/);
  assert.match(source, /if \(!clip && !idleProfile\)/);
});

test('office GLB coverage is transformed according to device tier and available stations', async () => {
  const source = await read('../js/glb-office-world-integration.js');
  const result = calloriaGLBWorldPlugin().transform.call(failFast, source, '/repo/js/glb-office-world-integration.js');
  assert.ok(result?.code);
  assert.match(result.code, /safeTier === 'low' \? \[9, 10\]/);
  assert.match(result.code, /safeTier === 'high' \? \[4, 5, 6, 7, 8, 9, 10, 11\] : \[8, 9, 10, 11\]/);
  assert.match(result.code, /preferred\.filter\(\(index\) => index < available\)/);
});

test('player start and mission wording match the current first-shift flow', async () => {
  const world = await read('../js/production-world.js');
  const mission = await read('../js/world-gameplay-mission.js');
  assert.match(world, /player\.x = 0; player\.z = 15\.0/);
  assert.match(mission, /Reach an agent workstation/);
  assert.match(mission, /Tap USE|USE/);
  assert.match(mission, /Accept your first customer/);
});
