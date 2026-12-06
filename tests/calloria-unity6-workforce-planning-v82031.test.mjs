import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { transformCalloriaMainSource } from '../build/calloria-unity6-integration-v82026.mjs';
import {
  __calloriaUnityOjtEvidence,
  recordCalloriaUnityPracticeEvidence,
  renderCalloriaUnityPracticeEvidence
} from '../js/calloria-unity6-ojt-evidence-runtime.js';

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

function trusted(score = 80, scenarioId = 'workforce-planning-shift-control-v1') {
  return { authority: 'session-only-practice-feedback', scenarioId, score, maxScore: 100, passed: score >= 75 };
}

test('Workforce practice contains five operational decisions and two employee-protection controls', () => {
  const script = read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaWorkforcePlanningPractice.cs');
  assert.match(script, /ScenarioId = "workforce-planning-shift-control-v1"/);
  assert.match(script, /PassThreshold = 75/);
  assert.match(script, /CriticalCriteriaRequired = 2/);
  assert.equal((script.match(/new Question\(/g) || []).length, 5);
  assert.match(script, /Forecast and service risk/);
  assert.match(script, /Skill-based capacity allocation/);
  assert.match(script, /Fair schedule adherence/);
  assert.match(script, /Intraday queue recovery/);
  assert.match(script, /Performance and career development/);
});

test('Workforce practice marks break/adherence protection and safe intraday recovery as critical', () => {
  const script = read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaWorkforcePlanningPractice.cs');
  assert.match(script, /"Fair schedule adherence"[\s\S]*?\}, 1, true/);
  assert.match(script, /"Intraday queue recovery"[\s\S]*?\}, 0, true/);
  assert.match(script, /if \(correctCriticalAnswers != CriticalCriteriaRequired\) score = Mathf\.Min\(score, PassThreshold - 1\)/);
  assert.match(script, /score >= PassThreshold && correctCriticalAnswers == CriticalCriteriaRequired/);
  const evaluate = (choices, correct = [0, 2, 1, 0, 0]) => {
    const critical = Number(choices[2] === correct[2]) + Number(choices[3] === correct[3]);
    let score = choices.filter((value, index) => value === correct[index]).length * 20;
    if (critical !== 2) score = Math.min(score, 74);
    return { score, passed: score >= 75 };
  };
  assert.deepEqual(evaluate([0, 2, 1, 0, 0]), { score: 100, passed: true });
  assert.deepEqual(evaluate([0, 0, 1, 0, 0]), { score: 80, passed: true });
  assert.deepEqual(evaluate([0, 2, 0, 0, 0]), { score: 74, passed: false });
  assert.deepEqual(evaluate([0, 2, 1, 2, 0]), { score: 74, passed: false });
});

test('Workforce station 8 starts the exercise and locks movement while its overlay is active', () => {
  const player = read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaPlayerController.cs');
  const world = read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaWorldController.cs');
  assert.match(world, /BuildStation\(8, "Workforce & career"/);
  assert.match(player, /AddComponent<CalloriaWorkforcePlanningPractice>/);
  assert.match(player, /nearbyStation\.stationId == 8[\s\S]*?workforcePlanningPractice\.StartPractice\(\)/);
  assert.match(player, /workforcePlanningPractice != null && workforcePlanningPractice\.IsActive/);
  assert.match(player, /workforcePlanningPractice\.DrawOverlay\(scale\)/);
});

test('Workforce practice is explicitly registered by the C# bridge', () => {
  const bridge = read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaUnityBridge.cs');
  assert.match(bridge, /"workforce-planning-shift-control-v1"/);
  const script = read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaWorkforcePlanningPractice.cs');
  assert.match(script, /CalloriaBridge\.EmitPracticeCompleted\(ScenarioId, score, MaximumScore\)/);
});

test('browser host accepts a valid session-only workforce practice result', () => {
  const { api, dispatched } = createHost();
  assert.equal(api.onUnityMessage(JSON.stringify({ type: 'practiceCompleted', scenarioId: 'workforce-planning-shift-control-v1', score: 80, maxScore: 100, passed: true })), true);
  assert.equal(dispatched.length, 1);
  assert.equal(dispatched[0].detail.scenarioId, 'workforce-planning-shift-control-v1');
  assert.equal(dispatched[0].detail.authority, 'session-only-practice-feedback');
});

test('browser host rejects unlisted, out-of-range and inconsistent workforce results', () => {
  const { api, dispatched } = createHost();
  assert.equal(api.onUnityMessage(JSON.stringify({ type: 'practiceCompleted', scenarioId: 'workforce-live-attendance-v1', score: 90, maxScore: 100, passed: true })), false);
  assert.equal(api.onUnityMessage(JSON.stringify({ type: 'practiceCompleted', scenarioId: 'workforce-planning-shift-control-v1', score: 74, maxScore: 100, passed: true })), false);
  assert.equal(api.onUnityMessage(JSON.stringify({ type: 'practiceCompleted', scenarioId: 'workforce-planning-shift-control-v1', score: 101, maxScore: 100, passed: true })), false);
  assert.equal(dispatched.length, 0);
});

test('station 8 routes to workforce practice and completion returns to Workforce & career', () => {
  const transformed = transformCalloriaMainSource(mainFixture);
  assert.match(transformed, /if\(stationId===8\)[\s\S]*workforce-planning-shift-control-v1/);
  assert.match(transformed, /'workforce-planning-shift-control-v1':\{stationId:8,area:'Workforce & career',channel:'WORKFORCE'\}/);
  assert.match(transformed, /const destination=destinations\[detail\.scenarioId\]/);
  assert.match(transformed, /open3dStationPanel\(\{id:destination\.stationId,label:destination\.area\}\)/);
});

test('workforce practice appears in supplementary employee OJT history', () => {
  assert.equal(Object.hasOwn(__calloriaUnityOjtEvidence.SCENARIOS, 'workforce-planning-shift-control-v1'), true);
  const state = { hired: true, onboarding: { status: 'in_progress' } };
  const result = recordCalloriaUnityPracticeEvidence(state, trusted(), { now: new Date('2026-12-06T22:00:00.000Z') });
  assert.equal(result.ok, true);
  assert.equal(result.record.countedAsOJTModule, false);
  assert.equal(result.record.countedAsLiveContact, false);
  assert.equal(result.record.countedAsProductionQA, false);
  const html = renderCalloriaUnityPracticeEvidence(state.onboarding);
  assert.match(html, /Workforce planning &amp; shift control/);
  assert.match(html, /WORKFORCE · SHIFT PLANNING/);
  assert.match(html, /do not complete or replace any required OJT module/);
});

test('workforce simulation does not change real rosters, attendance, performance, payroll or careers', () => {
  const script = read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaWorkforcePlanningPractice.cs');
  assert.match(script, /Training-only workforce planning and real-time shift-control exercise/);
  assert.match(script, /fictional demand snapshot/);
  assert.match(script, /never reads or changes live rosters/);
  assert.doesNotMatch(script, /PlayerPrefs|localStorage|SaveState|saveState|UpdateRoster|SetAttendance|PayrollEngine|salary\s*=|promoteEmployee|CreateSchedule/);
});

test('workforce choices explicitly prohibit break cancellation, falsified adherence and untrained routing', () => {
  const script = read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaWorkforcePlanningPractice.cs');
  assert.match(script, /Change the attendance timestamp so the team's adherence percentage remains high/);
  assert.match(script, /Cancel all breaks and require unpaid overtime/);
  assert.match(script, /even if they have not completed the required training/);
  assert.match(script, /never manipulate attendance or adherence records/);
});

test('Unity Editor, host fallback and project version are aligned to v8.20.31 on Unity 6.3 LTS', () => {
  assert.match(read('unity/CALLORIA/Assets/Editor/CalloriaUnityBuild.cs'), /ProductVersion = "8\.20\.31"/);
  assert.match(read('js/calloria-unity6-host.js'), /8\.20\.31/);
  assert.match(read('unity/CALLORIA/ProjectSettings/ProjectVersion.txt'), /6000\.3\.30f1/);
});

test('Unity player controller prevents movement from continuing under the workforce overlay', () => {
  const player = read('unity/CALLORIA/Assets/Calloria/Scripts/CalloriaPlayerController.cs');
  const updateStart = player.indexOf('private void Update()');
  const updateEnd = player.indexOf('private void UpdateInputSystemDevices()', updateStart);
  const updateBody = player.slice(updateStart, updateEnd);
  assert.ok(updateStart >= 0 && updateEnd > updateStart);
  assert.match(updateBody, /workforcePlanningPractice != null && workforcePlanningPractice\.IsActive/);
  assert.match(updateBody, /touchMove = Vector2\.zero/);
  assert.match(updateBody, /return;/);
});
