import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const guardSource = path.resolve(here, '../tools/calloria-build-preflight.mjs');
const node = process.execPath;
const EXPECTED_TEST = 'node --import tests/helpers/calloria-public-umd-loader-v82018.mjs --test --test-concurrency=1 tests/*.test.mjs tests/commitment-engine-v69.test.cjs';
const EXPECTED_PREBUILD = 'node tools/calloria-build-preflight.mjs --build && node tools/calloria-navigation-integrity-audit.mjs && node tools/calloria-v8-integration-audit.mjs';
const EXPECTED_CHECK = 'node tools/calloria-build-preflight.mjs --manifest && node tools/calloria-navigation-integrity-audit.mjs && node tools/calloria-v8-integration-audit.mjs';

const requiredFiles = [
  'tools/calloria-v8-integration-audit.mjs',
  'tests/helpers/calloria-public-umd-loader-v82018.mjs',
  'tests/calloria-public-umd-loader-v82018.test.mjs',
  'build/calloria-workforce-development-suite-v8.mjs',
  'build/calloria-production-integration-gate-v8.mjs',
  'build/calloria-workforce-trend-cloud-sync-v801.mjs',
  'js/workforce-trend-cloud-sync-engine-v801.js',
  'styles/calloria-workforce-trend-cloud-sync-v801.css',
  'supabase/migrations/202611220001_calloria_workforce_trend_cloud_history.sql',
  'js/workforce-trend-cloud-sync-engine-v802.js',
  'supabase/migrations/202611220002_calloria_workforce_trend_conflict_guard.sql',
  'tests/workforce-trend-cloud-sync-v802.test.mjs',
  'js/workforce-trend-cloud-sync-engine-v803.js',
  'supabase/migrations/202611220003_calloria_workforce_trend_conflict_archive.sql',
  'tests/workforce-trend-cloud-sync-v803.test.mjs',
  'js/workforce-trend-backup-engine-v805.js',
  'tests/workforce-trend-backup-v805.test.mjs',
  'js/workforce-trend-cloud-health-engine-v806.js',
  'tests/workforce-trend-cloud-health-v806.test.mjs',
  'js/workforce-trend-cloud-remediation-engine-v807.js',
  'tests/workforce-trend-cloud-remediation-v807.test.mjs',
  'js/workforce-trend-cloud-recovery-progress-engine-v808.js',
  'tests/workforce-trend-cloud-recovery-progress-v808.test.mjs'
];

function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'calloria-npm-script-policy-'));
  for (const dir of [
    'tools', 'build', 'js', 'styles', 'supabase/migrations', 'tests/helpers',
    '.github/workflows', 'widgets', 'node_modules/vite', 'node_modules/three',
    'node_modules/@supabase/supabase-js', 'node_modules/esbuild'
  ]) fs.mkdirSync(path.join(root, dir), { recursive: true });

  const pkg = {
    private: true,
    type: 'module',
    engines: { node: '22.x' },
    scripts: {
      preinstall: 'node tools/calloria-build-preflight.mjs --install',
      prebuild: EXPECTED_PREBUILD,
      build: 'vite build',
      postbuild: 'node tools/calloria-build-artifact-audit.mjs',
      dev: 'vite --host 0.0.0.0',
      preview: 'vite preview --host 0.0.0.0',
      check: EXPECTED_CHECK,
      test: EXPECTED_TEST,
      'verify:build-manifest': 'node tools/calloria-build-preflight.mjs --manifest',
      'verify:build-artifacts': 'node tools/calloria-build-artifact-audit.mjs',
      'verify:integration': 'node tools/calloria-v8-integration-audit.mjs',
      'verify:workforce-backup': 'node --test tests/workforce-trend-backup-v805.test.mjs',
      'verify:workforce-cloud-remediation': 'node --test tests/workforce-trend-cloud-remediation-v807.test.mjs',
      'verify:workforce-cloud-recovery-progress': 'node --test tests/workforce-trend-cloud-recovery-progress-v808.test.mjs',
      'verify:navigation': 'node tools/calloria-navigation-integrity-audit.mjs'
    },
    dependencies: { '@supabase/supabase-js': '2.119.0', three: '0.170.0' },
    devDependencies: { esbuild: '0.25.12', vite: '6.4.5' },
    allowScripts: { 'esbuild@0.25.12': true }
  };

  fs.writeFileSync(path.join(root, 'package.json'), JSON.stringify(pkg, null, 2));
  fs.writeFileSync(path.join(root, '.nvmrc'), '22.16.0\n');
  fs.writeFileSync(path.join(root, 'tests/helpers/calloria-public-umd-loader-v82018.mjs'), 'export {};\n');
  fs.writeFileSync(path.join(root, 'tools/calloria-build-preflight.mjs'), fs.readFileSync(guardSource));
  fs.writeFileSync(path.join(root, 'tools/calloria-build-artifact-audit.mjs'), 'export {};\n');
  fs.writeFileSync(path.join(root, 'tools/calloria-navigation-integrity-audit.mjs'), 'export {};\n');
  fs.writeFileSync(path.join(root, 'tools/calloria-v8-integration-audit.mjs'), 'export {};\n');
  fs.writeFileSync(path.join(root, 'tools/calloria-node-test-diagnostic-v8172.mjs'), fs.readFileSync(path.resolve(here, '../tools/calloria-node-test-diagnostic-v8172.mjs')));
  fs.writeFileSync(path.join(root, '.npmrc'), 'strict-allow-scripts=true\n');
  fs.writeFileSync(path.join(root, 'build/calloria-third-person-player-plugin.mjs'), "const marker = '__CALLORIA_THIRD_PERSON_PLAYER_V26__';\nconst plugin = { enforce: 'post' };\nconst warn = context.warn?.('safe skip');\nexport { marker, plugin, warn };\n");
  fs.writeFileSync(path.join(root, 'build/plugin.js'), 'export default {};\n');
  fs.writeFileSync(path.join(root, 'widgets/calloria-chat.js'), 'export {};\n');
  fs.writeFileSync(path.join(root, 'index.html'), '<!doctype html>');
  fs.writeFileSync(path.join(root, 'vercel.json'), JSON.stringify({ installCommand: 'npm install', buildCommand: 'npm run build', outputDirectory: 'dist' }));

  for (const relative of requiredFiles) {
    const target = path.join(root, relative);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, 'export {};\n');
  }

  const workflowText = [
    'run: node tools/calloria-node-test-diagnostic-v8172.mjs',
    'if: always()',
    'uses: actions/upload-artifact@v4',
    'path: calloria-test-diagnostics/'
  ].join('\n');
  for (const workflow of ['calloria-production-build.yml', 'calloria-production-gate.yml']) {
    fs.writeFileSync(path.join(root, '.github/workflows', workflow), workflowText);
  }

  for (const [dependency, version] of [['vite', '6.4.5'], ['three', '0.170.0'], ['@supabase/supabase-js', '2.119.0'], ['esbuild', '0.25.12']]) {
    fs.writeFileSync(path.join(root, `node_modules/${dependency}/package.json`), JSON.stringify({ name: dependency, version }));
  }
  fs.writeFileSync(path.join(root, 'vite.config.js'), [
    "import { defineConfig } from 'vite';",
    "import plugin from './build/plugin.js';",
    "export default defineConfig({ plugins: [plugin], build: { rollupOptions: { input: { main: resolve(process.cwd(), 'index.html'), widget: resolve(process.cwd(), 'widgets/calloria-chat.js') } } } });"
  ].join('\n'));
  return { root, pkg };
}

function run(root, mode = '--manifest', env = {}) {
  return spawnSync(node, [guardSource, mode], { cwd: root, encoding: 'utf8', env: { ...process.env, ...env } });
}
function cleanup(root) { fs.rmSync(root, { recursive: true, force: true }); }

test('accepts the current Node 22 and npm esbuild manifest contract', () => {
  const { root } = fixture();
  try {
    const result = run(root);
    assert.equal(result.status, 0, result.stderr || result.stdout);
    assert.match(result.stdout, /CALLORIA manifest preflight passed/);
  } finally { cleanup(root); }
});

test('rejects an omitted esbuild lifecycle approval', () => {
  const { root, pkg } = fixture();
  try {
    delete pkg.allowScripts['esbuild@0.25.12'];
    fs.writeFileSync(path.join(root, 'package.json'), JSON.stringify(pkg));
    const result = run(root);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /must explicitly approve "esbuild@0.25.12"/);
  } finally { cleanup(root); }
});

test('rejects a stale esbuild version approval', () => {
  const { root, pkg } = fixture();
  try {
    pkg.allowScripts['esbuild@0.25.11'] = true;
    delete pkg.allowScripts['esbuild@0.25.12'];
    fs.writeFileSync(path.join(root, 'package.json'), JSON.stringify(pkg));
    const result = run(root);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /esbuild@0.25.12/);
  } finally { cleanup(root); }
});

test('rejects removal of the direct esbuild dependency pin', () => {
  const { root, pkg } = fixture();
  try {
    delete pkg.devDependencies.esbuild;
    fs.writeFileSync(path.join(root, 'package.json'), JSON.stringify(pkg));
    const result = run(root);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /devDependencies\.esbuild as 0\.25\.12/);
  } finally { cleanup(root); }
});

test('install mode rejects npm installs that explicitly ignore lifecycle scripts', () => {
  const { root } = fixture();
  try {
    const result = run(root, '--install', { npm_config_ignore_scripts: 'true' });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /prevents CALLORIA install safeguards/);
  } finally { cleanup(root); }
});

test('build mode accepts the exact installed dependency versions', () => {
  const { root } = fixture();
  try {
    const result = run(root, '--build');
    assert.equal(result.status, 0, result.stderr || result.stdout);
    assert.match(result.stdout, /installed package versions/);
  } finally { cleanup(root); }
});

test('build mode rejects an esbuild binary version that differs from the package pin', () => {
  const { root } = fixture();
  try {
    fs.writeFileSync(path.join(root, 'node_modules/esbuild/package.json'), JSON.stringify({ name: 'esbuild', version: '0.25.11' }));
    const result = run(root, '--build');
    assert.equal(result.status, 1);
    assert.match(result.stderr, /esbuild installed version must be 0\.25\.12/);
  } finally { cleanup(root); }
});
