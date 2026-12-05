import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { calloriaAssessmentMobileV8144Plugin } from '../build/calloria-assessment-mobile-v8144.mjs';

const root = path.resolve(import.meta.dirname || path.dirname(new URL(import.meta.url).pathname), '..');
const read = relative => fs.readFileSync(path.join(root, relative), 'utf8');

function fixtureConfig() {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'calloria-assessment-v8144-'));
  fs.mkdirSync(path.join(temp, 'public'), { recursive: true });
  fs.writeFileSync(path.join(temp, 'index.html'), '<!doctype html><html><head></head><body></body></html>');
  fs.writeFileSync(path.join(temp, 'public', 'calloria-assessment-mobile-v8144.css'), '/* fixture */');
  const gate = { name: 'calloria-production-integration-gate-v8' };
  const sharedMobile = { name: 'calloria-mobile-first-rebuild-v814' };
  const assessmentMobile = calloriaAssessmentMobileV8144Plugin();
  const config = {
    root: temp,
    base: '/',
    publicDir: 'public',
    build: { rollupOptions: { input: { main: path.join(temp, 'index.html') } } },
    plugins: [gate, sharedMobile, assessmentMobile]
  };
  return { temp, config, plugin: assessmentMobile };
}

test('Vite registers assessment mobile after the integration gate and shared mobile layer', () => {
  const config = read('vite.config.js');
  assert.match(config, /calloriaAssessmentMobileV8144Plugin/);
  assert.ok(config.indexOf('calloriaProductionIntegrationGatePluginV8()') < config.indexOf('calloriaMobileFirstRebuildPluginV814()'));
  assert.ok(config.indexOf('calloriaMobileFirstRebuildPluginV814()') < config.indexOf('calloriaAssessmentMobileV8144Plugin()'));
  assert.equal((config.match(/calloriaAssessmentMobileV8144Plugin\(\)/g) || []).length, 1);
});

test('plugin validates exact ordering, root asset and simulator entry', () => {
  const { temp, config, plugin } = fixtureConfig();
  try { assert.doesNotThrow(() => plugin.configResolved(config)); }
  finally { fs.rmSync(temp, { recursive: true, force: true }); }
});

test('plugin rejects a missing assessment stylesheet before Vite build proceeds', () => {
  const { temp, config, plugin } = fixtureConfig();
  try {
    fs.unlinkSync(path.join(temp, 'public', 'calloria-assessment-mobile-v8144.css'));
    assert.throws(() => plugin.configResolved(config), /Required stylesheet is missing/);
  } finally { fs.rmSync(temp, { recursive: true, force: true }); }
});

test('plugin injects the stylesheet into index.html only', () => {
  const plugin = calloriaAssessmentMobileV8144Plugin();
  const html = '<!doctype html><html><head></head><body><main id="viewRoot"></main></body></html>';
  const main = plugin.transformIndexHtml.handler(html, { filename: '/repo/index.html' });
  assert.equal(main.tags.length, 1);
  assert.equal(main.tags[0].attrs.href, '/calloria-assessment-mobile-v8144.css');
  const other = plugin.transformIndexHtml.handler(html, { filename: '/repo/agent-desk.html' });
  assert.equal(other.tags.length, 0);
});

test('stylesheet injection is idempotent', () => {
  const plugin = calloriaAssessmentMobileV8144Plugin();
  const html = '<html><head><link rel="stylesheet" data-calloria-assessment-mobile-v8144="css" href="/calloria-assessment-mobile-v8144.css"></head><body></body></html>';
  const result = plugin.transformIndexHtml.handler(html, { filename: '/repo/index.html' });
  assert.equal(result.tags.length, 0);
});

test('assessment layout targets actual renderer classes and suppresses the 3D floor/sidebar while testing', () => {
  const css = read('public/calloria-assessment-mobile-v8144.css');
  for (const selector of [
    'body.calloria-assessment-mode .world-panel',
    'body.calloria-assessment-mode .sidebar',
    'body.calloria-assessment-mode .assessment-card',
    'body.calloria-assessment-mode .assessment-progress-panel',
    'body.calloria-assessment-mode .question-title',
    'body.calloria-assessment-mode .answer-option',
    'body.calloria-assessment-mode .assessment-footer',
    'body.calloria-assessment-mode .assessment-review-sections',
    'body.calloria-assessment-mode .welcome-card'
  ]) assert.ok(css.includes(selector), `Missing exact renderer selector: ${selector}`);
  assert.match(css, /min-height:\s*54px/);
  assert.match(css, /min-height:\s*68px/);
  assert.match(css, /min-height:\s*54px !important/);
  assert.match(css, /env\(safe-area-inset-bottom/);
});

test('the integration preserves assessment stages, answers and recruitment scoring logic', () => {
  const config = read('vite.config.js');
  const plugin = read('build/calloria-assessment-mobile-v8144.mjs');
  assert.match(config, /calloriaAssessmentMobileV8144Plugin\(\)/);
  assert.doesNotMatch(plugin, /assessmentAnswers|practicalAnswers|assessmentScore|practicalScore|localStorage|score/);
  assert.match(plugin, /index\.html/);
  assert.match(plugin, /transformIndexHtml/);
});
