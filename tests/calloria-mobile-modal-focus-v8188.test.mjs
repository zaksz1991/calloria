import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  getDialogFocusableElements,
  isFocusableDialogElement,
  resolveDialogFocusTarget,
  shouldContainDialogFocus
} from '../js/calloria-mobile-modal-focus-core-v8188.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (relative) => fs.readFileSync(path.join(root, relative), 'utf8');

class FakeElement {
  constructor({ tag = 'button', attrs = {}, disabled = false, hidden = false, inert = false, style = null } = {}) {
    this.tag = tag;
    this.attrs = new Map(Object.entries(attrs));
    this.disabled = disabled;
    this.hidden = hidden;
    this.inert = inert;
    this.style = style;
    this.parentElement = null;
    this.children = [];
    this.ownerDocument = null;
    this.focusCalls = 0;
  }
  append(child) { child.parentElement = this; this.children.push(child); }
  contains(target) {
    if (target === this) return true;
    return this.children.some((child) => child.contains(target));
  }
  getAttribute(name) { return this.attrs.has(name) ? this.attrs.get(name) : null; }
  matches(selector) {
    const tabIndex = this.getAttribute('tabindex');
    return this.tag === 'button' && !this.disabled
      || this.tag === 'a' && this.getAttribute('href') !== null
      || this.tag === 'input' && !this.disabled
      || this.tag === 'select' && !this.disabled
      || this.tag === 'textarea' && !this.disabled
      || tabIndex !== null && tabIndex !== '-1';
  }
  querySelectorAll() {
    const found = [];
    const walk = (node) => node.children.forEach((child) => { found.push(child); walk(child); });
    walk(this);
    return found.filter((element) => element.matches('focusable'));
  }
  focus() { this.focusCalls += 1; }
}

function setup() {
  const dialog = new FakeElement({ tag: 'section', attrs: { role: 'dialog' } });
  const close = new FakeElement({ tag: 'button' });
  const search = new FakeElement({ tag: 'input' });
  const hidden = new FakeElement({ tag: 'button', hidden: true });
  const disabled = new FakeElement({ tag: 'button', disabled: true });
  dialog.append(close);
  dialog.append(search);
  dialog.append(hidden);
  dialog.append(disabled);
  const outside = new FakeElement({ tag: 'button' });
  return { dialog, close, search, hidden, disabled, outside };
}

test('focus containment detects targets outside the active dialog', () => {
  const { dialog, close, outside } = setup();
  assert.equal(shouldContainDialogFocus(dialog, outside), true);
  assert.equal(shouldContainDialogFocus(dialog, close), false);
  assert.equal(shouldContainDialogFocus(null, outside), false);
});

test('dialog focusable list includes visible enabled native controls only', () => {
  const { dialog, close, search, hidden, disabled } = setup();
  assert.deepEqual(getDialogFocusableElements(dialog), [close, search]);
  assert.equal(isFocusableDialogElement(dialog, hidden), false);
  assert.equal(isFocusableDialogElement(dialog, disabled), false);
});

test('focusable descendants under an aria-hidden ancestor are excluded', () => {
  const { dialog, close } = setup();
  const group = new FakeElement({ tag: 'div', attrs: { 'aria-hidden': 'true' } });
  const nested = new FakeElement({ tag: 'button' });
  group.append(nested);
  dialog.append(group);
  assert.deepEqual(getDialogFocusableElements(dialog), [close, ...dialog.children.filter((node) => node.tag === 'input')]);
  assert.equal(isFocusableDialogElement(dialog, nested), false);
});

test('focusable descendants under inert or hidden ancestors are excluded', () => {
  const { dialog, close } = setup();
  const inertGroup = new FakeElement({ tag: 'div', inert: true });
  const hiddenGroup = new FakeElement({ tag: 'div', hidden: true });
  const inertButton = new FakeElement({ tag: 'button' });
  const hiddenButton = new FakeElement({ tag: 'button' });
  inertGroup.append(inertButton);
  hiddenGroup.append(hiddenButton);
  dialog.append(inertGroup);
  dialog.append(hiddenGroup);
  assert.deepEqual(getDialogFocusableElements(dialog), [close, ...dialog.children.filter((node) => node.tag === 'input')]);
});

test('negative tabindex elements are not included in sequential dialog focus', () => {
  const { dialog, close } = setup();
  const programmaticOnly = new FakeElement({ tag: 'div', attrs: { tabindex: '-1' } });
  dialog.append(programmaticOnly);
  assert.deepEqual(getDialogFocusableElements(dialog), [close, ...dialog.children.filter((node) => node.tag === 'input')]);
  assert.equal(isFocusableDialogElement(dialog, programmaticOnly), false);
});

test('computed display and visibility rules exclude non-rendered controls', () => {
  const { dialog } = setup();
  const invisible = new FakeElement({ tag: 'button' });
  invisible.ownerDocument = { defaultView: { getComputedStyle: () => ({ display: 'none', visibility: 'visible' }) } };
  dialog.append(invisible);
  assert.equal(isFocusableDialogElement(dialog, invisible), false);
});

test('preferred focus remains inside the dialog when it is eligible', () => {
  const { dialog, search, close } = setup();
  assert.equal(resolveDialogFocusTarget(dialog, search), search);
  assert.equal(resolveDialogFocusTarget(dialog, null), close);
});

test('stale preferred focus falls back to the first eligible dialog control', () => {
  const { dialog, outside, close } = setup();
  assert.equal(resolveDialogFocusTarget(dialog, outside), close);
});

test('dialog itself is the final fallback when no descendants can receive focus', () => {
  const dialog = new FakeElement({ tag: 'section', attrs: { tabindex: '-1' } });
  const hidden = new FakeElement({ tag: 'button', hidden: true });
  dialog.append(hidden);
  assert.equal(resolveDialogFocusTarget(dialog), dialog);
});

test('mobile navigation imports and installs the document-level focus containment guard', () => {
  const source = read('js/calloria-mobile-navigation-v8176.js');
  assert.match(source, /getDialogFocusableElements/);
  assert.match(source, /resolveDialogFocusTarget/);
  assert.match(source, /shouldContainDialogFocus/);
  assert.match(source, /document\.addEventListener\('focusin',[\s\S]*?shouldContainDialogFocus\(sheet, event\.target\)/);
  assert.match(source, /getDialogFocusableElements\(sheet\)/);
});

test('focus containment redirects background focus and avoids recursive focus events', () => {
  const source = read('js/calloria-mobile-navigation-v8176.js');
  const guardStart = source.indexOf("document.addEventListener('focusin'");
  const guardEnd = source.indexOf("  function openMore()", guardStart);
  assert.ok(guardStart >= 0 && guardEnd > guardStart);
  const guard = source.slice(guardStart, guardEnd);
  assert.match(guard, /event\.stopPropagation\(\)/);
  assert.match(guard, /redirectingDialogFocus = true/);
  assert.match(guard, /finally\s*\{\s*redirectingDialogFocus = false/);
  assert.match(guard, /target\.focus\(\{\s*preventScroll:\s*true\s*\}\)/);
});

test('release marker advances to v8.19.3 without removing earlier runtime layers', () => {
  const html = read('index.html');
  assert.match(html, /CALLORIA\s*·\s*RELEASE v8\.19\.3/);
  for (const marker of [
    'calloria-mobile-navigation-v8176.js',
    'calloria-assessment-mobile-v8177.js',
    'calloria-assessment-viewport-v8181.js',
    'calloria-assessment-interaction-v8182.js',
    'calloria-assessment-focus-v8183.js',
    'calloria-accessibility-v8178.js'
  ]) assert.ok(html.includes(marker), `${marker} remains loaded`);
});
