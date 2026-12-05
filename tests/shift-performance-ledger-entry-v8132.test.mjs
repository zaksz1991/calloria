import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  __shiftPerformanceLedgerPluginV813Test as pluginTest
} from '../build/calloria-shift-performance-ledger-v813.mjs';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const mainSource = fs.readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');

test('index no longer contains the raw public-path ledger module reference', () => {
  assert.doesNotMatch(html, /src=["']\/js\/shift-performance-ledger-v813\.mjs["']/);
  assert.doesNotMatch(html, /CALLORIA_SHIFT_PERFORMANCE_LEDGER_ENTRY_V813/);
});

test('ledger source and engine are present at the relative import target', () => {
  assert.ok(fs.existsSync(new URL('../js/shift-performance-ledger-v813.mjs', import.meta.url)));
  assert.ok(fs.existsSync(new URL('../js/shift-performance-ledger-engine-v813.js', import.meta.url)));
});

test('main transform makes the ledger a dependency of the actual Vite main entry', () => {
  const transformed = pluginTest.transformMain({ error(message) { throw new Error(message); } }, mainSource);
  assert.ok(transformed, 'untransformed application source should receive the v8.13.2 bridge');
  assert.equal(transformed.code.split(pluginTest.LEDGER_IMPORT).length - 1, 1);
  assert.match(transformed.code, /__CALLORIA_SHIFT_PERFORMANCE_LEDGER_BRIDGE_V813__/);
});
