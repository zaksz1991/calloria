#!/usr/bin/env python3
from pathlib import Path
import json,re,sys
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
FIXTURE=ROOT/'tests/fixtures/voice-practice-v8158.html'
HTML=FIXTURE.read_text()
HTML=re.sub(r'<link[^>]+href="base.css"[^>]*>','',HTML)
HTML=re.sub(r'<link[^>]+calloria-voice-practice-mobile-v8158.css[^>]*>','',HTML)
HTML=re.sub(r'<script[^>]+calloria-voice-practice-mobile-v8158.js[^>]*></script>','',HTML)
BASE=(FIXTURE.parent/'base.css').read_text()
MOBILE=(ROOT/'public/calloria-voice-practice-mobile-v8158.css').read_text()
RUNTIME=(ROOT/'public/calloria-voice-practice-mobile-v8158.js').read_text()
EVIDENCE=ROOT/'evidence';EVIDENCE.mkdir(exist_ok=True)
viewports=[('phone-320',320,740),('phone-360',360,800),('phone-390',390,844),('phone-430',430,932),('landscape-844',844,390),('tablet-768',768,1024),('compact-980',980,900),('desktop-1024',1024,768),('desktop-1280',1280,800)]
results=[]
def check(name,passed,detail=''):
    results.append({'name':name,'passed':bool(passed),'detail':detail})
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
    for key,w,h in viewports:
        page=browser.new_page(viewport={'width':w,'height':h},device_scale_factor=1)
        page.set_content(HTML,wait_until='domcontentloaded')
        page.add_style_tag(content=BASE);page.add_style_tag(content=MOBILE);page.add_script_tag(content=RUNTIME);page.wait_for_timeout(80)
        check(f'{key}: no document horizontal overflow',page.evaluate('document.documentElement.scrollWidth<=innerWidth && document.body.scrollWidth<=innerWidth'),f'{w}x{h}')
        check(f'{key}: login/workspace hidden states are respected',page.evaluate("document.querySelector('#login-panel').hidden && !document.querySelector('#workspace').hidden && document.querySelector('#acw-panel').hidden && document.querySelector('#score-panel').hidden && document.querySelector('#login-panel').getClientRects().length===0"))
        toggle=page.locator('.voice-mobile-menu-toggle');nav=page.locator('.topnav')
        cta=page.locator('.voice-mobile-coach-toggle');coach=page.locator('.coach-panel')
        if w<=760:
            check(f'{key}: mobile nav trigger visible',toggle.is_visible())
            check(f'{key}: nav collapsed on initial load',not nav.evaluate("n=>n.classList.contains('is-mobile-open')"))
            check(f'{key}: coach trigger visible with active action',cta.is_visible())
            check(f'{key}: coach panel collapsed by default',coach.evaluate("n=>getComputedStyle(n).display==='none'"))
            toggle.click();check(f'{key}: menu opens with expanded state',toggle.get_attribute('aria-expanded')=='true' and nav.is_visible())
            check(f'{key}: nav links have touch target height',all((box:=nav.locator('a:visible').nth(i).bounding_box()) and box['height']>=40 for i in range(nav.locator('a:visible').count())))
            if key=='phone-320':page.screenshot(path=str(EVIDENCE/'phone-320-menu-open.png'),full_page=False)
            page.keyboard.press('Escape');check(f'{key}: Escape closes menu and returns focus',toggle.get_attribute('aria-expanded')=='false' and page.evaluate("document.activeElement.classList.contains('voice-mobile-menu-toggle')"))
            cta.click();check(f'{key}: coach opens and exposes expanded state',cta.get_attribute('aria-expanded')=='true' and coach.evaluate("n=>n.classList.contains('is-mobile-open')"))
            close=page.locator('.voice-mobile-coach-close')
            check(f'{key}: close control receives focus',page.evaluate("document.activeElement.classList.contains('voice-mobile-coach-close')"))
            bounds=coach.bounding_box();check(f'{key}: coach drawer stays within viewport',bool(bounds and bounds['y']>=-1 and bounds['y']+bounds['height']<=h+1),str(bounds))
            if key=='phone-320':page.screenshot(path=str(EVIDENCE/'phone-320-coach-drawer.png'),full_page=False)
            page.keyboard.press('Escape');check(f'{key}: Escape closes coach and returns focus',cta.get_attribute('aria-expanded')=='false' and page.evaluate("document.activeElement.classList.contains('voice-mobile-coach-toggle')"))
            cta.click();page.locator('.voice-mobile-scrim').click(position={'x':2,'y':2});check(f'{key}: backdrop dismisses coach',cta.get_attribute('aria-expanded')=='false')
            cta.click();page.locator('.action-button:not([disabled])').first.click();check(f'{key}: existing action selection closes coach',cta.get_attribute('aria-expanded')=='false')
            cta_box=cta.bounding_box();conversation_box=page.locator('#conversation').bounding_box()
            check(f'{key}: coaching trigger does not overlap the transcript',bool(cta_box and conversation_box and cta_box['y']+cta_box['height']<=conversation_box['y']+1 and cta.evaluate("n=>getComputedStyle(n).position==='static'")))
        else:
            check(f'{key}: mobile nav trigger hidden',not toggle.is_visible())
            check(f'{key}: desktop nav visible',nav.is_visible())
            check(f'{key}: coach panel remains in page layout',coach.is_visible() and not coach.evaluate("n=>getComputedStyle(n).position==='fixed'"))
        for selector in ['.call-panel','.caller-card','#conversation']:
            box=page.locator(selector).bounding_box()
            check(f'{key}: {selector} fits viewport width',bool(box and box['x']>=-1 and box['x']+box['width']<=w+1),str(box))
        if w<=430:
            controls=page.locator('.call-controls .button').evaluate_all("els=>els.map(e=>e.getBoundingClientRect().height)")
            check(f'{key}: call control touch heights',all(height>=40 for height in controls),str(controls))
        if key=='phone-320':
            page.locator('.voice-mobile-menu-toggle').evaluate("n=>n.blur()")
            page.evaluate('window.scrollTo(0,0)');page.wait_for_timeout(50)
            page.screenshot(path=str(EVIDENCE/'phone-320-studio-main.png'),full_page=False)
            page.evaluate("window.scrollTo(0, document.querySelector('.call-panel').getBoundingClientRect().top + window.scrollY - document.querySelector('.topbar').getBoundingClientRect().height)")
            page.wait_for_timeout(80);page.screenshot(path=str(EVIDENCE/'phone-320-call-active.png'),full_page=False)
        page.close()
    page=browser.new_page(viewport={'width':1280,'height':800})
    page.set_content(HTML,wait_until='domcontentloaded');page.add_style_tag(content=BASE);page.add_style_tag(content=MOBILE);page.add_script_tag(content=RUNTIME);page.wait_for_timeout(80)
    page.screenshot(path=str(EVIDENCE/'desktop-1280-studio-main.png'),full_page=True);page.close()
    page=browser.new_page(viewport={'width':320,'height':740})
    page.set_content(HTML,wait_until='domcontentloaded');page.add_style_tag(content=BASE);page.add_style_tag(content=MOBILE);page.add_script_tag(content=RUNTIME);page.wait_for_timeout(80)
    page.locator('#acw-panel').evaluate('el=>el.hidden=false');page.locator('#score-panel').evaluate('el=>el.hidden=false');page.locator('#acw-panel').scroll_into_view_if_needed()
    page.screenshot(path=str(EVIDENCE/'phone-320-acw-and-score-review.png'),full_page=True);page.close();browser.close()
summary={'version':'8.15.8','fixture':'synthetic source-derived markup; not production','viewports':[f'{w}x{h}' for _,w,h in viewports],'total':len(results),'passed':sum(r['passed'] for r in results),'failed':sum(not r['passed'] for r in results),'results':results}
(ROOT/'TEST-BROWSER-SMOKE-v8.15.8.json').write_text(json.dumps(summary,indent=2))
print(f"Browser smoke: {summary['passed']}/{summary['total']} passed; {summary['failed']} failed")
for r in results:
    if not r['passed']: print('FAIL:',r['name'],r['detail'])
if summary['failed']:sys.exit(1)
