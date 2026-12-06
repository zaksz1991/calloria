import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  buildNavigationEmptyState,
  shouldRestoreNavigationSearchFocus
} from '../js/calloria-navigation-search-state-core-v8186.mjs';

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

test('shows the no-results message when a query matches no destinations', () => {
  assert.deepEqual(buildNavigationEmptyState(0, 12, 'payroll export'), {
    hidden: false,
    text: 'No workspaces match your search.'
  });
});

test('hides the empty state when at least one destination matches', () => {
  assert.deepEqual(buildNavigationEmptyState(2, 12, 'case'), { hidden: true, text: '' });
});

test('shows the inventory empty state when no secondary destinations exist', () => {
  assert.deepEqual(buildNavigationEmptyState(0, 0, ''), {
    hidden: false,
    text: 'No additional workspaces are currently available.'
  });
});

test('trims search input before deciding whether the state is a no-results query', () => {
  assert.deepEqual(buildNavigationEmptyState(0, 8, '   '), {
    hidden: false,
    text: 'No additional workspaces are currently available.'
  });
});

test('restores search focus if the active destination is filtered out', () => {
  assert.equal(shouldRestoreNavigationSearchFocus('workforce', new Set(['queue'])), true);
  assert.equal(shouldRestoreNavigationSearchFocus('queue', new Set(['queue'])), false);
  assert.equal(shouldRestoreNavigationSearchFocus('', new Set(['queue'])), false);
});

test('accepts a plain array of matched views for focus decision', () => {
  assert.equal(shouldRestoreNavigationSearchFocus('workforce', ['queue', 'crm']), true);
  assert.equal(shouldRestoreNavigationSearchFocus('crm', ['queue', 'crm']), false);
});

test('mobile navigation runtime uses explicit match state instead of group count', async () => {
  const runtime = await read('js/calloria-mobile-navigation-v8176.js');
  assert.match(runtime, /buildNavigationEmptyState\(/);
  assert.match(runtime, /emptyState\.hidden = emptyStateModel\.hidden/);
  assert.match(runtime, /emptyState\.textContent = emptyStateModel\.text/);
  assert.doesNotMatch(runtime, /emptyState\.hidden = groups\.length > 0/);
});

test('runtime restores focus to search when a live update hides the focused destination', async () => {
  const runtime = await read('js/calloria-mobile-navigation-v8176.js');
  assert.match(runtime, /focusedDestination/);
  assert.match(runtime, /shouldRestoreNavigationSearchFocus\(focusedDestination\.dataset\.view, matchedViews\)/);
  assert.match(runtime, /searchInput\.focus\(\{ preventScroll: true \}\)/);
});

test('empty-state CSS respects the hidden attribute and forced-colour mode', async () => {
  const css = await read('calloria-navigation-search-state-v8186.css');
  assert.match(css, /\.calloria-mobile-nav-empty\[hidden\]\s*\{\s*display:\s*none !important/s);
  assert.match(css, /\.calloria-mobile-nav-empty:not\(\[hidden\]\)/);
  assert.match(css, /@media\s*\(forced-colors:\s*active\)/);
});

test('release HTML declares v8.19.2 and preserves all 17 navigation routes', async () => {
  const html = await read('index.html');
  const views = [...html.matchAll(/data-view="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(new Set(views).size, 17);
  assert.match(html, /CALLORIA · RELEASE v8\.19\.2/);
  assert.doesNotMatch(html, /CALLORIA · RELEASE v8\.18\.5/);
});
