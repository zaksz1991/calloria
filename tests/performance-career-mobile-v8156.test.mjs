import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  calloriaPerformanceCareerMobileV8156Plugin,
  CALLORIA_PERFORMANCE_CAREER_MOBILE_V8156
} from '../build/calloria-performance-career-mobile-v8156.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, '..');
const fixtureRoot = path.join(here, 'fixtures', 'plugin-project');
const requiredNames = [
  'calloria-production-integration-gate-v8','calloria-mobile-first-rebuild-v814',
  'calloria-assessment-mobile-v8144','calloria-agent-desk-mobile-v8150',
  'calloria-agent-desk-mobile-v8151','calloria-case-crm-mobile-v8152',
  'calloria-knowledge-operations-mobile-v8154','calloria-workforce-control-mobile-v8155',
  'calloria-performance-career-mobile-v8156'
];
function mockConfig(root = fixtureRoot, names = requiredNames) {
  return {
    base:'/', root, publicDir:'public',
    plugins:names.map(name => ({name})),
    build:{rollupOptions:{input:{performance:'performance.html'}}}
  };
}

test('release metadata points only at performance.html', () => {
  assert.equal(CALLORIA_PERFORMANCE_CAREER_MOBILE_V8156.version, '8.15.6');
  assert.equal(CALLORIA_PERFORMANCE_CAREER_MOBILE_V8156.entry, 'performance.html');
});

test('Vite config preserves the v8.15.5 workforce chain and registers v8.15.6 after it', () => {
  const config = fs.readFileSync(path.join(repoRoot,'vite.config.js'),'utf8');
  assert.match(config,/calloriaPerformanceCareerMobileV8156Plugin/);
  assert.ok(config.indexOf('calloriaWorkforceControlMobileV8155Plugin()') < config.indexOf('calloriaPerformanceCareerMobileV8156Plugin()'));
  assert.match(config,/performance:\s*resolve\(process\.cwd\(\),\s*'performance\.html'\)/);
});

test('plugin config gate accepts source files and assets with current workflow contracts', () => {
  const plugin = calloriaPerformanceCareerMobileV8156Plugin();
  assert.doesNotThrow(() => plugin.configResolved(mockConfig()));
});

test('plugin rejects a duplicate or missing earlier integration plugin', () => {
  const plugin = calloriaPerformanceCareerMobileV8156Plugin();
  const missing = requiredNames.filter(name => name !== 'calloria-case-crm-mobile-v8152');
  assert.throws(() => plugin.configResolved(mockConfig(repoRoot,missing)),/Expected calloria-case-crm-mobile-v8152 exactly once/);
  const duplicate = [...requiredNames,'calloria-performance-career-mobile-v8156'];
  assert.throws(() => plugin.configResolved(mockConfig(repoRoot,duplicate)),/Expected calloria-performance-career-mobile-v8156 exactly once/);
});

test('plugin rejects incorrect ordering', () => {
  const plugin = calloriaPerformanceCareerMobileV8156Plugin();
  const reversed = [...requiredNames];
  [reversed[7],reversed[8]]=[reversed[8],reversed[7]];
  assert.throws(() => plugin.configResolved(mockConfig(repoRoot,reversed)),/Required order/);
});

test('plugin rejects a non-root asset base', () => {
  const plugin = calloriaPerformanceCareerMobileV8156Plugin();
  assert.throws(() => plugin.configResolved({...mockConfig(),base:'./'}),/base '\/'/);
});

test('plugin rejects missing performance route markup', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(),'calloria-perf-gate-'));
  try {
    fs.mkdirSync(path.join(root,'styles')); fs.mkdirSync(path.join(root,'js')); fs.mkdirSync(path.join(root,'public'));
    fs.writeFileSync(path.join(root,'performance.html'),'<html><body><nav></nav></body></html>');
    fs.writeFileSync(path.join(root,'styles/performance.css'),''); fs.writeFileSync(path.join(root,'js/performance-workbench.js'),'');
    fs.writeFileSync(path.join(root,'public',CALLORIA_PERFORMANCE_CAREER_MOBILE_V8156.cssFile),'');
    fs.writeFileSync(path.join(root,'public',CALLORIA_PERFORMANCE_CAREER_MOBILE_V8156.runtimeFile),'');
    assert.throws(() => calloriaPerformanceCareerMobileV8156Plugin().configResolved(mockConfig(root)),/missing required markup/);
  } finally { fs.rmSync(root,{recursive:true,force:true}); }
});

test('plugin injects CSS and runtime only into performance.html and is idempotent', () => {
  const handler = calloriaPerformanceCareerMobileV8156Plugin().transformIndexHtml.handler;
  const original = '<html><head></head><body></body></html>';
  const page = handler(original,{filename:'/repo/performance.html'});
  assert.equal(page.tags.length,2);
  assert.equal(page.tags[0].attrs.href,'/calloria-performance-career-mobile-v8156.css');
  assert.equal(page.tags[1].attrs.src,'/calloria-performance-career-mobile-v8156.js');
  const again = handler(original.replace('</head>','<link data-calloria-performance-career-mobile-v8156="css"></head>').replace('</body>','<script data-calloria-performance-career-mobile-v8156="runtime"></script></body>'),{filename:'/repo/performance.html'});
  assert.equal(again.tags.length,0);
  assert.equal(handler(original,{filename:'/repo/agent-desk.html'}).tags.length,0);
});

test('mobile layer does not replace performance workbench source or API handlers', () => {
  const source = fs.readFileSync(path.join(fixtureRoot,'js/performance-workbench.js'),'utf8');
  for (const marker of ["api('my_dashboard')","api('team_snapshot'","api('save_qa_review'","api('save_scorecard'","api('review_scorecard'","api('add_coaching'","api('start_exam'"]) {
    assert.ok(source.includes(marker),`missing original workflow contract ${marker}`);
  }
});
