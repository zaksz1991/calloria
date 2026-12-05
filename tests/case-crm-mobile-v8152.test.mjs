import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  calloriaCaseCrmMobileV8152Plugin,
  CALLORIA_CASE_CRM_MOBILE_V8152
} from '../build/calloria-case-crm-mobile-v8152.mjs';

const root = path.resolve(import.meta.dirname, '..');
const pluginNames = [
  'calloria-production-integration-gate-v8',
  'calloria-mobile-first-rebuild-v814',
  'calloria-assessment-mobile-v8144',
  'calloria-agent-desk-mobile-v8150',
  'calloria-agent-desk-mobile-v8151',
  'calloria-case-crm-mobile-v8152'
];

function fixtureConfig(names = pluginNames) {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'calloria-v8152-'));
  fs.mkdirSync(path.join(temp, 'public'), { recursive: true });
  fs.mkdirSync(path.join(temp, 'styles'), { recursive: true });
  fs.mkdirSync(path.join(temp, 'js'), { recursive: true });
  fs.writeFileSync(path.join(temp, 'case-desk.html'), '<html><body><header class="desk-header"><a class="desk-brand"></a></header><div id="case-list"></div><section id="case-detail-panel"><div class="empty-state"></div></section></body></html>');
  fs.writeFileSync(path.join(temp, 'customer-360.html'), '<html><body><header class="crm-header"><a class="brand"></a></header><div id="search-results"></div><div id="profile-content" hidden></div><form class="modal-form"></form></body></html>');
  fs.writeFileSync(path.join(temp, 'styles/case-desk.css'), '/* existing */');
  fs.writeFileSync(path.join(temp, 'styles/customer-360.css'), '/* existing */');
  fs.writeFileSync(path.join(temp, 'js/case-desk-workbench.js'), "const editor = node('form', undefined, 'case-editor');");
  fs.writeFileSync(path.join(temp, 'js/customer-360-workbench.js'), '// existing');
  fs.writeFileSync(path.join(temp, 'public', CALLORIA_CASE_CRM_MOBILE_V8152.cssFile), '/* fixture */');
  fs.writeFileSync(path.join(temp, 'public', CALLORIA_CASE_CRM_MOBILE_V8152.runtimeFile), '// fixture');
  return {
    temp,
    config: {
      plugins: names.map(name => ({ name })),
      base: '/',
      root: temp,
      publicDir: 'public',
      build: { rollupOptions: { input: {
        caseDesk: path.join(temp, 'case-desk.html'),
        customer360: path.join(temp, 'customer-360.html')
      } } }
    }
  };
}

test('v8.15.3 metadata scopes the corrected overlay to Case Desk and Customer 360', () => {
  assert.equal(CALLORIA_CASE_CRM_MOBILE_V8152.version, '8.15.3');
  assert.deepEqual(CALLORIA_CASE_CRM_MOBILE_V8152.targetEntries, ['case-desk.html', 'customer-360.html']);
});

test('plugin validates both real HTML entry points, source styles/scripts, assets and plugin order', () => {
  const { temp, config } = fixtureConfig();
  try { calloriaCaseCrmMobileV8152Plugin().configResolved(config); }
  finally { fs.rmSync(temp, { recursive: true, force: true }); }
});


test('plugin accepts Case Desk editor markup when it is generated dynamically by the workbench', () => {
  const { temp, config } = fixtureConfig();
  try {
    const html = fs.readFileSync(path.join(temp, 'case-desk.html'), 'utf8');
    const script = fs.readFileSync(path.join(temp, 'js/case-desk-workbench.js'), 'utf8');
    assert.doesNotMatch(html, /case-editor/);
    assert.match(script, /node\('form', undefined, 'case-editor'\)/);
    assert.doesNotThrow(() => calloriaCaseCrmMobileV8152Plugin().configResolved(config));
  } finally { fs.rmSync(temp, { recursive: true, force: true }); }
});

test('plugin fails clearly when the dynamic Case Desk editor renderer is removed', () => {
  const { temp, config } = fixtureConfig();
  try {
    fs.writeFileSync(path.join(temp, 'js/case-desk-workbench.js'), 'function drawDetail() {}');
    assert.throws(() => calloriaCaseCrmMobileV8152Plugin().configResolved(config), /case-desk-workbench.js is missing required dynamically rendered markup marker/);
  } finally { fs.rmSync(temp, { recursive: true, force: true }); }
});

test('plugin rejects missing or duplicated predecessor plugins', () => {
  const { temp, config } = fixtureConfig(pluginNames.filter(x => x !== 'calloria-agent-desk-mobile-v8151'));
  try { assert.throws(() => calloriaCaseCrmMobileV8152Plugin().configResolved(config), /Expected calloria-agent-desk-mobile-v8151 exactly once/); }
  finally { fs.rmSync(temp, { recursive: true, force: true }); }
  const second = fixtureConfig([...pluginNames, 'calloria-case-crm-mobile-v8152']);
  try { assert.throws(() => calloriaCaseCrmMobileV8152Plugin().configResolved(second.config), /Expected calloria-case-crm-mobile-v8152 exactly once/); }
  finally { fs.rmSync(second.temp, { recursive: true, force: true }); }
});

test('plugin rejects incorrect registration order', () => {
  const { temp, config } = fixtureConfig([...pluginNames].reverse());
  try { assert.throws(() => calloriaCaseCrmMobileV8152Plugin().configResolved(config), /Required registration order/); }
  finally { fs.rmSync(temp, { recursive: true, force: true }); }
});

test('plugin rejects non-root Vite base paths', () => {
  const { temp, config } = fixtureConfig(); config.base = '/calloria/';
  try { assert.throws(() => calloriaCaseCrmMobileV8152Plugin().configResolved(config), /Vite base/); }
  finally { fs.rmSync(temp, { recursive: true, force: true }); }
});

test('plugin requires original Case Desk and Customer 360 markup, stylesheets and workbench scripts', () => {
  const { temp, config } = fixtureConfig();
  try {
    fs.writeFileSync(path.join(temp, 'customer-360.html'), '<html><body>incorrect page</body></html>');
    assert.throws(() => calloriaCaseCrmMobileV8152Plugin().configResolved(config), /customer-360.html is missing required markup/);
  } finally { fs.rmSync(temp, { recursive: true, force: true }); }
});

test('plugin rejects a missing CRM workbench source instead of silently continuing', () => {
  const { temp, config } = fixtureConfig();
  try {
    fs.unlinkSync(path.join(temp, 'js/customer-360-workbench.js'));
    assert.throws(() => calloriaCaseCrmMobileV8152Plugin().configResolved(config), /customer-360-workbench.js/);
  } finally { fs.rmSync(temp, { recursive: true, force: true }); }
});

test('HTML transform injects assets on Case Desk and Customer 360 only', () => {
  const transform = calloriaCaseCrmMobileV8152Plugin().transformIndexHtml.handler;
  for (const [filename, page] of [['case-desk.html', 'case-desk'], ['customer-360.html', 'customer-360']]) {
    const result = transform('<html><head></head><body></body></html>', { filename: `/repo/${filename}` });
    assert.equal(result.tags.length, 2);
    assert.equal(result.tags[0].attrs.href, '/calloria-case-crm-mobile-v8152.css');
    assert.equal(result.tags[1].attrs.src, '/calloria-case-crm-mobile-v8152.js');
    assert.equal(result.tags[1].attrs['data-calloria-mobile-page'], page);
  }
  assert.equal(transform('<html></html>', { filename: '/repo/index.html' }).tags.length, 0);
  assert.equal(transform('<html></html>', { filename: '/repo/agent-desk.html' }).tags.length, 0);
});

test('HTML transform is idempotent for both target entries', () => {
  const transform = calloriaCaseCrmMobileV8152Plugin().transformIndexHtml.handler;
  const marker = CALLORIA_CASE_CRM_MOBILE_V8152.marker;
  const html = `<html><head><link ${marker}="css"></head><body><script ${marker}="runtime"></script></body></html>`;
  assert.equal(transform(html, { filename: '/repo/case-desk.html' }).tags.length, 0);
  assert.equal(transform(html, { filename: '/repo/customer-360.html' }).tags.length, 0);
});

test('runtime and styles preserve server-bound business logic and improve phone usability', () => {
  const css = fs.readFileSync(path.join(root, 'public', CALLORIA_CASE_CRM_MOBILE_V8152.cssFile), 'utf8');
  const runtime = fs.readFileSync(path.join(root, 'public', CALLORIA_CASE_CRM_MOBILE_V8152.runtimeFile), 'utf8');
  assert.match(css, /calloria-case-selected \.queue-panel \{ display: none; \}/);
  assert.match(css, /calloria-customer-selected \.sidebar-card \{ display: none; \}/);
  assert.match(css, /env\(safe-area-inset-bottom\)/);
  assert.match(css, /font-size: 16px/);
  assert.match(runtime, /aria-expanded/);
  assert.match(runtime, /Escape/);
  assert.match(runtime, /Back to case queue/);
  assert.match(runtime, /Back to customer search/);
  assert.doesNotMatch(runtime, /fetch\(|supabase|localStorage|sessionStorage/);
});
