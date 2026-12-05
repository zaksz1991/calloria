import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (relative) => readFile(path.join(root, relative), 'utf8');

test('accessibility runtime does not import its root-level CSS from the wrong directory', async () => {
  const runtime = await read('js/calloria-accessibility-v8178.js');
  assert.doesNotMatch(runtime, /import\s+['"]\.\/calloria-accessibility-v8178\.css['"]/);
  assert.match(runtime, /from\s+['"]\.\/calloria-accessibility-core-v8178\.mjs['"]/);
});

test('index.html remains the single source of truth for the accessibility stylesheet', async () => {
  const html = await read('index.html');
  assert.match(html, /<link\s+rel="stylesheet"\s+href="\/calloria-accessibility-v8178\.css"\s*\/?\s*>/i);
  await access(path.join(root, 'calloria-accessibility-v8178.css'));
});

test('the accessibility runtime local helper import resolves from its js directory', async () => {
  await access(path.join(root, 'js', 'calloria-accessibility-core-v8178.mjs'));
});
