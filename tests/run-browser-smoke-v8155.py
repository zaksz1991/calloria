#!/usr/bin/env python3
from pathlib import Path
import json, sys, time
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
FIXTURE = ROOT / 'tests' / 'fixtures' / 'workforce-control-v8155.html'
CSS = ROOT / 'public' / 'calloria-workforce-control-mobile-v8155.css'
JS = ROOT / 'public' / 'calloria-workforce-control-mobile-v8155.js'
# The sandbox browser blocks local HTTP loopback. Use set_content and inject the exact shipped CSS/runtime.
import re
HTML = FIXTURE.read_text()
HTML = re.sub(r'<link[^>]+href="(?:workforce-base\.css|/public/calloria-workforce-control-mobile-v8155\.css)"[^>]*>', '', HTML)
HTML = re.sub(r'<script[^>]+src="/public/calloria-workforce-control-mobile-v8155\.js"[^>]*></script>', '', HTML)
BASE_CSS = (ROOT / 'tests' / 'fixtures' / 'workforce-base.css').read_text()
MOBILE_CSS = CSS.read_text()
RUNTIME_JS = JS.read_text()

viewports = [
    ('phone-320',320,740),('phone-360',360,800),('phone-390',390,844),('phone-430',430,932),
    ('landscape-844',844,390),('tablet-768',768,1024),('desktop-960',960,800),
    ('desktop-1024',1024,768),('desktop-1280',1280,800)
]
results = []
def check(name, passed, detail=''):
    results.append({'name':name,'passed':bool(passed),'detail':detail})

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    for key, width, height in viewports:
      page = browser.new_page(viewport={'width':width,'height':height}, device_scale_factor=1)
      errors=[]
      page.on('pageerror', lambda error: errors.append(str(error)))
      page.set_content(HTML, wait_until='domcontentloaded')
      page.add_style_tag(content=BASE_CSS)
      page.add_style_tag(content=MOBILE_CSS)
      page.add_script_tag(content=RUNTIME_JS)
      page.wait_for_timeout(80)
      compact = width <= 760
      overflow = page.evaluate('document.documentElement.scrollWidth <= window.innerWidth && document.body.scrollWidth <= window.innerWidth')
      check(f'{key}: no page horizontal overflow', overflow, f'{width}x{height}')
      toggle = page.locator('#wfm-mobile-menu-toggle')
      if compact:
        check(f'{key}: menu toggle visible', toggle.is_visible())
        check(f'{key}: nav initially collapsed', not page.locator('.wfm-nav').evaluate("n=>n.classList.contains('is-mobile-open')"))
        toggle.click()
        check(f'{key}: menu opens and aria state updates', page.locator('.wfm-nav').evaluate("n=>n.classList.contains('is-mobile-open')") and toggle.get_attribute('aria-expanded')=='true')
        check(f'{key}: open menu has no horizontal overflow', page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'))
        page.keyboard.press('Escape')
        check(f'{key}: Escape closes nav and restores focus', not page.locator('.wfm-nav').evaluate("n=>n.classList.contains('is-mobile-open')") and page.evaluate('document.activeElement.id')=='wfm-mobile-menu-toggle')
        check(f'{key}: activity controls meet touch size', page.locator('.wfm-button.activity').evaluate_all('els=>els.every(e=>e.getBoundingClientRect().height >= 44)'))
        check(f'{key}: roster converted into labeled cards', page.locator('#wfm-team-rows tr[data-roster-card="true"] td[data-label]').count()==12)
        labels = page.locator('#wfm-team-rows tr:first-child td').evaluate_all('els=>els.map(e=>e.getAttribute("data-label"))')
        check(f'{key}: roster labels match source headings', labels==['Staff account','Department','Shift','Attendance','Current activity','Adherence'], str(labels))
        page.evaluate('replaceRoster()')
        page.wait_for_timeout(60)
        check(f'{key}: rerendered roster receives labels', page.locator('#wfm-team-rows tr[data-roster-card="true"] td[data-label]').count()==6)
        check(f'{key}: rerendered roster has no horizontal overflow', page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'))
        # close by clicking control then exercise shift planning sheet
        toggle.click()
        page.locator('#wfm-new-shift').click()
        dlg=page.locator('#wfm-shift-dialog')
        check(f'{key}: shift dialog opens', dlg.evaluate('e=>e.open'))
        box=dlg.bounding_box()
        check(f'{key}: shift dialog remains within viewport', bool(box and box['x']>=0 and box['y']>=0 and box['x']+box['width']<=width+1 and box['y']+box['height']<=height+1), str(box))
        check(f'{key}: dialog fields stack within width', page.locator('#wfm-shift-dialog .form-two').evaluate_all('els=>els.every(e=>getComputedStyle(e).gridTemplateColumns.split(" ").length===1)'))
        # scroll the dialog and verify action bar can be reached and remains within visible viewport
        page.locator('#wfm-shift-dialog .dialog-form').evaluate('(e)=>e.scrollTop=e.scrollHeight')
        page.wait_for_timeout(50)
        actions=page.locator('#wfm-shift-dialog .dialog-actions').bounding_box()
        check(f'{key}: shift dialog actions remain reachable', bool(actions and actions['y'] < height and actions['y']+actions['height'] <= height+2), str(actions))
        check(f'{key}: dialog has no horizontal overflow', page.locator('#wfm-shift-dialog').evaluate('e=>e.scrollWidth <= e.clientWidth+1'))
        page.locator('#wfm-shift-dialog').evaluate('(e)=>e.close()')
      else:
        check(f'{key}: desktop menu toggle hidden', not toggle.is_visible())
        check(f'{key}: desktop navigation visible', page.locator('.wfm-nav').is_visible())
        check(f'{key}: desktop roster retains tabular layout', page.locator('#wfm-team-rows tr').first.evaluate('(e)=>getComputedStyle(e).display') in ['table-row','table-row-group'])
      if errors: check(f'{key}: no browser runtime errors', False, '; '.join(errors))
      else: check(f'{key}: no browser runtime errors', True)
      # Evidence: phone main, menu open, roster, dialog, desktop final view.
      if key in ('phone-320','desktop-1280'):
        page.screenshot(path=str(ROOT/'evidence'/f'{key}-workforce-main.png'), full_page=True)
        if key=='phone-320':
          page.locator('#wfm-mobile-menu-toggle').click()
          page.screenshot(path=str(ROOT/'evidence'/'phone-320-menu-open.png'), full_page=False)
          page.keyboard.press('Escape')
          page.locator('#wfm-new-shift').click()
          page.screenshot(path=str(ROOT/'evidence'/'phone-320-shift-dialog.png'), full_page=False)
      page.close()
    browser.close()

summary={'total':len(results),'passed':sum(r['passed'] for r in results),'failed':sum(not r['passed'] for r in results),'results':results}
(ROOT/'TEST-BROWSER-SMOKE-v8.15.5.json').write_text(json.dumps(summary,indent=2))
print(f"Browser smoke: {summary['passed']}/{summary['total']} passed; {summary['failed']} failed")
for row in results:
    if not row['passed']: print('FAIL:',row['name'],row['detail'])
if summary['failed']: sys.exit(1)
