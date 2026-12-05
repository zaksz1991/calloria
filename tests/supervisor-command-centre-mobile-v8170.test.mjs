import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  calloriaSupervisorCommandCentreMobileV8170Plugin,
  CALLORIA_SUPERVISOR_COMMAND_CENTRE_MOBILE_V8170,
  extractStaticClassTokens
} from '../build/calloria-supervisor-command-centre-mobile-v8170.mjs';

const html = `<!doctype html><html><head></head><body><main id="viewRoot"><button data-view="supervisor">Supervisor</button><button data-view="promiseControl">Promise Control</button></main></body></html>`;
const classNames = [
  'supervisor-control-panel','supervisor-control-grid','supervisor-control-status',
  'supervisor-mode-wrap','supervisor-mode-list','supervisor-mode-button',
  'supervisor-control-reason','supervisor-intake-metrics','supervisor-triage-row',
  'supervisor-contact-copy','supervisor-reason','supervisor-escalation-desk',
  'supervisor-escalation-metrics','supervisor-escalation-card',
  'supervisor-escalation-resolution','supervisor-escalation-reassign',
  'supervisor-handover-panel','supervisor-handover-metrics','supervisor-handover-compose',
  'supervisor-handover-card','supervisor-handover-action','supervisor-handover-history',
  'promise-control-metrics','promise-control-panel','promise-control-table',
  'promise-risk-row','promise-row-actions','promise-escalation-card','promise-escalation-head'
];
const main = `
function renderSupervisor() {
  viewRoot.innerHTML = \`${classNames.map(name => `<div class="grid two ${name}"></div>`).join('')}
  <button data-action="supervisor-toggle-intake"></button>
  <button data-action="supervisor-intake-mode"></button>
  <form data-supervisor-triage="voice"></form>
  <button data-supervisor-escalation-resolve="1"></button>
  <button data-supervisor-handover-create="1"></button>\`;
}
function renderPromiseControl() {
  viewRoot.innerHTML = \`<button data-action="raise-promise-escalation"></button><div data-commitment-id="P-1"></div>\`;
}
`;
const styles = classNames.map(name => `.${name} { display: grid; }`).join('\n');

function createSandbox() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'calloria-supervisor-v8170-'));
  fs.mkdirSync(path.join(root, 'js'), { recursive: true });
  fs.mkdirSync(path.join(root, 'public'), { recursive: true });
  fs.writeFileSync(path.join(root, 'index.html'), html);
  fs.writeFileSync(path.join(root, 'js/main.js'), main);
  fs.writeFileSync(path.join(root, 'styles.css'), styles);
  fs.writeFileSync(path.join(root, 'public', CALLORIA_SUPERVISOR_COMMAND_CENTRE_MOBILE_V8170.cssFile), '/* mobile css */');
  return root;
}
function configFor(root, plugins = []) {
  return {
    root,
    base: '/',
    publicDir: 'public',
    build: { rollupOptions: { input: { main: path.join(root, 'index.html') } } },
    plugins
  };
}
function resolved(root, plugin = calloriaSupervisorCommandCentreMobileV8170Plugin(), prior = [{ name: 'calloria-organization-admin-mobile-v8168' }]) {
  return configFor(root, [...prior, plugin]);
}

const tests = [
  test('registers once in the root Vite configuration after Organisation Admin', () => {
    const viteConfig = fs.readFileSync(new URL('../vite.config.js', import.meta.url), 'utf8');
    assert.equal((viteConfig.match(/calloriaSupervisorCommandCentreMobileV8170Plugin/g) || []).length, 2);
    assert.match(viteConfig, /import \{ calloriaSupervisorCommandCentreMobileV8170Plugin \} from '\.\/build\/calloria-supervisor-command-centre-mobile-v8170\.mjs';/);
    assert.ok(viteConfig.indexOf('calloriaOrganizationAdminMobileV8168Plugin()') < viteConfig.indexOf('calloriaSupervisorCommandCentreMobileV8170Plugin()'));
  }),
  test('exports the expected v8.17.0 plugin metadata', () => {
    assert.equal(CALLORIA_SUPERVISOR_COMMAND_CENTRE_MOBILE_V8170.version, '8.17.0');
    assert.equal(CALLORIA_SUPERVISOR_COMMAND_CENTRE_MOBILE_V8170.entry, 'index.html');
    assert.equal(CALLORIA_SUPERVISOR_COMMAND_CENTRE_MOBILE_V8170.requiredAfter, 'calloria-organization-admin-mobile-v8168');
  }),
  test('extracts individual tokens from multi-class HTML and template attributes', () => {
    const source = "<div class=\"grid two org-grid\"></div><p class='alpha beta'></p><i class=`gamma delta`></i>";
    const tokens = extractStaticClassTokens(source);
    assert.deepEqual([...tokens].sort(), ['alpha','beta','delta','gamma','grid','org-grid','two']);
  }),
  test('does not count class names contributed only by a dynamic expression', () => {
    const tokens = extractStaticClassTokens('<div class="static ${condition ? \'dynamic-class\' : \'other-class\'} fixed"></div>');
    assert.equal(tokens.has('static'), true);
    assert.equal(tokens.has('fixed'), true);
    assert.equal(tokens.has('dynamic-class'), false);
    assert.equal(tokens.has('other-class'), false);
  }),
  test('accepts the supervisor and promise-control renderer contracts', () => {
    const root = createSandbox();
    assert.doesNotThrow(() => calloriaSupervisorCommandCentreMobileV8170Plugin().configResolved(resolved(root)));
    fs.rmSync(root, { recursive: true, force: true });
  }),
  test('rejects a missing renderer', () => {
    const root = createSandbox();
    fs.writeFileSync(path.join(root, 'js/main.js'), main.replace('function renderPromiseControl()', 'function renderPromisePortfolio()'));
    assert.throws(() => calloriaSupervisorCommandCentreMobileV8170Plugin().configResolved(resolved(root)), /function renderPromiseControl\(\)/);
    fs.rmSync(root, { recursive: true, force: true });
  }),
  test('rejects a genuinely missing operational class token', () => {
    const root = createSandbox();
    fs.writeFileSync(path.join(root, 'js/main.js'), main.replace(/supervisor-control-panel/g, 'supervisor-panel-missing'));
    assert.throws(() => calloriaSupervisorCommandCentreMobileV8170Plugin().configResolved(resolved(root)), /required class token: supervisor-control-panel/);
    fs.rmSync(root, { recursive: true, force: true });
  }),
  test('rejects a missing supervisor action contract', () => {
    const root = createSandbox();
    fs.writeFileSync(path.join(root, 'js/main.js'), main.replaceAll('supervisor-toggle-intake', 'pause-intake'));
    assert.throws(() => calloriaSupervisorCommandCentreMobileV8170Plugin().configResolved(resolved(root)), /supervisor-toggle-intake/);
    fs.rmSync(root, { recursive: true, force: true });
  }),
  test('rejects missing class selectors in the original stylesheet', () => {
    const root = createSandbox();
    const reduced = styles.replace(/\.supervisor-intake-metrics\s*\{[^}]*\}/, '');
    fs.writeFileSync(path.join(root, 'styles.css'), reduced);
    assert.throws(() => calloriaSupervisorCommandCentreMobileV8170Plugin().configResolved(resolved(root)), /no longer defines selector for \.supervisor-intake-metrics/);
    fs.rmSync(root, { recursive: true, force: true });
  }),
  test('rejects absent view-root and navigation destinations', () => {
    const root = createSandbox();
    fs.writeFileSync(path.join(root, 'index.html'), html.replace('data-view="promiseControl"', 'data-view="promises"'));
    assert.throws(() => calloriaSupervisorCommandCentreMobileV8170Plugin().configResolved(resolved(root)), /data-view="promiseControl"/);
    fs.rmSync(root, { recursive: true, force: true });
  }),
  test('rejects missing stylesheet asset', () => {
    const root = createSandbox();
    fs.unlinkSync(path.join(root, 'public', CALLORIA_SUPERVISOR_COMMAND_CENTRE_MOBILE_V8170.cssFile));
    assert.throws(() => calloriaSupervisorCommandCentreMobileV8170Plugin().configResolved(resolved(root)), /mobile stylesheet is missing/);
    fs.rmSync(root, { recursive: true, force: true });
  }),
  test('requires registration exactly once and after Organisation Admin', () => {
    const root = createSandbox();
    const plugin = calloriaSupervisorCommandCentreMobileV8170Plugin();
    assert.throws(() => plugin.configResolved(configFor(root, [plugin])), /calloria-organization-admin-mobile-v8168 exactly once/);
    assert.throws(() => plugin.configResolved(configFor(root, [
      { name: 'calloria-organization-admin-mobile-v8168' },
      { name: 'calloria-organization-admin-mobile-v8168' }, plugin
    ])), /found 2/);
    assert.throws(() => plugin.configResolved(configFor(root, [plugin, { name: 'calloria-organization-admin-mobile-v8168' }])), /Must run after/);
    fs.rmSync(root, { recursive: true, force: true });
  }),
  test('requires public-root Vite base and the main HTML entry', () => {
    const root = createSandbox();
    const badBase = resolved(root); badBase.base = '/calloria/';
    assert.throws(() => calloriaSupervisorCommandCentreMobileV8170Plugin().configResolved(badBase), /base '\/'/);
    const badInput = resolved(root); badInput.build.rollupOptions.input.main = path.join(root, 'other.html');
    assert.throws(() => calloriaSupervisorCommandCentreMobileV8170Plugin().configResolved(badInput), /main must point to index.html/);
    fs.rmSync(root, { recursive: true, force: true });
  }),
  test('injects supervisor stylesheet into index.html once and no other HTML page', () => {
    const plugin = calloriaSupervisorCommandCentreMobileV8170Plugin();
    const hook = plugin.transformIndexHtml.handler;
    const first = hook(html, { filename: '/repo/index.html' });
    assert.equal(first.tags.length, 1);
    assert.equal(first.tags[0].attrs.href, '/calloria-supervisor-command-centre-mobile-v8170.css');
    const second = hook(`${html}<link data-calloria-supervisor-command-centre-mobile-v8170="css">`, { filename: '/repo/index.html' });
    assert.equal(second.tags.length, 0);
    assert.equal(hook(html, { filename: '/repo/agent-desk.html' }).tags.length, 0);
  })
];

await Promise.all(tests);
