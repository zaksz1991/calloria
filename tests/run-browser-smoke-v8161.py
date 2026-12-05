import json,re
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
FIXTURE=ROOT/'tests'/'fixtures'/'support-router'/'index.html'
OUT=ROOT/'TEST-BROWSER-SMOKE-v8.16.1.json'
HTML=FIXTURE.read_text()
HTML=re.sub(r'<link[^>]+href="support-router-base.css"[^>]*>','',HTML)
HTML=re.sub(r'<link[^>]+calloria-support-router-mobile-v8161.css[^>]*>','',HTML)
HTML=re.sub(r'<script[^>]+calloria-support-router-mobile-v8161.js[^>]*></script>','',HTML)
BASE=(FIXTURE.parent/'support-router-base.css').read_text()
MOBILE=(ROOT/'public'/'calloria-support-router-mobile-v8161.css').read_text()
RUNTIME=(ROOT/'public'/'calloria-support-router-mobile-v8161.js').read_text()
viewports=[(320,740),(360,800),(390,844),(430,932),(844,390),(768,1024),(900,900),(1024,768),(1280,800)]
results=[]
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    for width,height in viewports:
        page=browser.new_page(viewport={'width':width,'height':height},device_scale_factor=1)
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.set_content(HTML,wait_until='domcontentloaded')
        page.add_style_tag(content=BASE);page.add_style_tag(content=MOBILE);page.add_script_tag(content=RUNTIME);page.wait_for_timeout(80)
        mobile=width<=900
        checks={}
        checks['shell_runtime_ready']=page.locator('.calloria-support-shell').get_attribute('data-calloria-support-mobile')=='ready'
        checks['six_platform_cards']=page.locator('.platform-card').count()==6
        checks['selected_platform_initially_none']=page.locator('.platform-card[aria-pressed="true"]').count()==0
        checks['support_form_present']=page.locator('#route-form').is_visible()
        checks['tracking_form_present']=page.locator('#track-form').is_visible()
        if mobile:
            toggle=page.locator('.calloria-support-menu-toggle')
            checks['mobile_menu_toggle_visible']=toggle.is_visible() and toggle.evaluate('(e)=>e.getBoundingClientRect().height>=44')
            checks['mobile_nav_initially_closed']=not page.locator('nav.is-calloria-support-open').count() and not page.locator('.calloria-support-nav').is_visible()
            toggle.click()
            checks['mobile_nav_open']=page.locator('nav.is-calloria-support-open').is_visible() and toggle.get_attribute('aria-expanded')=='true'
            page.keyboard.press('Escape')
            checks['escape_closes_and_restores_focus']=not page.locator('nav.is-calloria-support-open').count() and page.evaluate('document.activeElement.classList.contains("calloria-support-menu-toggle")')
            toggle.click()
            page.locator('h1').click(position={'x':5,'y':5})
            checks['outside_click_closes_nav']=not page.locator('nav.is-calloria-support-open').count()
            checks['quick_actions_visible']=page.locator('.calloria-support-quick-actions button').count()==2 and all(page.locator('.calloria-support-quick-actions button').nth(i).is_visible() for i in range(2))
            page.locator('.calloria-support-quick-actions button').nth(1).click();page.wait_for_timeout(150)
            checks['track_shortcut_focuses_reference']=page.evaluate('document.activeElement===document.querySelector("#track-reference")')
            page.locator('.calloria-support-quick-actions button').nth(0).click();page.wait_for_timeout(150)
            checks['request_shortcut_focuses_first_product']=page.evaluate('document.activeElement===document.querySelector(".platform-card")')
            # The original renderer replaces the selected product button; focus must return to the new card.
            page.locator('.platform-card').nth(2).focus()
            page.keyboard.press('Enter');page.wait_for_timeout(50)
            checks['platform_select_updates_pressed_and_restores_focus']=page.locator('.platform-card[aria-pressed="true"]').count()==1 and page.evaluate('document.activeElement.classList.contains("platform-card")')
            checks['platform_grid_two_columns']=page.locator('#platform-options').evaluate('(e)=>getComputedStyle(e).gridTemplateColumns.split(" ").length===2') if width<=560 else True
            checks['mobile_input_font_prevents_zoom']=page.locator('#subject').evaluate('(e)=>parseFloat(getComputedStyle(e).fontSize)>=16')
            checks['tracking_form_stacked']=page.locator('#track-form').evaluate('(e)=>getComputedStyle(e).gridTemplateColumns.split(" ").length===1') if width<=560 else True
            checks['consent_checkbox_touch_target']=page.locator('#storage-consent').evaluate('(e)=>{const r=e.getBoundingClientRect();return r.width>=19&&r.height>=19}')
            checks['primary_submit_touch_target']=page.locator('#route-form button[type="submit"]').evaluate('(e)=>e.getBoundingClientRect().height>=48')
            # Simulate generated one-time access code (as the original workbench renders it).
            page.locator('#intent').select_option('platform_support');page.locator('#language').select_option('en');page.locator('#subject').fill('Cannot sign in');page.locator('#summary').fill('I need help accessing my account after the latest update.');page.locator('#storage-consent').check()
            page.locator('#route-form button[type="submit"]').click()
            page.wait_for_timeout(40)
            checks['generated_access_code_wraps']=page.locator('.tracking-output code').evaluate('(e)=>{const r=e.getBoundingClientRect();return r.width<=e.parentElement.getBoundingClientRect().width&&getComputedStyle(e).overflowWrap==="anywhere"}')
            checks['no_horizontal_overflow']=page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            if width==320 and height==740:
                # Capture separate, accurately labelled UI states on the same isolated fixture.
                page.locator('#route-form').evaluate('(e)=>e.reset()')
                page.locator('#submit-status').evaluate('(e)=>{e.replaceChildren();e.className="status"}')
                selected_card=page.locator('.platform-card[aria-pressed="true"]')
                if selected_card.count(): selected_card.click()
                page.evaluate('window.scrollTo(0,0)');page.wait_for_timeout(30)
                page.screenshot(path=str(ROOT/'evidence'/'phone-320-support-home.png'),full_page=True)
                page.locator('.calloria-support-menu-toggle').click();page.screenshot(path=str(ROOT/'evidence'/'phone-320-navigation-open.png'),full_page=True);page.keyboard.press('Escape')
                page.locator('.platform-card').nth(1).click();page.wait_for_timeout(30);page.screenshot(path=str(ROOT/'evidence'/'phone-320-product-selected.png'),full_page=True)
                page.locator('#intent').select_option('platform_support');page.locator('#language').select_option('en');page.locator('#subject').fill('Cannot sign in');page.locator('#summary').fill('I need help accessing my account after the latest update.');page.locator('#storage-consent').check();page.locator('#route-form button[type="submit"]').click();page.wait_for_timeout(40);page.screenshot(path=str(ROOT/'evidence'/'phone-320-request-created.png'),full_page=True)
                page.locator('.calloria-support-quick-actions button').nth(1).click();page.locator('#track-reference').fill('CR-20261205-ABC123');page.locator('#track-token').fill('a'*64);page.locator('#track-form button').click();page.wait_for_timeout(70);page.screenshot(path=str(ROOT/'evidence'/'phone-320-private-status-result.png'),full_page=True)
        else:
            checks['desktop_nav_visible']=page.locator('.calloria-support-nav').is_visible() and not page.locator('.calloria-support-menu-toggle').is_visible()
            checks['desktop_quick_actions_hidden']=not page.locator('.calloria-support-quick-actions').is_visible()
            checks['desktop_content_two_columns']=page.locator('.content-grid').evaluate('(e)=>getComputedStyle(e).gridTemplateColumns.split(" ").length===2')
            checks['desktop_product_grid_three_columns']=page.locator('#platform-options').evaluate('(e)=>getComputedStyle(e).gridTemplateColumns.split(" ").length===3')
            checks['desktop_track_form_three_columns']=page.locator('#track-form').evaluate('(e)=>getComputedStyle(e).gridTemplateColumns.split(" ").length===3')
            checks['no_horizontal_overflow']=page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            if width==1280:
                page.screenshot(path=str(ROOT/'evidence'/'desktop-1280-support-router.png'),full_page=True)
        checks['no_js_errors']=not errors
        results.append({'viewport':f'{width}x{height}','mobile':mobile,'checks':checks,'page_errors':errors,'passed':all(checks.values())})
        page.close()
    browser.close()
summary={'suite':'CALLORIA v8.16.1 Support Router responsive guest workflow','viewports':[f'{w}x{h}' for w,h in viewports],'total':len(results),'passed':sum(r['passed'] for r in results),'failed':sum(not r['passed'] for r in results),'assertions':sum(len(r['checks']) for r in results),'results':results}
OUT.write_text(json.dumps(summary,indent=2))
print(f"{summary['passed']}/{summary['total']} viewport cases passed; {summary['failed']} failed; {summary['assertions']} assertions")
if summary['failed']:
    for r in results:
        if not r['passed']: print(r)
    raise SystemExit(1)
