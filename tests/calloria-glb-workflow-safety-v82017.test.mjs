import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const workflowPath = path.join(process.cwd(), '.github/workflows/calloria-glb-asset-optimization.yml');
const source = fs.readFileSync(workflowPath, 'utf8');

test('GLB workflow grants read-only repository permission', () => {
  assert.match(source, /permissions:\s*\n\s+contents:\s*read\b/);
  assert.doesNotMatch(source, /contents:\s*write\b/);
});

test('manual optimization defaults to disabled', () => {
  assert.match(source, /workflow_dispatch:[\s\S]*?optimize_assets:[\s\S]*?default:\s*false\b/);
});

test('normal pushes run source audit without enabling optimization', () => {
  assert.match(source, /push:[\s\S]*?branches:[\s\S]*?- main[\s\S]*?paths:/);
  const optimizationConditions = [...source.matchAll(/if:\s*\$\{\{([^}]+)\}\}/g)].map((m) => m[1]);
  assert.equal(optimizationConditions.length, 2);
  for (const condition of optimizationConditions) {
    assert.match(condition, /github\.event_name\s*==\s*'workflow_dispatch'/);
    assert.match(condition, /inputs\.optimize_assets\s*==\s*true/);
  }
});

test('the source audit always runs', () => {
  assert.match(source, /- name: Audit source GLB containers and scene complexity\s+run: node tools\/glb-audit\.mjs/);
});

test('optimization output is isolated under artifacts, never deployed public assets', () => {
  assert.match(source, /--output artifacts\/optimized\/models/);
  assert.doesNotMatch(source, /--output public\/assets\/models-optimized/);
});

test('checkout does not persist a repository write credential', () => {
  assert.match(source, /persist-credentials:\s*false/);
});

test('workflow cannot commit or push generated assets', () => {
  assert.doesNotMatch(source, /git\s+(commit|push)\b/);
  assert.doesNotMatch(source, /actions\/checkout@[^\n]+[\s\S]{0,180}persist-credentials:\s*true/);
});

test('workflow does not promote review assets into the production asset tree', () => {
  assert.doesNotMatch(source, /promote-glb-optimized-assets\.mjs\s+--/);
});

test('audit and review outputs are retained as a downloadable artifact', () => {
  assert.match(source, /uses: actions\/upload-artifact@v7/);
  assert.match(source, /if:\s*always\(\)/);
  assert.match(source, /path: artifacts\//);
  assert.match(source, /retention-days:\s*14/);
});

test('only explicitly requested manual runs install the optimizer', () => {
  const installBlock = source.match(/- name: Install pinned glTF Transform CLI[\s\S]*?(?=\n      - name:|\n$)/)?.[0] ?? '';
  assert.match(installBlock, /if:\s*\$\{\{ github\.event_name == 'workflow_dispatch' && inputs\.optimize_assets == true \}\}/);
  assert.match(installBlock, /gltf-transform\/cli@4\.5\.0/);
});
