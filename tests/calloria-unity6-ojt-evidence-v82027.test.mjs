import test from 'node:test';
import assert from 'node:assert/strict';
import { recordCalloriaUnityPracticeEvidence, renderCalloriaUnityPracticeEvidence, __calloriaUnityOjtEvidence } from '../js/calloria-unity6-ojt-evidence-runtime.js';
import { transformCalloriaUnityOjtEvidence, calloriaUnity6OjtEvidencePlugin } from '../build/calloria-unity6-ojt-evidence-v82027.mjs';
import { transformCalloriaMainSource } from '../build/calloria-unity6-integration-v82026.mjs';

const trusted = (scenarioId = 'inbound-delayed-delivery-v1', score = 80) => ({
  authority: 'session-only-practice-feedback', scenarioId, score, maxScore: 100, passed: score >= 75
});
const makeState = (overrides = {}) => ({
  hired: true,
  onboarding: { status: 'in_progress', progress: { knowledge: false, logging: false, shadowing: false, supervised: false }, ...overrides },
  callsHandled: 0,
  qaScore: 0
});

const sourceFixture = [
  "function open3dStationPanel(station){ $('#stationPanel')?.classList.remove('hidden'); }",
  "function close3dStationPanel(){ $('#stationPanel')?.classList.add('hidden'); }",
  "function enter3dFloor(){ if(productionWorld){ productionWorld.enter(); } }",
  "function exit3dFloor(){ close3dStationPanel();productionWorld?.exit();document.body.classList.remove('calloria-game-playing'); }",
  "window.addEventListener('calloria:unity-message',event=>{",
  "  window.dispatchEvent(new CustomEvent('calloria:unity-practice-completed',{detail:event.detail}));",
  "});",
  "function calloriaRenderOJT() {",
  "  const o = state.onboarding; const done = 4;",
  "  return `<div class=\"ojt\">",
  "    ${calloriaRenderTrainerAllocationPanel(o, done)}",
  "  </div>`;",
  "}"
].join('\n');

test('records a trusted Unity score as supplementary employee onboarding history', () => {
  const state = makeState();
  const result = recordCalloriaUnityPracticeEvidence(state, trusted(), { now: new Date('2026-12-06T20:00:00.000Z') });
  assert.equal(result.ok, true);
  assert.equal(result.duplicate, false);
  assert.equal(state.onboarding.unityPracticeSessions.length, 1);
  assert.equal(state.onboarding.unityPracticeSessions[0].scenarioId, 'inbound-delayed-delivery-v1');
  assert.equal(state.onboarding.unityPracticeSessions[0].recordType, 'training-only-supplement');
  assert.equal(state.onboarding.unityPracticeSessions[0].countedAsOJTModule, false);
  assert.equal(state.onboarding.unityPracticeSessions[0].countedAsLiveContact, false);
});

test('records all three supported Unity practice channels', () => {
  const state = makeState();
  const scenarios = [
    'inbound-delayed-delivery-v1',
    'outbound-service-followup-v1',
    'digital-support-account-access-v1'
  ];
  scenarios.forEach((scenarioId, index) => {
    const result = recordCalloriaUnityPracticeEvidence(state, trusted(scenarioId, 75 + index));
    assert.equal(result.ok, true);
  });
  assert.deepEqual(state.onboarding.unityPracticeSessions.map(item => item.scenarioId), scenarios);
});

test('retains unsuccessful attempts as feedback without falsely passing them', () => {
  const state = makeState();
  const result = recordCalloriaUnityPracticeEvidence(state, trusted('outbound-service-followup-v1', 74));
  assert.equal(result.ok, true);
  assert.equal(result.record.passed, false);
});

test('does not accept applicant, missing, pending, or certified onboarding profiles', () => {
  const cases = [
    { hired: false, onboarding: { status: 'in_progress' } },
    { hired: true, onboarding: null },
    makeState({ status: 'trainer_review_pending' }),
    makeState({ status: 'trainer_approved' }),
    makeState({ status: 'certified' })
  ];
  for (const state of cases) {
    const result = recordCalloriaUnityPracticeEvidence(state, trusted());
    assert.equal(result.ok, false);
  }
});

test('rejects unknown scenarios, forged authority, invalid ranges and inconsistent pass flags', () => {
  const invalid = [
    { ...trusted(), authority: 'production-qa' },
    { ...trusted(), scenarioId: 'unapproved-scenario' },
    { ...trusted(), score: -1, passed: false },
    { ...trusted(), score: 101 },
    { ...trusted(), maxScore: 90 },
    { ...trusted(), score: 74, passed: true },
    { ...trusted(), score: 75, passed: false },
    { scenarioId: 'inbound-delayed-delivery-v1', score: 75, maxScore: 100, passed: true }
  ];
  for (const payload of invalid) {
    const state = makeState();
    assert.equal(recordCalloriaUnityPracticeEvidence(state, payload).ok, false);
    assert.equal(state.onboarding.unityPracticeSessions, undefined);
  }
});

test('duplicate completion payloads are idempotent inside the short replay window', () => {
  const state = makeState();
  const first = recordCalloriaUnityPracticeEvidence(state, trusted(), { now: new Date('2026-12-06T20:00:00.000Z') });
  const second = recordCalloriaUnityPracticeEvidence(state, trusted(), { now: new Date('2026-12-06T20:00:01.000Z') });
  assert.equal(first.ok, true);
  assert.equal(second.ok, true);
  assert.equal(second.duplicate, true);
  assert.equal(state.onboarding.unityPracticeSessions.length, 1);
});

test('retains only the latest 20 supplementary practice attempts', () => {
  const state = makeState();
  const scenarios = Object.keys(__calloriaUnityOjtEvidence.SCENARIOS);
  for (let index = 0; index < 24; index += 1) {
    const timestamp = new Date(Date.UTC(2026, 11, 6, 20, 0, index * 3));
    const result = recordCalloriaUnityPracticeEvidence(state, trusted(scenarios[index % scenarios.length], index % 2 ? 85 : 60), { now: timestamp });
    assert.equal(result.ok, true);
  }
  assert.equal(state.onboarding.unityPracticeSessions.length, 20);
  assert.equal(state.onboarding.unityPracticeSessions[0].completedAt, new Date(Date.UTC(2026, 11, 6, 20, 0, 12)).toISOString());
});


test('ignores malformed or tampered prior profile entries when counting and deduplicating history', () => {
  const state = makeState({ unityPracticeSessions: [
    { scenarioId: 'inbound-delayed-delivery-v1', score: 999, maximumScore: 100, passed: true, completedAt: '2026-12-06T20:00:00.000Z' },
    { scenarioId: 'unknown', score: 100, maximumScore: 100, passed: true }
  ] });
  const result = recordCalloriaUnityPracticeEvidence(state, trusted(), { now: new Date('2026-12-06T20:00:01.000Z') });
  assert.equal(result.ok, true);
  assert.equal(result.duplicate, false);
  assert.equal(state.onboarding.unityPracticeSessions.length, 1);
  assert.equal(state.onboarding.unityPracticeSessions[0].score, 80);
});

test('supplementary Unity history never changes the four required OJT progress flags', () => {
  const state = makeState();
  const before = { ...state.onboarding.progress };
  recordCalloriaUnityPracticeEvidence(state, trusted());
  assert.deepEqual(state.onboarding.progress, before);
  assert.equal(state.onboarding.status, 'in_progress');
  assert.equal(state.onboarding.workstationAllocation, undefined);
});

test('OJT evidence card shows channel results and explicitly prevents substitution for required modules', () => {
  const state = makeState();
  recordCalloriaUnityPracticeEvidence(state, trusted());
  const html = renderCalloriaUnityPracticeEvidence(state.onboarding);
  assert.match(html, /SUPPLEMENTARY SIMULATOR PRACTICE/);
  assert.match(html, /Inbound customer care/);
  assert.match(html, /75\/100 · PRACTICE THRESHOLD MET|80\/100 · PRACTICE THRESHOLD MET/);
  assert.match(html, /do not complete or replace any required OJT module/);
  assert.match(html, /trainer review, workstation allocation or certification/);
});

test('OJT evidence card ignores unrecognised scenario records rather than rendering untrusted labels', () => {
  const html = renderCalloriaUnityPracticeEvidence({ unityPracticeSessions: [
    { scenarioId: '<img src=x onerror=alert(1)>', score: 92, passed: true }
  ] });
  assert.doesNotMatch(html, /<img/);
  assert.match(html, /NOT ATTEMPTED/);
});

test('Vite transform imports the evidence runtime, saves results and adds the OJT card', () => {
  const transformed = transformCalloriaUnityOjtEvidence(sourceFixture);
  assert.match(transformed, /import \{ recordCalloriaUnityPracticeEvidence, renderCalloriaUnityPracticeEvidence \}/);
  assert.match(transformed, /window\.addEventListener\('calloria:unity-practice-completed'/);
  assert.match(transformed, /recordCalloriaUnityPracticeEvidence\(state, event\.detail\)/);
  assert.match(transformed, /saveState\(\)/);
  assert.match(transformed, /renderCalloriaUnityPracticeEvidence\(o\)/);
  assert.match(transformed, /__CALLORIA_UNITY6_OJT_EVIDENCE_V82027__/);
});

test('Vite transform is idempotent and fails closed when the expected OJT hook is missing', () => {
  const transformed = transformCalloriaUnityOjtEvidence(sourceFixture);
  assert.equal(transformCalloriaUnityOjtEvidence(transformed), null);
  assert.throws(() => transformCalloriaUnityOjtEvidence(sourceFixture.replace('${calloriaRenderTrainerAllocationPanel(o, done)}', '')), /trainer\/allocation panel anchor/);
  assert.throws(() => transformCalloriaUnityOjtEvidence(sourceFixture.replace("new CustomEvent('calloria:unity-practice-completed'", "new CustomEvent('different-event'")), /practice completion event is missing/);
});


test('v8.20.26 Unity bridge and v8.20.27 OJT evidence transform compose in the required order', () => {
  const base = [
    "function open3dStationPanel(station){ $('#stationPanel')?.classList.remove('hidden'); }",
    "function close3dStationPanel(){ $('#stationPanel')?.classList.add('hidden'); }",
    "function enter3dFloor(){ if(productionWorld){document.body.classList.remove('calloria-assessment-mode');startPublicGameServices();$('#mouseLookNote')?.classList.add('hidden');document.body.classList.add('calloria-game-launch','calloria-game-playing');productionWorld.enter();} }",
    "function exit3dFloor(){ close3dStationPanel();productionWorld?.exit();document.body.classList.remove('calloria-game-playing'); }"
  ].join('\n');
  const unityIntegrated = transformCalloriaMainSource(base);
  const sourceWithOjt = `${unityIntegrated}\n${sourceFixture.slice(sourceFixture.indexOf('function calloriaRenderOJT()'))}`;
  const finalSource = transformCalloriaUnityOjtEvidence(sourceWithOjt);
  assert.match(finalSource, /calloria:unity-practice-completed/);
  assert.match(finalSource, /recordCalloriaUnityPracticeEvidence\(state, event\.detail\)/);
  assert.match(finalSource, /renderCalloriaUnityPracticeEvidence\(o\)/);
});

test('Vite evidence plugin is post-ordered and transforms only the main application module', () => {
  const plugin = calloriaUnity6OjtEvidencePlugin();
  assert.equal(plugin.name, 'calloria-unity6-ojt-evidence-v82027');
  assert.equal(plugin.enforce, 'post');
  assert.equal(plugin.transform('source', '/repo/js/other.js'), null);
  assert.throws(() => plugin.transform('source', '/repo/js/main.js'), /OJT render function anchor/);
});
