import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { calloriaAgentDeskMobileV8150Plugin } from '../build/calloria-agent-desk-mobile-v8150.mjs';

const root = path.resolve(import.meta.dirname || path.dirname(new URL(import.meta.url).pathname), '..');
const read = relative => fs.readFileSync(path.join(root, relative), 'utf8');

function fixtureConfig() {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'calloria-agent-v8150-'));
  fs.mkdirSync(path.join(temp, 'public'), { recursive: true });
  fs.writeFileSync(path.join(temp, 'agent-desk.html'), '<!doctype html><html><head></head><body></body></html>');
  fs.writeFileSync(path.join(temp, 'public', 'calloria-agent-desk-mobile-v8150.css'), '/* fixture */');
  fs.writeFileSync(path.join(temp, 'public', 'calloria-agent-desk-mobile-v8150.js'), '/* fixture */');
  const gate = { name: 'calloria-production-integration-gate-v8' };
  const shared = { name: 'calloria-mobile-first-rebuild-v814' };
  const assessment = { name: 'calloria-assessment-mobile-v8144' };
  const own = calloriaAgentDeskMobileV8150Plugin();
  const config = {
    root: temp,
    base: '/',
    publicDir: 'public',
    build: { rollupOptions: { input: { agentDesk: path.join(temp, 'agent-desk.html') } } },
    plugins: [gate, shared, assessment, own]
  };
  return { temp, config, plugin: own };
}

test('Vite registers the Agent Desk layer after integration, shared mobile and assessment layers', () => {
  const config = read('vite.config.js');
  assert.match(config, /calloriaAgentDeskMobileV8150Plugin/);
  assert.ok(config.indexOf('calloriaProductionIntegrationGatePluginV8()') < config.indexOf('calloriaMobileFirstRebuildPluginV814()'));
  assert.ok(config.indexOf('calloriaMobileFirstRebuildPluginV814()') < config.indexOf('calloriaAssessmentMobileV8144Plugin()'));
  assert.ok(config.indexOf('calloriaAssessmentMobileV8144Plugin()') < config.indexOf('calloriaAgentDeskMobileV8150Plugin()'));
  assert.equal((config.match(/calloriaAgentDeskMobileV8150Plugin\(\)/g) || []).length, 1);
});

test('plugin accepts the expected chain, agentDesk input and both assets', () => {
  const { temp, config, plugin } = fixtureConfig();
  try { assert.doesNotThrow(() => plugin.configResolved(config)); }
  finally { fs.rmSync(temp, { recursive: true, force: true }); }
});

test('plugin rejects a broken registration order', () => {
  const { temp, config, plugin } = fixtureConfig();
  try {
    config.plugins = [config.plugins[0], config.plugins[2], config.plugins[1], config.plugins[3]];
    assert.throws(() => plugin.configResolved(config), /Required registration order/);
  } finally { fs.rmSync(temp, { recursive: true, force: true }); }
});

test('plugin rejects a missing agent-desk entry', () => {
  const { temp, config, plugin } = fixtureConfig();
  try {
    config.build.rollupOptions.input.agentDesk = path.join(temp, 'missing', 'agent-desk.html');
    assert.throws(() => plugin.configResolved(config), /Agent Desk entry is missing/);
  } finally { fs.rmSync(temp, { recursive: true, force: true }); }
});

test('plugin rejects a missing stylesheet before build proceeds', () => {
  const { temp, config, plugin } = fixtureConfig();
  try {
    fs.unlinkSync(path.join(temp, 'public', 'calloria-agent-desk-mobile-v8150.css'));
    assert.throws(() => plugin.configResolved(config), /Required mobile asset is missing/);
  } finally { fs.rmSync(temp, { recursive: true, force: true }); }
});

test('plugin injects its CSS and runtime into agent-desk.html only', () => {
  const plugin = calloriaAgentDeskMobileV8150Plugin();
  const html = '<!doctype html><html><head></head><body></body></html>';
  const target = plugin.transformIndexHtml.handler(html, { filename: '/repo/agent-desk.html' });
  assert.equal(target.tags.length, 2);
  assert.equal(target.tags[0].attrs.href, '/calloria-agent-desk-mobile-v8150.css');
  assert.equal(target.tags[1].attrs.src, '/calloria-agent-desk-mobile-v8150.js');
  const other = plugin.transformIndexHtml.handler(html, { filename: '/repo/index.html' });
  assert.equal(other.tags.length, 0);
  const inbox = plugin.transformIndexHtml.handler(html, { filename: '/repo/email-inbox.html' });
  assert.equal(inbox.tags.length, 0);
});

test('plugin injection is idempotent', () => {
  const plugin = calloriaAgentDeskMobileV8150Plugin();
  const html = '<html><head><link data-calloria-agent-desk-mobile-v8150="css"><script data-calloria-agent-desk-mobile-v8150="runtime"></script></head><body></body></html>';
  const result = plugin.transformIndexHtml.handler(html, { filename: '/repo/agent-desk.html' });
  assert.equal(result.tags.length, 0);
});

test('mobile CSS targets actual Agent Desk structure and operational controls', () => {
  const css = read('public/calloria-agent-desk-mobile-v8150.css');
  for (const selector of [
    '.desk-shell .queue-panel', '.desk-shell .interaction-panel', '.desk-shell .tools-panel',
    '.desk-shell .queue-filters', '.desk-shell .queue-list', '.desk-shell .queue-card',
    '.desk-shell .item-info-grid', '.desk-shell .control-buttons', '.desk-shell .wrapup-card',
    '.desk-shell .timeline-card', '.desk-shell .tools-panel .knowledge-results',
    'body[data-calloria-agent-mobile-selected="true"] .desk-shell .desk-grid > .interaction-panel'
  ]) assert.ok(css.includes(selector), `Missing target selector ${selector}`);
  assert.match(css, /min-height:\s*48px/);
  assert.match(css, /min-height:\s*52px/);
  assert.match(css, /env\(safe-area-inset-bottom/);
  assert.match(css, /scroll-snap-type:\s*x proximity/);
});

test('runtime only manages mobile focus and does not mutate work-item or authentication logic', () => {
  const runtime = read('public/calloria-agent-desk-mobile-v8150.js');
  assert.match(runtime, /queueList\.addEventListener/);
  assert.match(runtime, /MutationObserver/);
  assert.match(runtime, /Back to interaction queue/);
  assert.match(runtime, /scrollIntoView/);
  assert.match(runtime, /queueList\.scrollTo/);
  assert.match(runtime, /horizontalDelta/);
  assert.doesNotMatch(runtime, /supabase|fetch\(|localStorage|session|changeStatus|drawItem|api\(/i);
});

test('HTML source contract still contains queue, interaction, wrap-up and knowledge regions', () => {
  const html = read('tests/fixtures/agent-desk-mobile-v8150.html');
  for (const marker of ['class="queue-panel panel"', 'id="queue-list"', 'class="interaction-panel panel"', 'id="item-content"', 'id="wrapup-panel"', 'id="event-list"', 'class="tools-panel panel"', 'id="knowledge-search"']) {
    assert.ok(html.includes(marker), `Fixture missing ${marker}`);
  }
});
