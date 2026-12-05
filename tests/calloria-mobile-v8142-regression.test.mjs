import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { calloriaMobileFirstRebuildPluginV814 } from '../build/calloria-mobile-first-rebuild-v814.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

 test('Vite config registers the mobile integration exactly once after the production gate', () => {
  const config = read('vite.config.js');
  assert.equal((config.match(/calloriaMobileFirstRebuildPluginV814\(\)/g) || []).length, 1);
  assert.ok(config.indexOf('calloriaProductionIntegrationGatePluginV8()') < config.indexOf('calloriaMobileFirstRebuildPluginV814()'));
  assert.match(config, /main:\s*resolve\(process\.cwd\(\),\s*'index\.html'\)/);
  assert.match(config, /agentDesk:\s*resolve\(process\.cwd\(\),\s*'agent-desk\.html'\)/);
  assert.match(config, /workforce:\s*resolve\(process\.cwd\(\),\s*'workforce\.html'\)/);
});

test('Vite HTML transform injects mobile CSS and runtime exactly once', () => {
  const plugin = calloriaMobileFirstRebuildPluginV814();
  const first = plugin.transformIndexHtml.handler('<html><head></head><body><main>app</main></body></html>');
  assert.equal(first.tags.length, 2);
  assert.equal(first.tags[0].attrs.href, '/calloria-mobile-first-v814.css');
  assert.equal(first.tags[1].attrs.src, '/calloria-mobile-first-v814.js');
  const second = plugin.transformIndexHtml.handler('<html data-calloria-mobile-first-v814="css"><body data-calloria-mobile-first-v814="runtime"></body></html>');
  assert.equal(second.tags.length, 0);
});

test('phone dock preserves five primary views and expands the existing navigation tree', () => {
  const runtime = read('public/calloria-mobile-first-v814.js');
  for (const view of ['overview', 'inbound', 'outbound', 'digital', 'crm']) assert.ok(runtime.includes(`'${view}'`));
  assert.match(runtime, /calloria-mobile-more/);
  assert.match(runtime, /calloriaMobileExpanded/);
  assert.match(runtime, /sidebar\.addEventListener\('click'/);
  assert.match(runtime, /event\.key === 'Escape'/);
});

test('responsive rules target the actual simulator and staff workspace structures', () => {
  const css = read('public/calloria-mobile-first-v814.css');
  for (const selector of [
    '.calloria-shell > .sidebar', '.assessment-layout', '.desk-shell .desk-grid',
    '.perf-shell .perf-columns', '.wfm-shell .wfm-grid', '.care-shell .care-layout',
    '.desk-shell .queue-list', '.wfm-shell .activity-buttons', '.care-shell .platform-list'
  ]) assert.ok(css.includes(selector), `Missing responsive selector ${selector}`);
  assert.match(css, /@media\s*\(max-width:\s*760px\)/);
  assert.match(css, /@media\s*\(max-width:\s*359px\)/);
  assert.match(css, /@media\s*\(min-width:\s*761px\)\s*and\s*\(max-width:\s*1024px\)/);
  assert.match(css, /orientation:\s*landscape/);
  assert.match(css, /\.calloria-shell \.sidebar/);
  assert.doesNotMatch(css, /bodybody\.calloria/);
});

test('keyboard viewport state and optional route-level mobile audit are implemented', () => {
  const runtime = read('public/calloria-mobile-first-v814.js');
  assert.match(runtime, /visualViewport/);
  assert.match(runtime, /data-calloria-keyboard-open/);
  assert.match(runtime, /mobileaudit/);
  assert.match(runtime, /__CALLORIA_MOBILE_AUDIT__/);
  assert.match(runtime, /horizontalOverflow/);
  assert.match(runtime, /Copy JSON/);
  assert.match(runtime, /tableObserver/);
  assert.match(runtime, /calloria-mobile-audit-panel/);
});

test('mobile form and interaction controls have a 44px-or-larger minimum target', () => {
  const css = read('public/calloria-mobile-first-v814.css');
  assert.match(css, /--calloria-phone-hit:\s*44px/);
  assert.match(css, /min-height:\s*var\(--calloria-phone-hit\)/);
  assert.match(css, /min-height:\s*48px/);
});

test('existing product routes remain listed in the Vite multi-page input', () => {
  const config = read('vite.config.js');
  const expected = [
    'customer-care.html', 'case-desk.html', 'customer-360.html', 'agent-desk.html',
    'workforce.html', 'performance.html', 'sales-desk.html', 'support-router.html',
    'routing-control.html', 'voice-simulator.html', 'whatsapp-inbox.html', 'email-inbox.html',
    'live-chat-inbox.html', 'social-inbox.html', 'voice-console.html', 'sms-inbox.html',
    'operations-intelligence.html', 'knowledge-operations.html', 'asset-inspector.html'
  ];
  for (const entry of expected) assert.ok(config.includes(entry), `Missing Vite entry ${entry}`);
});
