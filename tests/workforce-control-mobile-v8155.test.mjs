import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { calloriaWorkforceControlMobileV8155Plugin, CALLORIA_WORKFORCE_CONTROL_MOBILE_V8155 } from '../build/calloria-workforce-control-mobile-v8155.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const configNames = [
  'calloria-production-integration-gate-v8','calloria-mobile-first-rebuild-v814','calloria-assessment-mobile-v8144',
  'calloria-agent-desk-mobile-v8150','calloria-agent-desk-mobile-v8151','calloria-case-crm-mobile-v8152',
  'calloria-knowledge-operations-mobile-v8154','calloria-workforce-control-mobile-v8155'
];
function createProject() {
  const project = fs.mkdtempSync(path.join(os.tmpdir(), 'calloria-wfm-v8155-'));
  fs.mkdirSync(path.join(project,'styles'),{recursive:true});
  fs.mkdirSync(path.join(project,'js'),{recursive:true});
  fs.mkdirSync(path.join(project,'public'),{recursive:true});
  fs.copyFileSync(path.join(__dirname,'fixtures','workforce-control-v8155.html'),path.join(project,'workforce.html'));
  fs.copyFileSync(path.join(root,'public',CALLORIA_WORKFORCE_CONTROL_MOBILE_V8155.cssFile),path.join(project,'public',CALLORIA_WORKFORCE_CONTROL_MOBILE_V8155.cssFile));
  fs.copyFileSync(path.join(root,'public',CALLORIA_WORKFORCE_CONTROL_MOBILE_V8155.runtimeFile),path.join(project,'public',CALLORIA_WORKFORCE_CONTROL_MOBILE_V8155.runtimeFile));
  fs.writeFileSync(path.join(project,'styles','workforce.css'),'/* original workforce stylesheet present */');
  fs.writeFileSync(path.join(project,'js','wfm-workbench.js'),
    "function renderTeam() { const values = []; values.forEach((value, index) => {}); body.append(row); } api('clock_in'); api('clock_out'); api('change_activity');");
  return project;
}
function config(overrides = {}) {
  const project = createProject();
  return { root:project, base:'/', publicDir:'public', build:{rollupOptions:{input:{workforce:path.join(project,'workforce.html')}}}, plugins:configNames.map(name=>({name})), __project:project, ...overrides };
}
function invokeConfigResolved(plugin, cfg) { plugin.configResolved(cfg); }

test('v8.15.5 plugin publishes the expected page and asset contract', () => {
  assert.equal(CALLORIA_WORKFORCE_CONTROL_MOBILE_V8155.version, '8.15.5');
  assert.equal(CALLORIA_WORKFORCE_CONTROL_MOBILE_V8155.entry, 'workforce.html');
  assert.equal(CALLORIA_WORKFORCE_CONTROL_MOBILE_V8155.cssFile, 'calloria-workforce-control-mobile-v8155.css');
  assert.equal(CALLORIA_WORKFORCE_CONTROL_MOBILE_V8155.runtimeFile, 'calloria-workforce-control-mobile-v8155.js');
});

test('Vite integration config has unique plugins in required order', () => {
  const plugin = calloriaWorkforceControlMobileV8155Plugin();
  const cfg = config();
  try { assert.doesNotThrow(() => invokeConfigResolved(plugin, cfg)); } finally { fs.rmSync(cfg.root,{recursive:true,force:true}); }
});

test('plugin rejects an incorrect plugin order', () => {
  const plugin = calloriaWorkforceControlMobileV8155Plugin();
  const cfg = config({plugins:configNames.slice().reverse().map(name=>({name}))});
  try { assert.throws(() => invokeConfigResolved(plugin, cfg), /Required order/); } finally { fs.rmSync(cfg.root,{recursive:true,force:true}); }
});

test('plugin rejects duplicate integration plugin registration', () => {
  const plugin = calloriaWorkforceControlMobileV8155Plugin();
  const cfg = config({plugins:[...configNames.map(name=>({name})),{name:configNames[0]}]});
  try { assert.throws(() => invokeConfigResolved(plugin, cfg), /exactly once/); } finally { fs.rmSync(cfg.root,{recursive:true,force:true}); }
});

test('plugin requires public-root URLs', () => {
  const plugin = calloriaWorkforceControlMobileV8155Plugin();
  assert.throws(() => invokeConfigResolved(plugin, config({base:'/calloria/'})), /base '\/'/);
});

test('plugin requires the workforce HTML Rollup entry', () => {
  const plugin = calloriaWorkforceControlMobileV8155Plugin();
  const cfg = config(); cfg.build.rollupOptions.input.workforce = path.join(cfg.root,'performance.html');
  try { assert.throws(() => invokeConfigResolved(plugin, cfg), /must point to workforce.html/); } finally { fs.rmSync(cfg.root,{recursive:true,force:true}); }
});

test('page-scoped transform injects one CSS and one runtime asset', () => {
  const plugin = calloriaWorkforceControlMobileV8155Plugin();
  const result = plugin.transformIndexHtml.handler('<html><head></head><body></body></html>', {filename:path.join(root,'workforce.html')});
  assert.equal(result.tags.length, 2);
  assert.deepEqual(result.tags.map(tag=>tag.tag), ['link','script']);
  assert.equal(result.tags[0].attrs.href, '/calloria-workforce-control-mobile-v8155.css');
  assert.equal(result.tags[1].attrs.src, '/calloria-workforce-control-mobile-v8155.js');
});

test('page-scoped transform does not touch other HTML entries', () => {
  const plugin = calloriaWorkforceControlMobileV8155Plugin();
  const html = '<html><head></head><body></body></html>';
  const result = plugin.transformIndexHtml.handler(html, {filename:path.join(root,'agent-desk.html')});
  assert.equal(result.tags.length, 0);
  assert.equal(result.html, html);
});

test('transform is idempotent when the marker attributes already exist', () => {
  const plugin = calloriaWorkforceControlMobileV8155Plugin();
  const html = '<html data-calloria-workforce-control-mobile-v8155="css"><body data-calloria-workforce-control-mobile-v8155="runtime"></body></html>';
  const result = plugin.transformIndexHtml.handler(html, {filename:path.join(root,'workforce.html')});
  assert.equal(result.tags.length, 0);
});

test('workforce plugin validates dynamic six-column roster rendering and protected activity actions', () => {
  const plugin = calloriaWorkforceControlMobileV8155Plugin();
  const cfg = config();
  try { assert.doesNotThrow(() => invokeConfigResolved(plugin, cfg)); } finally { fs.rmSync(cfg.root,{recursive:true,force:true}); }
});

test('CSS and runtime are present and runtime avoids replacing workbench handlers', () => {
  const css = fs.readFileSync(path.join(root,'public',CALLORIA_WORKFORCE_CONTROL_MOBILE_V8155.cssFile),'utf8');
  const runtime = fs.readFileSync(path.join(root,'public',CALLORIA_WORKFORCE_CONTROL_MOBILE_V8155.runtimeFile),'utf8');
  assert.match(css, /\.wfm-roster-table tbody tr\[data-roster-card="true"\]/);
  assert.match(css, /\.wfm-mobile-menu-toggle/);
  assert.match(runtime, /MutationObserver/);
  assert.match(runtime, /aria-expanded/);
  assert.doesNotMatch(runtime, /fetch\(|supabase|clock_in|clock_out/);
});


test('root Vite config registers Workforce after Knowledge Operations and retains the case build-gate fix', () => {
  const vite = fs.readFileSync(path.join(root,'vite.config.js'),'utf8');
  const fixedCasePlugin = fs.readFileSync(path.join(root,'build','calloria-case-crm-mobile-v8152.mjs'),'utf8');
  assert.match(vite, /calloriaKnowledgeOperationsMobileV8154Plugin\(\),[\s\S]*calloriaWorkforceControlMobileV8155Plugin\(\)/);
  assert.match(fixedCasePlugin, /js\/case-desk-workbench\.js/);
  assert.match(fixedCasePlugin, /drawDetail\(\)/);
});
