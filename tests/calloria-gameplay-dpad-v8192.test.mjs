import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  GameplayDpadKeyController,
  movementCodeForDirection
} from '../js/calloria-gameplay-dpad-core-v8192.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function fakeClock() {
  let nextId = 1;
  let now = 0;
  const tasks = new Map();
  return {
    setTimer(callback, delay) {
      const id = nextId++;
      tasks.set(id, { callback, at: now + delay });
      return id;
    },
    clearTimer(id) { tasks.delete(id); },
    advance(ms) {
      now += ms;
      let due;
      do {
        due = [...tasks.entries()].filter(([, task]) => task.at <= now).sort((a, b) => a[1].at - b[1].at);
        if (due.length) {
          const [id, task] = due[0];
          tasks.delete(id);
          task.callback();
        }
      } while (due.length);
    },
    get pending() { return tasks.size; }
  };
}

test('maps each visible direction to the existing WASD gameplay key', () => {
  assert.equal(movementCodeForDirection('forward'), 'KeyW');
  assert.equal(movementCodeForDirection('left'), 'KeyA');
  assert.equal(movementCodeForDirection('backward'), 'KeyS');
  assert.equal(movementCodeForDirection('right'), 'KeyD');
  assert.equal(movementCodeForDirection('diagonal'), null);
});

test('keeps a direction held until its final input source releases', () => {
  const events = [];
  const controller = new GameplayDpadKeyController({
    onKeyDown: code => events.push(`down:${code}`),
    onKeyUp: code => events.push(`up:${code}`)
  });
  controller.press('pointer:1', 'KeyW');
  controller.press('pointer:2', 'KeyW');
  controller.release('pointer:1');
  assert.deepEqual(events, ['down:KeyW']);
  assert.equal(controller.isPressed('KeyW'), true);
  controller.release('pointer:2');
  assert.deepEqual(events, ['down:KeyW', 'up:KeyW']);
});

test('allows diagonal movement from independent direction buttons', () => {
  const events = [];
  const controller = new GameplayDpadKeyController({
    onKeyDown: code => events.push(`down:${code}`),
    onKeyUp: code => events.push(`up:${code}`)
  });
  controller.press('pointer:11', 'KeyW');
  controller.press('pointer:12', 'KeyD');
  assert.equal(controller.isPressed('KeyW'), true);
  assert.equal(controller.isPressed('KeyD'), true);
  controller.release('pointer:11');
  controller.release('pointer:12');
  assert.deepEqual(events, ['down:KeyW', 'down:KeyD', 'up:KeyW', 'up:KeyD']);
});

test('reassigning a source releases its previous direction first', () => {
  const events = [];
  const controller = new GameplayDpadKeyController({
    onKeyDown: code => events.push(`down:${code}`),
    onKeyUp: code => events.push(`up:${code}`)
  });
  controller.press('pointer:5', 'KeyW');
  controller.press('pointer:5', 'KeyA');
  assert.deepEqual(events, ['down:KeyW', 'up:KeyW', 'down:KeyA']);
  controller.release('pointer:5');
  assert.deepEqual(events, ['down:KeyW', 'up:KeyW', 'down:KeyA', 'up:KeyA']);
});

test('assistive click pulses release after their bounded duration', () => {
  const clock = fakeClock();
  const events = [];
  const controller = new GameplayDpadKeyController({
    onKeyDown: code => events.push(`down:${code}`),
    onKeyUp: code => events.push(`up:${code}`),
    setTimer: clock.setTimer,
    clearTimer: clock.clearTimer
  });
  controller.pulse('KeyS', 180);
  assert.deepEqual(events, ['down:KeyS']);
  clock.advance(179);
  assert.equal(controller.isPressed('KeyS'), true);
  clock.advance(1);
  assert.deepEqual(events, ['down:KeyS', 'up:KeyS']);
  assert.equal(controller.isPressed('KeyS'), false);
});

test('repeated assistive pulses extend one held key without duplicate keydown', () => {
  const clock = fakeClock();
  const events = [];
  const controller = new GameplayDpadKeyController({
    onKeyDown: code => events.push(`down:${code}`),
    onKeyUp: code => events.push(`up:${code}`),
    setTimer: clock.setTimer,
    clearTimer: clock.clearTimer
  });
  controller.pulse('KeyD', 180);
  clock.advance(100);
  controller.pulse('KeyD', 180);
  assert.deepEqual(events, ['down:KeyD']);
  clock.advance(179);
  assert.equal(controller.isPressed('KeyD'), true);
  clock.advance(1);
  assert.deepEqual(events, ['down:KeyD', 'up:KeyD']);
  assert.equal(clock.pending, 0);
});

test('an assistive pulse cannot release a direction still held by a pointer', () => {
  const clock = fakeClock();
  const events = [];
  const controller = new GameplayDpadKeyController({
    onKeyDown: code => events.push(`down:${code}`),
    onKeyUp: code => events.push(`up:${code}`),
    setTimer: clock.setTimer,
    clearTimer: clock.clearTimer
  });
  controller.press('pointer:9', 'KeyW');
  controller.pulse('KeyW', 120);
  clock.advance(120);
  assert.deepEqual(events, ['down:KeyW']);
  assert.equal(controller.isPressed('KeyW'), true);
  controller.release('pointer:9');
  assert.deepEqual(events, ['down:KeyW', 'up:KeyW']);
});

test('releaseAll clears every active direction and timer exactly once', () => {
  const clock = fakeClock();
  const events = [];
  const controller = new GameplayDpadKeyController({
    onKeyDown: code => events.push(`down:${code}`),
    onKeyUp: code => events.push(`up:${code}`),
    setTimer: clock.setTimer,
    clearTimer: clock.clearTimer
  });
  controller.press('pointer:1', 'KeyW');
  controller.press('pointer:2', 'KeyD');
  controller.pulse('KeyA', 300);
  controller.releaseAll();
  clock.advance(500);
  assert.deepEqual(events, [
    'down:KeyW', 'down:KeyD', 'down:KeyA',
    'up:KeyW', 'up:KeyD', 'up:KeyA'
  ]);
  assert.equal(clock.pending, 0);
  assert.equal(controller.isPressed('KeyW'), false);
  assert.equal(controller.isPressed('KeyA'), false);
  assert.equal(controller.isPressed('KeyD'), false);
});

test('ignores unsupported codes, empty sources and input after disposal', () => {
  const events = [];
  const controller = new GameplayDpadKeyController({
    onKeyDown: code => events.push(`down:${code}`),
    onKeyUp: code => events.push(`up:${code}`)
  });
  assert.equal(controller.press('', 'KeyW'), false);
  assert.equal(controller.press('pointer:1', 'Escape'), false);
  assert.equal(controller.pulse('Space'), false);
  controller.dispose();
  assert.equal(controller.press('pointer:2', 'KeyS'), false);
  assert.deepEqual(events, []);
});

test('index loads the optional D-pad CSS and runtime after the existing gameplay layout layer', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(html, /href="\/calloria-gameplay-dpad-v8192\.css"/);
  assert.match(html, /src="\/js\/calloria-gameplay-dpad-v8192\.js"/);
  assert.match(html, /CALLORIA · RELEASE v8\.19\.5/);
  assert.ok(html.indexOf('calloria-gameplay-layout-recovery-v8190.js') < html.indexOf('calloria-gameplay-dpad-v8192.js'));
});

test('D-pad runtime creates labelled controls and dispatches only supported WASD codes', () => {
  const source = fs.readFileSync(path.join(root, 'js/calloria-gameplay-dpad-v8192.js'), 'utf8');
  assert.match(source, /aria-label', 'Alternative movement buttons'/);
  assert.match(source, /Move forward/);
  assert.match(source, /Move backward/);
  assert.match(source, /calloriaGameplayDpadHelp/);
  assert.match(source, /document\.dispatchEvent\(new KeyboardEvent\(type/);
  assert.match(source, /root\.dataset\.calloriaGameplayKeyboard !== 'open'/);
  assert.match(source, /controller\.releaseAll\(\)/);
});

test('D-pad styles keep joystick mode default and provide visible active/focus states', () => {
  const css = fs.readFileSync(path.join(root, 'calloria-gameplay-dpad-v8192.css'), 'utf8');
  assert.match(css, /\.calloria-gameplay-dpad\s*\{\s*display:\s*none/);
  assert.match(css, /data-calloria-gameplay-dpad="active"/);
  assert.match(css, /\.calloria-dpad-button:focus-visible/);
  assert.match(css, /aria-pressed="true"/);
  assert.match(css, /prefers-reduced-motion/);
});
