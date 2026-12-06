import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const root = process.cwd();
const read = (relative) => fs.readFileSync(path.join(root, relative), 'utf8');
const workflow = read('.github/workflows/calloria-glb-asset-optimization.yml');
const vite = read('vite.config.js');
const registry = read('js/glb-asset-registry.js');

test('GLB audit workflow is restricted to main and relevant inputs', () => {
  assert.match(workflow, /push:\s*\n\s+branches:\s*\n\s+- main/);
  for (const target of ['public/assets/models/**', 'tools/glb-audit.mjs', 'tools/glb-optimize.mjs', 'vite.config.js']) {
    assert.ok(workflow.includes(`'${target}'`));
  }
});
test('manual optimization has an explicit false default', () => {
  assert.match(workflow, /workflow_dispatch:[\s\S]*?optimize_assets:[\s\S]*?default:\s*false/);
});
test('workflow and checkout are read-only', () => {
  assert.match(workflow, /permissions:\s*\n\s+contents:\s*read/);
  assert.match(workflow, /persist-credentials:\s*false/);
  assert.doesNotMatch(workflow, /contents:\s*write/);
});
test('only optimizer install and execution are gated on manual opt-in', () => {
  const gate = /if:\s*\$\{\{\s*github\.event_name\s*==\s*'workflow_dispatch'\s*&&\s*inputs\.optimize_assets\s*==\s*true\s*\}\}/g;
  assert.equal([...workflow.matchAll(gate)].length, 2);
  assert.match(workflow, /Audit source GLB containers and scene complexity/);
});
test('optimized models are written to a review-only artifact path', () => {
  assert.match(workflow, /--output artifacts\/optimized\/models/);
  assert.match(workflow, /path: artifacts\//);
  assert.doesNotMatch(workflow, /--output public\/assets/);
  assert.doesNotMatch(workflow, /artifacts\/promoted/);
});
test('workflow never commits or pushes generated assets', () => {
  assert.doesNotMatch(workflow, /git\s+(commit|push)/i);
  assert.doesNotMatch(workflow, /contents:\s*write/);
});
test('production asset registry remains on original source paths', () => {
  assert.match(registry, /\/assets\/models\//);
  assert.doesNotMatch(vite, /calloriaOptimizedGLBRuntimePlugin\(\)/);
});
test('optimization CLI is pinned and uploaded review artifacts have bounded retention', () => {
  assert.match(workflow, /@gltf-transform\/cli@4\.5\.0/);
  assert.match(workflow, /uses: actions\/upload-artifact@v7/);
  assert.match(workflow, /retention-days: 14/);
});
