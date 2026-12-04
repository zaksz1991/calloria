import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const nodePin = fs.readFileSync(path.join(root, '.nvmrc'), 'utf8').trim();
const packageJson = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const workflows = [
  '.github/workflows/calloria-production-gate.yml',
  '.github/workflows/calloria-production-build.yml'
];

test('repository Node pin and package engine remain aligned on Node 22', () => {
  assert.match(nodePin, /^22\.\d+\.\d+$/);
  assert.equal(packageJson.engines?.node, '22.x');
  assert.equal(nodePin.split('.')[0], packageJson.engines.node.split('.')[0]);
});

for (const workflowPath of workflows) {
  test(`${workflowPath} uses the repository Node pin`, () => {
    const source = fs.readFileSync(path.join(root, workflowPath), 'utf8');
    assert.match(source, /uses:\s*actions\/setup-node@v7/);
    assert.match(source, /node-version-file:\s*\.nvmrc/);
    assert.doesNotMatch(source, /node-version:\s*['"]?24['"]?/);
  });
}
