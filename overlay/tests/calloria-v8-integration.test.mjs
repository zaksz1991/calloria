import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  calloriaProductionIntegrationGatePluginV8,
  CALLORIA_V8_REQUIRED_WORKFORCE_PLUGIN_NAMES,
  CALLORIA_V8_REQUIRED_HTML_ENTRIES,
  CALLORIA_V8_REQUIRED_ALL_ENTRIES
} from '../build/calloria-production-integration-gate-v8.mjs';
import { auditCalloriaV8Integration, collectRelativeImports } from '../tools/calloria-v8-integration-audit.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(here, '..');
const expectedFiles = {
  main: 'index.html', customerCare: 'customer-care.html', caseDesk: 'case-desk.html',
  customer360: 'customer-360.html', agentDesk: 'agent-desk.html', workforce: 'workforce.html',
  performance: 'performance.html', salesDesk: 'sales-desk.html', supportRouter: 'support-router.html',
  routingControl: 'routing-control.html', voiceSimulator: 'voice-simulator.html',
  whatsappInbox: 'whatsapp-inbox.html', emailInbox: 'email-inbox.html',
  liveChatInbox: 'live-chat-inbox.html', socialInbox: 'social-inbox.html', voiceConsole: 'voice-console.html',
  smsInbox: 'sms-inbox.html', operationsIntelligence: 'operations-intelligence.html',
  knowledgeOperations: 'knowledge-operations.html', assetInspector: 'asset-inspector.html',
  calloriaChatWidget: 'widgets/calloria-chat.js'
};

function makeEntryFixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'calloria-v8-gate-'));
  const input = {};
  for (const [name, relative] of Object.entries(expectedFiles)) {
    const absolute = path.join(root, relative);
    fs.mkdirSync(path.dirname(absolute), { recursive: true });
    fs.writeFileSync(absolute, relative.endsWith('.html') ? '<!doctype html><html></html>' : 'export {};');
    input[name] = relative;
  }
  return { root, input };
}

function resolvedConfig(root, input, names = CALLORIA_V8_REQUIRED_WORKFORCE_PLUGIN_NAMES) {
  return {
    root,
    plugins: [...names.map((name) => ({ name })), { name: 'calloria-production-integration-gate-v8' }],
    build: { rollupOptions: { input } }
  };
}

test('source import scanner ignores transform anchors, templates, comments and dynamic imports', () => {
  const source = [
    "import { realModule } from './real-module.js';",
    "import './side-effect.js';",
    "export { shared } from '../shared.js';",
    "const injectedAnchor = \"import { injected } from './injected-module.js';\";",
    "const generatedSource = `import { generated } from './generated-module.js';`;",
    "// import { commented } from './commented-module.js';",
    "function later() { return import('./dynamic-module.js'); }"
  ].join('\n');
  assert.deepEqual(collectRelativeImports(source), ['./real-module.js', './side-effect.js', '../shared.js']);
});

test('v8 workforce suite centralises twelve plugins in the expected order', () => {
  const source = fs.readFileSync(path.join(projectRoot, 'build/calloria-workforce-development-suite-v8.mjs'), 'utf8');
  assert.equal(CALLORIA_V8_REQUIRED_WORKFORCE_PLUGIN_NAMES.length, 12);
  for (const name of CALLORIA_V8_REQUIRED_WORKFORCE_PLUGIN_NAMES) assert.ok(source.includes(name), `missing ${name}`);
  const calls = source.match(/\b(?:calloria\w+PluginV\d+|calloriaDigitalExperienceSuitePluginV722)\(\)/g) || [];
  assert.equal(calls.length, 12);
  assert.ok(source.includes('return plugins;'));
});

test('the integration audit validates the actual repository instead of a synthetic cloud-sync stub', () => {
  const report = auditCalloriaV8Integration({ root: projectRoot });
  assert.equal(report.ok, true, report.failures.join('\n'));
  assert.equal(report.workforcePlugins, 12);
  assert.equal(report.htmlEntries, 20);
  assert.equal(report.totalEntries, 21);
  assert.ok(report.importGraphFiles >= 14);
});

test('v8 gate accepts all expected plugins and every configured application entry', () => {
  const fixture = makeEntryFixture();
  try {
    const plugin = calloriaProductionIntegrationGatePluginV8();
    plugin.configResolved(resolvedConfig(fixture.root, fixture.input));
    const bundle = {};
    for (const key of CALLORIA_V8_REQUIRED_HTML_ENTRIES) bundle[expectedFiles[key]] = { type: 'asset', fileName: expectedFiles[key] };
    bundle['widgets/calloria-chat.js'] = { type: 'chunk', fileName: 'widgets/calloria-chat.js' };
    assert.doesNotThrow(() => plugin.generateBundle({}, bundle));
  } finally { fs.rmSync(fixture.root, { recursive: true, force: true }); }
});

test('v8 gate rejects a missing or duplicated workforce plugin', () => {
  const fixture = makeEntryFixture();
  try {
    const missing = CALLORIA_V8_REQUIRED_WORKFORCE_PLUGIN_NAMES.slice(1);
    assert.throws(() => calloriaProductionIntegrationGatePluginV8().configResolved(resolvedConfig(fixture.root, fixture.input, missing)), /exactly once; found 0/);
    const duplicated = [...CALLORIA_V8_REQUIRED_WORKFORCE_PLUGIN_NAMES, CALLORIA_V8_REQUIRED_WORKFORCE_PLUGIN_NAMES[0]];
    assert.throws(() => calloriaProductionIntegrationGatePluginV8().configResolved(resolvedConfig(fixture.root, fixture.input, duplicated)), /exactly once; found 2/);
  } finally { fs.rmSync(fixture.root, { recursive: true, force: true }); }
});

test('v8 gate rejects an out-of-order workforce plugin chain', () => {
  const fixture = makeEntryFixture();
  try {
    const wrong = CALLORIA_V8_REQUIRED_WORKFORCE_PLUGIN_NAMES.slice();
    [wrong[2], wrong[3]] = [wrong[3], wrong[2]];
    assert.throws(() => calloriaProductionIntegrationGatePluginV8().configResolved(resolvedConfig(fixture.root, fixture.input, wrong)), /out of order/);
  } finally { fs.rmSync(fixture.root, { recursive: true, force: true }); }
});

test('v8 gate rejects missing HTML and widget input entries', () => {
  const fixture = makeEntryFixture();
  try {
    const broken = { ...fixture.input };
    delete broken.emailInbox;
    assert.throws(() => calloriaProductionIntegrationGatePluginV8().configResolved(resolvedConfig(fixture.root, broken)), /emailInbox/);
    const noWidget = { ...fixture.input };
    delete noWidget.calloriaChatWidget;
    assert.throws(() => calloriaProductionIntegrationGatePluginV8().configResolved(resolvedConfig(fixture.root, noWidget)), /calloriaChatWidget/);
  } finally { fs.rmSync(fixture.root, { recursive: true, force: true }); }
});

test('v8 gate rejects production bundles that omit a configured page or widget', () => {
  const fixture = makeEntryFixture();
  try {
    const plugin = calloriaProductionIntegrationGatePluginV8();
    plugin.configResolved(resolvedConfig(fixture.root, fixture.input));
    const incomplete = { 'index.html': { type: 'asset', fileName: 'index.html' } };
    assert.throws(() => plugin.generateBundle({}, incomplete), /omitted HTML page/);
    const allPages = {};
    for (const key of CALLORIA_V8_REQUIRED_HTML_ENTRIES) allPages[expectedFiles[key]] = { type: 'asset', fileName: expectedFiles[key] };
    assert.throws(() => plugin.generateBundle({}, allPages), /widgets\/calloria-chat.js/);
  } finally { fs.rmSync(fixture.root, { recursive: true, force: true }); }
});
