import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  isGameplayEditableTarget,
  buildGameplayKeyboardState
} from '../js/calloria-gameplay-keyboard-core-v8191.mjs';

const root = process.cwd();
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const target = (tagName, values = {}) => ({
  tagName,
  type: 'text',
  disabled: false,
  readOnly: false,
  isContentEditable: false,
  getAttribute: () => null,
  ...values
});

test('ordinary text, email, search and telephone inputs are editable', () => {
  for (const type of ['text', 'email', 'search', 'tel', 'url', 'number', 'password']) {
    assert.equal(isGameplayEditableTarget(target('INPUT', { type })), true, type);
  }
});

test('textarea, contenteditable and textbox roles are recognised', () => {
  assert.equal(isGameplayEditableTarget(target('TEXTAREA')), true);
  assert.equal(isGameplayEditableTarget(target('DIV', { isContentEditable: true })), true);
  assert.equal(isGameplayEditableTarget(target('DIV', { getAttribute: (name) => name === 'role' ? 'textbox' : null })), true);
});

test('disabled and read-only fields do not request keyboard mode', () => {
  assert.equal(isGameplayEditableTarget(target('INPUT', { disabled: true })), false);
  assert.equal(isGameplayEditableTarget(target('INPUT', { readOnly: true })), false);
});

test('non-text input controls are excluded from keyboard detection', () => {
  for (const type of ['button', 'submit', 'reset', 'checkbox', 'radio', 'file', 'color', 'date', 'time', 'range', 'hidden']) {
    assert.equal(isGameplayEditableTarget(target('INPUT', { type })), false, type);
  }
});

test('null and non-editable targets are rejected', () => {
  assert.equal(isGameplayEditableTarget(null), false);
  assert.equal(isGameplayEditableTarget(target('BUTTON')), false);
});

test('desktop text editing does not suppress the gameplay dock', () => {
  const state = buildGameplayKeyboardState({
    touchDevice: false,
    referenceViewportHeight: 800,
    visualViewportHeight: 420,
    activeEditable: true
  });
  assert.equal(state.open, false);
  assert.equal(state.keyboardHeight, 0);
});

test('touch device with no focused editable field keeps the dock visible', () => {
  const state = buildGameplayKeyboardState({
    touchDevice: true,
    referenceViewportHeight: 800,
    visualViewportHeight: 430,
    activeEditable: false
  });
  assert.equal(state.open, false);
});

test('minor visual viewport contraction is not mistaken for a keyboard', () => {
  const state = buildGameplayKeyboardState({
    touchDevice: true,
    referenceViewportHeight: 800,
    visualViewportHeight: 730,
    activeEditable: true
  });
  assert.equal(state.open, false);
});

test('focused workstation text field plus a resized visual viewport opens keyboard mode', () => {
  const state = buildGameplayKeyboardState({
    touchDevice: true,
    referenceViewportHeight: 800,
    visualViewportHeight: 510,
    activeEditable: true
  });
  assert.equal(state.open, true);
  assert.equal(state.keyboardHeight, 290);
  assert.equal(state.availableHeight, 510);
  assert.equal(state.css['--calloria-gameplay-keyboard-height'], '290px');
});


test('keyboard mode remains active during focusout until viewport occlusion recovers', () => {
  const state = buildGameplayKeyboardState({
    touchDevice: true,
    referenceViewportHeight: 800,
    visualViewportHeight: 500,
    activeEditable: false,
    previouslyOpen: true
  });
  assert.equal(state.open, true);
  const closed = buildGameplayKeyboardState({
    touchDevice: true,
    referenceViewportHeight: 800,
    visualViewportHeight: 790,
    activeEditable: false,
    previouslyOpen: true
  });
  assert.equal(closed.open, false);
});

test('VirtualKeyboard API occlusion is supported when the visual viewport does not resize', () => {
  const state = buildGameplayKeyboardState({
    touchDevice: true,
    referenceViewportHeight: 800,
    visualViewportHeight: 800,
    virtualKeyboardHeight: 300,
    activeEditable: true
  });
  assert.equal(state.open, true);
  assert.equal(state.keyboardHeight, 300);
  assert.equal(state.availableHeight, 500);
});

test('keyboard height is capped so a minimum viewport remains available', () => {
  const state = buildGameplayKeyboardState({
    touchDevice: true,
    referenceViewportHeight: 640,
    visualViewportHeight: 120,
    activeEditable: true
  });
  assert.equal(state.open, true);
  assert.equal(state.keyboardHeight, 520);
  assert.equal(state.availableHeight, 120);
});

test('invalid or missing viewport dimensions remain finite and positive', () => {
  const state = buildGameplayKeyboardState({
    touchDevice: true,
    referenceViewportHeight: Number.NaN,
    visualViewportHeight: 0,
    virtualKeyboardHeight: Number.NaN,
    activeEditable: true
  });
  assert.equal(Number.isFinite(state.availableHeight), true);
  assert.equal(state.availableHeight >= 1, true);
  assert.equal(state.keyboardHeight >= 0, true);
});

test('runtime limits keyboard detection to editable fields inside stationPanel', () => {
  const source = read('js/calloria-gameplay-layout-recovery-v8190.js');
  assert.match(source, /stationPanel\.contains\(active\)/);
  assert.match(source, /isGameplayEditableTarget\(active\)/);
  assert.match(source, /navigator\.virtualKeyboard\?\.boundingRect\?\.height/);
  assert.match(source, /previouslyOpen: keyboardWasOpen/);
  assert.match(source, /keyboardWasOpen = keyboard\.open/);
});

test('runtime schedules layout updates on focus and viewport changes', () => {
  const source = read('js/calloria-gameplay-layout-recovery-v8190.js');
  assert.match(source, /document\.addEventListener\('focusin'/);
  assert.match(source, /document\.addEventListener\('focusout'/);
  assert.match(source, /visualViewport\?\.addEventListener\('resize'/);
  assert.match(source, /orientationchange/);
});

test('runtime removes dock reservation and moves focused fields into view while keyboard is open', () => {
  const source = read('js/calloria-gameplay-layout-recovery-v8190.js');
  assert.match(source, /!keyboard\.open && isVisible\(touchControls\)/);
  assert.match(source, /requestAnimationFrame\(scrollFocusedFieldIntoView\)/);
  assert.match(source, /stationPanel\.scrollTop \+=/);
  assert.match(source, /stationPanel\.scrollTop -=/);
  assert.match(source, /root\.dataset\.calloriaGameplayKeyboard/);
});

test('keyboard stylesheet hides game controls and keeps station form scrollable', () => {
  const css = read('calloria-gameplay-keyboard-v8191.css');
  assert.match(css, /data-calloria-gameplay-keyboard="open"/);
  assert.match(css, /touch-controls[\s\S]*visibility:\s*hidden/);
  assert.match(css, /station-panel[\s\S]*overflow-y:\s*auto/);
  assert.match(css, /--calloria-gameplay-visible-height/);
});

test('index loads keyboard-aware stylesheet once and advances release marker', () => {
  const html = read('index.html');
  assert.equal((html.match(/calloria-gameplay-keyboard-v8191\.css/g) || []).length, 1);
  assert.match(html, /CALLORIA · RELEASE v8\.19\.3/);
  assert.match(html, /calloria-gameplay-layout-recovery-v8190\.js/);
});
