import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const read = (relative) => fs.readFileSync(path.join(root, relative), 'utf8');
const readCurrentOrFixture = (currentPath, fixturePath) => fs.existsSync(path.join(root, currentPath))
  ? read(currentPath)
  : read(fixturePath);
const workflow = read('.github/workflows/calloria-glb-asset-optimization.yml');
const vite = readCurrentOrFixture('vite.config.js', 'tests/fixtures/vite-config-current-baseline-v82015.txt');
const registry = readCurrentOrFixture('js/glb-asset-registry.js', 'tests/fixtures/glb-asset-registry-current-baseline-v82015.txt');

test('GLB asset push workflow is scoped to main and relevant asset/tool changes', () => {
  assert.match(workflow, /push:\s*\n\s+branches:\s*\n\s+- main/);
  for (const target of [
    'public/assets/models/**',
    'tools/glb-audit.mjs',
    'tools/glb-optimize.mjs',
    'tools/promote-glb-optimized-assets.mjs',
    'build/calloria-optimized-glb-runtime-plugin.js',
    'vite.config.js'
  ]) assert.ok(workflow.includes(`'${target}'`), `missing push path filter: ${target}`);
});

test('manual optimization defaults to off', () => {
  assert.match(workflow, /workflow_dispatch:[\s\S]*?optimize_assets:[\s\S]*?type:\s*boolean[\s\S]*?default:\s*false/);
});

test('workflow keeps repository permissions read-only', () => {
  assert.match(workflow, /permissions:\s*\n\s+contents:\s*read/);
  assert.doesNotMatch(workflow, /contents:\s*write/);
});

test('every optimizer and promotion step requires explicit manual opt-in', () => {
  const explicitOptIn = /if:\s*\$\{\{\s*github\.event_name\s*==\s*'workflow_dispatch'\s*&&\s*inputs\.optimize_assets\s*\}\}/g;
  const gated = [...workflow.matchAll(explicitOptIn)].length;
  assert.equal(gated, 3, 'CLI install, optimizer and candidate promotion must all be gated');
});

test('optimized assets remain review artifacts and do not enter public deployment files', () => {
  assert.ok(workflow.includes('--output artifacts/optimized/models'));
  assert.ok(workflow.includes('--output artifacts/promoted/models'));
  assert.ok(workflow.includes('path: artifacts/'));
  assert.doesNotMatch(workflow, /public\/assets\/models-optimized/);
});

test('workflow never commits or pushes generated assets to the repository', () => {
  for (const forbidden of ['git add', 'git commit', 'git push', 'GITHUB_REF_NAME']) {
    assert.ok(!workflow.includes(forbidden), `unexpected write-back instruction: ${forbidden}`);
  }
});

test('optimization CLI version is pinned and source models are read-only inputs', () => {
  assert.ok(workflow.includes('@gltf-transform/cli@4.5.0'));
  assert.ok(workflow.includes('--input public/assets/models'));
  assert.doesNotMatch(workflow, /--output public\/assets\/models/);
});

test('production runtime is not misrepresented as using optimized candidates', () => {
  assert.ok(registry.includes("export const GLB_ASSET_BASE = '/assets/models/';"));
  assert.ok(!vite.includes("import { calloriaOptimizedGLBRuntimePlugin }"));
  assert.ok(!vite.includes('calloriaOptimizedGLBRuntimePlugin()'));
});
