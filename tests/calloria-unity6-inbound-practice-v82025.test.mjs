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
  const window = {
    addEventListener() {},
    dispatchEvent(event) { dispatched.push(event); return true; }
  };
  class TestCustomEvent {
    constructor(type, options = {}) { this.type = type; this.detail = options.detail || {}; }
  }
  vm.runInNewContext(read('js/calloria-unity6-host.js'), { window, CustomEvent: TestCustomEvent, console });
  return { api: window.CalloriaUnity6, dispatched };
}

test('inbound practice contains four customer-care decision points and a 100-point rubric', () => {
  const practice = read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaInboundPractice.cs');
  assert.match(practice, /ScenarioId = "inbound-delayed-delivery-v1"/);
  assert.match(practice, /MaximumScore = 100/);
  assert.match(practice, /PracticeThreshold = 75/);
  assert.match(practice, /Prompts =\s*\{/);
  assert.match(practice, /Privacy and identity verification/);
  assert.match(practice, /Empathy and ownership/);
  assert.match(practice, /Evidence-based investigation/);
  assert.match(practice, /Clear resolution and next steps/);
  assert.match(practice, /Confirm identity through the approved checks/);
  assert.match(practice, /verified order record/);
  assert.match(practice, /no confirmed delivery slot/);
});

test('the exercise is session-only and cannot create CRM, OJT, certification or employment records', () => {
  const practice = read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaInboundPractice.cs');
  assert.match(practice, /session-only practice feedback/i);
  assert.match(practice, /not a live call, OJT evidence, trainer approval or certification/i);
  assert.doesNotMatch(practice, /PlayerPrefs|localStorage|SaveState|saveState|CreateCase|awardXP|CertificationEngine/);
  assert.match(practice, /CalloriaBridge\.EmitPracticeCompleted/);
});

test('station 3 starts the Unity scenario and locks player movement until the exercise is closed', () => {
  const player = read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaPlayerController.cs');
  assert.match(player, /private CalloriaInboundPractice inboundPractice/);
  assert.match(player, /inboundPractice = gameObject\.AddComponent<CalloriaInboundPractice>\(\)/);
  assert.match(player, /nearbyStation\.stationId == 3[\s\S]*?inboundPractice\.StartPractice\(\)/);
  assert.match(player, /inboundPractice != null && inboundPractice\.IsActive/);
  assert.match(player, /inboundPractice\.DrawOverlay\(scale\)/);
  const access = player.indexOf('if (!hired && nearbyStation.stationId > 2)');
  const start = player.indexOf('inboundPractice.StartPractice()');
  assert.ok(access >= 0 && start > access, 'employment access gate must run before contact practice starts');
});

test('desktop keyboard and touch buttons can complete the practice choices', () => {
  const practice = read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaInboundPractice.cs');
  assert.match(practice, /keyboard\.digit1Key\.wasPressedThisFrame/);
  assert.match(practice, /keyboard\.digit2Key\.wasPressedThisFrame/);
  assert.match(practice, /keyboard\.digit3Key\.wasPressedThisFrame/);
  assert.match(practice, /GUI\.Button\(button,\s*\(option \+ 1\)/);
  assert.match(practice, /REPEAT PRACTICE/);
  assert.match(practice, /RETURN TO FLOOR/);
});

test('Unity bridge permits only the known scenario and clamps the score to its fixed rubric', () => {
  const bridge = read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaUnityBridge.cs');
  assert.match(bridge, /AllowedPracticeScenarios/);
  assert.match(bridge, /inbound-delayed-delivery-v1/);
  assert.match(bridge, /Mathf\.Clamp\(score, 0, safeMaximum\)/);
  assert.match(bridge, /if \(maxScore != safeMaximum\) return/);
  assert.match(bridge, /passed = safeScore >= 75/);
});

test('browser host accepts a valid practice result and forwards only bounded feedback', () => {
  const { api, dispatched } = bootHost();
  const accepted = api.onUnityMessage(JSON.stringify({
    type: 'practiceCompleted', scenarioId: 'inbound-delayed-delivery-v1', score: 85, maxScore: 100, passed: true
  }));
  assert.equal(accepted, true);
  assert.equal(dispatched.length, 1);
  assert.equal(dispatched[0].type, 'calloria:unity-message');
  assert.equal(dispatched[0].detail.type, 'practiceCompleted');
  assert.equal(dispatched[0].detail.score, 85);
  assert.equal(dispatched[0].detail.authority, 'session-only-practice-feedback');
});

test('browser host rejects unknown scenarios, false thresholds and out-of-range scores', () => {
  const { api, dispatched } = bootHost();
  const invalid = [
    { type: 'practiceCompleted', scenarioId: 'unknown-scenario', score: 85, maxScore: 100, passed: true },
    { type: 'practiceCompleted', scenarioId: 'inbound-delayed-delivery-v1', score: 101, maxScore: 100, passed: true },
    { type: 'practiceCompleted', scenarioId: 'inbound-delayed-delivery-v1', score: 74, maxScore: 100, passed: true },
    { type: 'practiceCompleted', scenarioId: 'inbound-delayed-delivery-v1', score: 75, maxScore: 90, passed: true },
    { type: 'practiceCompleted', scenarioId: 'inbound-delayed-delivery-v1', score: -1, maxScore: 100, passed: false }
  ];
  for (const payload of invalid) assert.equal(api.onUnityMessage(JSON.stringify(payload)), false);
  assert.equal(dispatched.length, 0);
});

test('station 3 opens Unity practice rather than the HTML station panel; completion opens the operational panel', () => {
  const transformed = transformCalloriaMainSource(mainFixture);
  assert.match(transformed, /stationId===3/);
  assert.match(transformed, /calloria:unity-practice-requested/);
  assert.match(transformed, /if\(detail\.type==='practiceCompleted'\)/);
  assert.match(transformed, /calloria:unity-practice-completed/);
  assert.match(transformed, /const inbound=detail\.scenarioId==='inbound-delayed-delivery-v1'/);
  assert.match(transformed, /const area=inbound\?'Inbound customer care':'Outbound campaigns'/);
  assert.match(transformed, /open3dStationPanel\(\{id:stationId,label:area\}\)/);
  assert.match(transformed, /This is not OJT sign-off or a live customer contact/);
});

test('Unity Editor build and integration metadata are aligned to v8.20.25', () => {
  const editor = read('unity/CALLORIA/Assets/Editor/CalloriaUnityBuild.cs');
  const plugin = read('build/calloria-unity6-integration-v82025.mjs');
  const host = read('js/calloria-unity6-host.js');
  assert.match(editor, /ProductVersion = "8\.20\.25"/);
  assert.match(plugin, /calloria-unity6-integration-v82025/);
  assert.match(host, /8\.20\.25/);
  assert.match(host, /ALLOWED_PRACTICE_SCENARIOS/);
  assert.match(read('unity/CALLORIA/ProjectSettings/ProjectVersion.txt'), /6000\.3\.30f1/);
});
