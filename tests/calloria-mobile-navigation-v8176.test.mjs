import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  PRIMARY_VIEWS,
  SECONDARY_GROUPS,
  createMobileNavigationPlan
} from '../js/calloria-mobile-navigation-core-v8176.mjs';

const CURRENT_VIEWS = [
  'overview', 'inbound', 'queue', 'outbound', 'digital', 'commitments',
  'agentHandover', 'customerIntel', 'crm', 'knowledge', 'performance',
  'career', 'qa', 'supervisor', 'promiseControl', 'workforce', 'organization'
];

test('keeps the five high-frequency destinations in the mobile dock', () => {
  const plan = createMobileNavigationPlan(CURRENT_VIEWS);
  assert.deepEqual(plan.primary, ['overview', 'inbound', 'digital', 'crm', 'career']);
});

test('places every secondary CALLORIA destination in the More sheet', () => {
  const plan = createMobileNavigationPlan(CURRENT_VIEWS);
  assert.deepEqual(plan.secondary, [
    'queue', 'outbound', 'commitments', 'agentHandover', 'customerIntel',
    'knowledge', 'performance', 'qa', 'supervisor', 'promiseControl',
    'workforce', 'organization'
  ]);
});

test('preserves all current navigation destinations without omissions', () => {
  const plan = createMobileNavigationPlan(CURRENT_VIEWS);
  assert.deepEqual(new Set([...plan.primary, ...plan.secondary]), new Set(CURRENT_VIEWS));
  assert.equal(plan.primary.length + plan.secondary.length, CURRENT_VIEWS.length);
});

test('does not duplicate destinations when source navigation contains duplicates', () => {
  const plan = createMobileNavigationPlan(['overview', 'overview', 'inbound', 'inbound']);
  assert.deepEqual(plan.all, ['overview', 'inbound']);
  assert.deepEqual(plan.primary, ['overview', 'inbound']);
});

test('retains future/unmapped destinations in an Other group', () => {
  const plan = createMobileNavigationPlan(['overview', 'futureReports']);
  assert.deepEqual(plan.secondaryGroups.at(-1), {
    title: 'Other',
    views: ['futureReports']
  });
});

test('ignores malformed and empty destination entries safely', () => {
  const plan = createMobileNavigationPlan([null, undefined, '', '  ', 12, { view: 'inbound' }]);
  assert.deepEqual(plan.all, ['inbound']);
});

test('secondary sections have unique destination ownership', () => {
  const flattened = SECONDARY_GROUPS.flatMap((group) => group.views);
  assert.equal(new Set(flattened).size, flattened.length);
  assert.equal(flattened.some((view) => PRIMARY_VIEWS.includes(view)), false);
});

test('index adds the new runtime after the existing application runtime', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const mainIndex = html.indexOf('src="/js/main.js"');
  const navigationIndex = html.indexOf('src="/js/calloria-mobile-navigation-v8176.js"');
  assert.ok(mainIndex >= 0, 'existing main.js script is retained');
  assert.ok(navigationIndex > mainIndex, 'mobile navigation runs after the existing app module');
  assert.match(html, /data-view="overview"/);
  assert.match(html, /data-view="organization"/);
  assert.match(html, /CALLORIA · RELEASE v8\.17\.7/);
  assert.doesNotMatch(html, /CALLORIA · BUILD 1\.4\.0/);
});

test('mobile CSS removes the overflowing original sidebar and preserves assessment mode', async () => {
  const css = await readFile(new URL('../calloria-mobile-navigation-v8176.css', import.meta.url), 'utf8');
  assert.match(css, /max-width:\s*760px/);
  assert.match(css, /body\.calloria-mobile-nav-ready \.sidebar\s*\{\s*display:\s*none !important/s);
  assert.match(css, /calloria-assessment-mode/);
  assert.match(css, /safe-area-inset-bottom/);
});
