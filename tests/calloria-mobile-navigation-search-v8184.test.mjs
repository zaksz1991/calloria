import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  normaliseNavigationSearchText,
  filterNavigationDestinations,
  buildNavigationSearchStatus
} from '../js/calloria-mobile-navigation-search-core-v8184.mjs';

const items = [
  { view: 'queue', label: 'Queue management', text: 'Queue' },
  { view: 'commitments', label: 'Customer callback commitments', text: 'Promises' },
  { view: 'customerIntel', label: 'Customer intelligence', text: 'Customer lab' },
  { view: 'knowledge', label: 'Knowledge base', text: 'Intel' },
  { view: 'qa', label: 'Human quality assurance', text: 'Quality assurance' },
  { view: 'workforce', label: 'Workforce intelligence', text: 'People & systems' },
  { view: 'organization', label: 'Organisation administration', text: 'Organisation' }
];

test('normalises case, accents, punctuation and repeated whitespace', () => {
  assert.equal(normaliseNavigationSearchText('  QUALITÉ &   People  '), 'qualite people');
});

test('empty query returns all valid destination views in source order', () => {
  assert.deepEqual(filterNavigationDestinations(items, '  '), items.map((item) => item.view));
});

test('matches destination labels and visible names without requiring exact words', () => {
  assert.deepEqual(filterNavigationDestinations(items, 'promise'), ['commitments']);
  assert.deepEqual(filterNavigationDestinations(items, 'intel'), ['customerIntel', 'knowledge', 'workforce']);
});

test('matches view identifiers for destinations with short display names', () => {
  assert.deepEqual(filterNavigationDestinations(items, 'customerintel'), ['customerIntel']);
  assert.deepEqual(filterNavigationDestinations(items, 'organization'), ['organization']);
});

test('matches multi-word queries across label and text fields', () => {
  assert.deepEqual(filterNavigationDestinations(items, 'customer intelligence'), ['customerIntel']);
});

test('does not return malformed entries or duplicate view results', () => {
  const mixed = [...items, null, { view: 2, label: 'bad' }, items[0]];
  assert.deepEqual(filterNavigationDestinations(mixed, 'queue'), ['queue', 'queue']);
});

test('returns no results for an unmatched term', () => {
  assert.deepEqual(filterNavigationDestinations(items, 'payroll export'), []);
});

test('reports full-list and filtered result counts accessibly', () => {
  assert.equal(buildNavigationSearchStatus(7, 7, ''), 'Showing all 7 destinations.');
  assert.equal(buildNavigationSearchStatus(1, 7, 'queue'), 'Showing 1 of 7 destinations. One match found.');
  assert.equal(buildNavigationSearchStatus(0, 7, 'unknown'), 'No destinations match “unknown”. Try another search.');
  assert.equal(buildNavigationSearchStatus(0, 0, ''), 'No destinations are available.');
});

test('navigation runtime creates labelled live search and filters only More-sheet items', async () => {
  const runtime = await readFile(new URL('../js/calloria-mobile-navigation-v8176.js', import.meta.url), 'utf8');
  assert.match(runtime, /calloria-mobile-nav-search-v8184\.css/);
  assert.match(runtime, /role', 'search'/);
  assert.match(runtime, /aria-live', 'polite'/);
  assert.match(runtime, /groupsHost\.querySelectorAll\('\.calloria-mobile-nav-item\[data-view\]'\)/);
  assert.match(runtime, /group\.hidden = !group\.querySelector/);
  assert.match(runtime, /getDialogFocusableElements\(sheet\)/);
  assert.match(runtime, /shouldContainDialogFocus\(sheet, event\.target\)/);
});

test('release page keeps all 17 route identifiers and advances the visible release label', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const matches = [...html.matchAll(/data-view="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(new Set(matches).size, 17);
  assert.match(html, /CALLORIA · RELEASE v8\.18\.9/);
  assert.doesNotMatch(html, /CALLORIA · RELEASE v8\.18\.3/);
});

test('search stylesheet is mobile-scoped, responsive and supports forced-colour focus', async () => {
  const css = await readFile(new URL('../calloria-mobile-nav-search-v8184.css', import.meta.url), 'utf8');
  assert.match(css, /@media\s*\(max-width:\s*760px\)/);
  assert.match(css, /min-height:\s*48px/);
  assert.match(css, /:focus-visible/);
  assert.match(css, /@media\s*\(forced-colors:\s*active\)/);
  assert.match(css, /\[hidden\]\s*\{\s*display:\s*none !important/s);
});
