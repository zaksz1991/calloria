import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  calloriaKnowledgeOperationsMobileV8154Plugin,
  CALLORIA_KNOWLEDGE_OPERATIONS_MOBILE_V8154
} from '../build/calloria-knowledge-operations-mobile-v8154.mjs';

const root = path.resolve(import.meta.dirname, '..');
const pluginNames = [
  'calloria-production-integration-gate-v8',
  'calloria-mobile-first-rebuild-v814',
  'calloria-assessment-mobile-v8144',
  'calloria-agent-desk-mobile-v8150',
  'calloria-agent-desk-mobile-v8151',
  'calloria-case-crm-mobile-v8152',
  'calloria-knowledge-operations-mobile-v8154'
];

function fixtureConfig(names = pluginNames) {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'calloria-v8154-'));
  fs.mkdirSync(path.join(temp, 'public'), { recursive: true });
  fs.mkdirSync(path.join(temp, 'styles'), { recursive: true });
  fs.mkdirSync(path.join(temp, 'js'), { recursive: true });
  fs.writeFileSync(path.join(temp, 'knowledge-operations.html'), `<!doctype html><header class="ko-topbar"><nav aria-label="Staff navigation"></nav></header><main><div class="ko-layout"><aside class="ko-panel ko-record-panel"><div id="ko-record-list"></div></aside><section class="ko-panel ko-editor-panel"><form id="ko-record-form"><div id="ko-record-actions"></div></form></section></div><form id="ko-announcement-form"></form></main>`);
  fs.writeFileSync(path.join(temp, 'styles/knowledge-operations.css'), '/* existing source */');
  fs.writeFileSync(path.join(temp, 'js/knowledge-operations-workbench.js'), '/* actual data workflow remains separate */');
  fs.copyFileSync(path.join(root, 'public', CALLORIA_KNOWLEDGE_OPERATIONS_MOBILE_V8154.cssFile), path.join(temp, 'public', CALLORIA_KNOWLEDGE_OPERATIONS_MOBILE_V8154.cssFile));
  fs.copyFileSync(path.join(root, 'public', CALLORIA_KNOWLEDGE_OPERATIONS_MOBILE_V8154.runtimeFile), path.join(temp, 'public', CALLORIA_KNOWLEDGE_OPERATIONS_MOBILE_V8154.runtimeFile));
  return {
    temp,
    config: {
      plugins: names.map(name => ({ name })),
      base: '/', root: temp, publicDir: 'public',
      build: { rollupOptions: { input: { knowledgeOperations: path.join(temp, 'knowledge-operations.html') } } }
    }
  };
}

test('v8.15.4 metadata scopes the feature to Knowledge Operations', () => {
  assert.equal(CALLORIA_KNOWLEDGE_OPERATIONS_MOBILE_V8154.version, '8.15.4');
  assert.equal(CALLORIA_KNOWLEDGE_OPERATIONS_MOBILE_V8154.entry, 'knowledge-operations.html');
});

test('the corrected v8.15.3 Case Desk gate checks dynamic markup in its renderer, not the HTML shell', () => {
  const source = fs.readFileSync(path.join(root, 'build/calloria-case-crm-mobile-v8152.mjs'), 'utf8');
  assert.match(source, /renderedMarkup/);
  assert.match(source, /script\.includes\(marker\)/);
  assert.doesNotMatch(source, /markup: \[[^\]]*case-editor/);
});

test('plugin validates exact entry, source files, required static anchors, assets and order', () => {
  const { temp, config } = fixtureConfig();
  try { assert.doesNotThrow(() => calloriaKnowledgeOperationsMobileV8154Plugin().configResolved(config)); }
  finally { fs.rmSync(temp, { recursive: true, force: true }); }
});

test('plugin rejects missing or duplicated predecessor registration', () => {
  const a = fixtureConfig(pluginNames.slice(0, -1));
  try { assert.throws(() => calloriaKnowledgeOperationsMobileV8154Plugin().configResolved(a.config), /Expected calloria-knowledge-operations-mobile-v8154 exactly once/); }
  finally { fs.rmSync(a.temp, { recursive: true, force: true }); }
  const b = fixtureConfig([...pluginNames, pluginNames.at(-1)]);
  try { assert.throws(() => calloriaKnowledgeOperationsMobileV8154Plugin().configResolved(b.config), /Expected calloria-knowledge-operations-mobile-v8154 exactly once/); }
  finally { fs.rmSync(b.temp, { recursive: true, force: true }); }
});

test('plugin rejects incorrect registration order', () => {
  const { temp, config } = fixtureConfig([...pluginNames].reverse());
  try { assert.throws(() => calloriaKnowledgeOperationsMobileV8154Plugin().configResolved(config), /Required registration order/); }
  finally { fs.rmSync(temp, { recursive: true, force: true }); }
});

test('plugin rejects a non-root base path', () => {
  const { temp, config } = fixtureConfig(); config.base = '/calloria/';
  try { assert.throws(() => calloriaKnowledgeOperationsMobileV8154Plugin().configResolved(config), /Vite base/); }
  finally { fs.rmSync(temp, { recursive: true, force: true }); }
});

test('plugin rejects a missing static knowledge editor anchor but does not expect dynamic records in shell', () => {
  const { temp, config } = fixtureConfig();
  try {
    fs.writeFileSync(path.join(temp, 'knowledge-operations.html'), '<html><header class="ko-topbar"><nav aria-label="Staff navigation"></nav></header></html>');
    assert.throws(() => calloriaKnowledgeOperationsMobileV8154Plugin().configResolved(config), /missing required markup/);
  } finally { fs.rmSync(temp, { recursive: true, force: true }); }
});

test('plugin rejects missing existing workbench source and mobile assets', () => {
  const a = fixtureConfig();
  try {
    fs.unlinkSync(path.join(a.temp, 'js/knowledge-operations-workbench.js'));
    assert.throws(() => calloriaKnowledgeOperationsMobileV8154Plugin().configResolved(a.config), /knowledge-operations-workbench\.js/);
  } finally { fs.rmSync(a.temp, { recursive: true, force: true }); }
  const b = fixtureConfig();
  try {
    fs.unlinkSync(path.join(b.temp, 'public', CALLORIA_KNOWLEDGE_OPERATIONS_MOBILE_V8154.runtimeFile));
    assert.throws(() => calloriaKnowledgeOperationsMobileV8154Plugin().configResolved(b.config), /Required mobile asset is missing/);
  } finally { fs.rmSync(b.temp, { recursive: true, force: true }); }
});

test('HTML transform injects only into knowledge-operations.html', () => {
  const transform = calloriaKnowledgeOperationsMobileV8154Plugin().transformIndexHtml.handler;
  const result = transform('<html><head></head><body></body></html>', { filename: '/repo/knowledge-operations.html' });
  assert.equal(result.tags.length, 2);
  assert.equal(result.tags[0].attrs.href, '/calloria-knowledge-operations-mobile-v8154.css');
  assert.equal(result.tags[1].attrs.src, '/calloria-knowledge-operations-mobile-v8154.js');
  assert.equal(transform('<html></html>', { filename: '/repo/operations-intelligence.html' }).tags.length, 0);
  assert.equal(transform('<html></html>', { filename: '/repo/agent-desk.html' }).tags.length, 0);
});

test('HTML transform is idempotent', () => {
  const transform = calloriaKnowledgeOperationsMobileV8154Plugin().transformIndexHtml.handler;
  const marker = CALLORIA_KNOWLEDGE_OPERATIONS_MOBILE_V8154.marker;
  const html = `<html><head><link ${marker}="css"></head><body><script ${marker}="runtime"></script></body></html>`;
  assert.equal(transform(html, { filename: '/repo/knowledge-operations.html' }).tags.length, 0);
});

test('runtime provides accessible list/editor navigation and does not touch data or auth', () => {
  const runtime = fs.readFileSync(path.join(root, 'public', CALLORIA_KNOWLEDGE_OPERATIONS_MOBILE_V8154.runtimeFile), 'utf8');
  assert.match(runtime, /aria-expanded/);
  assert.match(runtime, /aria-controls/);
  assert.match(runtime, /Escape/);
  assert.match(runtime, /Back to knowledge records/);
  assert.match(runtime, /ko-mobile-editor-active/);
  assert.doesNotMatch(runtime, /fetch\(|supabase|localStorage|sessionStorage|signInWithPassword/);
});

test('CSS defines phone/tablet, small-phone, safe-area, landscape and reduced-motion behavior', () => {
  const css = fs.readFileSync(path.join(root, 'public', CALLORIA_KNOWLEDGE_OPERATIONS_MOBILE_V8154.cssFile), 'utf8');
  assert.match(css, /max-width: 760px/);
  assert.match(css, /max-width: 380px/);
  assert.match(css, /safe-area-inset-bottom/);
  assert.match(css, /orientation: landscape/);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /font-size: 16px/);
  assert.match(css, /ko-mobile-editor-active \.ko-record-panel/);
});

test('updated Vite config registers v8.15.4 exactly after Case/CRM', () => {
  const vite = fs.readFileSync(path.join(root, 'vite.config.js'), 'utf8');
  assert.match(vite, /calloriaKnowledgeOperationsMobileV8154Plugin/);
  assert.ok(vite.indexOf('calloriaCaseCrmMobileV8152Plugin()') < vite.indexOf('calloriaKnowledgeOperationsMobileV8154Plugin()'));
});
