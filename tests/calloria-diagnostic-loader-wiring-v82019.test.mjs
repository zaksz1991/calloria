import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const runner = path.resolve(here, '../tools/calloria-node-test-diagnostic-v8172.mjs');
const loader = path.resolve(here, './helpers/calloria-public-umd-loader-v82018.mjs');
const node = process.execPath;
test('diagnostic aggregate and isolated reruns use the same UMD loader', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'calloria-diagnostic-umd-v82019-'));
  try {
    for (const dir of ['tests/helpers', 'public']) fs.mkdirSync(path.join(root, dir), { recursive: true });
    fs.copyFileSync(loader, path.join(root, 'tests/helpers/calloria-public-umd-loader-v82018.mjs'));
    fs.writeFileSync(path.join(root, 'public/agent-workbench-engine.js'), `(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;if(root)root.CalloriaAgentWorkbenchEngine=api;})(globalThis,function(){return { marker:'umd-loaded' };});`);
    fs.writeFileSync(path.join(root, 'tests/a-umd-compat.test.mjs'), `import test from 'node:test'; import assert from 'node:assert/strict'; import { createRequire } from 'node:module'; import DefaultEngine from '../public/agent-workbench-engine.js'; const require=createRequire(import.meta.url); const RequiredEngine=require('../public/agent-workbench-engine.js'); test('UMD API is visible through ESM default import and createRequire',()=>{assert.equal(DefaultEngine.marker,'umd-loaded');assert.equal(RequiredEngine.marker,'umd-loaded');});`);
    fs.writeFileSync(path.join(root, 'tests/b-intentional-failure.test.mjs'), `import test from 'node:test'; import assert from 'node:assert/strict'; test('diagnostic isolation trigger',()=>assert.equal(1,2));`);
    fs.writeFileSync(path.join(root, 'tests/commitment-engine-v69.test.cjs'), `const test=require('node:test'); const assert=require('node:assert/strict'); test('CJS commitment fixture',()=>assert.equal(2,2));`);
    const childEnv = { ...process.env };
    delete childEnv.NODE_TEST_CONTEXT;
    const result = spawnSync(node, [runner], { cwd: root, encoding: 'utf8', timeout: 20000, windowsHide: true, env: childEnv });
    assert.equal(result.status, 1, `Expected only the deliberate fixture failure. stdout=${result.stdout}\nstderr=${result.stderr}`);
    const diagnostics = path.join(root, 'calloria-test-diagnostics');
    const aggregate = fs.readFileSync(path.join(diagnostics, 'aggregate-test-run.log'), 'utf8');
    assert.match(aggregate, /--import .*calloria-public-umd-loader-v82018\.mjs/);
    const umdLog = fs.readFileSync(path.join(diagnostics, '001-a-umd-compat.test.mjs.log'), 'utf8');
    assert.match(umdLog, /--import .*calloria-public-umd-loader-v82018\.mjs/);
    assert.match(umdLog, /pass 1/);
    const failureLog = fs.readFileSync(path.join(diagnostics, '002-b-intentional-failure.test.mjs.log'), 'utf8');
    assert.match(failureLog, /--import .*calloria-public-umd-loader-v82018\.mjs/);
    const summary = JSON.parse(fs.readFileSync(path.join(diagnostics, 'summary.json'), 'utf8'));
    assert.equal(summary.totalFiles, 3);
    assert.equal(summary.isolatedFilesPassed, 2);
    assert.equal(summary.isolatedFilesFailed, 1);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});
