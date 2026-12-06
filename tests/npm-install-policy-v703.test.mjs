import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createCalloriaPreflightFixture, runCalloriaPreflight } from './helpers/calloria-preflight-fixture-v82021.mjs';

test('accepts the pinned esbuild lifecycle approval and strict install-script policy', (t) => {
  const fixture = createCalloriaPreflightFixture();
  t.after(fixture.cleanup);
  const result = runCalloriaPreflight(fixture.root);
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.match(result.stdout, /npm esbuild approval, strict install-script policy and resilient world transform are consistent/);
});

test('rejects an omitted esbuild lifecycle approval', (t) => {
  const fixture = createCalloriaPreflightFixture();
  t.after(fixture.cleanup);
  delete fixture.pkg.allowScripts['esbuild@0.25.12'];
  fs.writeFileSync(path.join(fixture.root, 'package.json'), JSON.stringify(fixture.pkg));
  const result = runCalloriaPreflight(fixture.root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /must explicitly approve "esbuild@0\.25\.12"/);
});

test('rejects a stale esbuild version approval', (t) => {
  const fixture = createCalloriaPreflightFixture();
  t.after(fixture.cleanup);
  fixture.pkg.allowScripts['esbuild@0.25.11'] = true;
  delete fixture.pkg.allowScripts['esbuild@0.25.12'];
  fs.writeFileSync(path.join(fixture.root, 'package.json'), JSON.stringify(fixture.pkg));
  const result = runCalloriaPreflight(fixture.root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /esbuild@0\.25\.12/);
});

test('rejects removal of the direct esbuild dependency pin', (t) => {
  const fixture = createCalloriaPreflightFixture();
  t.after(fixture.cleanup);
  delete fixture.pkg.devDependencies.esbuild;
  fs.writeFileSync(path.join(fixture.root, 'package.json'), JSON.stringify(fixture.pkg));
  const result = runCalloriaPreflight(fixture.root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /devDependencies\.esbuild as 0\.25\.12/);
});

test('install mode rejects npm installs that explicitly ignore lifecycle scripts', (t) => {
  const fixture = createCalloriaPreflightFixture();
  t.after(fixture.cleanup);
  const result = runCalloriaPreflight(fixture.root, '--install', { npm_config_ignore_scripts: 'true' });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /prevents CALLORIA install safeguards/);
});

test('build mode accepts the exact installed dependency versions', (t) => {
  const fixture = createCalloriaPreflightFixture();
  t.after(fixture.cleanup);
  const result = runCalloriaPreflight(fixture.root, '--build');
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.match(result.stdout, /installed package versions/);
});

test('build mode rejects an esbuild binary version that differs from the package pin', (t) => {
  const fixture = createCalloriaPreflightFixture();
  t.after(fixture.cleanup);
  fs.writeFileSync(path.join(fixture.root, 'node_modules/esbuild/package.json'), JSON.stringify({ name: 'esbuild', version: '0.25.11' }));
  const result = runCalloriaPreflight(fixture.root, '--build');
  assert.equal(result.status, 1);
  assert.match(result.stderr, /esbuild installed version must be 0\.25\.12/);
});
