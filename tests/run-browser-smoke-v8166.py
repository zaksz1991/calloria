from pathlib import Path
import json, sys
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
FIXTURE = ROOT / 'tests/fixtures/voice-console/index.html'
BASE_CSS = ROOT / 'tests/fixtures/voice-console/base.css'
MOBILE_CSS = ROOT / 'public/calloria-voice-operations-mobile-v8166.css'
MOBILE_JS = ROOT / 'public/calloria-voice-operations-mobile-v8166.js'
OUT = ROOT / 'TEST-BROWSER-SMOKE-v8.16.6.json'
EVIDENCE = ROOT / 'evidence'
EVIDENCE.mkdir(exist_ok=True)

VIEWPORTS = [
    (320, 740, 'phone-320'),
    (360, 800, 'phone-360'),
    (390, 844, 'phone-390'),
    (430, 932, 'phone-430'),
    (844, 390, 'landscape-844'),
    (768, 1024, 'tablet-768'),
    (1024, 768, 'desktop-1024'),
    (1280, 800, 'desktop-1280'),
    (1920, 1080, 'desktop-1920'),
]

results = []
failures = []

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    for width, height, label in VIEWPORTS:
        page = browser.new_page(viewport={'width': width, 'height': height}, device_scale_factor=1)
        page.set_content(FIXTURE.read_text(), wait_until='domcontentloaded')
        page.add_style_tag(content=BASE_CSS.read_text())
        page.add_style_tag(content=MOBILE_CSS.read_text())
        page.add_script_tag(content="document.addEventListener('click', event => { if (event.target.closest('a')) event.preventDefault(); });")
        page.add_script_tag(content=MOBILE_JS.read_text())
        page.wait_for_timeout(35)
        mobile = width <= 760

        def check(name, expression, expected=True):
            actual = page.evaluate(expression)
            ok = actual == expected
            results.append({'viewport': label, 'check': name, 'expected': expected, 'actual': actual, 'passed': ok})
            if not ok:
                failures.append(f'{label}: {name}: expected {expected!r}, got {actual!r}')

        check('mobile-breakpoint-class', "document.body.classList.contains('calloria-voice-console-mobile')", mobile)
        check('menu-toggle-presence', "getComputedStyle(document.querySelector('.voice-mobile-menu-toggle')).display !== 'none'", mobile)
        check('document-horizontal-overflow-login', 'document.documentElement.scrollWidth <= window.innerWidth')
        check('login-form-contained', "document.querySelector('#login-form').getBoundingClientRect().right <= window.innerWidth + 1")
        check('touch-login-input-height', "document.querySelector('#login-email').getBoundingClientRect().height >= (innerWidth <= 760 ? 44 : 40)")

        if mobile:
            check('navigation-hidden-by-default', "getComputedStyle(document.querySelector('.top-links')).display === 'none'")
            check('menu-aria-collapsed', "document.querySelector('.voice-mobile-menu-toggle').getAttribute('aria-expanded')", 'false')
            if label == 'phone-320':
                page.screenshot(path=str(EVIDENCE / 'phone-320-login.png'), full_page=False)
            page.locator('.voice-mobile-menu-toggle').click()
            page.wait_for_timeout(25)
            check('navigation-opens', "getComputedStyle(document.querySelector('.top-links')).display !== 'none'")
            check('menu-aria-expanded', "document.querySelector('.voice-mobile-menu-toggle').getAttribute('aria-expanded')", 'true')
            if label == 'phone-320': page.screenshot(path=str(EVIDENCE / 'phone-320-navigation-open.png'), full_page=False)
            page.keyboard.press('Escape')
            page.wait_for_timeout(25)
            check('escape-closes-navigation', "getComputedStyle(document.querySelector('.top-links')).display === 'none'")
            check('escape-restores-toggle-focus', "document.activeElement.classList.contains('voice-mobile-menu-toggle')")
            page.locator('.voice-mobile-menu-toggle').click()
            page.locator('.top-links a').first.click()
            page.wait_for_timeout(25)
            check('nav-selection-closes-menu', "getComputedStyle(document.querySelector('.top-links')).display === 'none'")
            page.locator('.voice-mobile-menu-toggle').click()
            page.locator('main').click(position={'x': 8, 'y': 8})
            page.wait_for_timeout(25)
            check('outside-click-closes-menu', "getComputedStyle(document.querySelector('.top-links')).display === 'none'")

        # Switch to an authenticated-workspace fixture state without invoking Supabase.
        page.evaluate("""() => {
          document.querySelector('#login-panel').hidden = true;
          document.querySelector('#workspace').hidden = false;
          document.querySelector('#staff-scope').textContent = 'supervisor · Customer Care';
          document.querySelector('#provider-state').textContent = 'Signals configuration present';
        }""")
        page.wait_for_timeout(35)
        check('document-horizontal-overflow-workspace', 'document.documentElement.scrollWidth <= window.innerWidth')
        check('callback-form-contained', "document.querySelector('#callback-request-form').getBoundingClientRect().right <= window.innerWidth + 1")
        check('outbound-form-contained', "document.querySelector('#outbound-form').getBoundingClientRect().right <= window.innerWidth + 1")
        check('consent-text-contained', "document.querySelector('#callback-confirmed').parentElement.getBoundingClientRect().right <= window.innerWidth + 1")
        check('callback-actions-visible', "[...document.querySelectorAll('.record-actions button')].every(el => el.getBoundingClientRect().height > 0)")
        if mobile:
            check('mobile-callback-buttons-touch-size', "[...document.querySelectorAll('.record-actions button')].every(el => el.getBoundingClientRect().height >= 40)")
        check('table-rendered-without-doc-overflow', "document.querySelector('.table-wrap').getBoundingClientRect().width <= window.innerWidth")
        if mobile:
            check('mobile-metrics-two-columns', "getComputedStyle(document.querySelector('.metric-grid')).gridTemplateColumns.split(' ').length === 2")
            check('mobile-content-single-column', "getComputedStyle(document.querySelector('.content-grid')).gridTemplateColumns.split(' ').length === 1")
            check('mobile-callback-form-single-column', "getComputedStyle(document.querySelector('#callback-request-form')).gridTemplateColumns.split(' ').length === 1")
            check('history-becomes-labelled-cards', "document.querySelector('#call-history tr:nth-child(2) td')?.dataset.label === 'Call reference'")
            check('history-uses-card-row-layout', "getComputedStyle(document.querySelector('#call-history tr:nth-child(2)')).display === 'grid'")
            if label == 'phone-320':
                page.screenshot(path=str(EVIDENCE / 'phone-320-workspace-top.png'), full_page=False)
                page.screenshot(path=str(EVIDENCE / 'phone-320-callback-form.png'), full_page=True)
                page.locator('#call-history tr:nth-child(2)').scroll_into_view_if_needed()
                page.screenshot(path=str(EVIDENCE / 'phone-320-call-history-cards.png'), full_page=False)
            # A real workbench refresh replaces tbody children; MutationObserver must relabel them.
            page.evaluate("""() => {
              const body = document.getElementById('call-history');
              body.innerHTML = '<tr><td>VC-REFRESH-02</td><td>Outbound</td><td>+23480••••223 → Agent line</td><td>Sales</td><td><span class="state-chip completed">completed</span></td><td>92s</td><td>5 Dec 2026 11:15</td></tr>';
            }""")
            page.wait_for_timeout(60)
            check('refreshed-history-row-labelled', "document.querySelector('#call-history tr td')?.dataset.label === 'Call reference'")
            check('refreshed-history-no-overflow', 'document.documentElement.scrollWidth <= window.innerWidth')
        else:
            check('desktop-metrics-four-columns', "getComputedStyle(document.querySelector('.metric-grid')).gridTemplateColumns.split(' ').length === 4")
            check('desktop-content-two-columns', "getComputedStyle(document.querySelector('.content-grid')).gridTemplateColumns.split(' ').length === 2")
            check('desktop-history-table-keeps-header', "getComputedStyle(document.querySelector('.table-wrap thead')).display !== 'none'")
            check('desktop-top-links-visible', "getComputedStyle(document.querySelector('.top-links')).display !== 'none'")
            if label == 'desktop-1280': page.screenshot(path=str(EVIDENCE / 'desktop-1280-voice-operations.png'), full_page=False)
        page.close()
    browser.close()

OUT.write_text(json.dumps({'testSuite': 'FLOORSHIFT 3D v8.16.6 Voice Operations Mobile', 'total': len(results), 'passed': sum(r['passed'] for r in results), 'failed': sum(not r['passed'] for r in results), 'results': results, 'failures': failures}, indent=2))
print(json.dumps({'total': len(results), 'passed': sum(r['passed'] for r in results), 'failed': len(failures), 'failures': failures}, indent=2))
if failures: sys.exit(1)
