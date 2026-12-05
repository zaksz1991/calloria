import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { calloriaMobileFirstRebuildPluginV814 } from '../build/calloria-mobile-first-rebuild-v814.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const viteConfig = fs.readFileSync(path.join(ROOT, 'vite.config.js'), 'utf8');
const pluginSource = fs.readFileSync(path.join(ROOT, 'build/calloria-mobile-first-rebuild-v814.mjs'), 'utf8');
const htmlEntries = [...viteConfig.matchAll(/([A-Za-z_$][\w$]*)\s*:\s*resolve\(process\.cwd\(\),\s*['"]([^'"]+\.html)['"]\)/g)]
  .map((match) => ({ name: match[1], file: match[2] }));

test('v8.14 mobile plugin is imported exactly once by Vite', () => {
  assert.equal((viteConfig.match(/from '\.\/build\/calloria-mobile-first-rebuild-v814\.mjs'/g) || []).length, 1);
  assert.match(viteConfig, /import\s*\{\s*calloriaMobileFirstRebuildPluginV814\s*\}/);
});

test('mobile plugin is registered once after the production integration gate', () => {
  assert.equal((viteConfig.match(/calloriaMobileFirstRebuildPluginV814\(\)/g) || []).length, 1);
  assert.ok(viteConfig.indexOf('calloriaMobileFirstRebuildPluginV814()') > viteConfig.indexOf('calloriaProductionIntegrationGatePluginV8()'));
  assert.match(pluginSource, /enforce:\s*'post'/);
  assert.match(pluginSource, /order:\s*'post'/);
});

test('all 20 configured HTML application entries are covered', () => {
  assert.equal(htmlEntries.length, 20);
  const plugin = calloriaMobileFirstRebuildPluginV814();
  const tags = plugin.transformIndexHtml.handler('<!doctype html><html><head></head><body></body></html>').tags;
  assert.equal(tags.length, 2);
  for (const entry of htmlEntries) {
    assert.ok(entry.file.endsWith('.html'), `${entry.name} is not an HTML page`);
    assert.ok(tags.some((tag) => tag.attrs?.href === '/calloria-mobile-first-v814.css'));
    assert.ok(tags.some((tag) => tag.attrs?.src === '/calloria-mobile-first-v814.js'));
  }
});

test('mobile CSS and runtime exist at their public-root URLs', () => {
  const cssPath = path.join(ROOT, 'public', 'calloria-mobile-first-v814.css');
  const runtimePath = path.join(ROOT, 'public', 'calloria-mobile-first-v814.js');
  assert.ok(fs.statSync(cssPath).isFile());
  assert.ok(fs.statSync(runtimePath).isFile());
  const css = fs.readFileSync(cssPath, 'utf8');
  const runtime = fs.readFileSync(runtimePath, 'utf8');
  assert.match(css, /@media\s*\(max-width:\s*900px\)/);
  assert.match(css, /env\(safe-area-inset-bottom/);
  assert.match(runtime, /__CALLORIA_MOBILE_AUDIT__/);
  assert.match(runtime, /installResponsiveNavigation/);
});

test('the plugin refuses a configuration without the required HTML routes', () => {
  const plugin = calloriaMobileFirstRebuildPluginV814();
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'calloria-mobile-v8141-'));
  try {
    const fakePublic = path.join(scratch, 'public');
    fs.mkdirSync(fakePublic);
    fs.copyFileSync(path.join(ROOT, 'public', 'calloria-mobile-first-v814.css'), path.join(fakePublic, 'calloria-mobile-first-v814.css'));
    fs.copyFileSync(path.join(ROOT, 'public', 'calloria-mobile-first-v814.js'), path.join(fakePublic, 'calloria-mobile-first-v814.js'));
    const gate = { name: 'calloria-production-integration-gate-v8' };
    const own = { ...plugin };
    const fakeHtml = path.join(scratch, 'index.html');
    fs.writeFileSync(fakeHtml, '<html></html>');
    assert.throws(() => plugin.configResolved({
      plugins: [gate, own],
      build: { rollupOptions: { input: { main: fakeHtml } } },
      publicDir: fakePublic,
      root: scratch,
      base: '/'
    }), /Expected 20 HTML entries; found 1/);
  } finally {
    fs.rmSync(scratch, { recursive: true, force: true });
  }
});

test('the plugin verifies the real Vite configuration shape and runs its own configuration gate', () => {
  const plugin = calloriaMobileFirstRebuildPluginV814();
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'calloria-mobile-v8141-valid-'));
  try {
    const publicDir = path.join(scratch, 'public');
    fs.mkdirSync(publicDir);
    fs.copyFileSync(path.join(ROOT, 'public', 'calloria-mobile-first-v814.css'), path.join(publicDir, 'calloria-mobile-first-v814.css'));
    fs.copyFileSync(path.join(ROOT, 'public', 'calloria-mobile-first-v814.js'), path.join(publicDir, 'calloria-mobile-first-v814.js'));
    const input = {};
    for (let i = 0; i < 20; i += 1) {
      const file = path.join(scratch, `route-${i}.html`);
      fs.writeFileSync(file, '<!doctype html><html></html>');
      input[`route${i}`] = file;
    }
    const gate = { name: 'calloria-production-integration-gate-v8' };
    const own = { name: plugin.name };
    assert.doesNotThrow(() => plugin.configResolved({
      plugins: [gate, own],
      build: { rollupOptions: { input } },
      publicDir,
      root: scratch,
      base: '/'
    }));
  } finally {
    fs.rmSync(scratch, { recursive: true, force: true });
  }
});

test('HTML injection is idempotent when the markers already exist', () => {
  const plugin = calloriaMobileFirstRebuildPluginV814();
  const html = '<html><head><link data-calloria-mobile-first-v814="css"></head><body><script data-calloria-mobile-first-v814="runtime"></script></body></html>';
  assert.deepEqual(plugin.transformIndexHtml.handler(html).tags, []);
});
