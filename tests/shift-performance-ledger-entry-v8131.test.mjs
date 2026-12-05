import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  __shiftPerformanceLedgerPluginV813Test as pluginTest
} from '../build/calloria-shift-performance-ledger-v813.mjs';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const marker = 'CALLORIA_SHIFT_PERFORMANCE_LEDGER_ENTRY_V813';
const ledgerTag = '<script type="module" src="/js/shift-performance-ledger-v813.mjs" data-marker="CALLORIA_SHIFT_PERFORMANCE_LEDGER_ENTRY_V813"></script>';

test('shift ledger is a source HTML module entry so Vite bundles it into dist', () => {
  assert.equal(html.split(marker).length - 1, 1, 'ledger entry marker must appear exactly once');
  assert.equal(html.split(ledgerTag).length - 1, 1, 'one exact ledger module script must be declared');
  const ledgerPosition = html.indexOf(ledgerTag);
  const mainPosition = html.indexOf('<script type="module" src="/js/main.js"></script>');
  assert.ok(ledgerPosition >= 0, 'ledger module entry must exist in index.html');
  assert.ok(mainPosition > ledgerPosition, 'ledger listeners must load before the main application module');
  assert.ok(fs.existsSync(new URL('../js/shift-performance-ledger-v813.mjs', import.meta.url)), 'ledger module source must exist');
});

test('late HTML transform recognizes the source marker and does not inject a second raw asset reference', () => {
  const result = pluginTest.transformIndexHtml(html, { path: '/index.html' });
  assert.equal(result, html, 'the post transform must leave the Vite-visible source entry unchanged');
  assert.equal(result.split(marker).length - 1, 1, 'the ledger entry must not be duplicated');
});
