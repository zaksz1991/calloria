#!/usr/bin/env python3
"""Playwright smoke checks against a synthetic fixture matching inspected page markup."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json
import re

ROOT = Path(__file__).resolve().parents[1]
FIXTURE = ROOT / 'tests' / 'fixtures' / 'knowledge-operations-v8154.html'
OUT = ROOT / 'TEST-BROWSER-SMOKE-v8.15.4.json'
VIEWPORTS = [
    ('phone-320', 320, 740),
    ('phone-360', 360, 800),
    ('phone-390', 390, 844),
    ('phone-430', 430, 932),
    ('landscape-844', 844, 390),
    ('tablet-768', 768, 1024),
    ('compact-desktop-900', 900, 700),
    ('desktop-1024', 1024, 768),
    ('desktop-1280', 1280, 800),
]
base_css = (ROOT / 'tests' / 'fixtures' / 'base.css').read_text()
mobile_css = (ROOT / 'public' / 'calloria-knowledge-operations-mobile-v8154.css').read_text()
runtime_js = (ROOT / 'public' / 'calloria-knowledge-operations-mobile-v8154.js').read_text()
fixture_html = FIXTURE.read_text()
fixture_html = re.sub(r'<link rel="stylesheet" href="base.css">', f'<style>{base_css}</style>', fixture_html)
fixture_html = re.sub(r'<link rel="stylesheet" href="../../public/calloria-knowledge-operations-mobile-v8154\.css">', f'<style>{mobile_css}</style>', fixture_html)
fixture_html = re.sub(r'<script src="../../public/calloria-knowledge-operations-mobile-v8154\.js"></script>', f'<script>{runtime_js}</script>', fixture_html)
results = []

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    for name, width, height in VIEWPORTS:
        page = browser.new_page(viewport={'width': width, 'height': height}, device_scale_factor=1)
        page.set_default_timeout(7000)
        page.set_content(fixture_html, wait_until='domcontentloaded')
        page.wait_for_selector('.ko-mobile-nav-toggle', state='attached')
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        def check(label, condition, detail=''):
            results.append({'viewport': name, 'width': width, 'height': height, 'check': label, 'passed': bool(condition), 'detail': detail})
        mobile = width <= 760
        dimensions = page.evaluate('({inner: innerWidth, doc: document.documentElement.scrollWidth, body: document.body.scrollWidth})')
        check('no-horizontal-overflow-initial', dimensions['doc'] <= width + 1 and dimensions['body'] <= width + 1, str(dimensions))
        menu = page.locator('.ko-mobile-nav-toggle')
        check('mobile-menu-button-visibility', menu.is_visible() == mobile)
        if mobile:
            page.screenshot(path=str(ROOT / 'evidence' / f'{name}-records-view.png'), full_page=False)
            check('record-library-initially-visible', page.locator('.ko-record-panel').is_visible())
            check('editor-hidden-until-selection', not page.locator('.ko-editor-panel').is_visible())
            menu.click()
            page.screenshot(path=str(ROOT / 'evidence' / f'{name}-menu-open.png'), full_page=False)
            check('menu-opens-and-aria-updates', page.locator('.ko-topbar nav').is_visible() and menu.get_attribute('aria-expanded') == 'true')
            page.keyboard.press('Escape')
            check('escape-closes-menu-and-restores-focus', not page.locator('.ko-topbar nav').is_visible() and menu.evaluate('(el) => document.activeElement === el'))
            page.locator('#ko-record-list .ko-record').nth(1).click()
            check('select-record-opens-editor-view', page.locator('.ko-editor-panel').is_visible() and not page.locator('.ko-record-panel').is_visible())
            check('back-to-records-control-visible', page.locator('.ko-mobile-back-records').is_visible())
            back_box = page.locator('.ko-mobile-back-records').bounding_box()
            header_box = page.locator('.ko-topbar').bounding_box()
            check('back-control-clears-sticky-header', bool(back_box and header_box and back_box['y'] >= header_box['y'] + header_box['height'] - 1), str({'back': back_box, 'header': header_box}))
            page.keyboard.press('Escape')
            check('escape-from-editor-restores-record-list-and-search-focus', page.locator('.ko-record-panel').is_visible() and page.locator('#ko-search').evaluate('(el) => document.activeElement === el'))
            page.locator('#ko-record-list .ko-record').nth(1).click()
            page.screenshot(path=str(ROOT / 'evidence' / f'{name}-record-selected.png'), full_page=False)
            page.locator('.ko-mobile-back-records').click()
            check('back-control-restores-record-library', page.locator('.ko-record-panel').is_visible() and not page.locator('.ko-editor-panel').is_visible())
            page.locator('#ko-new-record').click()
            check('new-record-opens-editor-view', page.locator('.ko-editor-panel').is_visible() and not page.locator('.ko-record-panel').is_visible())
            action_box = page.locator('#ko-record-actions').bounding_box()
            previous_box = page.locator('#ko-record-actions').evaluate('(el) => { const p = el.previousElementSibling; const r = p?.getBoundingClientRect(); return r ? {top:r.top,bottom:r.bottom} : null; }')
            check('action-area-follows-content-without-overlap', bool(action_box and previous_box and action_box['y'] >= previous_box['bottom'] - 1), str({'actions': action_box, 'previous': previous_box}))
            page.locator('#ko-record-actions').scroll_into_view_if_needed()
            action_button_box = page.locator('#ko-save-draft').bounding_box()
            check('action-area-remains-reachable', bool(action_button_box and action_button_box['y'] >= -1 and action_button_box['y'] + action_button_box['height'] <= height + 1), str(action_button_box))
            page.screenshot(path=str(ROOT / 'evidence' / f'{name}-actions-view.png'), full_page=False)
            page.evaluate('window.scrollTo(0, document.body.scrollHeight)')
            page.wait_for_timeout(30)
            dims2 = page.evaluate('({inner: innerWidth, doc: document.documentElement.scrollWidth, body: document.body.scrollWidth})')
            check('no-horizontal-overflow-after-form-and-scroll', dims2['doc'] <= width + 1 and dims2['body'] <= width + 1, str(dims2))
            check('announcement-form-remains-accessible', page.locator('#ko-announcement-form').count() == 1)
            page.screenshot(path=str(ROOT / 'evidence' / f'{name}-after-scroll.png'), full_page=False)
        else:
            check('desktop-navigation-remains-visible', page.locator('.ko-topbar nav').is_visible())
            check('desktop-library-and-editor-both-visible', page.locator('.ko-record-panel').is_visible() and page.locator('.ko-editor-panel').is_visible())
            page.locator('#ko-record-list .ko-record').nth(1).click()
            check('desktop-selection-does-not-hide-panels', page.locator('.ko-record-panel').is_visible() and page.locator('.ko-editor-panel').is_visible())
            check('desktop-menu-button-hidden', not menu.is_visible())
        check('no-runtime-errors', not errors, '; '.join(errors))
        page.screenshot(path=str(ROOT / 'evidence' / f'{name}-final-viewport.png'), full_page=False)
        page.close()
    browser.close()

summary = {
    'suite': 'FLOORSHIFT 3D v8.15.4 Knowledge Operations Mobile',
    'browser': 'Chromium via Playwright',
    'fixture': 'Synthetic fixture matching inspected knowledge-operations.html DOM anchors and baseline CSS selectors; not live production.',
    'viewports': [{'name': n, 'width': w, 'height': h} for n, w, h in VIEWPORTS],
    'total_checks': len(results),
    'passed': sum(1 for x in results if x['passed']),
    'failed': [x for x in results if not x['passed']],
    'results': results,
}
OUT.write_text(json.dumps(summary, indent=2) + '\n')
print(f"Browser checks: {summary['passed']}/{summary['total_checks']} passed; failures={len(summary['failed'])}")
if summary['failed']:
    for item in summary['failed']:
        print(item)
    raise SystemExit(1)
