#!/usr/bin/env python3
"""Chromium smoke suite for the v8.15.2 synthetic Case Desk / Customer 360 fixtures."""
from __future__ import annotations
import json
import re
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
EVIDENCE = ROOT / 'evidence'
EVIDENCE.mkdir(exist_ok=True)

VIEWPORTS = [
    ('phone-320', 320, 740),
    ('phone-360', 360, 800),
    ('phone-390', 390, 844),
    ('phone-430', 430, 932),
    ('phone-landscape', 844, 390),
    ('tablet', 768, 1024),
    ('compact-desktop', 1024, 768),
    ('desktop', 1440, 900),
]

def main():
    css_source = (ROOT / 'public/calloria-case-crm-mobile-v8152.css').read_text(encoding='utf-8')
    runtime_source = (ROOT / 'public/calloria-case-crm-mobile-v8152.js').read_text(encoding='utf-8')
    def fixture_html(filename, page_name):
        html = (ROOT / 'tests/fixtures' / filename).read_text(encoding='utf-8')
        html = re.sub(r'<link rel="stylesheet" href="../../public/calloria-case-crm-mobile-v8152\.css">', '', html)
        html = re.sub(r'<script type="module" src="../../public/calloria-case-crm-mobile-v8152\.js"[^>]*></script>', f'<script data-calloria-case-crm-mobile-v8152="runtime" data-calloria-mobile-page="{page_name}"></script>', html)
        return html
    results = []
    failures = []
    count = 0

    def check(label, condition, details=''):
        nonlocal count
        count += 1
        results.append({'test': label, 'passed': bool(condition), 'details': details})
        if not condition:
            failures.append(f'{label}: {details}')

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox'])
            for name, width, height in VIEWPORTS:
                mobile = width <= 900
                page = browser.new_page(viewport={'width': width, 'height': height}, device_scale_factor=1)
                page.set_content(fixture_html('case-desk-v8152.html', 'case-desk'), wait_until='domcontentloaded')
                page.add_style_tag(content=css_source)
                page.add_script_tag(content=runtime_source)
                page.wait_for_selector('.calloria-workspace-nav-toggle', state='attached')
                metrics = page.evaluate('({w:innerWidth,doc:document.documentElement.scrollWidth,body:document.body.scrollWidth})')
                check(f'case:{name}:no-horizontal-overflow', metrics['doc'] <= metrics['w'] + 1 and metrics['body'] <= metrics['w'] + 1, str(metrics))
                toggle = page.locator('.calloria-workspace-nav-toggle')
                check(f'case:{name}:nav-toggle-visibility', toggle.is_visible() == mobile)
                if mobile:
                    check(f'case:{name}:menu-starts-closed', page.locator('.desk-header nav').evaluate('(n)=>n.hidden'))
                    toggle.click()
                    check(f'case:{name}:menu-opens', page.locator('.desk-header nav').is_visible() and toggle.get_attribute('aria-expanded') == 'true')
                    page.keyboard.press('Escape')
                    check(f'case:{name}:escape-closes-and-restores-focus', page.locator('.desk-header nav').evaluate('(n)=>n.hidden') and page.evaluate('document.activeElement.classList.contains("calloria-workspace-nav-toggle")'))
                    toggle.click()
                    page.locator('.desk-header nav a').first.click()
                    check(f'case:{name}:navigation-selection-closes-menu', page.locator('.desk-header nav').evaluate('(n)=>n.hidden'))
                else:
                    check(f'case:{name}:desktop-nav-remains-visible', page.locator('.desk-header nav').is_visible())

                page.locator('.case-card').first.click()
                page.wait_for_function("document.querySelector('#case-detail-panel .detail-header') !== null")
                check(f'case:{name}:case-detail-renders', page.locator('#case-detail-panel .detail-header').count() == 1)
                if mobile:
                    check(f'case:{name}:queue-collapses-on-selection', page.locator('.queue-panel').evaluate('(n)=>getComputedStyle(n).display') == 'none')
                    check(f'case:{name}:back-to-queue-control-visible', page.locator('.calloria-case-mobile-back').is_visible())
                    page.screenshot(path=str(EVIDENCE / f'{name}-case-selected.png'), full_page=True)
                    page.locator('.calloria-case-mobile-back').click()
                    check(f'case:{name}:back-restores-case-queue', page.locator('.queue-panel').is_visible() and not page.locator('.desk-shell').evaluate('(n)=>n.classList.contains("calloria-case-selected")'))
                else:
                    check(f'case:{name}:desktop-keeps-two-panel-workspace', page.locator('.queue-panel').is_visible() and not page.locator('.calloria-case-mobile-back').is_visible())
                page.close()

                page = browser.new_page(viewport={'width': width, 'height': height}, device_scale_factor=1)
                page.set_content(fixture_html('customer-360-v8152.html', 'customer-360'), wait_until='domcontentloaded')
                page.add_style_tag(content=css_source)
                page.add_script_tag(content=runtime_source)
                page.wait_for_selector('.calloria-workspace-nav-toggle', state='attached')
                metrics = page.evaluate('({w:innerWidth,doc:document.documentElement.scrollWidth,body:document.body.scrollWidth})')
                check(f'crm:{name}:no-horizontal-overflow', metrics['doc'] <= metrics['w'] + 1 and metrics['body'] <= metrics['w'] + 1, str(metrics))
                toggle = page.locator('.calloria-workspace-nav-toggle')
                check(f'crm:{name}:nav-toggle-visibility', toggle.is_visible() == mobile)
                if mobile:
                    check(f'crm:{name}:menu-starts-closed', page.locator('.crm-header nav').evaluate('(n)=>n.hidden'))
                    toggle.click()
                    check(f'crm:{name}:menu-opens', page.locator('.crm-header nav').is_visible())
                    page.keyboard.press('Escape')
                    check(f'crm:{name}:escape-closes-and-restores-focus', page.locator('.crm-header nav').evaluate('(n)=>n.hidden') and page.evaluate('document.activeElement.classList.contains("calloria-workspace-nav-toggle")'))
                else:
                    check(f'crm:{name}:desktop-nav-remains-visible', page.locator('.crm-header nav').is_visible())

                page.locator('.result-card').first.click()
                page.wait_for_function("!document.querySelector('#profile-content').hidden")
                check(f'crm:{name}:profile-load-state-detected', page.locator('.crm-shell').evaluate('(n)=>n.classList.contains("calloria-customer-selected")'))
                if mobile:
                    check(f'crm:{name}:search-panel-collapses-after-selection', page.locator('.sidebar-card').evaluate('(n)=>getComputedStyle(n).display') == 'none')
                    check(f'crm:{name}:return-to-search-control-visible', page.locator('.calloria-customer-search-back').is_visible())
                    page.screenshot(path=str(EVIDENCE / f'{name}-customer-selected.png'), full_page=True)
                    page.locator('.calloria-customer-search-back').click()
                    page.wait_for_function('document.activeElement && document.activeElement.id === "customer-search"')
                    check(f'crm:{name}:back-restores-search', page.locator('.sidebar-card').is_visible() and page.locator('#customer-search').evaluate('(n)=>document.activeElement===n'))
                    # Reopen the selected profile and test the create-record dialog.
                    page.locator('.result-card').first.click()
                else:
                    check(f'crm:{name}:desktop-keeps-search-and-profile-visible', page.locator('.sidebar-card').is_visible() and page.locator('.calloria-customer-search-back').evaluate('(n)=>getComputedStyle(n).display') == 'none')

                page.locator('#new-contact-button').click()
                dialog = page.locator('#new-contact-dialog')
                page.wait_for_function("document.querySelector('#new-contact-dialog').open")
                dialog_rect = dialog.evaluate('(n)=>({top:n.getBoundingClientRect().top,bottom:n.getBoundingClientRect().bottom,height:n.getBoundingClientRect().height})')
                check(f'crm:{name}:create-dialog-fits-viewport', dialog_rect['top'] >= -1 and dialog_rect['bottom'] <= height + 1 and dialog_rect['height'] <= height + 1, str(dialog_rect))
                check(f'crm:{name}:create-form-is-scrollable', page.locator('#new-contact-form').evaluate('(n)=>getComputedStyle(n).overflowY === "auto"') == mobile or not mobile)
                if mobile:
                    page.locator('#new-contact-form').evaluate('(n)=>n.scrollTop=n.scrollHeight')
                    sticky = page.locator('#new-contact-form button[type="submit"]').bounding_box()
                    dialog_box = dialog.bounding_box()
                    check(f'crm:{name}:submit-action-remains-visible-at-form-end', sticky['y'] + sticky['height'] <= dialog_box['y'] + dialog_box['height'] + 2, str({'submit': sticky, 'dialog': dialog_box}))
                    page.screenshot(path=str(EVIDENCE / f'{name}-customer-create-dialog.png'), full_page=False)
                page.locator('#new-contact-dialog [data-close]').click()
                check(f'crm:{name}:dialog-close-control-works', not page.locator('#new-contact-dialog').evaluate('(n)=>n.open'))
                page.close()

            browser.close()
    finally:
        pass

    output = {
        'suite': 'FLOORSHIFT 3D / CALLORIA v8.15.2 Case Desk + Customer 360 mobile browser smoke',
        'browser': 'Chromium via Playwright',
        'viewports': [{'name': n, 'width': w, 'height': h} for n, w, h in VIEWPORTS],
        'checks': count,
        'passed': count - len(failures),
        'failed': len(failures),
        'results': results,
        'failures': failures,
        'fixture_notice': 'Synthetic fixtures mirror inspected production DOM structure and baseline layout; this is not a live production test.'
    }
    (ROOT / 'TEST-BROWSER-SMOKE-v8.15.2.json').write_text(json.dumps(output, indent=2), encoding='utf-8')
    print(f"Browser checks: {count}; passed: {count-len(failures)}; failed: {len(failures)}")
    for failure in failures:
        print('FAIL:', failure)
    if failures:
        raise SystemExit(1)

if __name__ == '__main__':
    main()
