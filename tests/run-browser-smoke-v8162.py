from pathlib import Path
import json, os, sys, time, threading
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
FIX=ROOT/'tests/fixtures/operations-intelligence'
CSS=ROOT/'public/calloria-operations-intelligence-mobile-v8162.css'
JS=ROOT/'public/calloria-operations-intelligence-mobile-v8162.js'
BASE=FIX/'base.css'
HTML=FIX/'index.html'
OUT=ROOT/'evidence'
OUT.mkdir(exist_ok=True)
results=[]
def record(name,ok,detail=''):
    results.append({'test':name,'passed':bool(ok),'detail':detail})
    if not ok: print('FAIL',name,detail)
def assert_true(name,condition,detail=''):
    record(name,condition,detail)

class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(QuietHandler,directory=str(FIX)))
threading.Thread(target=server.serve_forever,daemon=True).start()

with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
    page=browser.new_page(viewport={'width':320,'height':740},device_scale_factor=1)
    page.set_content(HTML.read_text())
    page.add_style_tag(path=str(BASE))
    page.add_style_tag(path=str(CSS))
    page.add_script_tag(path=str(JS))
    page.wait_for_timeout(80)
    # Keep anchor destinations on the fixture while exercising the close-on-navigation handler.
    page.locator('nav.oi-mobile-nav a').evaluate_all("links=>links.forEach(a=>a.addEventListener('click',e=>e.preventDefault()))")
    # Initial shell and navigation state.
    assert_true('mobile menu button is present',page.locator('#oi-mobile-menu-toggle').count()==1)
    assert_true('navigation initially collapsed on phone',page.locator('nav.oi-mobile-nav').evaluate("el=>getComputedStyle(el).display==='none'"))
    page.locator('#oi-mobile-menu-toggle').click()
    page.wait_for_timeout(30)
    assert_true('menu opens on phone',page.locator('nav.oi-mobile-nav').evaluate("el=>getComputedStyle(el).display!=='none'"))
    assert_true('expanded state is announced',page.locator('#oi-mobile-menu-toggle').get_attribute('aria-expanded')=='true')
    assert_true('first navigation destination receives focus',page.evaluate("document.activeElement?.textContent?.trim()==='Command Centre'"))
    page.keyboard.press('Escape')
    assert_true('Escape closes navigation',page.locator('nav.oi-mobile-nav').evaluate("el=>getComputedStyle(el).display==='none'"))
    assert_true('Escape restores focus to menu button',page.evaluate("document.activeElement?.id==='oi-mobile-menu-toggle'"))
    page.locator('#oi-mobile-menu-toggle').click()
    page.locator('nav.oi-mobile-nav a[href="/workforce.html"]').click()
    assert_true('navigation destination closes menu',page.locator('nav.oi-mobile-nav').evaluate("el=>getComputedStyle(el).display==='none'"))
    # Re-open and close by backdrop.
    page.locator('#oi-mobile-menu-toggle').click()
    page.locator('.oi-mobile-nav-scrim').evaluate('el=>el.click()')
    assert_true('backdrop closes navigation',page.locator('nav.oi-mobile-nav').evaluate("el=>getComputedStyle(el).display==='none'"))
    # Semantic/dynamic table transformation.
    assert_true('department cells receive source header labels',page.locator('#oi-department-table td[data-label="Department"]').count()==3)
    assert_true('provider cells receive exact source labels',page.locator('#oi-delivery-table td[data-label="Unknown / uncertain"]').count()==3)
    assert_true('department table becomes stacked cards',page.locator('#oi-department-table tbody tr').first.evaluate("el=>getComputedStyle(el).display==='grid'"))
    assert_true('mobile table cells show their semantic label',page.locator('#oi-department-table td:first-child').first.evaluate("el=>getComputedStyle(el,'::before').content.includes('Department')"))
    # Mutation observer should label tables created by refresh after page has loaded.
    page.evaluate("""()=>{const box=document.getElementById('oi-department-table');box.innerHTML='<table class="oi-table"><thead><tr><th>Department</th><th>Received</th><th>Resolved</th><th>Open</th><th>Overdue</th></tr></thead><tbody><tr><td>Digital Learning</td><td>32</td><td>28</td><td>4</td><td>1</td></tr></tbody></table>'}""")
    page.wait_for_function("document.querySelector('#oi-department-table td[data-label=\"Overdue\"]')?.textContent==='1'")
    assert_true('refreshed table rows are automatically labelled',page.locator('#oi-department-table td[data-label="Overdue"]').count()==1)
    # chart access & period controls.
    assert_true('daily trend is keyboard reachable',page.locator('#oi-daily-chart').get_attribute('tabindex')=='0')
    assert_true('daily trend has accessible region label',page.locator('#oi-daily-chart').get_attribute('aria-label') is not None)
    assert_true('six core indicators are present',page.locator('.oi-metric-grid .oi-metric').count()==6)
    assert_true('queue risk contains seven indicators',page.locator('.oi-risk-grid>div').count()==7)
    # Expand the fixture to a 90-day trend and confirm scrolling stays inside the chart.
    page.evaluate("""()=>{const box=document.getElementById('oi-daily-chart');for(let i=8;i<=90;i++){const d=document.createElement('div');d.className='oi-day';d.innerHTML='<div class=\"oi-day-bars\"><div class=\"oi-day-bar\" style=\"height:60px\"></div><div class=\"oi-day-bar resolved\" style=\"height:50px\"></div></div><small>'+i+' Dec</small>';box.insertBefore(d,box.querySelector('.oi-legend'));}}""")
    chart_dims=page.locator('#oi-daily-chart').evaluate("el=>({scrollWidth:el.scrollWidth,clientWidth:el.clientWidth})")
    page_dims=page.evaluate("({scrollWidth:document.documentElement.scrollWidth,clientWidth:document.documentElement.clientWidth})")
    assert_true('90-day chart scrolls inside its own region',chart_dims['scrollWidth']>chart_dims['clientWidth'],str(chart_dims))
    assert_true('90-day chart does not create page-level horizontal overflow',page_dims['scrollWidth']<=page_dims['clientWidth']+1,str(page_dims))
    assert_true('channel chart has accessible region label',page.locator('#oi-channel-chart').get_attribute('aria-label') is not None)
    assert_true('status updates are announced politely',page.locator('#oi-status').get_attribute('aria-live')=='polite')
    assert_true('all reporting periods remain available',page.locator('[data-days]').count()==3)
    # responsive sweep; keep document width within viewport. 7 days trend fits at phone width.
    viewports=[(320,740),(360,800),(390,844),(430,932),(844,390),(768,1024),(900,800),(1024,768),(1280,800)]
    for w,h in viewports:
        page.set_viewport_size({'width':w,'height':h});page.wait_for_timeout(25)
        dims=page.evaluate("({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,bw:document.body.scrollWidth,bcw:document.body.clientWidth,chart:[document.querySelector('#oi-daily-chart').scrollWidth,document.querySelector('#oi-daily-chart').clientWidth]})")
        assert_true(f'no document horizontal overflow at {w}x{h}',dims['sw']<=dims['cw']+1 and dims['bw']<=dims['bcw']+1,str(dims))
        if w<=900:
            cols=page.locator('.oi-metric-grid').evaluate("el=>getComputedStyle(el).gridTemplateColumns.split(' ').length")
            assert_true(f'metrics use compact columns at {w}x{h}',cols in (2,3),str(cols))
            assert_true(f'mobile menu remains visible at {w}x{h}',page.locator('#oi-mobile-menu-toggle').is_visible())
            assert_true(f'wide panels stack at {w}x{h}',page.locator('.oi-grid.two').first.evaluate("el=>getComputedStyle(el).gridTemplateColumns.split(' ').length")<=1)
        else:
            assert_true(f'desktop menu toggle is hidden at {w}x{h}',not page.locator('#oi-mobile-menu-toggle').is_visible())
            assert_true(f'desktop navigation remains visible at {w}x{h}',page.locator('nav.oi-mobile-nav').is_visible())
    # At the narrowest size, check no card text and controls escape viewport; save phone capture.
    page.set_viewport_size({'width':320,'height':740});page.wait_for_timeout(30)
    page.screenshot(path=str(OUT/'phone-320-command-centre.png'),full_page=True)
    page.locator('#oi-mobile-menu-toggle').click();page.wait_for_timeout(25)
    page.screenshot(path=str(OUT/'phone-320-navigation-open.png'),full_page=True)
    page.locator('#oi-mobile-menu-toggle').click();page.wait_for_timeout(20)
    page.screenshot(path=str(OUT/'phone-320-department-cards.png'),full_page=True)
    page.locator('#oi-daily-chart').evaluate("el=>el.scrollLeft=el.scrollWidth")
    page.screenshot(path=str(OUT/'phone-320-daily-trend-scrolled.png'),full_page=True)
    # Desktop layout snapshot.
    page.set_viewport_size({'width':1280,'height':800});page.wait_for_timeout(25)
    page.screenshot(path=str(OUT/'desktop-1280-command-centre.png'),full_page=True)
    # Verify login state controls also fit on narrow phones.
    page.evaluate("()=>{document.getElementById('oi-workspace').hidden=true;document.getElementById('oi-login').hidden=false}")
    page.set_viewport_size({'width':320,'height':740});page.wait_for_timeout(25)
    login_dims=page.evaluate("({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,card:document.querySelector('#oi-login').getBoundingClientRect().width})")
    assert_true('restricted staff login remains within 320px viewport',login_dims['sw']<=login_dims['cw']+1 and login_dims['card']<=login_dims['cw']+1,str(login_dims))
    page.screenshot(path=str(OUT/'phone-320-login.png'),full_page=True)
    browser.close()
server.shutdown()

passed=sum(1 for r in results if r['passed']);failed=len(results)-passed
payload={'version':'8.16.2','suite':'Operations Intelligence Mobile Chromium Fixture Smoke','synthetic_fixture':True,'viewport_cases':9,'passed':passed,'failed':failed,'results':results}
(ROOT/'TEST-BROWSER-SMOKE-v8.16.2.json').write_text(json.dumps(payload,indent=2))
(ROOT/'TEST-BROWSER-OUTPUT-v8.16.2.txt').write_text(f"Operations Intelligence mobile browser smoke\nPassed: {passed}\nFailed: {failed}\nViewport sweep: 9 sizes\nFixture only; no authenticated production data.\n")
print(f'Browser smoke: {passed} passed, {failed} failed')
if failed: sys.exit(1)
