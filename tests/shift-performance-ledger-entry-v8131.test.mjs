import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { calloriaShiftPerformanceLedgerPluginV813, __shiftPerformanceLedgerPluginV813Test as api } from '../build/calloria-shift-performance-ledger-v813.mjs';
const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const main = fs.readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');

test('ledger module is bundled through a static main.js import rather than a raw HTML script', () => {
  assert.ok(fs.existsSync(new URL('../js/shift-performance-ledger-v813.mjs', import.meta.url)));
  const transformed = api.transformMain({ error(message) { throw new Error(message); } }, main);
  assert.match(transformed.code, new RegExp(api.MAIN_MARKER));
  assert.equal(transformed.code.split(api.LEDGER_IMPORT).length - 1, 1);
  assert.doesNotMatch(html, /CALLORIA_SHIFT_PERFORMANCE_LEDGER_ENTRY_V813/);
  assert.doesNotMatch(html, /<script[^>]+src=["']\/js\/shift-performance-ledger-v813\.mjs/);
});

test('ledger HTML transform is intentionally identity to keep assets in the Vite graph', () => {
  assert.equal(calloriaShiftPerformanceLedgerPluginV813().transformIndexHtml(html), html);
});

test('ledger bridge still emits outbound, digital and shift-close evidence events', () => {
  const transformed = api.transformMain({ error(message) { throw new Error(message); } }, main).code;
  assert.match(transformed, /calloria:game-outbound-case-saved/);
  assert.match(transformed, /calloria:game-digital-case-saved/);
  assert.match(transformed, /calloria:game-shift-ended/);
});
