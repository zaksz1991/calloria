from pathlib import Path
import json, sys
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
FIXTURE = ROOT / 'tests/fixtures/core-simulator/index.html'
BASE_CSS = ROOT / 'tests/fixtures/core-simulator/base.css'
MOBILE_CSS = ROOT / 'public/calloria-core-simulator-mobile-v8167.css'
MOBILE_JS = ROOT / 'public/calloria-core-simulator-mobile-v8167.js'
OUT = ROOT / 'TEST-BROWSER-SMOKE-v8.16.7.json'
EVIDENCE = ROOT / 'evidence'
EVIDENCE.mkdir(exist_ok=True)

VIEWPORTS = [
    (320, 740, 'phone-320'),
    (360, 800, 'phone-360'),
    (390, 844, 'phone-390'),
    (430, 932, 'phone-430'),
    (844, 390, 'landscape-844'),
    (760, 1024, 'tablet-760'),
    (768, 1024, 'tablet-768'),
    (1024, 768, 'desktop-1024'),
    (1280, 800, 'desktop-1280'),
]
results, failures = [], []

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    for width, height, label in VIEWPORTS:
        mobile = width <= 760
        touch_device = mobile or label in ('landscape-844', 'tablet-768')
        context = browser.new_context(
            viewport={'width': width, 'height': height},
            device_scale_factor=1,
            is_mobile=mobile,
            has_touch=touch_device
        )
        page = context.new_page()
        page.set_content(FIXTURE.read_text(), wait_until='domcontentloaded')
        page.add_style_tag(content=BASE_CSS.read_text())
        page.add_style_tag(content=MOBILE_CSS.read_text())
        page.add_script_tag(content=MOBILE_JS.read_text())
        page.wait_for_timeout(40)

        def check(name, expression, expected=True):
            actual = page.evaluate(expression)
            ok = actual == expected
            results.append({'viewport': label, 'check': name, 'expected': expected, 'actual': actual, 'passed': ok})
            if not ok:
                failures.append(f'{label}: {name}: expected {expected!r}, got {actual!r}')

        check('mobile-runtime-ready', "document.body.classList.contains('calloria-core-simulator-mobile-ready')")
        check('document-no-horizontal-overflow-launch', 'document.documentElement.scrollWidth <= innerWidth')
        check('launcher-primary-action-at-least-48px', "document.querySelector('#launchPlayButton').getBoundingClientRect().height >= 48")
        check('launcher-account-container-contained', "document.querySelector('.game-launch-account').getBoundingClientRect().right <= innerWidth + 1")
        check('launch-screen-contained', "document.querySelector('#gameLaunchScreen').getBoundingClientRect().right <= innerWidth + 1")
        check('menu-trigger-injected', "Boolean(document.querySelector('.core-mobile-menu-toggle'))")
        check('menu-trigger-hidden-during-launch', "getComputedStyle(document.querySelector('.core-mobile-menu-toggle')).display === 'none'")
        check('sidebar-hidden-during-launch', "getComputedStyle(document.querySelector('.sidebar')).display === 'none'")
        check('underlying-floor-headings-hidden-during-launch', "['.world-title','.world-badge','.world-controls','.world-action-bar'].every(selector => getComputedStyle(document.querySelector(selector)).display === 'none')")

        if label == 'phone-320':
            page.screenshot(path=str(EVIDENCE / 'phone-320-game-launch.png'), full_page=False)

        # Enter the Operations Desk state. The real application removes this body class
        # when the visitor chooses OPERATIONS DESK; the fixture simulates that transition.
        page.evaluate("document.body.classList.remove('calloria-game-launch')")
        page.wait_for_timeout(30)
        check('menu-trigger-breakpoint-after-launch', "getComputedStyle(document.querySelector('.core-mobile-menu-toggle')).display !== 'none'", mobile)
        if mobile:
            check('mobile-drawer-closed-by-default', "document.querySelector('.sidebar').getBoundingClientRect().right <= 0")
            check('mobile-backdrop-hidden-by-default', "document.querySelector('.core-mobile-menu-backdrop').hidden")
            check('menu-aria-collapsed', "document.querySelector('.core-mobile-menu-toggle').getAttribute('aria-expanded')", 'false')
            check('desk-document-no-horizontal-overflow', 'document.documentElement.scrollWidth <= innerWidth')
            if label == 'phone-320': page.screenshot(path=str(EVIDENCE / 'phone-320-operations-menu-closed.png'), full_page=False)

            page.locator('.core-mobile-menu-toggle').click()
            page.wait_for_timeout(260)
            check('drawer-opens', "document.querySelector('.sidebar').getBoundingClientRect().left >= 0")
            check('drawer-in-viewport', "document.querySelector('.sidebar').getBoundingClientRect().left >= 0 && document.querySelector('.sidebar').getBoundingClientRect().right <= innerWidth + 1")
            check('backdrop-visible', "!document.querySelector('.core-mobile-menu-backdrop').hidden")
            check('menu-aria-expanded', "document.querySelector('.core-mobile-menu-toggle').getAttribute('aria-expanded')", 'true')
            check('drawer-scrollable', "document.querySelector('.sidebar').scrollHeight > document.querySelector('.sidebar').clientHeight")
            check('drawer-nav-items-stack', "getComputedStyle(document.querySelector('.sidebar .nav-item')).flexDirection === 'row'")
            check('drawer-nav-touch-targets', "[...document.querySelectorAll('.sidebar .nav-item')].every(el => el.getBoundingClientRect().height >= 44)")
            if label == 'phone-320': page.screenshot(path=str(EVIDENCE / 'phone-320-navigation-open.png'), full_page=False)

            page.keyboard.press('Escape')
            page.wait_for_timeout(30)
            page.wait_for_timeout(260)
            check('escape-closes-drawer', "document.querySelector('.sidebar').getBoundingClientRect().right <= 0")
            check('escape-restores-focus-to-menu', "document.activeElement.classList.contains('core-mobile-menu-toggle')")
            check('aria-collapsed-after-escape', "document.querySelector('.core-mobile-menu-toggle').getAttribute('aria-expanded')", 'false')

            page.locator('.core-mobile-menu-toggle').click()
            page.locator('.core-mobile-menu-backdrop').click(position={'x': 5, 'y': 5})
            page.wait_for_timeout(30)
            page.wait_for_timeout(260)
            check('backdrop-closes-drawer', "document.querySelector('.sidebar').getBoundingClientRect().right <= 0")
            check('backdrop-restores-focus', "document.activeElement.classList.contains('core-mobile-menu-toggle')")

            page.locator('.core-mobile-menu-toggle').click()
            page.locator('.sidebar .nav-item[data-view="inbound"]').click()
            page.wait_for_timeout(35)
            page.wait_for_timeout(260)
            check('navigation-selection-closes-drawer', "document.querySelector('.sidebar').getBoundingClientRect().right <= 0")
            check('navigation-selection-does-not-block-original-action', "document.querySelector('#pageTitle').textContent === 'inbound'")
            check('document-no-horizontal-overflow-after-nav', 'document.documentElement.scrollWidth <= innerWidth')
        else:
            check('desktop-mobile-trigger-hidden', "getComputedStyle(document.querySelector('.core-mobile-menu-toggle')).display === 'none'")
            check('desktop-sidebar-visible', "getComputedStyle(document.querySelector('.sidebar')).display !== 'none'")
            check('desktop-sidebar-not-transformed', "getComputedStyle(document.querySelector('.sidebar')).transform === 'none'")
            check('desktop-page-no-horizontal-overflow', 'document.documentElement.scrollWidth <= innerWidth')
            if label == 'desktop-1280': page.screenshot(path=str(EVIDENCE / 'desktop-1280-operations-shell.png'), full_page=False)

        # Enter the immersive world state; the original world toggles these classes
        # and exposes its existing joystick, sprint and interact controls.
        page.evaluate("""() => {
          document.body.classList.add('calloria-game-playing', 'calloria-immersive');
          document.querySelector('.world-panel').classList.add('is-immersive');
          document.querySelector('#immersiveHud').classList.remove('hidden');
          document.querySelector('#stationPanel').classList.remove('hidden');
          document.querySelector('#stationHint').classList.remove('hidden');
        }""")
        page.wait_for_timeout(35)
        check('immersive-menu-hidden', "getComputedStyle(document.querySelector('.core-mobile-menu-toggle')).display === 'none'")
        check('immersive-canvas-fills-viewport', "document.querySelector('.world-panel.is-immersive').getBoundingClientRect().width >= innerWidth - 1 && document.querySelector('.world-panel.is-immersive').getBoundingClientRect().height >= innerHeight - 1")
        check('exit-game-control-visible', "document.querySelector('#exitFloorButton').getBoundingClientRect().height >= (innerWidth <= 760 ? 40 : 36)")
        check('station-panel-contained-horizontally', "document.querySelector('#stationPanel').getBoundingClientRect().left >= -1 && document.querySelector('#stationPanel').getBoundingClientRect().right <= innerWidth + 1")
        check('station-panel-scrolls-internally', "getComputedStyle(document.querySelector('#stationPanel')).overflowY === 'auto'")
        check('station-panel-below-topline', "document.querySelector('#stationPanel').getBoundingClientRect().top >= document.querySelector('.immersive-topline').getBoundingClientRect().bottom - 1")
        check('station-panel-open-state-synced', "document.body.classList.contains('calloria-station-panel-open')")
        check('station-hint-hidden-while-panel-open', "getComputedStyle(document.querySelector('#stationHint')).display === 'none'")
        check('world-canvas-contained', "document.querySelector('#worldCanvas').getBoundingClientRect().right <= innerWidth + 1")

        if label == 'landscape-844':
            check('landscape-station-panel-content-scrollable', "document.querySelector('#stationPanel').scrollHeight > document.querySelector('#stationPanel').clientHeight")
            page.locator('#stationPanel').evaluate("el => { el.scrollTop = el.scrollHeight; }")
            page.wait_for_timeout(20)
            check('landscape-station-panel-scroll-reaches-end', "document.querySelector('#stationPanel').scrollTop > 0")
            page.screenshot(path=str(EVIDENCE / 'landscape-844-station-panel-scrolled.png'), full_page=False)
            page.locator('#stationPanel').evaluate("el => { el.scrollTop = 0; }")

        if touch_device:
            check('touch-controls-visible', "getComputedStyle(document.querySelector('#touchControls')).display !== 'none'")
            check('joystick-minimum-touch-size', "document.querySelector('#touchJoystick').getBoundingClientRect().width >= (innerHeight <= 520 ? 88 : innerWidth <= 380 ? 100 : 104)")
            check('sprint-touch-target', "document.querySelector('#touchSprintButton').getBoundingClientRect().width >= 48 && document.querySelector('#touchSprintButton').getBoundingClientRect().height >= 48")
            check('interact-touch-target', "document.querySelector('#touchInteractButton').getBoundingClientRect().width >= 58 && document.querySelector('#touchInteractButton').getBoundingClientRect().height >= 60")
            check('station-panel-above-control-strip', "document.querySelector('#stationPanel').getBoundingClientRect().bottom <= Math.min(document.querySelector('#touchJoystick').getBoundingClientRect().top, document.querySelector('#touchSprintButton').getBoundingClientRect().top, document.querySelector('#touchInteractButton').getBoundingClientRect().top) - 3")
            check('touch-keyboard-reminder-hidden', "getComputedStyle(document.querySelector('.immersive-bottomline')).display === 'none'")
            check('immersive-document-no-horizontal-overflow', 'document.documentElement.scrollWidth <= innerWidth')
            if label == 'phone-320': page.screenshot(path=str(EVIDENCE / 'phone-320-immersive-hud.png'), full_page=False)
            if label == 'landscape-844': page.screenshot(path=str(EVIDENCE / 'landscape-844-immersive-hud.png'), full_page=False)
            page.locator('#stationPanel').scroll_into_view_if_needed()
            if label == 'phone-320': page.screenshot(path=str(EVIDENCE / 'phone-320-station-panel.png'), full_page=False)
        else:
            check('desktop-touch-controls-remain-hidden', "getComputedStyle(document.querySelector('#touchControls')).display === 'none'")
        page.locator('#stationPanel').evaluate("el => el.classList.add('hidden')")
        page.wait_for_timeout(30)
        check('station-panel-close-state-cleared', "!document.body.classList.contains('calloria-station-panel-open')")
        check('station-hint-can-return-after-close', "getComputedStyle(document.querySelector('#stationHint')).display !== 'none'")
        page.close()
        context.close()
    browser.close()

OUT.write_text(json.dumps({
    'testSuite': 'FLOORSHIFT 3D v8.16.7 Core Simulator Mobile',
    'total': len(results), 'passed': sum(1 for item in results if item['passed']),
    'failed': sum(1 for item in results if not item['passed']),
    'results': results, 'failures': failures
}, indent=2))
print(json.dumps({'total': len(results), 'passed': sum(1 for item in results if item['passed']), 'failed': len(failures), 'failures': failures}, indent=2))
if failures: sys.exit(1)
