from pathlib import Path
import json
import re
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
fixture = (root / 'tests/fixtures/agent-desk-mobile-v8150.html').read_text()
# The fixture is fed as markup; styles and scripts are attached by Playwright to avoid file:// restrictions.
fixture = re.sub(r'<link rel="stylesheet" href="\.\./\.\./public/[^\"]+">', '', fixture)
fixture = re.sub(r'<script src="\.\./\.\./public/[^\"]+"></script>', '', fixture)
fixture = re.sub(r'<script>\s*// Fixture-only behaviour.*?</script>', '', fixture, flags=re.S)
shared_css = (root / 'public/calloria-mobile-first-v814.css').read_text()
agent_css = (root / 'public/calloria-agent-desk-mobile-v8150.css').read_text()
shared_js = (root / 'public/calloria-mobile-first-v814.js').read_text()
agent_js = (root / 'public/calloria-agent-desk-mobile-v8150.js').read_text()
viewports = [
    {'name':'320x740 portrait','width':320,'height':740},
    {'name':'360x800 portrait','width':360,'height':800},
    {'name':'390x844 portrait','width':390,'height':844},
    {'name':'430x932 portrait','width':430,'height':932},
    {'name':'844x390 landscape','width':844,'height':390},
    {'name':'768x1024 tablet','width':768,'height':1024},
    {'name':'1024x768 compact desktop','width':1024,'height':768},
    {'name':'1280x800 desktop','width':1280,'height':800},
]
results=[]
evidence=root/'evidence'
evidence.mkdir(exist_ok=True)
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox','--disable-dev-shm-usage'])
    for v in viewports:
        page=browser.new_page(viewport={'width':v['width'],'height':v['height']},device_scale_factor=1)
        page.set_content(fixture,wait_until='domcontentloaded')
        page.add_style_tag(content=shared_css)
        page.add_style_tag(content=agent_css)
        page.add_script_tag(content=shared_js)
        page.add_script_tag(content=agent_js)
        # Fixture-only behaviour mirrors the real workbench's selected-card redraw; no services are called.
        page.evaluate('''() => document.querySelector('#queue-list').addEventListener('click', event => {
          const card=event.target.closest('.queue-card'); if(!card)return;
          document.querySelectorAll('.queue-card').forEach(candidate=>candidate.classList.toggle('selected',candidate===card));
          document.querySelector('#item-subject').textContent=card.querySelector('strong').textContent;
        })''')
        page.wait_for_timeout(60)
        metrics=page.evaluate('''() => {
          const rect=e=>{if(!e)return null;const r=e.getBoundingClientRect();return {x:+r.x.toFixed(1),y:+r.y.toFixed(1),right:+r.right.toFixed(1),bottom:+r.bottom.toFixed(1),width:+r.width.toFixed(1),height:+r.height.toFixed(1)}};
          const targets=[...document.querySelectorAll('.queue-filters select,.queue-card:first-child,.item-info-grid .info-cell,.control-buttons .button,.wrapup-card button[type="submit"],.search-input,.quick-links a')];
          const queue=document.querySelector('.queue-panel'),interaction=document.querySelector('.interaction-panel'),controls=[...document.querySelectorAll('.control-buttons .button')];
          const list=document.querySelector('.queue-list');
          return {width:innerWidth,height:innerHeight,docWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth,horizontalOverflow:document.documentElement.scrollWidth>innerWidth+1,
            queueWidth:queue.getBoundingClientRect().width,interactionWidth:interaction.getBoundingClientRect().width,
            queueListHeight:list.getBoundingClientRect().height,queueListScrollWidth:list.scrollWidth,queueListClientWidth:list.clientWidth,
            queueListOverflowX:getComputedStyle(list).overflowX,infoColumns:getComputedStyle(document.querySelector('.item-info-grid')).gridTemplateColumns,
            selectedOrder:getComputedStyle(interaction).order,backButtonVisible:!document.querySelector('.calloria-agent-mobile-queue-back').hidden,
            minTargetHeight:Math.min(...targets.map(e=>e.getBoundingClientRect().height)),targetRects:targets.map(rect),
            controlButtonWidths:controls.map(e=>Math.round(e.getBoundingClientRect().width)),workItemVisible:!document.querySelector('#item-content').hidden,
            mobileDrawerToggle:!!document.querySelector('.calloria-mobile-menu-toggle')};
        }''')
        assert not metrics['horizontalOverflow'], (v['name'],metrics)
        assert metrics['queueWidth']<=v['width']+1 and metrics['interactionWidth']<=v['width']+1,(v['name'],metrics)
        assert all(r['x']>=-1 and r['right']<=v['width']+1 for r in metrics['targetRects']),(v['name'],metrics)
        if v['width']<=900:
            assert metrics['queueListOverflowX'] in ('auto','scroll'),(v['name'],metrics)
            assert metrics['queueListScrollWidth']>metrics['queueListClientWidth'],(v['name'],metrics)
            assert metrics['backButtonVisible'],(v['name'],metrics)
            assert metrics['selectedOrder']=='1',(v['name'],metrics)
            assert metrics['mobileDrawerToggle'],(v['name'],metrics)
            assert all(w>=metrics['interactionWidth']-60 for w in metrics['controlButtonWidths']),(v['name'],metrics)
        else:
            assert metrics['selectedOrder']=='0',(v['name'],metrics)
        if v['name'] in {'320x740 portrait','390x844 portrait','844x390 landscape','1280x800 desktop'}:
            page.evaluate('window.scrollTo(0,0)')
            page.screenshot(path=str(evidence/f"agent-desk-selected_{v['width']}x{v['height']}.png"),full_page=False)
        # Return to the queue on phones and tablets; focus should land on the selected card.
        if v['width'] <= 900:
            page.locator('.calloria-agent-mobile-queue-back').click()
            page.wait_for_timeout(1200)
            returned=page.evaluate('''() => {
              const list=document.querySelector('.queue-list'), card=document.querySelector('.queue-card.selected');
              const l=list.getBoundingClientRect(), c=card.getBoundingClientRect();
              const visible=Math.max(0,Math.min(l.right,c.right)-Math.max(l.left,c.left));
              return {focused:document.activeElement?.classList?.contains('selected'),scrollLeft:list.scrollLeft,visibleRatio:visible/c.width};
            }''')
            focused=returned['focused']
            assert focused,(v['name'],'selected queue card did not receive focus',returned)
            assert returned['visibleRatio'] >= .95,(v['name'],'selected queue card was not brought into the visible queue strip',returned)
        else:
            focused=None
        queue_top=page.locator('.queue-panel').evaluate('(e)=>e.getBoundingClientRect().top')
        assert queue_top < v['height'],(v['name'],'queue did not become reachable',queue_top)
        # Selecting another queue card must update the selection state and restore interaction-first order.
        page.locator('.queue-card').first.click()
        page.wait_for_timeout(700)
        selected_again=page.evaluate('''() => ({selected:document.body.dataset.calloriaAgentMobileSelected,subject:document.querySelector('#item-subject').textContent,cardCount:document.querySelectorAll('.queue-card.selected').length,interactionTop:document.querySelector('.interaction-panel').getBoundingClientRect().top})''')
        assert selected_again['selected']=='true' and selected_again['cardCount']==1,(v['name'],selected_again)
        if v['width']<=900:
            assert selected_again['interactionTop']>=-1 and selected_again['interactionTop']<v['height'],(v['name'],selected_again)
        # The empty state resets mobile ordering and hides the back-to-queue button.
        page.evaluate('''() => { document.querySelector('#item-content').hidden=true; document.querySelector('#no-item').hidden=false; }''')
        page.wait_for_timeout(30)
        empty=page.evaluate('''() => ({selected:document.body.dataset.calloriaAgentMobileSelected,backHidden:document.querySelector('.calloria-agent-mobile-queue-back').hidden,interactionOrder:getComputedStyle(document.querySelector('.interaction-panel')).order,queueOrder:getComputedStyle(document.querySelector('.queue-panel')).order})''')
        assert empty['selected']=='false' and empty['backHidden'],(v['name'],empty)
        if v['width']<=900:
            assert empty['queueOrder']=='1' and empty['interactionOrder']=='2',(v['name'],empty)
        results.append({'viewport':v['name'],'status':'PASS','metrics':metrics,'emptyState':empty,'queueReturnTop':round(queue_top,1),'selectedCardFocused':focused,'queueReturn':returned if v['width']<=900 else None,'secondSelection':selected_again})
        page.close()
    browser.close()
(root/'TEST-BROWSER-SMOKE-v8.15.0.json').write_text(json.dumps(results,indent=2))
print(json.dumps({'checks':len(results),'passed':sum(r['status']=='PASS' for r in results),'failed':sum(r['status']!='PASS' for r in results),'results':[{'viewport':r['viewport'],'status':r['status'],'horizontalOverflow':r['metrics']['horizontalOverflow'],'queueListScrollWidth':r['metrics']['queueListScrollWidth'],'queueListClientWidth':r['metrics']['queueListClientWidth'],'selectedOrder':r['metrics']['selectedOrder'],'emptyState':r['emptyState'],'secondSelection':r['secondSelection']} for r in results]},indent=2))
