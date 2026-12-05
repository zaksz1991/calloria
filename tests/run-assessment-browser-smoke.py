from pathlib import Path
import json
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
fixtures = {
    'aptitude question': 'assessment-mobile-v8144.html',
    'practical call': 'assessment-practical-mobile-v8144.html',
    'final response review': 'assessment-review-mobile-v8144.html',
    'employment offer': 'assessment-offer-mobile-v8144.html',
    'assessment not passed': 'assessment-failed-mobile-v8144.html',
}
css = (root / 'public/calloria-assessment-mobile-v8144.css').read_text()
viewports = [
    {'name':'320x740 portrait','width':320,'height':740},
    {'name':'360x800 portrait','width':360,'height':800},
    {'name':'390x844 portrait','width':390,'height':844},
    {'name':'430x932 portrait','width':430,'height':932},
    {'name':'844x390 landscape','width':844,'height':390},
    {'name':'768x1024 tablet','width':768,'height':1024},
    {'name':'1024x768 desktop','width':1024,'height':768},
]
results=[]
evidence_dir = root / 'evidence'
evidence_dir.mkdir(exist_ok=True)
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox','--disable-dev-shm-usage'])
    for state, fixture_name in fixtures.items():
        html = (root / 'tests/fixtures' / fixture_name).read_text()
        for item in viewports:
            page = browser.new_page(viewport={'width':item['width'],'height':item['height']}, device_scale_factor=1)
            page.set_content(html, wait_until='domcontentloaded')
            page.add_style_tag(content=css)
            page.wait_for_timeout(20)
            data = page.evaluate('''() => {
              const rect = e => { if(!e) return null; const r=e.getBoundingClientRect(); return {x:+r.x.toFixed(1),y:+r.y.toFixed(1),right:+r.right.toFixed(1),bottom:+r.bottom.toFixed(1),width:+r.width.toFixed(1),height:+r.height.toFixed(1)}; };
              const footer=document.querySelector('.assessment-footer');
              const cta=footer?.querySelector('button');
              const options=[...document.querySelectorAll('.answer-option')];
              const reviewItems=[...document.querySelectorAll('.assessment-review-item')];
              const primaryAction=document.querySelector('[data-action="accept-offer"], [data-action="retake-assessment"]');
              const targets=[...document.querySelectorAll('.answer-option,.assessment-footer,.assessment-review-item,.welcome-card,.data-row,.metric-card,[data-action="accept-offer"],[data-action="retake-assessment"]')];
              return {
                width:innerWidth,height:innerHeight,
                docWidth:document.documentElement.scrollWidth,
                bodyWidth:document.body.scrollWidth,
                horizontalOverflow:document.documentElement.scrollWidth>innerWidth+1,
                worldDisplay:getComputedStyle(document.querySelector('.world-panel')).display,
                sidebarDisplay:getComputedStyle(document.querySelector('.sidebar')).display,
                progressDisplay:document.querySelector('.assessment-progress-panel') ? getComputedStyle(document.querySelector('.assessment-progress-panel')).display : null,
                footerPosition:footer ? getComputedStyle(footer).position : null,
                footer:rect(footer),cta:rect(cta),
                optionRects:options.map(rect),
                optionHeights:options.map(e=>Math.round(e.getBoundingClientRect().height)),
                lastReviewItem:rect(reviewItems.at(-1)),
                primaryAction:rect(primaryAction),
                targetRects:targets.map(rect),
                contentBottomPadding:getComputedStyle(document.querySelector('.content-wrap')).paddingBottom
              };
            }''')
            assert not data['horizontalOverflow'], (state,item['name'],data)
            assert all(r['x'] >= -1 and r['right'] <= item['width']+1 for r in data['targetRects']), (state,item['name'],data)
            if item['width'] <= 900:
                assert data['worldDisplay']=='none', (state,item['name'],data)
                assert data['sidebarDisplay']=='none', (state,item['name'],data)
                if data['footer']:
                    assert data['footerPosition']=='fixed', (state,item['name'],data)
                    assert data['footer']['x'] >= 0 and data['footer']['right'] <= item['width']+1, (state,item['name'],data)
                    assert data['cta']['y'] >= 0 and data['cta']['bottom'] <= item['height']+1, (state,item['name'],data)
                if data['primaryAction']:
                    assert data['primaryAction']['x'] >= 0 and data['primaryAction']['right'] <= item['width']+1, (state,item['name'],data)
            else:
                assert data['worldDisplay']=='block' and data['sidebarDisplay']=='block', (state,item['name'],data)
                if data['footer']:
                    assert data['footerPosition']=='static', (state,item['name'],data)
            if item['width'] <= 430 and data['optionHeights']:
                assert data['progressDisplay']=='none', (state,item['name'],data)
                assert all(h >= 56 for h in data['optionHeights']), (state,item['name'],data)

            screenshot_states = {'aptitude question','practical call','final response review','employment offer','assessment not passed'}
            capture = state in screenshot_states and item['name'] in {'320x740 portrait','390x844 portrait','844x390 landscape','1024x768 desktop'}
            top_shot = None
            if capture:
                page.evaluate('window.scrollTo(0, 0)')
                page.wait_for_timeout(10)
                top_shot = evidence_dir / f"{state.replace(' ','-')}_{item['width']}x{item['height']}_top.png"
                page.screenshot(path=str(top_shot), full_page=False)

            scroll_check = None
            if data['footer']:
                page.evaluate('window.scrollTo(0, document.documentElement.scrollHeight)')
                page.wait_for_timeout(20)
                scroll_check = page.evaluate('''() => {
                  const f=document.querySelector('.assessment-footer').getBoundingClientRect();
                  const opts=[...document.querySelectorAll('.answer-option')];
                  const reviews=[...document.querySelectorAll('.assessment-review-item')];
                  const last=opts.at(-1) || reviews.at(-1);
                  const r=last?.getBoundingClientRect();
                  return {scrollY:Math.round(scrollY),scrollHeight:document.documentElement.scrollHeight,footerTop:+f.top.toFixed(1),lastContentBottom:r?+r.bottom.toFixed(1):null,lastContentClear:!r || r.bottom <= f.top+1,horizontalOverflow:document.documentElement.scrollWidth>innerWidth+1};
                }''')
                assert scroll_check['lastContentClear'], (state,item['name'],scroll_check)
                assert not scroll_check['horizontalOverflow'], (state,item['name'],scroll_check)
            elif data['primaryAction'] and item['width'] <= 900:
                page.locator('[data-action="accept-offer"], [data-action="retake-assessment"]').first.scroll_into_view_if_needed()
                page.wait_for_timeout(10)
                scroll_check = page.evaluate('''() => { const e=document.querySelector('[data-action="accept-offer"], [data-action="retake-assessment"]'); const r=e.getBoundingClientRect(); return {scrollY:Math.round(scrollY),actionTop:+r.top.toFixed(1),actionBottom:+r.bottom.toFixed(1),actionReachable:r.top>=0 && r.bottom<=innerHeight}; }''')
                assert scroll_check['actionReachable'], (state,item['name'],scroll_check)

            scrolled_shot = None
            if capture and data['footer'] and item['name'] in {'320x740 portrait','390x844 portrait'}:
                scrolled_shot = evidence_dir / f"{state.replace(' ','-')}_{item['width']}x{item['height']}_scrolled.png"
                page.screenshot(path=str(scrolled_shot), full_page=False)
            results.append({'state':state,'viewport':item['name'],'status':'PASS','metrics':data,'scrollCheck':scroll_check,'screenshots':{'top':str(top_shot) if top_shot else None,'scrolled':str(scrolled_shot) if scrolled_shot else None}})
            page.close()
    browser.close()
(root/'TEST-BROWSER-SMOKE-v8.14.4.json').write_text(json.dumps(results,indent=2))
summary=[{'state':r['state'],'viewport':r['viewport'],'status':r['status'],'overflow':r['metrics']['horizontalOverflow'],'footer':r['metrics']['footerPosition'],'scroll':r['scrollCheck']} for r in results]
print(json.dumps({'checks':len(results),'passed':sum(r['status']=='PASS' for r in results),'failed':sum(r['status']!='PASS' for r in results),'results':summary},indent=2))
