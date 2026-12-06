import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const guard = fs.readFileSync(path.join(root, 'tools/calloria-build-preflight.mjs'), 'utf8');
test('the source check covers the critical legacy engine syntax surface', () => {
  const paths = [
    'js/agent-handover-engine.js',
    'js/agent-workload-engine.js',
    'js/campaign-operations-engine.js',
    'js/case-lifecycle-engine.js',
    'public/commitment-engine.js',
    'js/customer-continuity-engine.js',
    'js/digital-customer-behaviour-engine.js',
    'js/digital-live-queue-engine.js',
    'js/digital-sla-engine.js',
    'js/outbound-campaign-engine.js',
    'public/promise-control-engine.js',
    'js/supervisor-escalation-engine.js',
    'js/supervisor-handover-engine.js',
    'js/supervisor-queue-engine.js',
    'js/voice-customer-behaviour-engine.js',
    'js/social-inbox-workbench.js',
  ];
  for (const file of paths) assert.ok(pkg.scripts.check.includes(`node --check ${file}`), `Missing syntax gate for ${file}`);
});
test('preflight enforces strict npm lifecycle scripts and exact Vercel commands', () => {
  assert.match(guard, /Missing \.npmrc/);
  assert.match(guard, /strict-allow-scripts\s*=\s*true/);
  assert.match(guard, /vercel\.json installCommand must be/);
  assert.match(guard, /vercel\.json buildCommand must be/);
  assert.match(guard, /vercel\.json outputDirectory must be/);
});
test('the syntax matrix is part of the exact ordered check contract', () => {
  assert.match(guard, /REQUIRED_SYNTAX_CHECKS/);
  assert.match(guard, /EXPECTED_CHECK_PARTS/);
  assert.match(guard, /check: EXPECTED_CHECK/);
});
