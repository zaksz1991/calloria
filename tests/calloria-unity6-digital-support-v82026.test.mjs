import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { transformCalloriaMainSource } from '../build/calloria-unity6-integration-v82026.mjs';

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

test('digital support exercise contains five live-chat decision turns and a 100-point rubric', () => {
  const practice = read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaDigitalSupportPractice.cs');
  assert.match(practice, /ScenarioId = "digital-support-account-access-v1"/);
  assert.match(practice, /MaximumScore = 100/);
  assert.match(practice, /PracticeThreshold = 75/);
  assert.match(practice, /Prompts =\s*\{/);
  for (const item of ['Professional digital opening', 'Identity, privacy and secure handling', 'Focused issue diagnosis', 'Approved knowledge and truthful guidance', 'Case summary and clear next step']) {
    assert.ok(practice.includes(item), `missing competency: ${item}`);
  }
});

test('digital responses reject password and one-time-code collection and protect payment credentials', () => {
  const practice = read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaDigitalSupportPractice.cs');
  assert.match(practice, /never to share passwords or one-time codes/);
  assert.match(practice, /approved identity-verification process/);
  assert.match(practice, /full payment-card number and security code/);
  assert.match(practice, /pending from failed/);
  assert.match(practice, /avoid promising an activation time not confirmed/);
  assert.match(practice, /never record passwords, one-time codes or full payment credentials/);
});

test('digital practice is session-only and cannot write CRM, OJT, QA or employment records', () => {
  const practice = read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaDigitalSupportPractice.cs');
  assert.match(practice, /session-only practice feedback/);
  assert.match(practice, /not a live chat, CRM record, OJT evidence, QA result or certification/);
  assert.doesNotMatch(practice, /PlayerPrefs|localStorage|SaveState|saveState|CreateCase|awardXP|CertificationEngine|CRMEngine/);
  assert.match(practice, /CalloriaBridge\.EmitPracticeCompleted/);
});

test('station 5 attaches digital practice, applies the employee gate and locks player movement during practice', () => {
  const player = read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaPlayerController.cs');
  assert.match(player, /private CalloriaDigitalSupportPractice digitalSupportPractice/);
  assert.match(player, /digitalSupportPractice = gameObject\.AddComponent<CalloriaDigitalSupportPractice>\(\)/);
  assert.match(player, /nearbyStation\.stationId == 5[\s\S]*?digitalSupportPractice\.StartPractice\(\)/);
  assert.match(player, /digitalSupportPractice != null && digitalSupportPractice\.IsActive/);
  assert.match(player, /digitalSupportPractice\.DrawOverlay\(scale\)/);
  const gate = player.indexOf('if (!hired && nearbyStation.stationId > 2)');
  const start = player.indexOf('digitalSupportPractice.StartPractice()');
  assert.ok(gate >= 0 && start > gate, 'employment gate must run before digital support practice starts');
});

test('digital practice is operable with keyboard choices and mobile touch buttons', () => {
  const practice = read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaDigitalSupportPractice.cs');
  assert.match(practice, /keyboard\.digit1Key\.wasPressedThisFrame/);
  assert.match(practice, /keyboard\.digit2Key\.wasPressedThisFrame/);
  assert.match(practice, /keyboard\.digit3Key\.wasPressedThisFrame/);
  assert.match(practice, /GUI\.Button\(button,\s*\(option \+ 1\)/);
  assert.match(practice, /wordWrap = true/);
  assert.match(practice, /REPEAT PRACTICE/);
  assert.match(practice, /RETURN TO FLOOR/);
});

test('Unity bridge allow-lists the digital scenario and fixes the result range and pass threshold', () => {
  const bridge = read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaUnityBridge.cs');
  assert.match(bridge, /"digital-support-account-access-v1"/);
  assert.match(bridge, /Mathf\.Clamp\(score, 0, safeMaximum\)/);
  assert.match(bridge, /if \(maxScore != safeMaximum\) return/);
  assert.match(bridge, /passed = safeScore >= 75/);
});

test('browser host accepts only a valid digital-support result and forwards session-only feedback', () => {
  const { api, dispatched } = bootHost();
  const accepted = api.onUnityMessage(JSON.stringify({
    type: 'practiceCompleted', scenarioId: 'digital-support-account-access-v1', score: 80, maxScore: 100, passed: true
  }));
  assert.equal(accepted, true);
  assert.equal(dispatched.length, 1);
  assert.equal(dispatched[0].detail.scenarioId, 'digital-support-account-access-v1');
  assert.equal(dispatched[0].detail.authority, 'session-only-practice-feedback');
});

test('browser host rejects unknown digital scenarios, out-of-range scores and false thresholds', () => {
  const { api, dispatched } = bootHost();
  const invalid = [
    { type: 'practiceCompleted', scenarioId: 'digital-social-spam-v1', score: 80, maxScore: 100, passed: true },
    { type: 'practiceCompleted', scenarioId: 'digital-support-account-access-v1', score: 101, maxScore: 100, passed: true },
    { type: 'practiceCompleted', scenarioId: 'digital-support-account-access-v1', score: 74, maxScore: 100, passed: true },
    { type: 'practiceCompleted', scenarioId: 'digital-support-account-access-v1', score: 80, maxScore: 90, passed: true }
  ];
  for (const payload of invalid) assert.equal(api.onUnityMessage(JSON.stringify(payload)), false);
  assert.equal(dispatched.length, 0);
});

test('station 5 launches digital practice and the completion route returns to Digital Support', () => {
  const transformed = transformCalloriaMainSource(mainFixture);
  assert.match(transformed, /stationId===5/);
  assert.match(transformed, /scenarioId:'digital-support-account-access-v1'/);
  assert.match(transformed, /'digital-support-account-access-v1':\{stationId:5,area:'Digital support',channel:'DIGITAL'\}/);
  assert.match(transformed, /open3dStationPanel\(\{id:destination\.stationId,label:destination\.area\}\)/);
});

test('Unity build metadata is aligned to v8.20.30 and the pinned Unity 6.3 LTS editor', () => {
  const editor = read('unity/CALLORIA/Assets/Editor/CalloriaUnityBuild.cs');
  const plugin = read('build/calloria-unity6-integration-v82026.mjs');
  const host = read('js/calloria-unity6-host.js');
  assert.match(editor, /ProductVersion = "8\.20\.30"/);
  assert.match(plugin, /calloria-unity6-integration-v82026/);
  assert.match(host, /8\.20\.30/);
  assert.match(host, /digital-support-account-access-v1/);
  assert.match(read('unity/CALLORIA/ProjectSettings/ProjectVersion.txt'), /6000\.3\.30f1/);
});
