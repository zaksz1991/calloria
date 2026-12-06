import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createCalloriaUnityVoiceRuntime } from '../js/calloria-unity6-voice-runtime-v82028.js';
import { __calloriaUnityOjtEvidence } from '../js/calloria-unity6-ojt-evidence-runtime.js';

const root = path.resolve(import.meta.dirname, '..');

class FakeRecognition {
  static instances = [];
  constructor() { FakeRecognition.instances.push(this); }
  start() { this.started = true; this.onstart?.(); }
  stop() { this.stopped = true; this.onend?.(); }
  abort() { this.aborted = true; }
}

class FakeUtterance {
  constructor(text) { this.text = text; }
}

function createFakeWindow(overrides = {}) {
  const spoken = [];
  const base = {
    SpeechRecognition: FakeRecognition,
    SpeechSynthesisUtterance: FakeUtterance,
    speechSynthesis: {
      speak: utterance => spoken.push(utterance),
      cancel: () => { base.cancelled = (base.cancelled || 0) + 1; }
    },
    CALLORIA_SPEECH_LANG: 'en-NG'
  };
  return { windowRef: Object.assign(base, overrides), spoken };
}

function messagesSink() {
  const messages = [];
  return { messages, sendToUnity: (receiver, method, value) => messages.push({ receiver, method, value }) };
}

test('voice runtime detects browser speech APIs without requesting microphone permission', () => {
  FakeRecognition.instances = [];
  const fake = createFakeWindow();
  const sink = messagesSink();
  const runtime = createCalloriaUnityVoiceRuntime({ windowRef: fake.windowRef, sendToUnity: sink.sendToUnity });
  assert.equal(runtime.isRecognitionSupported(), true);
  assert.equal(runtime.isSpeechSynthesisSupported(), true);
  assert.equal(FakeRecognition.instances.length, 0);
  assert.equal(runtime.getStatus().listening, false);
});

test('microphone recognition starts only when the caller explicitly invokes start', () => {
  FakeRecognition.instances = [];
  const fake = createFakeWindow();
  const sink = messagesSink();
  const runtime = createCalloriaUnityVoiceRuntime({ windowRef: fake.windowRef, sendToUnity: sink.sendToUnity });
  assert.equal(runtime.start('CalloriaPlayer'), true);
  const recognition = FakeRecognition.instances[0];
  assert.equal(recognition.started, true);
  assert.equal(recognition.lang, 'en-NG');
  assert.equal(recognition.continuous, false);
  assert.equal(recognition.interimResults, false);
  assert.equal(sink.messages.some(item => item.method === 'OnVoiceStatus' && item.value === 'listening'), true);
});

test('speech transcripts are sanitised and delivered only to the active Unity session', () => {
  FakeRecognition.instances = [];
  const fake = createFakeWindow();
  const sink = messagesSink();
  const runtime = createCalloriaUnityVoiceRuntime({ windowRef: fake.windowRef, sendToUnity: sink.sendToUnity });
  runtime.start('CalloriaPlayer');
  FakeRecognition.instances[0].onresult({ results: [[{ transcript: '  I can verify your account.\nPlease do not share your OTP.  ' }]] });
  const transcript = sink.messages.find(item => item.method === 'OnVoiceTranscript');
  assert.deepEqual(transcript, { receiver: 'CalloriaPlayer', method: 'OnVoiceTranscript', value: 'I can verify your account. Please do not share your OTP.' });
});

test('voice input rejects empty Unity receivers and maps denied permissions to a safe status', () => {
  FakeRecognition.instances = [];
  const fake = createFakeWindow();
  const sink = messagesSink();
  const runtime = createCalloriaUnityVoiceRuntime({ windowRef: fake.windowRef, sendToUnity: sink.sendToUnity });
  assert.equal(runtime.start(''), false);
  assert.equal(FakeRecognition.instances.length, 0);
  runtime.start('CalloriaPlayer');
  FakeRecognition.instances[0].onerror({ error: 'not-allowed' });
  assert.equal(sink.messages.some(item => item.method === 'OnVoiceStatus' && item.value === 'permission-denied'), true);
});

test('unsupported speech recognition fails safely and preserves the text-entry fallback', () => {
  const fake = createFakeWindow({ SpeechRecognition: undefined, webkitSpeechRecognition: undefined });
  const sink = messagesSink();
  const runtime = createCalloriaUnityVoiceRuntime({ windowRef: fake.windowRef, sendToUnity: sink.sendToUnity });
  assert.equal(runtime.isRecognitionSupported(), false);
  assert.equal(runtime.start('CalloriaPlayer'), false);
  assert.equal(sink.messages.at(-1).value, 'not-supported');
});

test('customer speech synthesis is bounded and uses a fixed browser utterance', () => {
  FakeRecognition.instances = [];
  const fake = createFakeWindow();
  const sink = messagesSink();
  const runtime = createCalloriaUnityVoiceRuntime({ windowRef: fake.windowRef, sendToUnity: sink.sendToUnity });
  assert.equal(runtime.speak('CalloriaPlayer', 'CUSTOMER: I cannot access my course.'), true);
  assert.equal(fake.spoken.length, 1);
  assert.equal(fake.spoken[0].text, 'CUSTOMER: I cannot access my course.');
  assert.equal(fake.spoken[0].lang, 'en-NG');
  assert.equal(runtime.getStatus().speaking, true);
});

test('starting speech recognition stops customer speech first and closing disposes both browser APIs', () => {
  FakeRecognition.instances = [];
  const fake = createFakeWindow();
  const sink = messagesSink();
  const runtime = createCalloriaUnityVoiceRuntime({ windowRef: fake.windowRef, sendToUnity: sink.sendToUnity });
  runtime.speak('CalloriaPlayer', 'Customer prompt');
  runtime.start('CalloriaPlayer');
  assert.equal(fake.windowRef.cancelled >= 1, true);
  assert.equal(runtime.getStatus().speaking, false);
  runtime.dispose();
  assert.equal(runtime.getStatus().receiver, '');
  assert.equal(runtime.getStatus().listening, false);
});

test('voice roleplay scenario is permitted by the OJT history display allow-list', () => {
  assert.ok(Object.hasOwn(__calloriaUnityOjtEvidence.SCENARIOS, 'voice-inbound-roleplay-v1'));
  assert.equal(__calloriaUnityOjtEvidence.SCENARIOS['voice-inbound-roleplay-v1'].label, 'Voice roleplay');
});

test('OJT practice summary renders the voice roleplay attempt as supplementary practice', async () => {
  const { recordCalloriaUnityPracticeEvidence, renderCalloriaUnityPracticeEvidence } = await import('../js/calloria-unity6-ojt-evidence-runtime.js');
  const state = { hired: true, onboarding: { status: 'in_progress' } };
  const result = recordCalloriaUnityPracticeEvidence(state, {
    authority: 'session-only-practice-feedback', scenarioId: 'voice-inbound-roleplay-v1', score: 82, maxScore: 100, passed: true
  });
  assert.equal(result.ok, true);
  const html = renderCalloriaUnityPracticeEvidence(state.onboarding);
  assert.match(html, /Voice roleplay/);
  assert.match(html, /VOICE · ROLEPLAY/);
});

test('Unity player, world and browser bridge register the voice roleplay booth and its event contract', () => {
  const host = fs.readFileSync(path.join(root, 'js/calloria-unity6-host.js'), 'utf8');
  const integration = fs.readFileSync(path.join(root, 'build/calloria-unity6-integration-v82026.mjs'), 'utf8');
  const bridge = fs.readFileSync(path.join(root, 'unity/CALLORIA/Assets/Calloria/Scripts/CalloriaUnityBridge.cs'), 'utf8');
  const player = fs.readFileSync(path.join(root, 'unity/CALLORIA/Assets/Calloria/Scripts/CalloriaPlayerController.cs'), 'utf8');
  const world = fs.readFileSync(path.join(root, 'unity/CALLORIA/Assets/Calloria/Scripts/CalloriaWorldController.cs'), 'utf8');
  const voice = fs.readFileSync(path.join(root, 'unity/CALLORIA/Assets/Calloria/Scripts/CalloriaVoiceRoleplay.cs'), 'utf8');
  const jslib = fs.readFileSync(path.join(root, 'unity/CALLORIA/Assets/Plugins/WebGL/CalloriaVoiceBridge.jslib'), 'utf8');
  assert.match(host, /CalloriaUnityVoiceRuntime/);
  assert.match(host, /voice-inbound-roleplay-v1/);
  assert.match(integration, /'voice-inbound-roleplay-v1':\{stationId:12,area:'Voice practice booth',channel:'VOICE'\}/);
  assert.match(integration, /calloria-unity6-voice-runtime-v82028\.js/);
  assert.match(bridge, /voice-inbound-roleplay-v1/);
  assert.match(player, /AddComponent<CalloriaVoiceRoleplay>/);
  assert.match(player, /nearbyStation\.stationId == 12/);
  assert.match(world, /BuildStation\(12, "Voice roleplay booth"/);
  assert.match(voice, /CalloriaBridge\.EmitPracticeCompleted\(ScenarioId, score, MaximumScore\)/);
  assert.match(voice, /Browser speech recognition may process audio through the browser's selected speech provider/);
  assert.match(voice, /TouchScreenKeyboard\.Open/);
  assert.match(jslib, /CalloriaVoiceStart/);
  assert.match(jslib, /CalloriaVoiceSpeak/);
});

test('voice training makes no CRM, live-contact, QA, salary or certification mutation', () => {
  const voice = fs.readFileSync(path.join(root, 'unity/CALLORIA/Assets/Calloria/Scripts/CalloriaVoiceRoleplay.cs'), 'utf8');
  assert.match(voice, /supplementary practice history only/);
  assert.match(voice, /does not understand context/);
  assert.doesNotMatch(voice, /callsHandled\s*\+\+|qaCount\s*\+\+|state\.onboarding|salary\s*=/);
});
