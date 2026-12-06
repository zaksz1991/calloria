import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { transformCalloriaMainSource } from '../build/calloria-unity6-integration-v82025.mjs';

const root = path.resolve(import.meta.dirname, '..');
const read = (relative) => fs.readFileSync(path.join(root, relative), 'utf8');

const mainFixture = [
  "function open3dStationPanel(station){ $('#stationPanel')?.classList.remove('hidden'); }",
  "function close3dStationPanel(){ $('#stationPanel')?.classList.add('hidden'); }",
  "function enter3dFloor(){ if(productionWorld){document.body.classList.remove('calloria-assessment-mode');startPublicGameServices();$('#mouseLookNote')?.classList.add('hidden');document.body.classList.add('calloria-game-launch','calloria-game-playing');productionWorld.enter();} }",
  "function exit3dFloor(){ close3dStationPanel();productionWorld?.exit();document.body.classList.remove('calloria-game-playing'); }"
].join('\n');

function bootHost() {
  const dispatched = [];
  const window = { addEventListener() {}, dispatchEvent(event) { dispatched.push(event); return true; } };
  class TestCustomEvent { constructor(type, options = {}) { this.type = type; this.detail = options.detail || {}; } }
  vm.runInNewContext(read('js/calloria-unity6-host.js'), { window, CustomEvent: TestCustomEvent, console });
  return { api: window.CalloriaUnity6, dispatched };
}

test('outbound service follow-up includes five decision turns and a 100-point rubric', () => {
  const practice = read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaOutboundPractice.cs');
  assert.match(practice, /ScenarioId = "outbound-service-followup-v1"/);
  assert.match(practice, /MaximumScore = 100/);
  assert.match(practice, /PracticeThreshold = 75/);
  assert.match(practice, /Prompts =\s*\{/);
  for (const competency of ['Purpose, identity and permission', 'Privacy and recipient verification', 'Evidence-based service update', 'Transparent options and no pressure', 'Respectful close and contact preference']) {
    assert.ok(practice.includes(competency), `missing competency: ${competency}`);
  }
  assert.match(practice, /five competencies/);
});

test('outbound decisions reinforce permission, identity checks, truthfulness, optional pricing and opt-out', () => {
  const practice = read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaOutboundPractice.cs');
  assert.match(practice, /ask whether this is a convenient time/);
  assert.match(practice, /do not disclose account or service details until identity is confirmed/);
  assert.match(practice, /without inventing a slot/);
  assert.match(practice, /it is optional, describe its verified price and terms/);
  assert.match(practice, /stop the offer, record the request through the approved process/);
  assert.match(practice, /not a live call, OJT evidence, QA record or certification/);
});

test('outbound practice is ephemeral and cannot write operational or employment records', () => {
  const practice = read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaOutboundPractice.cs');
  assert.doesNotMatch(practice, /PlayerPrefs|localStorage|SaveState|saveState|CreateCase|awardXP|CertificationEngine|CRMEngine/);
  assert.match(practice, /CalloriaBridge\.EmitPracticeCompleted/);
  assert.match(practice, /resultReported/);
});

test('station 4 attaches outbound practice, applies the employee access gate and locks movement while active', () => {
  const player = read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaPlayerController.cs');
  assert.match(player, /private CalloriaOutboundPractice outboundPractice/);
  assert.match(player, /outboundPractice = gameObject\.AddComponent<CalloriaOutboundPractice>\(\)/);
  assert.match(player, /nearbyStation\.stationId == 4[\s\S]*?outboundPractice\.StartPractice\(\)/);
  assert.match(player, /outboundPractice != null && outboundPractice\.IsActive/);
  assert.match(player, /outboundPractice\.DrawOverlay\(scale\)/);
  const gate = player.indexOf('if (!hired && nearbyStation.stationId > 2)');
  const start = player.indexOf('outboundPractice.StartPractice()');
  assert.ok(gate >= 0 && start > gate, 'employee gate must run before outbound practice starts');
});

test('outbound practice supports keyboard and touch-screen answer selection', () => {
  const practice = read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaOutboundPractice.cs');
  assert.match(practice, /keyboard\.digit1Key\.wasPressedThisFrame/);
  assert.match(practice, /keyboard\.digit2Key\.wasPressedThisFrame/);
  assert.match(practice, /keyboard\.digit3Key\.wasPressedThisFrame/);
  assert.match(practice, /GUI\.Button\(button,/);
  assert.match(practice, /REPEAT PRACTICE/);
  assert.match(practice, /RETURN TO FLOOR/);
});

test('Unity bridge allow-lists the outbound scenario and only emits bounded 100-point results', () => {
  const bridge = read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaUnityBridge.cs');
  assert.match(bridge, /"outbound-service-followup-v1"/);
  assert.match(bridge, /Mathf\.Clamp\(score, 0, safeMaximum\)/);
  assert.match(bridge, /if \(maxScore != safeMaximum\) return/);
  assert.match(bridge, /passed = safeScore >= 75/);
});

test('browser host accepts a valid outbound score as session-only practice feedback', () => {
  const { api, dispatched } = bootHost();
  const accepted = api.onUnityMessage(JSON.stringify({
    type: 'practiceCompleted', scenarioId: 'outbound-service-followup-v1', score: 80, maxScore: 100, passed: true
  }));
  assert.equal(accepted, true);
  assert.equal(dispatched.length, 1);
  assert.equal(dispatched[0].detail.scenarioId, 'outbound-service-followup-v1');
  assert.equal(dispatched[0].detail.authority, 'session-only-practice-feedback');
});

test('browser host still rejects unknown outbound scenarios, invalid scores and inconsistent thresholds', () => {
  const { api, dispatched } = bootHost();
  const invalid = [
    { type: 'practiceCompleted', scenarioId: 'outbound-marketing-blast-v1', score: 80, maxScore: 100, passed: true },
    { type: 'practiceCompleted', scenarioId: 'outbound-service-followup-v1', score: 101, maxScore: 100, passed: true },
    { type: 'practiceCompleted', scenarioId: 'outbound-service-followup-v1', score: 74, maxScore: 100, passed: true },
    { type: 'practiceCompleted', scenarioId: 'outbound-service-followup-v1', score: 80, maxScore: 90, passed: true }
  ];
  for (const payload of invalid) assert.equal(api.onUnityMessage(JSON.stringify(payload)), false);
  assert.equal(dispatched.length, 0);
});

test('station 4 launches outbound practice and completion returns to the Outbound Campaigns workspace', () => {
  const transformed = transformCalloriaMainSource(mainFixture);
  assert.match(transformed, /stationId===4/);
  assert.match(transformed, /scenarioId:'outbound-service-followup-v1'/);
  assert.match(transformed, /const inbound=detail\.scenarioId==='inbound-delayed-delivery-v1'/);
  assert.match(transformed, /const stationId=inbound\?3:4/);
  assert.match(transformed, /const area=inbound\?'Inbound customer care':'Outbound campaigns'/);
  assert.match(transformed, /open3dStationPanel\(\{id:stationId,label:area\}\)/);
});

test('v8.20.25 Editor and host metadata stay aligned with Unity 6.3 LTS', () => {
  const editor = read('unity/CALLORIA/Assets/Editor/CalloriaUnityBuild.cs');
  const plugin = read('build/calloria-unity6-integration-v82025.mjs');
  const host = read('js/calloria-unity6-host.js');
  assert.match(editor, /ProductVersion = "8\.20\.25"/);
  assert.match(plugin, /calloria-unity6-integration-v82025/);
  assert.match(host, /8\.20\.25/);
  assert.match(host, /outbound-service-followup-v1/);
  assert.match(read('unity/CALLORIA/ProjectSettings/ProjectVersion.txt'), /6000\.3\.30f1/);
});
