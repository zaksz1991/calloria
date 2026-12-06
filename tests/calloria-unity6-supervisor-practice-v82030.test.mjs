import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { transformCalloriaMainSource } from '../build/calloria-unity6-integration-v82026.mjs';
import { __calloriaUnityOjtEvidence, recordCalloriaUnityPracticeEvidence, renderCalloriaUnityPracticeEvidence } from '../js/calloria-unity6-ojt-evidence-runtime.js';

const root = path.resolve(import.meta.dirname, '..');
const read = relative => fs.readFileSync(path.join(root, relative), 'utf8');
const mainFixture = [
  "function open3dStationPanel(station){ $('#stationPanel')?.classList.remove('hidden'); }",
  "function close3dStationPanel(){ $('#stationPanel')?.classList.add('hidden'); }",
  "function enter3dFloor(){ if(productionWorld){document.body.classList.remove('calloria-assessment-mode');startPublicGameServices();$('#mouseLookNote')?.classList.add('hidden');document.body.classList.add('calloria-game-launch','calloria-game-playing');productionWorld.enter();} }",
  "function exit3dFloor(){ close3dStationPanel();productionWorld?.exit();document.body.classList.remove('calloria-game-playing'); }"
].join('\n');

function createHost() {
  const dispatched = [];
  const window = { addEventListener() {}, dispatchEvent(event) { dispatched.push(event); return true; } };
  class TestCustomEvent { constructor(type, options = {}) { this.type = type; this.detail = options.detail || {}; } }
  vm.runInNewContext(read('js/calloria-unity6-host.js'), { window, CustomEvent: TestCustomEvent, console });
  return { api: window.CalloriaUnity6, dispatched };
}

test('Supervisor escalation practice contains five operational decisions and two critical controls', () => {
  const script = read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaSupervisorEscalationPractice.cs');
  assert.match(script, /ScenarioId = "supervisor-escalation-coaching-v1"/);
  assert.match(script, /PassThreshold = 75/);
  assert.match(script, /CriticalCriteriaRequired = 2/);
  assert.equal((script.match(/new Question\(/g) || []).length, 5);
  assert.match(script, /Privacy and security control/);
  assert.match(script, /Supervisor authority and decision safety/);
  assert.match(script, /Constructive employee coaching/);
  assert.match(script, /warm handoff/i);
});

test('Supervisor practice requires both critical decisions and aligns its score with the shared 75-point bridge contract', () => {
  const script = read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaSupervisorEscalationPractice.cs');
  assert.match(script, /score = Mathf\.Clamp\(correctAnswers \* 20, 0, MaximumScore\)/);
  assert.match(script, /if \(correctCriticalAnswers != CriticalCriteriaRequired\) score = Mathf\.Min\(score, PassThreshold - 1\)/);
  assert.match(script, /score >= PassThreshold && correctCriticalAnswers == CriticalCriteriaRequired/);
  const evaluate = (choices, correct = [0, 1, 2, 1, 0]) => {
    const critical = Number(choices[1] === correct[1]) + Number(choices[3] === correct[3]);
    let score = choices.filter((value, index) => value === correct[index]).length * 20;
    if (critical !== 2) score = Math.min(score, 74);
    return { score, passed: score >= 75 };
  };
  assert.deepEqual(evaluate([0, 1, 2, 1, 0]), { score: 100, passed: true });
  assert.deepEqual(evaluate([0, 1, 2, 1, 2]), { score: 80, passed: true });
  assert.deepEqual(evaluate([0, 0, 2, 1, 0]), { score: 74, passed: false });
});

test('Supervisor station 6 starts the exercise and locks player movement while it is open', () => {
  const player = read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaPlayerController.cs');
  const world = read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaWorldController.cs');
  assert.match(world, /BuildStation\(6, "Supervisor command"/);
  assert.match(player, /AddComponent<CalloriaSupervisorEscalationPractice>/);
  assert.match(player, /nearbyStation\.stationId == 6[\s\S]*?supervisorEscalationPractice\.StartPractice\(\)/);
  assert.match(player, /supervisorEscalationPractice != null && supervisorEscalationPractice\.IsActive/);
  assert.match(player, /supervisorEscalationPractice\.DrawOverlay\(scale\)/);
});

test('Supervisor completion is explicitly allow-listed at the Unity bridge', () => {
  const bridge = read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaUnityBridge.cs');
  assert.match(bridge, /"supervisor-escalation-coaching-v1"/);
  assert.match(read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaSupervisorEscalationPractice.cs'), /CalloriaBridge\.EmitPracticeCompleted\(ScenarioId, score, MaximumScore\)/);
});

test('browser host accepts only a valid session-only supervisor practice result', () => {
  const { api, dispatched } = createHost();
  assert.equal(api.onUnityMessage(JSON.stringify({ type: 'practiceCompleted', scenarioId: 'supervisor-escalation-coaching-v1', score: 80, maxScore: 100, passed: true })), true);
  assert.equal(dispatched.length, 1);
  assert.equal(dispatched[0].detail.scenarioId, 'supervisor-escalation-coaching-v1');
  assert.equal(dispatched[0].detail.authority, 'session-only-practice-feedback');
});

test('browser host rejects unlisted, out-of-range and inconsistent supervisor results', () => {
  const { api, dispatched } = createHost();
  assert.equal(api.onUnityMessage(JSON.stringify({ type: 'practiceCompleted', scenarioId: 'supervisor-real-case-v1', score: 90, maxScore: 100, passed: true })), false);
  assert.equal(api.onUnityMessage(JSON.stringify({ type: 'practiceCompleted', scenarioId: 'supervisor-escalation-coaching-v1', score: 74, maxScore: 100, passed: true })), false);
  assert.equal(api.onUnityMessage(JSON.stringify({ type: 'practiceCompleted', scenarioId: 'supervisor-escalation-coaching-v1', score: 101, maxScore: 100, passed: true })), false);
  assert.equal(dispatched.length, 0);
});

test('station 6 opens supervisor practice and completion returns to Supervisor Command', () => {
  const transformed = transformCalloriaMainSource(mainFixture);
  assert.match(transformed, /if\(stationId===6\)[\s\S]*supervisor-escalation-coaching-v1/);
  assert.match(transformed, /'supervisor-escalation-coaching-v1':\{stationId:6,area:'Supervisor command',channel:'SUPERVISOR'\}/);
  assert.match(transformed, /const destination=destinations\[detail\.scenarioId\]/);
  assert.match(transformed, /open3dStationPanel\(\{id:destination\.stationId,label:destination\.area\}\)/);
});

test('supervisor practice appears in supplementary employee OJT history without completing required modules', () => {
  assert.equal(Object.hasOwn(__calloriaUnityOjtEvidence.SCENARIOS, 'supervisor-escalation-coaching-v1'), true);
  const state = { hired: true, onboarding: { status: 'in_progress' } };
  const result = recordCalloriaUnityPracticeEvidence(state, {
    authority: 'session-only-practice-feedback', scenarioId: 'supervisor-escalation-coaching-v1', score: 80, maxScore: 100, passed: true
  }, { now: new Date('2026-12-06T12:00:00.000Z') });
  assert.equal(result.ok, true);
  assert.equal(result.record.countedAsOJTModule, false);
  assert.equal(result.record.countedAsLiveContact, false);
  assert.equal(result.record.countedAsProductionQA, false);
  const html = renderCalloriaUnityPracticeEvidence(state.onboarding);
  assert.match(html, /Supervisor escalation &amp; coaching/);
  assert.match(html, /SUPERVISOR · ESCALATION/);
  assert.match(html, /do not complete or replace any required OJT module/);
});

test('supervisor result is not allowed to mutate production cases, CRM, real QA or employment records', () => {
  const script = read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaSupervisorEscalationPractice.cs');
  assert.match(script, /Training-only supervisor escalation and coaching practice/);
  assert.match(script, /fictional[\s\S]*service incident/);
  assert.match(script, /creates no live cases/);
  assert.doesNotMatch(script, /PlayerPrefs|localStorage|SaveState|saveState|CreateCase|qaCount\s*\+\+|callsHandled\s*\+\+|CertificationEngine|CRMEngine/);
});

test('Unity editor and browser host metadata advance coherently to v8.20.30', () => {
  assert.match(read('unity/CALLORIA/Assets/Editor/CalloriaUnityBuild.cs'), /ProductVersion = "8\.20\.30"/);
  assert.match(read('js/calloria-unity6-host.js'), /8\.20\.30/);
  assert.match(read('unity/CALLORIA/ProjectSettings/ProjectVersion.txt'), /6000\.3\.30f1/);
});
