import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const runtime = read('public/calloria-mobile-first-v814.js');
const css = read('public/calloria-mobile-first-v814.css');
const fixture = read('tests/fixtures/mobile-route-headers-v8143.html');

test('header enhancement supports generic header nav and Customer Care header metadata', () => {
  assert.match(runtime, /'header nav'/);
  assert.match(runtime, /'\.header-meta'/);
  assert.match(runtime, /header\.dataset\.calloriaMobileHeader = 'true'/);
  assert.match(runtime, /nav\.dataset\.calloriaMobileOpen = 'false'/);
});

test('all enhanced header children receive the same mobile drawer contract', () => {
  assert.match(css, /header\[data-calloria-mobile-header="true"\] > \[data-calloria-mobile-menu="true"\]/);
  assert.match(css, /\[data-calloria-mobile-open="true"\]/);
  assert.match(css, /position:\s*fixed\s*!important/);
  assert.match(css, /max-height:\s*calc\(100dvh/);
});

test('drawer links and buttons are full-width, readable touch targets', () => {
  assert.match(css, /min-height:\s*48px\s*!important/);
  assert.match(css, /width:\s*100%\s*!important/);
  assert.match(css, /white-space:\s*normal\s*!important/);
  assert.match(css, /overflow-wrap:\s*anywhere\s*!important/);
});

test('menu state exposes ARIA visibility and restores focus on Escape', () => {
  assert.match(runtime, /nav\.setAttribute\('aria-hidden', String\(headerDrawerMedia\.matches\)\)/);
  assert.match(runtime, /nav\.setAttribute\('aria-hidden', 'false'\)/);
  assert.match(runtime, /close\(\{ restoreFocus: true \}\)/);
  assert.match(runtime, /const HEADER_DRAWER_QUERY = '\(max-width: 900px\)'/);
  assert.match(runtime, /headerDrawerMedia\.addEventListener/);
  assert.match(runtime, /toggle\.focus\(\{ preventScroll: true \}\)/);
});

test('confirmed page variants are represented in the route fixture', () => {
  for (const token of ['desk-header', 'crm-header', 'care-header', 'header-meta', 'topnav']) {
    assert.ok(fixture.includes(token), `Fixture is missing ${token}`);
  }
});

test('desktop navigation is restored outside the mobile breakpoint', () => {
  assert.match(css, /@media\s*\(min-width:\s*901px\)/);
  assert.match(css, /position:\s*static\s*!important/);
  assert.match(css, /overflow:\s*visible\s*!important/);
});

test('existing simulator dock and table behaviour are preserved', () => {
  assert.match(runtime, /function installGameDock\(\)/);
  assert.match(runtime, /function installTableScrollRegions\(\)/);
  assert.match(runtime, /data-calloria-mobile-primary/);
  assert.match(runtime, /calloria-mobile-table-scroll/);
});

test('runtime identifies the v8.14.3 mobile layer', () => {
  assert.match(runtime, /dataset\.calloriaMobileFirst = '8\.14\.3'/);
  assert.match(runtime, /dataset\.calloriaMobileLayer = '8\.14\.3'/);
  assert.match(runtime, /CALLORIA MOBILE LAYOUT AUDIT · v8\.14\.3/);
});
