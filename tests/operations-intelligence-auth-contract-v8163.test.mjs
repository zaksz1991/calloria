import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  hasSessionBearerAuthorization,
  calloriaOperationsIntelligenceMobileV8162Plugin
} from '../build/calloria-operations-intelligence-mobile-v8162.mjs';

const productionHeader = "headers:{'Content-Type':'application/json','apikey':supabaseKey,'Authorization':`Bearer ${session.access_token}`}";

test('accepts the actual quoted Authorization header used by commit 984beda', () => {
  assert.equal(hasSessionBearerAuthorization(productionHeader), true);
});

test('accepts an unquoted Authorization object key', () => {
  assert.equal(hasSessionBearerAuthorization('headers:{Authorization: `Bearer ${session.access_token}`}'), true);
});

test('accepts double-quoted header key and formatting whitespace', () => {
  assert.equal(hasSessionBearerAuthorization('headers: { "Authorization" : `Bearer ${ session.access_token }` }'), true);
});

test('rejects public API key, wrong session variable, and non-Bearer authorization', () => {
  assert.equal(hasSessionBearerAuthorization("headers:{'Authorization':supabaseKey}"), false);
  assert.equal(hasSessionBearerAuthorization("headers:{'Authorization':`Bearer ${otherSession.access_token}`}"), false);
  assert.equal(hasSessionBearerAuthorization("headers:{'Authorization':'Basic abc'}"), false);
});

function makeFixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'calloria-oi-v8163-'));
  for (const dir of ['build', 'public', 'styles', 'js']) fs.mkdirSync(path.join(root, dir), { recursive: true });
  const sourceRoot = path.resolve('tests/fixtures/plugin-project');
  for (const [from, to] of [
    ['operations-intelligence.html', 'operations-intelligence.html'],
    ['public/calloria-operations-intelligence-mobile-v8162.css', 'public/calloria-operations-intelligence-mobile-v8162.css'],
    ['public/calloria-operations-intelligence-mobile-v8162.js', 'public/calloria-operations-intelligence-mobile-v8162.js'],
    ['styles/operations-intelligence.css', 'styles/operations-intelligence.css'],
    ['js/operations-intelligence-workbench.js', 'js/operations-intelligence-workbench.js'],
    ['js/operations-intelligence-engine.js', 'js/operations-intelligence-engine.js']
  ]) fs.copyFileSync(path.join(sourceRoot, from), path.join(root, to));
  const workbenchPath = path.join(root, 'js/operations-intelligence-workbench.js');
  let workbench = fs.readFileSync(workbenchPath, 'utf8');
  workbench = workbench.replace('Authorization:`Bearer ${session.access_token}`', "'Authorization':`Bearer ${session.access_token}`");
  fs.writeFileSync(workbenchPath, workbench);
  return { root, workbenchPath };
}

const pluginNames = [
  'calloria-production-integration-gate-v8', 'calloria-mobile-first-rebuild-v814',
  'calloria-assessment-mobile-v8144', 'calloria-agent-desk-mobile-v8150',
  'calloria-agent-desk-mobile-v8151', 'calloria-case-crm-mobile-v8152',
  'calloria-knowledge-operations-mobile-v8154', 'calloria-workforce-control-mobile-v8155',
  'calloria-performance-career-mobile-v8156', 'calloria-routing-control-mobile-v8157',
  'calloria-voice-practice-mobile-v8158', 'calloria-omnichannel-inbox-mobile-v8159',
  'calloria-sales-desk-mobile-v8160', 'calloria-support-router-mobile-v8161',
  'calloria-operations-intelligence-mobile-v8162'
];

test('Vite configuration gate accepts production-style quoted header syntax', () => {
  const { root } = makeFixture();
  try {
    const config = {
      root, base: '/', publicDir: 'public',
      plugins: pluginNames.map(name => ({ name })),
      build: { rollupOptions: { input: { operationsIntelligence: path.join(root, 'operations-intelligence.html') } } }
    };
    assert.doesNotThrow(() => calloriaOperationsIntelligenceMobileV8162Plugin().configResolved(config));
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
