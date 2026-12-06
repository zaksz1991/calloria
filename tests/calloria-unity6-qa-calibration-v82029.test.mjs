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

test('QA calibration sample contains five fixed review criteria and two marked critical controls', () => {
  const script = read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaQaCalibrationPractice.cs');
  assert.match(script, /ScenarioId = "qa-call-calibration-v1"/);
  assert.match(script, /MaximumScore = 100/);
  assert.match(script, /PassThreshold = 75/);
  assert.equal((script.match(/new Criterion\(/g) || []).length, 5);
  assert.equal((script.match(/, false, true,/g) || []).length, 2);
  for (const phrase of ['Empathy and acknowledgement', 'Identity and data protection', 'Evidence-based investigation', 'Accurate promises and expectations', 'Ownership and case closure']) {
    assert.ok(script.includes(phrase), `missing QA calibration criterion: ${phrase}`);
  }
});

test('QA calibration score penalises missed critical controls and requires both critical judgements', () => {
  const script = read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaQaCalibrationPractice.cs');
  assert.match(script, /correctAnswers \* 20/);
  assert.match(script, /missedCritical \* 15/);
  assert.match(script, /score >= PassThreshold && correctCriticalAnswers == CriticalCriteriaRequired/);
  assert.match(script, /correctly identify both critical failures/);
});

test('QA calibration scoring requires both critical failures to be identified', () => {
  const evaluate = judgements => {
    const correctAnswers = judgements.filter(Boolean).length;
    const correctCriticalAnswers = Number(judgements[1] === true) + Number(judgements[3] === true);
    const missedCritical = 2 - correctCriticalAnswers;
    const score = Math.max(0, Math.min(100, correctAnswers * 20 - missedCritical * 15));
    return { score, passed: score >= 75 && correctCriticalAnswers === 2 };
  };
  assert.deepEqual(evaluate([true, true, true, true, true]), { score: 100, passed: true });
  assert.deepEqual(evaluate([false, true, true, true, true]), { score: 80, passed: true });
  assert.deepEqual(evaluate([true, false, true, true, true]), { score: 65, passed: false });
  assert.deepEqual(evaluate([true, false, true, false, true]), { score: 30, passed: false });
});

test('QA station 7 starts the exercise and locks movement while the exercise panel is active', () => {
  const player = read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaPlayerController.cs');
  const world = read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaWorldController.cs');
  assert.match(world, /BuildStation\(7, "Quality assurance"/);
  assert.match(player, /AddComponent<CalloriaQaCalibrationPractice>/);
  assert.match(player, /nearbyStation\.stationId == 7[\s\S]*?qaCalibrationPractice\.StartPractice\(\)/);
  assert.match(player, /qaCalibrationPractice != null && qaCalibrationPractice\.IsActive/);
  assert.match(player, /qaCalibrationPractice\.DrawOverlay\(scale\)/);
  assert.match(player, /if \(!hired && nearbyStation\.stationId > 2\)/);
});

test('Unity bridge explicitly allow-lists the QA calibration practice event', () => {
  const bridge = read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaUnityBridge.cs');
  assert.match(bridge, /"qa-call-calibration-v1"/);
  assert.match(bridge, /EmitPracticeCompleted\(string scenarioId, int score, int maxScore\)/);
  assert.match(read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaQaCalibrationPractice.cs'), /CalloriaBridge\.EmitPracticeCompleted\(ScenarioId, score, MaximumScore\)/);
});

test('browser host accepts valid QA calibration results and tags them as session-only practice feedback', () => {
  const { api, dispatched } = createHost();
  const accepted = api.onUnityMessage(JSON.stringify({
    type: 'practiceCompleted', scenarioId: 'qa-call-calibration-v1', score: 80, maxScore: 100, passed: true
  }));
  assert.equal(accepted, true);
  assert.equal(dispatched.length, 1);
  assert.equal(dispatched[0].detail.scenarioId, 'qa-call-calibration-v1');
  assert.equal(dispatched[0].detail.authority, 'session-only-practice-feedback');
});

test('browser host rejects unknown QA scenario and invalid pass/score combinations', () => {
  const { api, dispatched } = createHost();
  assert.equal(api.onUnityMessage(JSON.stringify({ type: 'practiceCompleted', scenarioId: 'qa-production-scorecard-v1', score: 90, maxScore: 100, passed: true })), false);
  assert.equal(api.onUnityMessage(JSON.stringify({ type: 'practiceCompleted', scenarioId: 'qa-call-calibration-v1', score: 74, maxScore: 100, passed: true })), false);
  assert.equal(api.onUnityMessage(JSON.stringify({ type: 'practiceCompleted', scenarioId: 'qa-call-calibration-v1', score: 101, maxScore: 100, passed: true })), false);
  assert.equal(dispatched.length, 0);
});

test('QA result returns to the Quality Assurance workspace through the existing integration plugin', () => {
  const transformed = transformCalloriaMainSource(mainFixture);
  assert.match(transformed, /'qa-call-calibration-v1':\{stationId:7,area:'Quality assurance',channel:'QA'\}/);
  assert.match(transformed, /const destination=destinations\[detail\.scenarioId\]/);
  assert.match(transformed, /open3dStationPanel\(\{id:destination\.stationId,label:destination\.area\}\)/);
});

test('QA calibration is recorded only as supplementary training history and rendered in employee OJT', () => {
  assert.equal(Object.hasOwn(__calloriaUnityOjtEvidence.SCENARIOS, 'qa-call-calibration-v1'), true);
  const state = { hired: true, onboarding: { status: 'in_progress' } };
  const result = recordCalloriaUnityPracticeEvidence(state, {
    authority: 'session-only-practice-feedback', scenarioId: 'qa-call-calibration-v1', score: 80, maxScore: 100, passed: true
  }, { now: new Date('2026-12-06T12:00:00.000Z') });
  assert.equal(result.ok, true);
  assert.equal(result.record.countedAsOJTModule, false);
  assert.equal(result.record.countedAsProductionQA, false);
  assert.equal(result.record.countedAsLiveContact, false);
  const html = renderCalloriaUnityPracticeEvidence(state.onboarding);
  assert.match(html, /QA calibration/);
  assert.match(html, /QUALITY · CALIBRATION/);
  assert.match(html, /do not complete or replace any required OJT module/);
});

test('QA training code does not write real QA scorecards, CRM, contact, employment or certification records', () => {
  const script = read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaQaCalibrationPractice.cs');
  assert.match(script, /training-only/i);
  assert.match(script, /does not inspect real calls/);
  assert.match(script, /create QA scorecards/);
  assert.doesNotMatch(script, /PlayerPrefs|localStorage|SaveState|saveState|CreateCase|qaCount\s*\+\+|callsHandled\s*\+\+|CertificationEngine|CRMEngine/);
});

test('Unity product metadata advances coherently to v8.20.29 on Unity 6.3 LTS', () => {
  assert.match(read('unity/CALLORIA/Assets/Editor/CalloriaUnityBuild.cs'), /ProductVersion = "8\.20\.29"/);
  assert.match(read('js/calloria-unity6-host.js'), /8\.20\.29/);
  assert.match(read('unity/CALLORIA/ProjectSettings/ProjectVersion.txt'), /6000\.3\.30f1/);
});
