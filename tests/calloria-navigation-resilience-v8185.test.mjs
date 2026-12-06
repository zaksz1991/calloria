import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  normaliseNavigationInventory,
  navigationInventorySignature,
  hasNavigationInventoryChanged,
  buildNavigationInventoryStatus
} from '../js/calloria-navigation-inventory-core-v8185.mjs';

const root = new URL('..', import.meta.url);
const read = (name) => readFile(new URL(name, root), 'utf8');

const initial = [
  { view: 'overview', label: 'Overview', text: 'Home' },
  { view: 'inbound', label: 'Inbound desk', text: 'Inbound' },
  { view: 'queue', label: 'Queue management', text: 'Queue' }
];

test('normalises destination identifiers, labels, visible text and disabled state', () => {
  assert.deepEqual(normaliseNavigationInventory([
    { view: ' inbound ', label: ' Inbound desk ', text: ' Inbound ', disabled: 1 },
    { view: 'queue', label: '', text: 'Queue' }
  ]), [
    { view: 'inbound', label: 'Inbound desk', text: 'Inbound', disabled: true },
    { view: 'queue', label: '', text: 'Queue', disabled: false }
  ]);
});

test('ignores malformed, hidden and aria-hidden destinations', () => {
  assert.deepEqual(normaliseNavigationInventory([
    null,
    { view: '', label: 'No route' },
    { view: 12, label: 'Invalid route' },
    { view: 'secret', hidden: true },
    { view: 'private', ariaHidden: true },
    { view: 'visible', label: 'Visible' }
  ]).map((item) => item.view), ['visible']);
});

test('deduplicates repeated view identifiers using the first source record', () => {
  const result = normaliseNavigationInventory([
    { view: 'queue', label: 'Queue' },
    { view: 'queue', label: 'Duplicate queue' },
    { view: 'crm', label: 'CRM' }
  ]);
  assert.deepEqual(result.map((item) => item.view), ['queue', 'crm']);
  assert.equal(result[0].label, 'Queue');
});

test('inventory signature ignores label/disabled state but preserves route order', () => {
  const updatedLabels = [
    { view: 'overview', label: 'Home', disabled: true },
    { view: 'inbound', label: 'Inbound desk (updated)' },
    { view: 'queue', label: 'Queue' }
  ];
  assert.equal(navigationInventorySignature(initial), navigationInventorySignature(updatedLabels));
  assert.equal(hasNavigationInventoryChanged(initial, updatedLabels), false);
  assert.equal(hasNavigationInventoryChanged(initial, [...initial].reverse()), true);
});

test('detects newly added, removed and permission-hidden destinations', () => {
  assert.equal(hasNavigationInventoryChanged(initial, [...initial, { view: 'workforce' }]), true);
  assert.equal(hasNavigationInventoryChanged(initial, initial.slice(0, 2)), true);
  assert.equal(hasNavigationInventoryChanged(initial, [
    ...initial.slice(0, 2), { view: 'queue', hidden: true }
  ]), true);
});

test('treats malformed inventory inputs as an empty structure', () => {
  assert.deepEqual(normaliseNavigationInventory(null), []);
  assert.equal(navigationInventorySignature(undefined), '[]');
  assert.equal(hasNavigationInventoryChanged(null, []), false);
});

test('reports navigation availability without leaking destination identifiers', () => {
  assert.equal(buildNavigationInventoryStatus(0), 'No additional workspaces are currently available.');
  assert.equal(buildNavigationInventoryStatus(1), '1 workspace is available.');
  assert.equal(buildNavigationInventoryStatus(17), '17 workspaces are available.');
  assert.equal(buildNavigationInventoryStatus(-3), 'No additional workspaces are currently available.');
});

test('mobile navigation reads the live sidebar inventory rather than freezing initial routes', async () => {
  const runtime = await read('js/calloria-mobile-navigation-v8176.js');
  assert.match(runtime, /function readSourceInventory\(\)/);
  assert.match(runtime, /sidebar\.querySelectorAll\('\.nav-item\[data-view\]'\)/);
  assert.match(runtime, /normaliseNavigationInventory\(rawRecords\)/);
  assert.match(runtime, /function rebuildNavigationStructure\(/);
  assert.match(runtime, /hasNavigationInventoryChanged\(inventory, nextInventory\)/);
});

test('runtime rebuilds groups and dock while preserving focus for surviving More destinations', async () => {
  const runtime = await read('js/calloria-mobile-navigation-v8176.js');
  assert.match(runtime, /primarySlot\.replaceChildren\(\)/);
  assert.match(runtime, /groupsHost\.replaceChildren\(emptyState\)/);
  assert.match(runtime, /wasFocusedInsideGroups/);
  assert.match(runtime, /wasFocusedInDock/);
  assert.match(runtime, /const fallback = wasFocusedInsideGroups \? searchInput : moreButton/);
  assert.match(runtime, /\(replacement \|\| fallback\)\.focus\(\{ preventScroll: true \}\)/);
  assert.match(runtime, /createMobileNavigationPlan\(inventory\.map/);
});

test('sidebar observer watches permission, visibility and route-identity changes', async () => {
  const runtime = await read('js/calloria-mobile-navigation-v8176.js');
  assert.match(runtime, /attributeFilter: \['class', 'style', 'disabled', 'aria-disabled', 'aria-label', 'aria-hidden', 'hidden', 'data-view'\]/);
  assert.match(runtime, /new MutationObserver\(scheduleNavigationSync\)/);
  assert.match(runtime, /queueMicrotask\(\(\) =>/);
});

test('unknown new destinations remain reachable through the existing Other group', async () => {
  const runtime = await read('js/calloria-mobile-navigation-core-v8176.mjs');
  assert.match(runtime, /secondaryGroups\.push\(\{ title: 'Other', views: overflow \}\)/);
});

test('the actual navigation planner keeps newly registered routes reachable under Other', async () => {
  const { createMobileNavigationPlan } = await import('../js/calloria-mobile-navigation-core-v8176.mjs');
  const plan = createMobileNavigationPlan(['overview', 'inbound', 'career', 'lateAddedWorkspace']);
  assert.deepEqual(plan.primary, ['overview', 'inbound', 'career']);
  assert.deepEqual(plan.secondaryGroups.at(-1), { title: 'Other', views: ['lateAddedWorkspace'] });
});

test('release page preserves existing 17 destinations and advances to v8.19.5', async () => {
  const html = await read('index.html');
  const views = [...html.matchAll(/data-view="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(new Set(views).size, 17);
  assert.match(html, /CALLORIA · RELEASE v8\.19\.5/);
  assert.doesNotMatch(html, /CALLORIA · RELEASE v8\.18\.5/);
});

test('new dynamic navigation stylesheet keeps the empty state accessible in forced colours', async () => {
  const css = await read('calloria-navigation-resilience-v8185.css');
  assert.match(css, /\.calloria-mobile-nav-empty/);
  assert.match(css, /@media\s*\(forced-colors:\s*active\)/);
  assert.match(css, /CanvasText/);
});
