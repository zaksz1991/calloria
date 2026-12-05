from pathlib import Path
from playwright.sync_api import sync_playwright
import json, os, re
ROOT=Path(__file__).resolve().parent/'fixtures'/'omnichannel'
CSS=Path(__file__).resolve().parents[1]/'public'/'calloria-omnichannel-inbox-mobile-v8159.css'
JS=Path(__file__).resolve().parents[1]/'public'/'calloria-omnichannel-inbox-mobile-v8159.js'
OUT=Path(__file__).resolve().parents[1]/'TEST-BROWSER-SMOKE-v8.15.9.json'
channels=['sms-inbox.html','email-inbox.html','whatsapp-inbox.html','live-chat-inbox.html','social-inbox.html']
viewports=[(320,740),(360,800),(390,844),(430,932),(844,390),(768,1024),(1024,768),(1280,800)]
results=[]
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    for channel in channels:
        for width,height in viewports:
            page=browser.new_page(viewport={'width':width,'height':height},device_scale_factor=1)
            errors=[]; page.on('pageerror',lambda e:errors.append(str(e)))
            html=(ROOT/channel).read_text()
            html=re.sub(r'<script[^>]+src=\"/js/[^\"]+\"[^>]*></script>','',html)
            page.set_content(html)
            page.evaluate('(route)=>window.__CALLORIA_INBOX_FIXTURE_ROUTE__=route',channel)
            page.add_style_tag(content='*{box-sizing:border-box}body{margin:0;background:radial-gradient(ellipse at 15% 0%,#15354a 0,transparent 42%),#07121d;color:#edf4fa;font-family:Inter,Arial,sans-serif;font-size:14px;min-height:100vh}.email-shell,.wa-shell,.live-shell,.social-shell,.sms-shell{max-width:1560px;margin:auto;padding:0 24px 36px}.topbar,.wa-topbar{display:flex;justify-content:space-between;align-items:center;gap:18px;min-height:76px}.topbar nav,.wa-topbar nav{display:flex;align-items:center;gap:14px;flex-wrap:wrap}.topbar nav a,.wa-topbar nav a{font-size:12px;color:#b9cbd9;text-decoration:none}.brand{display:flex;align-items:center;gap:10px;color:#edf4fa;text-decoration:none}.brand-mark{width:40px;height:40px;display:grid;place-items:center;border-radius:12px;background:linear-gradient(140deg,#18b9aa,#19758a);font-weight:900;font-size:22px}.brand b,.brand small{display:block}.brand small{font-size:9px;color:#9fb1c1;letter-spacing:.16em;margin-top:3px}.metrics,.metric-row{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:16px 0}.metrics article,.metric-row article{background:linear-gradient(145deg,#102538,#0b1c2a);border:1px solid #243b50;border-radius:14px;padding:14px}.metrics article span,.metric-row article span{display:block;color:#9fb1c1;font-size:11px}.metrics article strong,.metric-row article strong{display:block;font-size:25px;margin-top:6px}.inbox-layout,.sms-grid{display:grid;grid-template-columns:minmax(290px,390px) minmax(0,1fr);gap:14px}.thread-panel,.conversation-panel,.message-panel,.panel{min-width:0;padding:15px;border:1px solid #294357;border-radius:14px;background:linear-gradient(150deg,#102332,#0b1a25)}.panel-heading,.panel-head{display:flex;align-items:center;justify-content:space-between;gap:10px}.panel-heading h2,.panel-head h2{font-size:19px;margin:4px 0}.search-label{display:block;color:#9fb1c1;font-size:11px;padding:10px 0}.search-label input,.search-input,.reply-card input,.reply-card textarea,.reply-form textarea{display:block;width:100%;background:#071522;color:#edf4fa;border:1px solid #2b455b;border-radius:10px;padding:11px;font:inherit}.button{border:1px solid #38566d;border-radius:10px;padding:10px 13px;background:#102637;color:#dceaf0;font-size:12px;font-weight:700;cursor:pointer}.button.primary{background:linear-gradient(120deg,#17a99e,#147f93);color:#fff;border:0}.thread-item,.conversation-item{background:#0b1b27;color:#edf4fa;border:1px solid #1e3647;border-radius:10px;text-align:left;cursor:pointer}.thread-item.selected,.conversation-item.selected{background:#102b3d;border-color:#2db9ad}.thread-top,.thread-bottom,.conversation-top,.conversation-bottom{display:flex;justify-content:space-between;gap:8px}.thread-subject,.conversation-subject{display:block;margin:6px 0;font-weight:700;font-size:12px}.thread-preview,.conversation-preview{display:block;color:#a9bdcb;font-size:11px}.page-heading h1,.workspace-heading h1{font-size:clamp(26px,4vw,40px);margin:7px 0}.page-heading p,.workspace-heading p{color:#9fb1c1;font-size:12px;line-height:1.5}.staff-card,.staff-panel{min-width:190px;padding:11px 14px;border:1px solid #243b50;background:#0b1b29;border-radius:12px}.staff-card b,.staff-panel span,.staff-card small,.staff-panel small{display:block}.staff-card small,.staff-panel small{font-size:10px;color:#9fb1c1;margin-top:5px}.notice-strip,.provider-banner{display:flex;gap:12px;align-items:center;padding:12px 14px;border-radius:12px;background:#102738;border:1px solid #24445b;font-size:12px}.message-panel{min-height:500px}.empty-detail{min-height:350px;display:grid;align-content:center;justify-items:center;text-align:center;color:#9fb1c1}.thread-heading,.conversation-heading{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}.route-badge,.window-badge{border:1px solid #34546a;border-radius:30px;padding:6px 9px;font-size:10px}.route-meta{display:flex;gap:8px;flex-wrap:wrap;padding:10px 0}.route-meta span,.route-chip{padding:6px 8px;border:1px solid #2b4255;border-radius:8px;font-size:10px}.message-history{background:#071722;border:1px solid #1c3545;border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:9px}.message-bubble{max-width:86%;background:#173042;border:1px solid #29495c;padding:10px;border-radius:12px;white-space:pre-wrap;overflow-wrap:anywhere}.message-bubble.outbound{align-self:flex-end;background:#11443f}.reply-card,.reply-form{margin-top:12px;padding:13px;border:1px solid #294458;border-radius:12px;background:#0b1e2b}.reply-card form,.reply-form{display:grid;gap:10px}.reply-footer{display:flex;justify-content:space-between;align-items:center;gap:12px}.reply-footer small{font-size:10px;color:#9fb1c1}.message-history{max-height:440px;overflow:auto}.reply-card,.reply-form{padding:15px;border:1px solid #294357}.reply-card form,.reply-form{display:grid;gap:12px}.reply-footer{display:flex;justify-content:space-between;align-items:center;gap:12px}.page-heading,.workspace-heading{display:flex;justify-content:space-between;gap:16px}.thread-list,.conversation-list{max-height:600px;overflow:auto}.thread-item,.conversation-item{display:block;width:100%;padding:12px;margin-bottom:7px}.login-wrap{display:none}.login-card{max-width:460px}.stack-form{display:grid;gap:12px}.page-heading p,.workspace-heading p{max-width:900px}')
            page.add_style_tag(content=CSS.read_text())
            page.add_script_tag(content=JS.read_text())
            page.wait_for_timeout(60)
            # Make fixture workspace visible for screenshots and mobile interaction checks.
            page.locator('#login-panel').evaluate("e=>e.hidden=true")
            page.locator('#workspace').evaluate("e=>e.hidden=false")
            list_panel=page.locator('.calloria-inbox-list-panel')
            detail_panel=page.locator('.calloria-inbox-detail-panel')
            toggle=page.locator('.calloria-inbox-menu-toggle')
            back=page.locator('.calloria-inbox-back')
            # Base view must be queue/list on small screens.
            page.locator('body').evaluate("e=>e.dataset.calloriaInboxView='list'")
            if width<=760:
                list_visible=list_panel.is_visible()
                detail_hidden=page.locator('#thread-detail,#conversation-detail').evaluate('e=>e.hidden')
                # menu open/close and Escape/focus restoration
                toggle.click(); menu_open=page.locator('nav.is-calloria-inbox-open').count()==1
                if width==320 and height==740 and channel=='email-inbox.html':
                    page.screenshot(path=str(Path(__file__).resolve().parents[1]/'evidence'/'phone-320-navigation-open.png'),full_page=True)
                page.keyboard.press('Escape'); menu_closed=page.locator('nav.is-calloria-inbox-open').count()==0 and page.locator('.calloria-inbox-menu-toggle').get_attribute('aria-expanded')=='false'
                menu_focus=page.evaluate('document.activeElement.classList.contains("calloria-inbox-menu-toggle")')
                # Select fixture item by changing detail hidden state as the workbench does.
                page.locator('#thread-detail,#conversation-detail').evaluate_all("els=>els.forEach(e=>e.hidden=false)")
                page.wait_for_timeout(25)
                detail_view=page.locator('body').get_attribute('data-calloria-inbox-view')=='detail' and detail_panel.is_visible() and not list_panel.is_visible()
                page.keyboard.press('Escape'); escape_back=page.locator('body').get_attribute('data-calloria-inbox-view')=='list' and list_panel.is_visible() and not detail_panel.is_visible()
                list_panel.locator('.thread-item,.conversation-item').first.click()
                page.wait_for_timeout(25)
                # Reply controls remain visible/reachable while detail view is active.
                reply=page.locator('#reply-text')
                reply_visible=reply.is_visible()
                submit=page.locator('#send-reply')
                submit_height=submit.evaluate('(e)=>e.getBoundingClientRect().height')
                back.click(); list_back=page.locator('body').get_attribute('data-calloria-inbox-view')=='list' and list_panel.is_visible() and not detail_panel.is_visible()
                scroll_width=page.evaluate('document.documentElement.scrollWidth')
                overflow=scroll_width>width
                touch_target=submit_height>=44
                focus_back=page.evaluate('document.activeElement.matches(".thread-item.selected,.conversation-item.selected")')
                passed=list_visible and detail_hidden and menu_open and menu_closed and menu_focus and detail_view and escape_back and list_back and focus_back and reply_visible and touch_target and not overflow and not errors
                results.append({'channel':channel,'viewport':f'{width}x{height}','list_visible':list_visible,'detail_initially_hidden':detail_hidden,'menu_open':menu_open,'menu_escape_close':menu_closed,'menu_focus_restored':menu_focus,'detail_view':detail_view,'escape_back_to_list':escape_back,'back_to_list':list_back,'back_focus_restored':focus_back,'reply_visible':reply_visible,'send_button_height':round(submit_height,1),'touch_target_ok':touch_target,'horizontal_overflow':overflow,'page_errors':errors,'passed':passed})
                if width==320 and height==740 and channel=='email-inbox.html':
                    page.screenshot(path=str(Path(__file__).resolve().parents[1]/'evidence'/'phone-320-email-list.png'),full_page=True)
                if width==320 and height==740 and channel=='whatsapp-inbox.html':
                    page.locator('#conversation-detail').evaluate('(e)=>e.hidden=false')
                    page.locator('#empty-detail').evaluate('(e)=>e.hidden=true')
                    page.locator('#conversation-platform').evaluate('(e)=>e.textContent="Customer A · WhatsApp"')
                    page.locator('#conversation-meta').evaluate('(e)=>e.textContent="Account verified · English · Service support"')
                    page.locator('#route-meta').evaluate('(e)=>e.innerHTML="<span>Assigned to you</span><span>Queue: Customer Care</span><span>Priority: Normal</span>"')
                    page.locator('#message-history').evaluate("(e)=>{e.replaceChildren();const a=document.createElement('article');a.className='message-bubble inbound';a.textContent='Hello, I need help checking the status of my service request.';e.append(a);const b=document.createElement('article');b.className='message-bubble outbound';b.textContent='I can help with that. Please share your reference number.';e.append(b);const c=document.createElement('article');c.className='message-bubble inbound';c.textContent='My reference is RN-2048.';e.append(c)}")
                    page.locator('body').evaluate("e=>e.dataset.calloriaInboxView='detail'")
                    page.wait_for_timeout(30)
                    assert page.locator('.calloria-inbox-detail-panel').is_visible() and not page.locator('.calloria-inbox-list-panel').is_visible()
                    page.screenshot(path=str(Path(__file__).resolve().parents[1]/'evidence'/'phone-320-whatsapp-detail.png'),full_page=True)
                if width==320 and height==740 and channel=='sms-inbox.html':
                    page.locator('#thread-detail').evaluate('(e)=>e.hidden=false')
                    page.locator('#empty-detail').evaluate('(e)=>e.hidden=true')
                    page.locator('#thread-title').evaluate('(e)=>e.textContent="+234 800 *** 4821"')
                    page.locator('#thread-meta').evaluate('(e)=>e.textContent="Customer support · English · Assigned"')
                    page.locator('#route-meta').evaluate('(e)=>e.innerHTML="<span>Assigned to you</span><span>Queue: Customer Care</span><span>Priority: Normal</span>"')
                    page.locator('#message-history').evaluate("(e)=>{e.replaceChildren();const a=document.createElement('article');a.className='message-bubble inbound';a.textContent='Please help me update my contact details.';e.append(a);const b=document.createElement('article');b.className='message-bubble outbound';b.textContent='I can assist. Please confirm the phone number on your account.';e.append(b)}")
                    page.locator('body').evaluate("e=>e.dataset.calloriaInboxView='detail'")
                    page.wait_for_timeout(30)
                    assert page.locator('.calloria-inbox-detail-panel').is_visible() and not page.locator('.calloria-inbox-list-panel').is_visible()
                    page.screenshot(path=str(Path(__file__).resolve().parents[1]/'evidence'/'phone-320-sms-detail.png'),full_page=True)
            else:
                # Desktop preserves two-panel view; mobile-only back/menu controls stay hidden.
                desktop_both=list_panel.is_visible() and detail_panel.is_visible()
                menu_hidden=not toggle.is_visible()
                overflow=page.evaluate('document.documentElement.scrollWidth')>width
                passed=desktop_both and menu_hidden and not overflow and not errors
                results.append({'channel':channel,'viewport':f'{width}x{height}','desktop_both_panels':desktop_both,'mobile_menu_hidden':menu_hidden,'horizontal_overflow':overflow,'page_errors':errors,'passed':passed})
                if width==1280 and height==800 and channel=='email-inbox.html':
                    page.screenshot(path=str(Path(__file__).resolve().parents[1]/'evidence'/'desktop-1280-email-workspace.png'),full_page=True)
            page.close()
    browser.close()
summary={'suite':'CALLORIA v8.15.9 omnichannel inbox responsive smoke','channels':channels,'viewports':[f'{w}x{h}' for w,h in viewports],'total':len(results),'passed':sum(x['passed'] for x in results),'failed':sum(not x['passed'] for x in results),'results':results}
OUT.write_text(json.dumps(summary,indent=2))
print(f"{summary['passed']}/{summary['total']} browser checks passed; {summary['failed']} failed")
if summary['failed']: raise SystemExit(1)
