import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { transformCalloriaMainSource } from '../build/calloria-unity6-integration-v82022.mjs';

const root = path.resolve(import.meta.dirname, '..');
const read = (relative) => fs.readFileSync(path.join(root, relative), 'utf8');

const mainFixture = [
  "function open3dStationPanel(station){ $('#stationPanel')?.classList.remove('hidden'); }",
  "function close3dStationPanel(){ $('#stationPanel')?.classList.add('hidden'); }",
  "function enter3dFloor(){ if(productionWorld){document.body.classList.remove('calloria-assessment-mode');startPublicGameServices();$('#mouseLookNote')?.classList.add('hidden');document.body.classList.add('calloria-game-launch','calloria-game-playing');productionWorld.enter();} }",
  "function exit3dFloor(){ close3dStationPanel();productionWorld?.exit();document.body.classList.remove('calloria-game-playing'); }"
].join('\n');

test('candidate orientation mission follows recruitment then OJT access', () => {
  const mission = read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaOrientationMission.cs');
  assert.match(mission, /ApplicantRoute\s*=\s*\{\s*1,\s*2\s*\}/);
  assert.match(mission, /candidate-floor-orientation/);
  assert.match(mission, /Visit recruitment and training/);
});

test('employee orientation mission covers customer care, QA and knowledge guidance', () => {
  const mission = read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaOrientationMission.cs');
  assert.match(mission, /EmployeeRoute\s*=\s*\{\s*3,\s*7,\s*9\s*\}/);
  assert.match(mission, /employee-floor-orientation/);
});

test('orientation progress only advances when the current required station is used', () => {
  const mission = read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaOrientationMission.cs');
  assert.match(mission, /if\s*\(station\.stationId\s*!=\s*expectedStationId\)/);
  assert.match(mission, /if\s*\(completed\s*\|\|\s*station\s*==\s*null/);
  assert.match(mission, /step\+\+/);
  assert.match(mission, /orientation_step_completed/);
  assert.match(mission, /orientation_completed/);
});

test('mission director is attached to the player and receives the current employment context', () => {
  const player = read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaPlayerController.cs');
  assert.match(player, /GetComponent<CalloriaOrientationMission>/);
  assert.match(player, /AddComponent<CalloriaOrientationMission>/);
  assert.match(player, /orientationMission\?\.SetPlayerContext\(hired,\s*transform\)/);
  assert.match(player, /orientationMission\?\.RecordStationInteraction\(nearbyStation\)/);
  assert.match(player, /orientationMission\?\.DrawOverlay\(scale\)/);
});

test('candidate access gate executes before an orientation stop can be recorded', () => {
  const player = read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaPlayerController.cs');
  const gate = player.indexOf('if (!hired && nearbyStation.stationId > 2)');
  const record = player.indexOf('orientationMission?.RecordStationInteraction(nearbyStation)');
  assert.ok(gate >= 0 && record > gate);
});

test('Unity bridge emits only allow-listed, bounded orientation events', () => {
  const bridge = read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaUnityBridge.cs');
  assert.match(bridge, /AllowedSimulationEvents/);
  assert.match(bridge, /orientation_started/);
  assert.match(bridge, /orientation_step_completed/);
  assert.match(bridge, /orientation_completed/);
  assert.match(bridge, /Mathf\.Clamp\(step,\s*0,\s*safeTotal\)/);
  assert.match(bridge, /candidate-floor-orientation/);
  assert.match(bridge, /employee-floor-orientation/);
});

test('orientation is explicitly not training sign-off and does not persist independent progress', () => {
  const mission = read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaOrientationMission.cs');
  assert.match(mission, /does not award OJT evidence, employment status, XP or persisted progress/i);
  assert.match(mission, /not OJT sign-off or certification/i);
  assert.doesNotMatch(mission, /PlayerPrefs|localStorage|SaveState|saveState/);
});

test('browser host validates simulation event identity, type and numeric bounds', () => {
  const host = read('js/calloria-unity6-host.js');
  assert.match(host, /ALLOWED_MISSIONS/);
  assert.match(host, /ALLOWED_SIMULATION_EVENTS/);
  assert.match(host, /step\s*>\s*total/);
  assert.match(host, /total\s*>\s*10/);
  assert.match(host, /type:\s*'simulationEvent'/);
  assert.match(host, /completed:\s*message\.completed\s*===\s*true/);
});

test('main bridge forwards orientation events but never mutates employment or OJT records', () => {
  const transformed = transformCalloriaMainSource(mainFixture);
  assert.match(transformed, /calloria:unity-simulation-event/);
  assert.match(transformed, /orientation_completed/);
  assert.match(transformed, /does not replace OJT evidence or trainer sign-off/);
  assert.doesNotMatch(transformed, /state\.\w+\s*=\s*detail\.(step|completed)/);
  assert.doesNotMatch(transformed, /saveState\(\).*simulationEvent/);
});



test('browser host accepts a valid orientation event and forwards its bounded payload', () => {
  const host = read('js/calloria-unity6-host.js');
  const dispatched = [];
  const window = {
    addEventListener() {},
    dispatchEvent(event) { dispatched.push(event); return true; }
  };
  class TestCustomEvent {
    constructor(type, options = {}) { this.type = type; this.detail = options.detail || {}; }
  }
  vm.runInNewContext(host, { window, CustomEvent: TestCustomEvent, console });
  const accepted = window.CalloriaUnity6.onUnityMessage(JSON.stringify({
    type: 'simulationEvent', eventName: 'orientation_step_completed',
    missionId: 'employee-floor-orientation', stationId: 7, step: 2, total: 3, completed: false
  }));
  assert.equal(accepted, true);
  assert.equal(dispatched.length, 1);
  assert.equal(dispatched[0].type, 'calloria:unity-message');
  assert.equal(dispatched[0].detail.event, 'orientation_step_completed');
  assert.equal(dispatched[0].detail.stationId, 7);
  assert.equal(dispatched[0].detail.step, 2);
  assert.equal(dispatched[0].detail.total, 3);
});

test('browser host rejects forged, unknown or out-of-range orientation events', () => {
  const host = read('js/calloria-unity6-host.js');
  const dispatched = [];
  const window = {
    addEventListener() {},
    dispatchEvent(event) { dispatched.push(event); return true; }
  };
  class TestCustomEvent {
    constructor(type, options = {}) { this.type = type; this.detail = options.detail || {}; }
  }
  vm.runInNewContext(host, { window, CustomEvent: TestCustomEvent, console });
  const invalid = [
    { eventName: 'grant_certification', missionId: 'employee-floor-orientation', stationId: 7, step: 3, total: 3 },
    { eventName: 'orientation_completed', missionId: 'unknown-mission', stationId: 7, step: 3, total: 3 },
    { eventName: 'orientation_step_completed', missionId: 'employee-floor-orientation', stationId: 7, step: 11, total: 3 },
    { eventName: 'orientation_step_completed', missionId: 'employee-floor-orientation', stationId: 99, step: 2, total: 3 }
  ];
  for (const payload of invalid) {
    assert.equal(window.CalloriaUnity6.onUnityMessage(JSON.stringify({ type: 'simulationEvent', ...payload })), false);
  }
  assert.equal(dispatched.length, 0);
});

test('candidate can preview the Training & OJT area without opening employee-only training records', () => {
  const transformed = transformCalloriaMainSource(mainFixture);
  assert.match(transformed, /!state\.hired&&stationId===2/);
  assert.match(transformed, /TRAINING PATHWAY PREVIEW/);
  assert.match(transformed, /Training records and trainer sign-off unlock only after an employment offer is accepted/);
  assert.match(transformed, /data-station-action=\"recruitment\"/);
});

test('orientation overlay provides directional guidance and nearby interaction prompts', () => {
  const mission = read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaOrientationMission.cs');
  assert.match(mission, /Vector3\.SignedAngle/);
  assert.match(mission, /"AHEAD"/);
  assert.match(mission, /"RIGHT"/);
  assert.match(mission, /"LEFT"/);
  assert.match(mission, /press E or tap USE/);
});

test('Unity package remains pinned to the verified 6.3 LTS editor and matching Input System', () => {
  assert.match(read('unity/CALLORIA/ProjectSettings/ProjectVersion.txt'), /6000\.3\.30f1/);
  assert.match(read('unity/CALLORIA/Packages/manifest.json'), /"com\.unity\.inputsystem":\s*"1\.20\.2"/);
  assert.match(read('unity/CALLORIA/Assets/Editor/CalloriaUnityBuild.cs'), /ProductVersion = "8\.20\.23"/);
});
