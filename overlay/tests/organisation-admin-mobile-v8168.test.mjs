import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { calloriaOrganizationAdminMobileV8168Plugin, CALLORIA_ORGANIZATION_ADMIN_MOBILE_V8168 } from '../build/calloria-organization-admin-mobile-v8168.mjs';

const html = '<html><head></head><body><aside aria-label="Organisation administration"></aside><button data-view="organization"></button><section id="viewRoot"></section></body></html>';
const main = [
  'function renderOrganizationWorkspace()', 'function renderCloudOrganizationWorkspace(cloud)',
  'class="org-grid"', 'class="org-summary-grid"', 'class="org-member-list"',
  'class="org-member-actions"', 'class="org-form-grid"', 'class="org-policy-grid"',
  'class="org-role-table"', 'class="org-audit-list"', 'class="org-audit-row"',
  'class="cloud-tenant-banner"',
  'class="cloud-local-progress-note"', 'class="org-security-note"'
].join('\n');
const styles = ['.org-grid{', '.org-role-table{min-width:570px}', '.org-member-list{', '.org-policy-grid{', '.org-audit-row{'].join('\n');

function sandbox() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'calloria-org-v8168-'));
  fs.mkdirSync(path.join(root, 'js'), { recursive: true });
  fs.mkdirSync(path.join(root, 'public'), { recursive: true });
  fs.writeFileSync(path.join(root, 'index.html'), html);
  fs.writeFileSync(path.join(root, 'js/main.js'), main);
  fs.writeFileSync(path.join(root, 'styles.css'), styles);
  fs.writeFileSync(path.join(root, 'public', CALLORIA_ORGANIZATION_ADMIN_MOBILE_V8168.cssFile), '/* test css */');
  return root;
}

function resolvedConfig(root, plugin = calloriaOrganizationAdminMobileV8168Plugin(), prior = [{ name: 'calloria-core-simulator-mobile-v8167' }]) {
  return { root, base: '/', publicDir: 'public', build: { rollupOptions: { input: { main: path.join(root, 'index.html') } } }, plugins: [...prior, plugin] };
}

test('Vite config registers the Organisation plugin once and after the core simulator plugin', () => {
  const vite = fs.readFileSync(new URL('../vite.config.js', import.meta.url), 'utf8');
  assert.match(vite, /import \{ calloriaOrganizationAdminMobileV8168Plugin \} from '\.\/build\/calloria-organization-admin-mobile-v8168\.mjs';/);
  assert.equal((vite.match(/calloriaOrganizationAdminMobileV8168Plugin\(\)/g) || []).length, 1);
  assert.ok(vite.indexOf('calloriaCoreSimulatorMobileV8167Plugin()') < vite.indexOf('calloriaOrganizationAdminMobileV8168Plugin()'));
});

test('metadata pins the Organisation view to the core simulator integration', () => {
  assert.equal(CALLORIA_ORGANIZATION_ADMIN_MOBILE_V8168.version, '8.16.8');
  assert.equal(CALLORIA_ORGANIZATION_ADMIN_MOBILE_V8168.requiredAfter, 'calloria-core-simulator-mobile-v8167');
  assert.equal(CALLORIA_ORGANIZATION_ADMIN_MOBILE_V8168.entry, 'index.html');
});

test('accepts the current page, local/cloud renderers and organisation styles', () => {
  const root = sandbox();
  try { assert.doesNotThrow(() => calloriaOrganizationAdminMobileV8168Plugin().configResolved(resolvedConfig(root))); }
  finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('rejects missing or duplicated core plugin registration', () => {
  const root = sandbox();
  try {
    assert.throws(() => calloriaOrganizationAdminMobileV8168Plugin().configResolved(resolvedConfig(root, undefined, [])), /calloria-core-simulator-mobile-v8167 exactly once/);
    assert.throws(() => calloriaOrganizationAdminMobileV8168Plugin().configResolved(resolvedConfig(root, undefined, [{ name: 'calloria-core-simulator-mobile-v8167' }, { name: 'calloria-core-simulator-mobile-v8167' }])), /found 2/);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('rejects incorrect plugin ordering', () => {
  const root = sandbox();
  try {
    const plugin = calloriaOrganizationAdminMobileV8168Plugin();
    assert.throws(() => plugin.configResolved({ ...resolvedConfig(root, plugin), plugins: [plugin, { name: 'calloria-core-simulator-mobile-v8167' }] }), /Must run after/);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('rejects non-root Vite base because CSS is emitted at public root', () => {
  const root = sandbox();
  try {
    const config = resolvedConfig(root); config.base = '/calloria/';
    assert.throws(() => calloriaOrganizationAdminMobileV8168Plugin().configResolved(config), /base '\/'/);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('rejects when main HTML does not expose the organisation navigation and view root', () => {
  const root = sandbox();
  try {
    fs.writeFileSync(path.join(root, 'index.html'), html.replace('data-view="organization"', 'data-view="overview"'));
    assert.throws(() => calloriaOrganizationAdminMobileV8168Plugin().configResolved(resolvedConfig(root)), /data-view="organization"/);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('rejects if the actual local/cloud organization renderer contracts disappear', () => {
  const root = sandbox();
  try {
    fs.writeFileSync(path.join(root, 'js/main.js'), main.replace('class="org-role-table"', 'class="other-table"'));
    assert.throws(
      () => calloriaOrganizationAdminMobileV8168Plugin().configResolved(resolvedConfig(root)),
      /no longer contains required class token: org-role-table/
    );
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('rejects if the expected legacy organisation table layout changes unexpectedly', () => {
  const root = sandbox();
  try {
    fs.writeFileSync(path.join(root, 'styles.css'), '.org-grid{.org-member-list{.org-policy-grid{.org-audit-row{');
    assert.throws(() => calloriaOrganizationAdminMobileV8168Plugin().configResolved(resolvedConfig(root)), /org-role-table\{min-width:570px\}/);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('rejects missing mobile CSS asset', () => {
  const root = sandbox();
  try {
    fs.unlinkSync(path.join(root, 'public', CALLORIA_ORGANIZATION_ADMIN_MOBILE_V8168.cssFile));
    assert.throws(() => calloriaOrganizationAdminMobileV8168Plugin().configResolved(resolvedConfig(root)), /mobile stylesheet is missing/);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('injects mobile CSS exactly once into index.html only', () => {
  const plugin = calloriaOrganizationAdminMobileV8168Plugin();
  const hook = plugin.transformIndexHtml.handler;
  const first = hook(html, { filename: '/repo/index.html' });
  assert.equal(first.tags.length, 1);
  assert.equal(first.tags[0].attrs.href, '/calloria-organization-admin-mobile-v8168.css');
  const second = hook(`${html}<link data-calloria-organization-admin-mobile-v8168="css">`, { filename: '/repo/index.html' });
  assert.equal(second.tags.length, 0);
  const other = hook(html, { filename: '/repo/agent-desk.html' });
  assert.equal(other.tags.length, 0);
});
