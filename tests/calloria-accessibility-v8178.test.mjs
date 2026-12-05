import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  buildPageAnnouncement,
  chooseContentTarget,
  shouldAnnounceView,
  normaliseAccessibleLabel
} from '../js/calloria-accessibility-core-v8178.mjs';

const root = new URL('..', import.meta.url);
const read = (name) => readFile(new URL(name, root), 'utf8');

test('announces active workspace and its page heading without repeating the route label', () => {
  assert.equal(buildPageAnnouncement({ activeLabel: 'Inbound desk', heading: 'Customer queue' }), 'Inbound desk: Customer queue');
  assert.equal(buildPageAnnouncement({ activeLabel: 'Career', heading: 'Career' }), 'Career');
});

test('falls back to the active destination or a generic update', () => {
  assert.equal(buildPageAnnouncement({ activeLabel: 'Cases' }), 'Cases view loaded');
  assert.equal(buildPageAnnouncement(), 'CALLORIA workspace updated');
});

test('chooses the visible content surface for skip navigation', () => {
  assert.equal(chooseContentTarget({ viewRootVisible: true, launchScreenVisible: true, mainVisible: true }), '#viewRoot');
  assert.equal(chooseContentTarget({ launchScreenVisible: true, mainVisible: true }), '#gameLaunchScreen');
  assert.equal(chooseContentTarget({ mainVisible: true }), '.main-area');
  assert.equal(chooseContentTarget(), null);
});

test('does not announce route changes while the application is in immersive gameplay', () => {
  assert.equal(shouldAnnounceView({ bodyClasses: [], hasViewRoot: true }), true);
  assert.equal(shouldAnnounceView({ bodyClasses: ['calloria-game-launch'], hasViewRoot: true }), false);
  assert.equal(shouldAnnounceView({ bodyClasses: ['calloria-game-playing'], hasViewRoot: true }), false);
  assert.equal(shouldAnnounceView({ bodyClasses: ['calloria-immersive'], hasViewRoot: true }), false);
  assert.equal(shouldAnnounceView({ bodyClasses: [], hasViewRoot: false }), false);
});

test('normalises accessible names and strips zero-width characters', () => {
  assert.equal(normaliseAccessibleLabel('  Inbound\u200b   desk  '), 'Inbound desk');
});

test('index includes accessibility styling and runtime after the existing feature modules', async () => {
  const html = await read('index.html');
  assert.match(html, /href="\/calloria-accessibility-v8178\.css"/);
  assert.match(html, /src="\/js\/calloria-accessibility-v8178\.js"/);
  assert.match(html, /src="\/js\/main\.js"/);
  assert.match(html, /src="\/js\/calloria-mobile-navigation-v8176\.js"/);
  assert.match(html, /src="\/js\/calloria-assessment-mobile-v8177\.js"/);
  assert.match(html, /CALLORIA · RELEASE v8\.18\.4/);
});

test('accessibility runtime provides skip navigation, status announcements and reduced-motion-aware scrolling', async () => {
  const js = await read('js/calloria-accessibility-v8178.js');
  assert.match(js, /Skip to main content/);
  assert.match(js, /aria-live/);
  assert.match(js, /aria-atomic/);
  assert.match(js, /MutationObserver/);
  assert.match(js, /prefers-reduced-motion/);
  assert.match(js, /scrollIntoView/);
});

test('accessibility CSS supports focus visibility, contrast modes and reduced motion', async () => {
  const css = await read('calloria-accessibility-v8178.css');
  assert.match(css, /:focus-visible/);
  assert.match(css, /prefers-contrast:\s*more/);
  assert.match(css, /forced-colors:\s*active/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /calloria-skip-link/);
});

test('previous navigation and mobile-assessment modules remain in the package', async () => {
  const html = await read('index.html');
  assert.match(html, /calloria-mobile-navigation-v8176\.js/);
  assert.match(html, /calloria-assessment-mobile-v8177\.js/);
  await read('js/calloria-mobile-navigation-v8176.js');
  await read('js/calloria-assessment-mobile-v8177.js');
});
