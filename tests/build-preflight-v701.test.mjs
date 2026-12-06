import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createCalloriaPreflightFixture, runCalloriaPreflight } from './helpers/calloria-preflight-fixture-v82021.mjs';

test('accepts the complete CALLORIA manifest, npm policy, workflows, Vite imports and entries', (t) => {
  const fixture = createCalloriaPreflightFixture();
  t.after(fixture.cleanup);
  const result = runCalloriaPreflight(fixture.root);
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.match(result.stdout, /preflight passed/);
});

test('rejects removal of strict npm lifecycle-script protection', (t) => {
  const fixture = createCalloriaPreflightFixture();
  t.after(fixture.cleanup);
  fs.rmSync(path.join(fixture.root, '.npmrc'));
  const result = runCalloriaPreflight(fixture.root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Missing \.npmrc|strict-allow-scripts=true/);
});

test('rejects a manifest that has lost the Vite build script', (t) => {
  const fixture = createCalloriaPreflightFixture();
  t.after(fixture.cleanup);
  delete fixture.pkg.scripts.build;
  fs.writeFileSync(path.join(fixture.root, 'package.json'), JSON.stringify(fixture.pkg));
  const result = runCalloriaPreflight(fixture.root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /script "build"/);
});

test('rejects missing Three.js or Supabase dependency declarations', (t) => {
  const fixture = createCalloriaPreflightFixture();
  t.after(fixture.cleanup);
  delete fixture.pkg.dependencies.three;
  fs.writeFileSync(path.join(fixture.root, 'package.json'), JSON.stringify(fixture.pkg));
  const result = runCalloriaPreflight(fixture.root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /dependencies\.three/);
});

test('rejects a missing local Vite plugin import', (t) => {
  const fixture = createCalloriaPreflightFixture();
  t.after(fixture.cleanup);
  fs.writeFileSync(path.join(fixture.root, 'vite.config.js'), "import plugin from './build/missing-plugin.js';\nexport default { plugins: [plugin] };\n");
  const result = runCalloriaPreflight(fixture.root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /imports missing local module/);
});

test('rejects a missing multi-page build entry', (t) => {
  const fixture = createCalloriaPreflightFixture();
  t.after(fixture.cleanup);
  fs.writeFileSync(path.join(fixture.root, 'vite.config.js'), "import path from 'node:path';\nexport default { build: { rollupOptions: { input: path.resolve(process.cwd(), 'missing.html') } } };\n");
  const result = runCalloriaPreflight(fixture.root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Missing missing\.html/);
});

test('rejects Vercel build command and output directory drift', (t) => {
  const fixture = createCalloriaPreflightFixture();
  t.after(fixture.cleanup);
  fs.writeFileSync(path.join(fixture.root, 'vercel.json'), JSON.stringify({ installCommand: 'npm install', buildCommand: 'vite build', outputDirectory: 'build' }));
  const result = runCalloriaPreflight(fixture.root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /vercel\.json buildCommand must be/);
  assert.match(result.stderr, /vercel\.json outputDirectory must be/);
});

test('build-mode additionally requires the installed production dependencies', (t) => {
  const fixture = createCalloriaPreflightFixture();
  t.after(fixture.cleanup);
  fs.rmSync(path.join(fixture.root, 'node_modules/three/package.json'));
  const result = runCalloriaPreflight(fixture.root, '--build');
  assert.equal(result.status, 1);
  assert.match(result.stderr, /node_modules\/three\/package\.json/);
});
