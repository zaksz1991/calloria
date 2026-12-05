import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isolateModalBackground } from '../js/calloria-mobile-modal-isolation-core-v8187.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function makeTarget({ inert = false, ariaHidden = null } = {}) {
  const attributes = new Map();
  if (ariaHidden !== null) attributes.set('aria-hidden', ariaHidden);
  return {
    inert,
    hasAttribute(name) { return attributes.has(name); },
    getAttribute(name) { return attributes.has(name) ? attributes.get(name) : null; },
    setAttribute(name, value) { attributes.set(name, String(value)); },
    removeAttribute(name) { attributes.delete(name); },
    _attributes: attributes
  };
}

const read = (relative) => fs.readFileSync(path.join(root, relative), 'utf8');

test('modal isolation sets inert and aria-hidden on every background target', () => {
  const app = makeTarget();
  const dock = makeTarget();
  const restore = isolateModalBackground([app, dock]);
  for (const target of [app, dock]) {
    assert.equal(target.inert, true);
    assert.equal(target.getAttribute('aria-hidden'), 'true');
  }
  assert.equal(typeof restore, 'function');
});

test('modal isolation preserves a pre-existing inert state', () => {
  const target = makeTarget({ inert: true });
  const restore = isolateModalBackground([target]);
  assert.equal(target.inert, true);
  restore();
  assert.equal(target.inert, true);
});

test('modal isolation restores a pre-existing aria-hidden value exactly', () => {
  const target = makeTarget({ ariaHidden: 'false' });
  const restore = isolateModalBackground([target]);
  assert.equal(target.getAttribute('aria-hidden'), 'true');
  restore();
  assert.equal(target.getAttribute('aria-hidden'), 'false');
});

test('modal isolation removes aria-hidden when it did not exist before opening', () => {
  const target = makeTarget();
  const restore = isolateModalBackground([target]);
  assert.equal(target.hasAttribute('aria-hidden'), true);
  restore();
  assert.equal(target.hasAttribute('aria-hidden'), false);
});

test('modal isolation deduplicates repeated targets', () => {
  const target = makeTarget();
  const restore = isolateModalBackground([target, target, null, undefined]);
  assert.equal(target.inert, true);
  assert.equal(restore(), true);
  assert.equal(restore(), false);
});

test('restore is idempotent and does not overwrite later application state', () => {
  const target = makeTarget();
  const restore = isolateModalBackground([target]);
  assert.equal(restore(), true);
  target.inert = true;
  target.setAttribute('aria-hidden', 'application-state');
  assert.equal(restore(), false);
  assert.equal(target.inert, true);
  assert.equal(target.getAttribute('aria-hidden'), 'application-state');
});

test('empty and invalid target collections are safe', () => {
  assert.equal(typeof isolateModalBackground(), 'function');
  assert.equal(typeof isolateModalBackground(null), 'function');
  assert.equal(typeof isolateModalBackground('not-an-array'), 'function');
});

test('mobile navigation imports and invokes modal background isolation', () => {
  const source = read('js/calloria-mobile-navigation-v8176.js');
  assert.match(source, /import\s*\{\s*isolateModalBackground\s*\}\s*from\s*['"]\.\/calloria-mobile-modal-isolation-core-v8187\.mjs['"]/);
  assert.match(source, /isolateModalBackground\(\[\s*document\.querySelector\('\.app-shell\.calloria-shell'\),\s*document\.querySelector\('\.calloria-skip-link'\),\s*dock,\s*document\.querySelector\('#toastHost'\)\s*\]\)/s);
  assert.match(read('index.html'), /class="app-shell calloria-shell"/);
});

test('mobile navigation restores background state when the dialog closes', () => {
  const source = read('js/calloria-mobile-navigation-v8176.js');
  const closeStart = source.indexOf('function closeMore(');
  const closeEnd = source.indexOf('\n  let focusBeforeOpen', closeStart);
  assert.ok(closeStart >= 0 && closeEnd > closeStart);
  const closeBlock = source.slice(closeStart, closeEnd);
  assert.match(closeBlock, /restoreBackgroundIsolation\(\)/);
  assert.match(closeBlock, /restoreBackgroundIsolation\s*=\s*null/);
  assert.ok(closeBlock.indexOf('restoreBackgroundIsolation()') < closeBlock.indexOf('target.focus'));
});

test('mobile dialog stylesheet locks page scrolling only while dialog is open', () => {
  const css = read('calloria-mobile-modal-isolation-v8187.css');
  assert.match(css, /body\.calloria-mobile-more-open\s*\{[^}]*overflow:\s*hidden\s*!important/s);
  assert.match(css, /overscroll-behavior:\s*contain/);
});

test('index loads the isolation stylesheet and carries v8.18.7 marker', () => {
  const html = read('index.html');
  assert.match(html, /href="\/calloria-mobile-modal-isolation-v8187\.css"/);
  assert.match(html, /CALLORIA\s*·\s*RELEASE v8\.18\.7/);
});
