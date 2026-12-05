import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { calloriaMobileFirstRebuildPluginV814 } from '../build/calloria-mobile-first-rebuild-v814.mjs';

const css = await readFile(new URL('../public/calloria-mobile-first-v814.css', import.meta.url), 'utf8');
const runtime = await readFile(new URL('../public/calloria-mobile-first-v814.js', import.meta.url), 'utf8');

test('mobile plugin injects stylesheet and runtime on independent HTML entries', () => {
  const plugin = calloriaMobileFirstRebuildPluginV814();
  const result = plugin.transformIndexHtml.handler('<!doctype html><html><head></head><body><main></main></body></html>');
  assert.equal(result.tags.length, 2);
  assert.equal(result.tags[0].attrs.href, '/calloria-mobile-first-v814.css');
  assert.equal(result.tags[1].attrs.src, '/calloria-mobile-first-v814.js');
});

test('mobile plugin is idempotent when the transform runs more than once', () => {
  const plugin = calloriaMobileFirstRebuildPluginV814();
  const html = '<html><head><link data-calloria-mobile-first-v814="css"></head><body><script data-calloria-mobile-first-v814="runtime"></script></body></html>';
  const result = plugin.transformIndexHtml.handler(html);
  assert.equal(result.tags.length, 0);
});

test('stylesheet defines all agreed phone breakpoints and safe-area behavior', () => {
  for (const token of ['max-width: 375px', 'min-width: 376px', 'max-width: 900px', 'max-width: 1024px', 'env(safe-area-inset-bottom', 'orientation: landscape', 'prefers-reduced-motion']) {
    assert.ok(css.includes(token), `missing responsive contract: ${token}`);
  }
});

test('stylesheet covers simulator, recruitment, operational and staff workspaces', () => {
  for (const token of ['.sidebar', '#gameLaunchScreen', '.assessment-layout', '.desk-grid', '.call-layout', '.digital-workspace', '.perf-metrics', '.wfm-grid', '.wrapup-layout']) {
    assert.ok(css.includes(token), `missing workspace coverage: ${token}`);
  }
});

test('runtime provides navigation control, safe table scrolling and overflow diagnostics', () => {
  for (const token of ['calloria-mobile-menu-toggle', 'calloria-mobile-table-scroll', '__CALLORIA_MOBILE_AUDIT__', 'orientationchange']) {
    assert.ok(runtime.includes(token), `missing runtime behavior: ${token}`);
  }
});
