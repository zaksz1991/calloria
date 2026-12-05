import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { calloriaVoiceOperationsMobileV8166Plugin, CALLORIA_VOICE_OPERATIONS_MOBILE_V8166 } from '../build/calloria-voice-operations-mobile-v8166.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const fixtureHtml = fs.readFileSync(path.join(here, 'fixtures/voice-console/index.html'), 'utf8');
const pluginName = CALLORIA_VOICE_OPERATIONS_MOBILE_V8166.pluginName;
const previousName = 'calloria-asset-inspector-mobile-v8165';
const originalCss = '.top-links .metric-grid .content-grid .form-grid .record-card .table-wrap {}';
const originalWorkbench = [
  "async function api(action, payload = {}) { const response = await fetch(apiBase(), { headers: { 'Content-Type': 'application/json', apikey: supabaseKey, Authorization: `Bearer ${session.access_token}` } }); }",
  "async function requestCallback(event) { return api('request_callback', { customerConfirmed: $('#callback-confirmed').checked }); }",
  "async function startOutbound(event) { return api('start_outbound', { idempotencyKey: idempotency.value }); }",
  "async function decideCallback(callbackRef, approve) { return api('decide_callback', { callbackRef, approve }); }",
  'function renderCallbacks() {}', 'function renderCalls() {}', 'async function refreshVoice() {}'
].join('\n');

function fixtureProject() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'calloria-voice-operations-v8166-'));
  const write = (relative, content) => {
    const target = path.join(root, relative);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, content);
  };
  write('voice-console.html', fixtureHtml);
  write('public/calloria-voice-operations-mobile-v8166.css', fs.readFileSync(path.join(here, '../public/calloria-voice-operations-mobile-v8166.css')));
  write('public/calloria-voice-operations-mobile-v8166.js', fs.readFileSync(path.join(here, '../public/calloria-voice-operations-mobile-v8166.js')));
  write('styles/voice-console.css', originalCss);
  write('js/voice-console-workbench.js', originalWorkbench);
  return root;
}
function config(root, plugins = [{ name: previousName }, calloriaVoiceOperationsMobileV8166Plugin()], overrides = {}) {
  return {
    root, base: '/', publicDir: 'public', plugins,
    build: { rollupOptions: { input: { voiceConsole: path.join(root, 'voice-console.html') } } },
    ...overrides
  };
}
function withProject(fn) {
  const root = fixtureProject();
  try { return fn(root); }
  finally { fs.rmSync(root, { recursive: true, force: true }); }
}

test('registers the v8.16.6 post-plugin after Asset Inspector', () => {
  const plugin = calloriaVoiceOperationsMobileV8166Plugin();
  assert.equal(plugin.name, pluginName);
  assert.equal(plugin.enforce, 'post');
  withProject((root) => assert.doesNotThrow(() => plugin.configResolved(config(root, [{ name: previousName }, plugin]))));
});

test('validates Voice Console page, original CSS, authentication and workbench workflows', () => {
  withProject((root) => assert.doesNotThrow(() => calloriaVoiceOperationsMobileV8166Plugin().configResolved(config(root))));
});

test('injects one CSS and runtime pair only into voice-console.html', () => {
  const transform = calloriaVoiceOperationsMobileV8166Plugin().transformIndexHtml;
  const first = transform.handler('<html><head></head><body></body></html>', { filename: '/app/voice-console.html' });
  assert.equal(first.tags.length, 2);
  assert.equal(first.tags[0].attrs.href, '/calloria-voice-operations-mobile-v8166.css');
  assert.equal(first.tags[1].attrs.src, '/calloria-voice-operations-mobile-v8166.js');
  const second = transform.handler('<html data-calloria-voice-operations-mobile-v8166="css"><body data-calloria-voice-operations-mobile-v8166="runtime"></body></html>', { filename: '/app/voice-console.html' });
  assert.equal(second.tags.length, 0);
  assert.equal(transform.handler('<html></html>', { filename: '/app/asset-inspector.html' }).tags.length, 0);
});

test('rejects registration before Asset Inspector', () => {
  withProject((root) => {
    const plugin = calloriaVoiceOperationsMobileV8166Plugin();
    assert.throws(() => plugin.configResolved(config(root, [plugin, { name: previousName }])), /Must run after/);
  });
});

test('rejects duplicate plugin registration', () => {
  withProject((root) => {
    const plugin = calloriaVoiceOperationsMobileV8166Plugin();
    assert.throws(() => plugin.configResolved(config(root, [{ name: previousName }, plugin, plugin])), /exactly once/);
  });
});

test('rejects non-root base because injected assets use absolute public paths', () => {
  withProject((root) => {
    const plugin = calloriaVoiceOperationsMobileV8166Plugin();
    assert.throws(() => plugin.configResolved(config(root, [{ name: previousName }, plugin], { base: '/calloria/' })), /base '\/'/);
  });
});

test('rejects an incorrect voiceConsole Rollup entry', () => {
  withProject((root) => {
    const plugin = calloriaVoiceOperationsMobileV8166Plugin();
    const cfg = config(root, [{ name: previousName }, plugin]);
    cfg.build.rollupOptions.input.voiceConsole = path.join(root, 'asset-inspector.html');
    assert.throws(() => plugin.configResolved(cfg), /must point to voice-console.html/);
  });
});

test('rejects missing original Voice Console files', () => {
  withProject((root) => {
    fs.unlinkSync(path.join(root, 'js/voice-console-workbench.js'));
    const plugin = calloriaVoiceOperationsMobileV8166Plugin();
    assert.throws(() => plugin.configResolved(config(root, [{ name: previousName }, plugin])), /Required original source file is missing/);
  });
});

test('rejects missing callback/approval markup', () => {
  withProject((root) => {
    fs.writeFileSync(path.join(root, 'voice-console.html'), fixtureHtml.replace('id="callback-request-form"', 'id="callback-form-removed"'));
    const plugin = calloriaVoiceOperationsMobileV8166Plugin();
    assert.throws(() => plugin.configResolved(config(root, [{ name: previousName }, plugin])), /missing required markup: id="callback-request-form"/);
  });
});

test('rejects changed API authentication that does not carry the session access token', () => {
  withProject((root) => {
    fs.writeFileSync(path.join(root, 'js/voice-console-workbench.js'), originalWorkbench.replace('Authorization: `Bearer ${session.access_token}`', 'Authorization: `Bearer anonymous`'));
    const plugin = calloriaVoiceOperationsMobileV8166Plugin();
    assert.throws(() => plugin.configResolved(config(root, [{ name: previousName }, plugin])), /signed-in session Bearer token/);
  });
});

test('requires existing consent confirmation and outbound idempotency contracts', () => {
  withProject((root) => {
    fs.writeFileSync(path.join(root, 'js/voice-console-workbench.js'), originalWorkbench.replace('idempotencyKey: idempotency.value', 'retry: true'));
    const plugin = calloriaVoiceOperationsMobileV8166Plugin();
    assert.throws(() => plugin.configResolved(config(root, [{ name: previousName }, plugin])), /idempotencyKey: idempotency.value/);
  });
});

test('Vite config includes the previous build-gate correction and registers Voice Operations after Asset Inspector', () => {
  const vite = fs.readFileSync(path.join(here, '../vite.config.js'), 'utf8');
  const ops = fs.readFileSync(path.join(here, '../build/calloria-operations-intelligence-mobile-v8162.mjs'), 'utf8');
  assert.ok(ops.includes('SESSION_BEARER_AUTHORIZATION = /') && ops.includes('session\\.access_token'));
  assert.match(vite, /calloriaVoiceOperationsMobileV8166Plugin/);
  assert.ok(vite.indexOf('calloriaAssetInspectorMobileV8165Plugin()') < vite.indexOf('calloriaVoiceOperationsMobileV8166Plugin()'));
});
