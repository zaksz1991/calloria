import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const loaderPath = fileURLToPath(new URL('./helpers/calloria-public-umd-loader-v82018.mjs', import.meta.url));
const node = process.execPath;

function makeFixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'calloria-umd-loader-v82018-'));
  fs.mkdirSync(path.join(root, 'public'), { recursive: true });
  fs.mkdirSync(path.join(root, 'tests', 'fixtures'), { recursive: true });
  fs.writeFileSync(path.join(root, 'package.json'), JSON.stringify({ type: 'module' }));
  const umd = (globalName, marker) => `
    (function (root, factory) {
      const api = factory();
      if (typeof module !== 'undefined' && module.exports) module.exports = api;
      if (root) root[${JSON.stringify(globalName)}] = api;
    })(typeof globalThis !== 'undefined' ? globalThis : this, function () {
      return { marker: ${JSON.stringify(marker)} };
    });
  `;
  fs.writeFileSync(path.join(root, 'public', 'billing-operations-engine.js'), umd('CalloriaBillingOperationsEngine', 'public-umd'));
  fs.writeFileSync(path.join(root, 'public', 'performance-career-engine.js'), umd('CalloriaPerformanceCareerEngine', 'performance-umd'));
  fs.writeFileSync(path.join(root, 'tests', 'fixtures', 'customer-journey-engine.v54.js'), umd('CalloriaCustomerJourneyEngine', 'fixture-umd'));
  fs.writeFileSync(path.join(root, 'public', 'modern-module.js'), 'export default { marker: "native-esm" };\n');
  return root;
}

function runNode(root, source) {
  return spawnSync(node, ['--import', loaderPath, '--input-type=module', '--eval', source], {
    cwd: root,
    encoding: 'utf8',
    timeout: 10000,
    windowsHide: true
  });
}

test('allowlisted classic UMD scripts load through require and ESM default import under type:module', () => {
  const root = makeFixture();
  try {
    const source = `
      import assert from 'node:assert/strict';
      import BillingDefault from './public/billing-operations-engine.js';
      import { createRequire } from 'node:module';
      const require = createRequire(import.meta.url);
      const billingRequired = require('./public/billing-operations-engine.js');
      const performance = require('./public/performance-career-engine.js');
      const customerFixture = require('./tests/fixtures/customer-journey-engine.v54.js');
      assert.equal(BillingDefault.marker, 'public-umd');
      assert.equal(billingRequired.marker, 'public-umd');
      assert.equal(performance.marker, 'performance-umd');
      assert.equal(customerFixture.marker, 'fixture-umd');
    `;
    const result = runNode(root, source);
    assert.equal(result.status, 0, result.stderr || result.stdout);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('non-allowlisted public JavaScript remains native ESM', () => {
  const root = makeFixture();
  try {
    const result = runNode(root, `
      import assert from 'node:assert/strict';
      const modern = (await import('./public/modern-module.js')).default;
      assert.equal(modern.marker, 'native-esm');
    `);
    assert.equal(result.status, 0, result.stderr || result.stdout);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
