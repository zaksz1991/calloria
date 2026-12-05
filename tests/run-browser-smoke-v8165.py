from pathlib import Path
import json, re, sys
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
FIXTURE = ROOT / 'tests/fixtures/asset-inspector/index.html'
BASE_CSS = ROOT / 'tests/fixtures/asset-inspector/base.css'
MOBILE_CSS = ROOT / 'public/calloria-asset-inspector-mobile-v8165.css'
MOBILE_JS = ROOT / 'public/calloria-asset-inspector-mobile-v8165.js'
OUT = ROOT / 'TEST-BROWSER-SMOKE-v8.16.5.json'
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

html = FIXTURE.read_text()
html = re.sub(r'<link[^>]+href="base\.css"[^>]*>', '', html)
html = re.sub(r'<link[^>]+calloria-asset-inspector-mobile-v8165\.css[^>]*>', '', html)
html = re.sub(r'<script[^>]+calloria-asset-inspector-mobile-v8165\.js[^>]*></script>', '', html)

results = []
failures = []

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    for width, height, label in VIEWPORTS:
        page = browser.new_page(viewport={'width': width, 'height': height}, device_scale_factor=1)
        page.set_content(html, wait_until='domcontentloaded')
        page.add_style_tag(content=BASE_CSS.read_text())
        page.add_style_tag(content=MOBILE_CSS.read_text())
        # Simulate the existing workbench's click listener: the production listener
        # is unchanged and owns the selection; this fixture only mirrors its DOM state.
        page.add_script_tag(content="""
          document.getElementById('assetList').addEventListener('click', (event) => {
            const button = event.target.closest('#assetList [data-asset-id]');
            if (!button) return;
            const id = button.dataset.assetId;
            const clone = button.cloneNode(true);
            document.querySelectorAll('#assetList [data-asset-id]').forEach((item) => item.classList.remove('active'));
            clone.classList.add('active');
            button.replaceWith(clone); // mirrors the real renderAssetList() innerHTML replacement
            document.getElementById('previewTitle').textContent = clone.querySelector('.asset-name').textContent;
            document.getElementById('previewPath').textContent = clone.querySelector('.asset-group').textContent;
          });
        """)
        page.add_script_tag(content=MOBILE_JS.read_text())
        page.wait_for_timeout(60)

        def check(name, expression, expected=True):
            value = page.evaluate(expression)
            ok = value == expected
            results.append({'viewport': label, 'check': name, 'expected': expected, 'actual': value, 'passed': ok})
            if not ok:
                failures.append(f'{label}: {name}: expected {expected}, got {value}')

        mobile = width <= 720
        check('mobile-breakpoint-class', "document.body.classList.contains('calloria-asset-inspector-mobile')", mobile)
        check('library-visible-initially', "getComputedStyle(document.querySelector('.asset-sidebar')).display !== 'none'", True)
        check('detail-visible-initially', "getComputedStyle(document.querySelector('.detail-column')).display !== 'none'", not mobile)
        check('no-document-horizontal-overflow-initial', 'document.documentElement.scrollWidth <= window.innerWidth', True)
        check('back-button-visible-initially', "getComputedStyle(document.querySelector('.mobile-library-back')).display !== 'none'", False)

        # Capture default phone library state.
        if label == 'phone-320':
            page.screenshot(path=str(EVIDENCE / 'phone-320-library.png'), full_page=False)

        first = page.locator('#assetList [data-asset-id="female-agent"]')
        first.click()
        page.wait_for_timeout(100)
        if mobile:
            check('detail-opens-after-select', "document.body.classList.contains('calloria-asset-inspector-detail')", True)
            check('library-hidden-after-select', "getComputedStyle(document.querySelector('.asset-sidebar')).display === 'none'", True)
            check('detail-visible-after-select', "getComputedStyle(document.querySelector('.detail-column')).display !== 'none'", True)
            check('intro-hidden-in-detail', "getComputedStyle(document.querySelector('.intro-row')).display === 'none'", True)
            check('summary-hidden-in-detail', "getComputedStyle(document.querySelector('.summary-grid')).display === 'none'", True)
            check('scan-status-hidden-in-detail', "getComputedStyle(document.querySelector('.scan-status')).display === 'none'", True)
            check('back-control-receives-focus', "document.activeElement.classList.contains('mobile-library-back')", True)
            check('detail-aria-visible', "document.querySelector('.detail-column').getAttribute('aria-hidden')", 'false')
            check('library-aria-hidden', "document.querySelector('.asset-sidebar').getAttribute('aria-hidden')", 'true')
            check('no-document-horizontal-overflow-detail', 'document.documentElement.scrollWidth <= window.innerWidth', True)
            check('preview-within-viewport', "document.querySelector('.preview-host').getBoundingClientRect().width <= window.innerWidth", True)
            if label == 'phone-320':
                page.screenshot(path=str(EVIDENCE / 'phone-320-detail.png'), full_page=False)
                page.evaluate('window.scrollBy(0, 430)')
                page.wait_for_timeout(40)
                page.screenshot(path=str(EVIDENCE / 'phone-320-detail-scrolled.png'), full_page=False)
                page.evaluate('window.scrollTo(0, 0)')
            # Back button returns to the library and restores focus to selected asset.
            page.locator('.mobile-library-back').click()
            page.wait_for_timeout(60)
            check('back-returns-to-library', "!document.body.classList.contains('calloria-asset-inspector-detail')", True)
            check('selected-asset-focus-restored', "document.activeElement.dataset.assetId === 'female-agent'", True)
            check('detail-hidden-after-back', "getComputedStyle(document.querySelector('.detail-column')).display === 'none'", True)
            check('intro-restored-after-back', "getComputedStyle(document.querySelector('.intro-row')).display !== 'none'", True)
            # Escape follows the same return path.
            page.locator('#assetList [data-asset-id="male-agent"]').click()
            page.wait_for_timeout(60)
            page.keyboard.press('Escape')
            page.wait_for_timeout(60)
            check('escape-returns-to-library', "!document.body.classList.contains('calloria-asset-inspector-detail')", True)
            check('escape-restores-focus', "document.activeElement.dataset.assetId === 'male-agent'", True)
            check('no-horizontal-overflow-after-escape', 'document.documentElement.scrollWidth <= window.innerWidth', True)
        else:
            check('desktop-keeps-both-panels', "getComputedStyle(document.querySelector('.asset-sidebar')).display !== 'none' && getComputedStyle(document.querySelector('.detail-column')).display !== 'none'", True)
            check('desktop-does-not-switch-to-mobile-detail', "!document.body.classList.contains('calloria-asset-inspector-detail')", True)
            check('desktop-no-document-horizontal-overflow', 'document.documentElement.scrollWidth <= window.innerWidth', True)

        # Desktop preview and mobile detail should keep control rows inside their panel.
        check('toolbar-inside-preview-panel', "document.querySelector('.toolbar-actions').getBoundingClientRect().right <= document.querySelector('.preview-panel').getBoundingClientRect().right + 1", True)
        check('report-grid-contained', "document.querySelector('.report-grid').getBoundingClientRect().width <= document.querySelector('.report-panel').getBoundingClientRect().width + 1", True)

        if label == 'landscape-844':
            page.screenshot(path=str(EVIDENCE / 'landscape-844-detail.png'), full_page=False)
        if label == 'desktop-1280':
            page.screenshot(path=str(EVIDENCE / 'desktop-1280-inspector.png'), full_page=False)
        if label == 'phone-390':
            page.set_viewport_size({'width': 800, 'height': 740})
            page.wait_for_timeout(60)
            check('rotation-to-tablet-restores-two-panel-layout', "!document.body.classList.contains('calloria-asset-inspector-mobile') && getComputedStyle(document.querySelector('.asset-sidebar')).display !== 'none' && getComputedStyle(document.querySelector('.detail-column')).display !== 'none'", True)
            page.set_viewport_size({'width': 390, 'height': 844})
            page.wait_for_timeout(60)
            check('return-to-phone-resets-to-library-view', "document.body.classList.contains('calloria-asset-inspector-mobile') && !document.body.classList.contains('calloria-asset-inspector-detail') && getComputedStyle(document.querySelector('.asset-sidebar')).display !== 'none'", True)
            check('responsive-resize-no-horizontal-overflow', 'document.documentElement.scrollWidth <= window.innerWidth', True)
        page.close()
    browser.close()

payload = {
  'release': '8.16.5',
  'scope': 'Synthetic browser fixture matching the inspected Asset Inspector HTML structure; Three.js model loading is not part of this UI smoke test.',
  'browser': 'Chromium headless via Playwright',
  'viewports': [{'width': w, 'height': h, 'label': label} for w, h, label in VIEWPORTS],
  'assertionCount': len(results),
  'passed': sum(1 for item in results if item['passed']),
  'failed': len(failures),
  'results': results,
  'failures': failures
}
OUT.write_text(json.dumps(payload, indent=2))
print(json.dumps({k: payload[k] for k in ['release', 'assertionCount', 'passed', 'failed']}))
if failures:
    print('\n'.join(failures))
    sys.exit(1)
