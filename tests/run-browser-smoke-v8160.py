from pathlib import Path
from playwright.sync_api import sync_playwright
import json
ROOT=Path(__file__).resolve().parent/'fixtures'/'sales-desk'/'sales-desk.html'
BASE=Path(__file__).resolve().parent/'fixtures'/'sales-desk'/'base.css'
CSS=Path(__file__).resolve().parents[1]/'public'/'calloria-sales-desk-mobile-v8160.css'
JS=Path(__file__).resolve().parents[1]/'public'/'calloria-sales-desk-mobile-v8160.js'
OUT=Path(__file__).resolve().parents[1]/'TEST-BROWSER-SMOKE-v8.16.0.json'
viewports=[(320,740),(360,800),(390,844),(430,932),(844,390),(768,1024),(1024,768),(1280,800)]
results=[]
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    for width,height in viewports:
        page=browser.new_page(viewport={'width':width,'height':height},device_scale_factor=1)
        errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.set_content(ROOT.read_text())
        page.add_style_tag(content=BASE.read_text())
        page.add_style_tag(content=CSS.read_text())
        page.add_script_tag(content=JS.read_text())
        page.wait_for_timeout(50)
        mobile=width<=900
        checks={}
        if mobile:
            checks['default_pipeline']=page.locator('body .app-shell').get_attribute('data-calloria-sales-view')=='pipeline' and page.locator('.pipeline-panel').is_visible() and not page.locator('.create-panel').is_visible() and not page.locator('.detail-panel').is_visible()
            checks['mobile_actions_visible']=page.locator('.calloria-sales-mobile-actions').is_visible()
            checks['mobile_menu_toggle_visible']=page.locator('.calloria-sales-menu-toggle').is_visible()
            checks['form_view']=True
            page.locator('[data-sales-view-target="create"]').click()
            checks['form_view']=page.locator('.create-panel').is_visible() and not page.locator('.pipeline-panel').is_visible() and page.locator('#department').evaluate('(e)=>e===document.activeElement')
            page.keyboard.press('Escape')
            checks['escape_create_to_pipeline']=page.locator('.app-shell').get_attribute('data-calloria-sales-view')=='pipeline' and page.locator('.pipeline-panel').is_visible()
            # Simulate the original workbench successful detail render by flipping the native hidden property.
            page.locator('#no-selection').evaluate('(e)=>{e.hidden=true}')
            page.locator('#opportunity-detail').evaluate('(e)=>{e.hidden=false}')
            page.wait_for_timeout(40)
            checks['detail_auto_open']=page.locator('.app-shell').get_attribute('data-calloria-sales-view')=='detail' and page.locator('.detail-panel').is_visible() and not page.locator('.pipeline-panel').is_visible()
            back=page.locator('.detail-panel .calloria-sales-back')
            checks['detail_back_visible']=back.is_visible() and back.evaluate('(e)=>e.getBoundingClientRect().height>=44')
            back.click()
            checks['detail_back_to_pipeline']=page.locator('.app-shell').get_attribute('data-calloria-sales-view')=='pipeline' and page.locator('.pipeline-panel').is_visible() and page.evaluate('document.activeElement===document.querySelector(".opportunity-card.selected") || document.activeElement===document.querySelector("#stage-filter")')
            # Reselecting the same opportunity after Back still returns to Detail.
            # The production workbench rebuilds its list after the async get-opportunity call.
            page.evaluate("() => { const card=document.querySelector('.opportunity-card.selected'); const list=document.querySelector('#opportunity-list'); card.addEventListener('click',()=>setTimeout(()=>{const clone=card.cloneNode(true);list.replaceChildren(clone);document.querySelector('#opp-id').textContent=document.querySelector('#opp-id').textContent;},25)); }")
            page.locator('.opportunity-card.selected').click()
            page.wait_for_timeout(60)
            checks['same_opportunity_reselection_reopens_detail']=page.locator('.app-shell').get_attribute('data-calloria-sales-view')=='detail' and page.locator('.detail-panel').is_visible()
            page.locator('.calloria-sales-mobile-actions [data-sales-view-target="pipeline"]').click()
            page.locator('.calloria-sales-menu-toggle').click()
            checks['nav_open']=page.locator('nav.is-calloria-sales-open').count()==1 and page.locator('.calloria-sales-menu-toggle').get_attribute('aria-expanded')=='true'
            page.keyboard.press('Escape')
            checks['nav_escape_close_focus']=page.locator('nav.is-calloria-sales-open').count()==0 and page.locator('.calloria-sales-menu-toggle').get_attribute('aria-expanded')=='false' and page.evaluate('document.activeElement.classList.contains("calloria-sales-menu-toggle")')
            toggle=page.locator('.portfolio-panel .panel-heading button.calloria-sales-portfolio-toggle')
            # Runtime adds one toggle to the portfolio heading: identify by its label.
            toggle=page.get_by_role('button',name='Show product reference')
            checks['portfolio_initially_collapsed']=toggle.is_visible() and not page.locator('#portfolio-grid').is_visible()
            toggle.click()
            checks['portfolio_expand']=page.locator('#portfolio-grid').is_visible() and page.get_by_role('button',name='Hide product reference').get_attribute('aria-expanded')=='true'
            # Return to detail view to verify operational controls.
            page.locator('#opportunity-detail').evaluate('(e)=>e.hidden=true');page.wait_for_timeout(15);page.locator('#no-selection').evaluate('(e)=>e.hidden=true');page.locator('#opportunity-detail').evaluate('(e)=>e.hidden=false');page.wait_for_timeout(20)
            for sel in ['#present-requested','#present-proactive','#followup-form button','#stage-actions button','#followup-due']:
                checks['touch_'+sel]=page.locator(sel).first.evaluate('(e)=>e.getBoundingClientRect().height>=40')
            checks['no_horizontal_overflow']=page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            checks['detail_action_stack']=page.locator('.recommend-actions').evaluate('(e)=>getComputedStyle(e).display==="grid"')
            if width==320 and height==740:
                if page.get_by_role('button',name='Hide product reference').count():
                    page.get_by_role('button',name='Hide product reference').click()
                page.locator('.app-shell').evaluate('(e)=>e.dataset.calloriaSalesView="pipeline"')
                page.screenshot(path=str(Path(__file__).resolve().parents[1]/'evidence'/'phone-320-pipeline.png'),full_page=True)
                page.get_by_role('button',name='New opportunity').click()
                page.screenshot(path=str(Path(__file__).resolve().parents[1]/'evidence'/'phone-320-create-opportunity.png'),full_page=True)
                page.locator('#opportunity-detail').evaluate('(e)=>e.hidden=true');page.wait_for_timeout(10);page.locator('#no-selection').evaluate('(e)=>e.hidden=true');page.locator('#opportunity-detail').evaluate('(e)=>e.hidden=false');page.wait_for_timeout(30)
                page.screenshot(path=str(Path(__file__).resolve().parents[1]/'evidence'/'phone-320-opportunity-detail.png'),full_page=True)
                page.locator('.calloria-sales-menu-toggle').click()
                page.screenshot(path=str(Path(__file__).resolve().parents[1]/'evidence'/'phone-320-navigation-open.png'),full_page=True)
                if page.get_by_role('button',name='Hide product reference').count():
                    page.get_by_role('button',name='Hide product reference').click()
                page.get_by_role('button',name='Show product reference').click()
                page.screenshot(path=str(Path(__file__).resolve().parents[1]/'evidence'/'phone-320-product-reference.png'),full_page=True)
        else:
            checks['desktop_three_panel']=all(page.locator(s).is_visible() for s in ['.create-panel','.pipeline-panel','.detail-panel'])
            checks['desktop_nav_visible']=page.locator('.topnav').is_visible() and not page.locator('.calloria-sales-menu-toggle').is_visible()
            checks['desktop_portfolio_visible']=page.locator('#portfolio-grid').is_visible()
            checks['desktop_no_mobile_actions']=not page.locator('.calloria-sales-mobile-actions').is_visible()
            checks['no_horizontal_overflow']=page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            if width==1280:
                page.screenshot(path=str(Path(__file__).resolve().parents[1]/'evidence'/'desktop-1280-sales-desk.png'),full_page=True)
        checks['no_js_errors']=not errors
        passed=all(checks.values())
        results.append({'viewport':f'{width}x{height}','mobile':mobile,'checks':checks,'page_errors':errors,'passed':passed})
        page.close()
    browser.close()
summary={'suite':'CALLORIA v8.16.0 Sales Desk responsive workflow','viewports':[f'{w}x{h}' for w,h in viewports],'total':len(results),'passed':sum(r['passed'] for r in results),'failed':sum(not r['passed'] for r in results),'results':results}
OUT.write_text(json.dumps(summary,indent=2))
print(f"{summary['passed']}/{summary['total']} viewport cases passed; {summary['failed']} failed")
if summary['failed']:
    for r in results:
        if not r['passed']: print(r)
    raise SystemExit(1)
