import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const REQUIRED_CHECK_PARTS = [
  'node tools/calloria-build-preflight.mjs --manifest',
  'node tools/calloria-navigation-integrity-audit.mjs',
  'node tools/calloria-v8-integration-audit.mjs',
  'node --check js/agent-handover-engine.js',
  'node --check js/agent-workload-engine.js',
  'node --check js/campaign-operations-engine.js',
  'node --check js/case-lifecycle-engine.js',
  'node --check public/commitment-engine.js',
  'node --check js/customer-continuity-engine.js',
  'node --check js/digital-customer-behaviour-engine.js',
  'node --check js/digital-live-queue-engine.js',
  'node --check js/digital-sla-engine.js',
  'node --check js/outbound-campaign-engine.js',
  'node --check public/promise-control-engine.js',
  'node --check js/supervisor-escalation-engine.js',
  'node --check js/supervisor-handover-engine.js',
  'node --check js/supervisor-queue-engine.js',
  'node --check js/voice-customer-behaviour-engine.js',
  'node --check js/social-inbox-workbench.js'
];

test('v8.6 read-only cloud-health regression command is restored exactly', () => {
  assert.equal(
    pkg.scripts?.['verify:workforce-cloud-health'],
    'node --test tests/workforce-trend-cloud-health-v806.test.mjs'
  );
});

test('Vercel protected prebuild and full 19-part check scripts remain exact', () => {
  assert.equal(
    pkg.scripts?.prebuild,
    'node tools/calloria-build-preflight.mjs --build && node tools/calloria-navigation-integrity-audit.mjs && node tools/calloria-v8-integration-audit.mjs'
  );
  assert.deepEqual(pkg.scripts?.check?.split(' && '), REQUIRED_CHECK_PARTS);
});

test('Node and dependency contract remains unchanged', () => {
  assert.equal(pkg.engines?.node, '22.x');
  assert.equal(pkg.dependencies?.['@supabase/supabase-js'], '2.119.0');
  assert.equal(pkg.dependencies?.three, '0.170.0');
  assert.equal(pkg.devDependencies?.vite, '6.4.5');
  assert.equal(pkg.devDependencies?.esbuild, '0.25.12');
  assert.equal(pkg.allowScripts?.['esbuild@0.25.12'], true);
});
