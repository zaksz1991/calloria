import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { calloriaAgentDeskMobileV8151Plugin, CALLORIA_AGENT_DESK_MOBILE_V8151 } from '../build/calloria-agent-desk-mobile-v8151.mjs';

const root = path.resolve(import.meta.dirname, '..');
const pluginNames = [
  'calloria-production-integration-gate-v8',
  'calloria-mobile-first-rebuild-v814',
  'calloria-assessment-mobile-v8144',
  'calloria-agent-desk-mobile-v8150',
  'calloria-agent-desk-mobile-v8151'
];

function mockConfig(plugins = pluginNames.map(name => ({ name }))) {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'calloria-v8151-'));
  fs.mkdirSync(path.join(temp, 'public'), { recursive: true });
  fs.writeFileSync(path.join(temp, 'agent-desk.html'), '<html><head><nav class="topnav"></nav></head><body><dialog id="new-item-dialog"><form id="new-item-form"></form></dialog></body></html>');
  fs.writeFileSync(path.join(temp, 'public', CALLORIA_AGENT_DESK_MOBILE_V8151.cssFile), '/* fixture */');
  fs.writeFileSync(path.join(temp, 'public', CALLORIA_AGENT_DESK_MOBILE_V8151.runtimeFile), '// fixture');
  return {
    temp,
    config: {
      plugins,
      base: '/',
      root: temp,
      publicDir: 'public',
      build: { rollupOptions: { input: { agentDesk: path.join(temp, 'agent-desk.html') } } }
    }
  };
}

test('v8.15.1 metadata targets only Agent Desk', () => {
  assert.equal(CALLORIA_AGENT_DESK_MOBILE_V8151.version, '8.15.1');
  assert.equal(CALLORIA_AGENT_DESK_MOBILE_V8151.targetEntry, 'agent-desk.html');
});

test('plugin validates the exact cumulative registration order and local assets', () => {
  const { temp, config } = mockConfig();
  try { calloriaAgentDeskMobileV8151Plugin().configResolved(config); }
  finally { fs.rmSync(temp, { recursive: true, force: true }); }
});

test('plugin rejects registration before the v8.15.0 Agent Desk layer', () => {
  const names = [...pluginNames].reverse().map(name => ({ name }));
  const { temp, config } = mockConfig(names);
  try {
    assert.throws(() => calloriaAgentDeskMobileV8151Plugin().configResolved(config), /Required registration order/);
  } finally { fs.rmSync(temp, { recursive: true, force: true }); }
});

test('plugin rejects a missing v8.15.0 layer', () => {
  const names = pluginNames.filter(name => name !== 'calloria-agent-desk-mobile-v8150').map(name => ({ name }));
  const { temp, config } = mockConfig(names);
  try {
    assert.throws(() => calloriaAgentDeskMobileV8151Plugin().configResolved(config), /Expected calloria-agent-desk-mobile-v8150 exactly once/);
  } finally { fs.rmSync(temp, { recursive: true, force: true }); }
});

test('plugin rejects non-root Vite base paths', () => {
  const { temp, config } = mockConfig();
  config.base = '/calloria/';
  try { assert.throws(() => calloriaAgentDeskMobileV8151Plugin().configResolved(config), /Vite base/); }
  finally { fs.rmSync(temp, { recursive: true, force: true }); }
});

test('plugin rejects missing Agent Desk markup', () => {
  const { temp, config } = mockConfig();
  fs.writeFileSync(path.join(temp, 'agent-desk.html'), '<html><body>not the workbench</body></html>');
  try { assert.throws(() => calloriaAgentDeskMobileV8151Plugin().configResolved(config), /missing required markup/); }
  finally { fs.rmSync(temp, { recursive: true, force: true }); }
});

test('HTML transform adds both assets only to agent-desk.html', () => {
  const plugin = calloriaAgentDeskMobileV8151Plugin();
  const transform = plugin.transformIndexHtml.handler;
  const desk = transform('<html><head></head><body></body></html>', { filename: '/repo/agent-desk.html' });
  const home = transform('<html><head></head><body></body></html>', { filename: '/repo/index.html' });
  assert.equal(desk.tags.length, 2);
  assert.equal(desk.tags[0].attrs.href, '/calloria-agent-desk-mobile-v8151.css');
  assert.equal(desk.tags[1].attrs.src, '/calloria-agent-desk-mobile-v8151.js');
  assert.equal(home.tags.length, 0);
});

test('HTML transform is idempotent', () => {
  const plugin = calloriaAgentDeskMobileV8151Plugin();
  const marker = CALLORIA_AGENT_DESK_MOBILE_V8151.marker;
  const html = `<html><head><link ${marker}="css"></head><body><script ${marker}="runtime"></script></body></html>`;
  const result = plugin.transformIndexHtml.handler(html, { filename: '/repo/agent-desk.html' });
  assert.equal(result.tags.length, 0);
});

test('package assets exist and scripts contain no external mutation endpoints', () => {
  const css = fs.readFileSync(path.join(root, 'public', CALLORIA_AGENT_DESK_MOBILE_V8151.cssFile), 'utf8');
  const runtime = fs.readFileSync(path.join(root, 'public', CALLORIA_AGENT_DESK_MOBILE_V8151.runtimeFile), 'utf8');
  assert.match(css, /\.topnav\[hidden\]/);
  assert.match(css, /position: sticky/);
  assert.match(css, /env\(safe-area-inset-bottom\)/);
  assert.match(runtime, /aria-expanded/);
  assert.match(runtime, /Escape/);
  assert.doesNotMatch(runtime, /fetch\(|supabase|localStorage/);
});
