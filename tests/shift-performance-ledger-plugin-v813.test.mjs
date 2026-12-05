import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  __shiftPerformanceLedgerPluginV813Test as pluginTest
} from '../build/calloria-shift-performance-ledger-v813.mjs';

const fixture = [
  pluginTest.OUTBOUND_CASE_ANCHOR,
  pluginTest.DIGITAL_CASE_ANCHOR,
  pluginTest.SHIFT_END_ANCHOR
].join('\n');

function runTransform(source = fixture) {
  return pluginTest.transformMain({ error(message) { throw new Error(message); } }, source);
}

test('Vite bridge statically imports the ledger UI before main application code', () => {
  const transformed = runTransform().code;
  assert.match(transformed, new RegExp(pluginTest.MAIN_MARKER));
  assert.equal(transformed.split(pluginTest.LEDGER_IMPORT).length - 1, 1);
  assert.ok(transformed.indexOf(pluginTest.LEDGER_IMPORT) < transformed.indexOf(pluginTest.OUTBOUND_CASE_ANCHOR));
});

test('Vite bridge adds outbound, digital and shift-close evidence events exactly once', () => {
  const transformed = runTransform().code;
  assert.equal((transformed.match(/calloria:game-outbound-case-saved/g) || []).length, 1);
  assert.equal((transformed.match(/calloria:game-digital-case-saved/g) || []).length, 1);
  assert.equal((transformed.match(/calloria:game-shift-ended/g) || []).length, 1);
});

test('Vite bridge is idempotent and fails closed if a source anchor changes', () => {
  const transformed = runTransform().code;
  assert.equal(runTransform(transformed), null);
  assert.throws(() => runTransform(fixture.replace(pluginTest.SHIFT_END_ANCHOR, '')), /expected exactly one shift close event anchor/);
});

test('HTML transform never adds a standalone raw ledger asset reference', () => {
  const html = '<html><head></head><body><main></main></body></html>';
  assert.equal(pluginTest.transformIndexHtml(html, { path: '/index.html' }), html);
  assert.equal(pluginTest.transformIndexHtml(html, { path: '/agent-desk.html' }), html);
});

test('the Vite configuration registers the ledger after portability and before the integration gate', () => {
  const source = fs.readFileSync(new URL('../vite.config.js', import.meta.url), 'utf8');
  const importPath = "from './build/calloria-shift-performance-ledger-v813.mjs'";
  assert.ok(source.includes(importPath));
  const portability = source.indexOf('calloriaWorkforceCloudRecoveryPortabilityPluginV809()');
  const ledger = source.indexOf('calloriaShiftPerformanceLedgerPluginV813()');
  const gate = source.indexOf('calloriaProductionIntegrationGatePluginV8()');
  assert.ok(portability >= 0 && ledger > portability && gate > ledger);
  assert.equal((source.match(/calloriaShiftPerformanceLedgerPluginV813\(\)/g) || []).length, 1);
});
