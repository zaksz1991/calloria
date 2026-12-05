import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { calloriaCustomerCareMobileV8164Plugin } from '../build/calloria-customer-care-mobile-v8164.mjs';

const previousName = 'calloria-operations-intelligence-mobile-v8162';

function write(file, contents) {
  const target = path.join(file.root, file.path);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, contents);
}

function createProject() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'calloria-care-v8164-'));
  const html = `<!doctype html><html><head></head><body>
    <div class="care-shell"><header class="care-header"><a class="care-brand">CALLORIA</a><div class="header-meta"></div></header>
    <main class="care-layout"><aside class="portfolio-panel"></aside><section class="assistant-panel"><div class="assistant-heading"></div><div class="topic-grid"></div>
    <div id="conversation"></div><div id="care-status"></div><div class="case-tools"><button id="case-open-button"></button><button id="case-track-toggle"></button></div>
    <section id="case-lookup-panel"><form id="case-lookup-form"></form></section><dialog id="case-dialog"><form id="case-create-form"><input id="case-consent"></form></dialog>
    <form id="question-form"><input id="question"><button id="send-button"></button></form></section></main></div></body></html>`;
  write({ root, path: 'customer-care.html' }, html);
  write({ root, path: 'public/calloria-customer-care-mobile-v8164.css' }, '/* css */');
  write({ root, path: 'public/calloria-customer-care-mobile-v8164.js' }, '/* js */');
  write({ root, path: 'styles/customer-care.css' }, '.assistant-panel .portfolio-panel .conversation .composer .case-dialog .case-form-footer');
  write({ root, path: 'js/customer-care-workbench.js' }, [
    'askCustomerCare(supabase, { message, visitorId })', 'redactCustomerMessage(message)', 'validateCasePayload(',
    "supabase.functions.invoke('calloria-case-desk'", "supabase.functions.invoke('calloria-case-desk', { body: { action: 'lookup'",
    'if (caseDialog.showModal) caseDialog.showModal()', 'caseCreatedResult.hidden = false',
    'caseContactInput.required = visible', "event.currentTarget.setAttribute('aria-expanded', String(opening))"
  ].join('\n'));
  write({ root, path: 'js/customer-care-engine.js' }, 'export async function askCustomerCare() {}\nexport function redactCustomerMessage() {}\nexport const CALLORIA_PLATFORMS = [];');
  write({ root, path: 'js/case-desk-engine.js' }, 'export function validateCasePayload() {}\nexport function validateCaseLookup() {}\nexport function validateCaseStatus() {}');
  return root;
}

function makeConfig(root, plugins = [{ name: previousName }, { name: 'calloria-customer-care-mobile-v8164' }]) {
  return {
    root,
    base: '/',
    publicDir: 'public',
    plugins,
    build: { rollupOptions: { input: { customerCare: path.join(root, 'customer-care.html') } } }
  };
}

test('registers the Customer Care plugin under its stable versioned name', () => {
  const plugin = calloriaCustomerCareMobileV8164Plugin();
  assert.equal(plugin.name, 'calloria-customer-care-mobile-v8164');
  assert.equal(plugin.enforce, 'post');
});

test('validates the current page structure, existing workbench and both engines', () => {
  const root = createProject();
  try {
    assert.doesNotThrow(() => calloriaCustomerCareMobileV8164Plugin().configResolved(makeConfig(root)));
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('rejects registration before Operations Intelligence mobile integration', () => {
  const root = createProject();
  try {
    const plugins = [{ name: 'calloria-customer-care-mobile-v8164' }, { name: previousName }];
    assert.throws(() => calloriaCustomerCareMobileV8164Plugin().configResolved(makeConfig(root, plugins)), /Must run after/);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('rejects a non-root Vite base because the injected assets use root URLs', () => {
  const root = createProject();
  try {
    const config = makeConfig(root); config.base = '/app/';
    assert.throws(() => calloriaCustomerCareMobileV8164Plugin().configResolved(config), /Vite base '\/'/);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('rejects a missing customer-care entry key', () => {
  const root = createProject();
  try {
    const config = makeConfig(root); config.build.rollupOptions.input.customerCare = undefined;
    assert.throws(() => calloriaCustomerCareMobileV8164Plugin().configResolved(config), /customerCare must point/);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('rejects a missing required customer-case consent element', () => {
  const root = createProject();
  try {
    const page = path.join(root, 'customer-care.html');
    fs.writeFileSync(page, fs.readFileSync(page, 'utf8').replace('id="case-consent"', 'id="missing-consent"'));
    assert.throws(() => calloriaCustomerCareMobileV8164Plugin().configResolved(makeConfig(root)), /id="case-consent"/);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('rejects missing original customer-care workbench source', () => {
  const root = createProject();
  try {
    fs.unlinkSync(path.join(root, 'js/customer-care-workbench.js'));
    assert.throws(() => calloriaCustomerCareMobileV8164Plugin().configResolved(makeConfig(root)), /customer-care-workbench.js/);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('rejects if original workbench no longer handles guest redaction', () => {
  const root = createProject();
  try {
    const source = path.join(root, 'js/customer-care-workbench.js');
    fs.writeFileSync(source, fs.readFileSync(source, 'utf8').replace('redactCustomerMessage(message)', 'noop(message)'));
    assert.throws(() => calloriaCustomerCareMobileV8164Plugin().configResolved(makeConfig(root)), /redactCustomerMessage/);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('rejects missing responsive plugin assets', () => {
  const root = createProject();
  try {
    fs.unlinkSync(path.join(root, 'public/calloria-customer-care-mobile-v8164.js'));
    assert.throws(() => calloriaCustomerCareMobileV8164Plugin().configResolved(makeConfig(root)), /calloria-customer-care-mobile-v8164.js/);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('injects the stylesheet and runtime only into customer-care.html', () => {
  const plugin = calloriaCustomerCareMobileV8164Plugin();
  const transform = plugin.transformIndexHtml.handler;
  const result = transform('<html><head></head><body></body></html>', { filename: '/project/customer-care.html' });
  assert.equal(result.tags.length, 2);
  assert.equal(result.tags[0].attrs.href, '/calloria-customer-care-mobile-v8164.css');
  assert.equal(result.tags[1].attrs.src, '/calloria-customer-care-mobile-v8164.js');
  assert.equal(transform('<html></html>', { filename: '/project/agent-desk.html' }).tags.length, 0);
});

test('does not duplicate assets when Vite transforms the page more than once', () => {
  const plugin = calloriaCustomerCareMobileV8164Plugin();
  const transform = plugin.transformIndexHtml.handler;
  const html = '<html><head><link data-calloria-customer-care-mobile-v8164="css"></head><body><script data-calloria-customer-care-mobile-v8164="runtime"></script></body></html>';
  assert.equal(transform(html, { filename: '/project/customer-care.html' }).tags.length, 0);
});
