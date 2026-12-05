import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  calloriaOrganizationAdminMobileV8168Plugin,
  CALLORIA_ORGANIZATION_ADMIN_MOBILE_V8168
} from '../build/calloria-organization-admin-mobile-v8168.mjs';

const html = '<!doctype html><html><body><nav aria-label="Organisation administration"><button data-view="organization">Organisation</button></nav><main id="viewRoot"></main></body></html>';
// Source-derived markup shape from the deployed js/main.js at commit a0f1b7a.
// The relevant class names are tokens in multi-class attributes, not always
// standalone attributes. The exact production examples include:
//   class="grid two org-grid"
//   class="ops-summary-grid org-summary-grid"
const main = `
function renderOrganizationWorkspace() {
  viewRoot.innerHTML = \`
    <div class="ops-summary-grid org-summary-grid"></div>
    <div class="grid two org-grid">
      <div class="org-member-list"><article class="org-member"><div class="org-member-actions"></div></article></div>
      <form><div class="org-form-grid"></div></form>
      <form><div class="org-policy-grid"></div></form>
      <table class="org-role-table"></table>
      <div class="org-audit-list"><div class="org-audit-row"></div></div>
      <p class="org-security-note"></p>
    </div>\`;
}
function renderCloudOrganizationWorkspace(cloud) {
  viewRoot.innerHTML = \`
    <div class="cloud-tenant-banner"></div>
    <div class="cloud-local-progress-note"></div>
  \`;
}
`;
const styles = [
  '.org-grid{display:grid}', '.org-role-table{min-width:570px}',
  '.org-member-list{display:grid}', '.org-policy-grid{display:grid}',
  '.org-audit-row{display:grid}'
].join('\n');

function sandbox() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'calloria-org-v8169-'));
  fs.mkdirSync(path.join(root, 'js'), { recursive: true });
  fs.mkdirSync(path.join(root, 'public'), { recursive: true });
  fs.writeFileSync(path.join(root, 'index.html'), html);
  fs.writeFileSync(path.join(root, 'js/main.js'), main);
  fs.writeFileSync(path.join(root, 'styles.css'), styles);
  fs.writeFileSync(path.join(root, 'public', CALLORIA_ORGANIZATION_ADMIN_MOBILE_V8168.cssFile), '/* test css */');
  return root;
}
function resolvedConfig(root, plugin = calloriaOrganizationAdminMobileV8168Plugin(), prior = [{ name: 'calloria-core-simulator-mobile-v8167' }]) {
  return {
    root, base: '/', publicDir: 'public',
    build: { rollupOptions: { input: { main: path.join(root, 'index.html') } } },
    plugins: [...prior, plugin]
  };
}

const tests = [
  test('accepts production multi-class org-grid attribute', () => {
    const root = sandbox();
    assert.match(main, /class="grid two org-grid"/);
    assert.doesNotThrow(() => calloriaOrganizationAdminMobileV8168Plugin().configResolved(resolvedConfig(root)));
    fs.rmSync(root, { recursive: true, force: true });
  }),
  test('accepts production multi-class org-summary-grid attribute', () => {
    const root = sandbox();
    assert.match(main, /class="ops-summary-grid org-summary-grid"/);
    assert.doesNotThrow(() => calloriaOrganizationAdminMobileV8168Plugin().configResolved(resolvedConfig(root)));
    fs.rmSync(root, { recursive: true, force: true });
  }),
  test('validates every required organisation class token', () => {
    const root = sandbox();
    assert.doesNotThrow(() => calloriaOrganizationAdminMobileV8168Plugin().configResolved(resolvedConfig(root)));
    fs.rmSync(root, { recursive: true, force: true });
  }),
  test('rejects a genuinely missing organisation class token', () => {
    const root = sandbox();
    fs.writeFileSync(path.join(root, 'js/main.js'), main.replace('class="grid two org-grid"', 'class="grid two"'));
    assert.throws(
      () => calloriaOrganizationAdminMobileV8168Plugin().configResolved(resolvedConfig(root)),
      /required class token: org-grid/
    );
    fs.rmSync(root, { recursive: true, force: true });
  }),
  test('recognises static class tokens in single-quoted and backtick attributes', () => {
    const root = sandbox();
    const alternateMarkup = main.replace('class="grid two org-grid"', "class='grid two org-grid'").replace('class="ops-summary-grid org-summary-grid"', 'class=`ops-summary-grid org-summary-grid`');
    fs.writeFileSync(path.join(root, 'js/main.js'), alternateMarkup);
    assert.doesNotThrow(() => calloriaOrganizationAdminMobileV8168Plugin().configResolved(resolvedConfig(root)));
    fs.rmSync(root, { recursive: true, force: true });
  }),
  test('does not treat a class name inside a dynamic expression as a static contract', () => {
    const root = sandbox();
    fs.writeFileSync(path.join(root, 'js/main.js'), main.replace('class="grid two org-grid"', 'class="${\'org-grid\'}"'));
    assert.throws(() => calloriaOrganizationAdminMobileV8168Plugin().configResolved(resolvedConfig(root)), /required class token: org-grid/);
    fs.rmSync(root, { recursive: true, force: true });
  }),
  test('rejects a missing renderer function contract', () => {
    const root = sandbox();
    fs.writeFileSync(path.join(root, 'js/main.js'), main.replace('function renderCloudOrganizationWorkspace(cloud)', 'function cloudWorkspace(cloud)'));
    assert.throws(() => calloriaOrganizationAdminMobileV8168Plugin().configResolved(resolvedConfig(root)), /renderCloudOrganizationWorkspace/);
    fs.rmSync(root, { recursive: true, force: true });
  }),
  test('rejects missing core simulator plugin registration', () => {
    const root = sandbox();
    assert.throws(() => calloriaOrganizationAdminMobileV8168Plugin().configResolved(resolvedConfig(root, undefined, [])), /calloria-core-simulator-mobile-v8167 exactly once/);
    fs.rmSync(root, { recursive: true, force: true });
  }),
  test('rejects duplicate core simulator plugin registration', () => {
    const root = sandbox();
    const prior = [{ name: 'calloria-core-simulator-mobile-v8167' }, { name: 'calloria-core-simulator-mobile-v8167' }];
    assert.throws(() => calloriaOrganizationAdminMobileV8168Plugin().configResolved(resolvedConfig(root, undefined, prior)), /found 2/);
    fs.rmSync(root, { recursive: true, force: true });
  }),
  test('rejects incorrect plugin ordering', () => {
    const root = sandbox();
    const plugin = calloriaOrganizationAdminMobileV8168Plugin();
    assert.throws(() => plugin.configResolved({ ...resolvedConfig(root, plugin), plugins: [plugin, { name: 'calloria-core-simulator-mobile-v8167' }] }), /Must run after/);
    fs.rmSync(root, { recursive: true, force: true });
  }),
  test('rejects non-root Vite base', () => {
    const root = sandbox();
    const config = resolvedConfig(root); config.base = '/calloria/';
    assert.throws(() => calloriaOrganizationAdminMobileV8168Plugin().configResolved(config), /base '\/'/);
    fs.rmSync(root, { recursive: true, force: true });
  }),
  test('rejects missing mobile CSS asset', () => {
    const root = sandbox();
    fs.unlinkSync(path.join(root, 'public', CALLORIA_ORGANIZATION_ADMIN_MOBILE_V8168.cssFile));
    assert.throws(() => calloriaOrganizationAdminMobileV8168Plugin().configResolved(resolvedConfig(root)), /mobile stylesheet is missing/);
    fs.rmSync(root, { recursive: true, force: true });
  }),
  test('injects the stylesheet into index.html once and not other pages', () => {
    const plugin = calloriaOrganizationAdminMobileV8168Plugin();
    const hook = plugin.transformIndexHtml.handler;
    const first = hook(html, { filename: '/repo/index.html' });
    assert.equal(first.tags.length, 1);
    assert.equal(first.tags[0].attrs.href, '/calloria-organization-admin-mobile-v8168.css');
    const second = hook(`${html}<link data-calloria-organization-admin-mobile-v8168="css">`, { filename: '/repo/index.html' });
    assert.equal(second.tags.length, 0);
    assert.equal(hook(html, { filename: '/repo/agent-desk.html' }).tags.length, 0);
  })
];

// Keep the test runner's event loop aware of every declared subtest.
await Promise.all(tests);
