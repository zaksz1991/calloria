#!/usr/bin/env python3
from pathlib import Path
import json,re,sys
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
FIXTURE=ROOT/'tests/fixtures/routing-control-v8157.html'
BASE=(FIXTURE.parent/'base.css').read_text(); MOBILE=(ROOT/'public/calloria-routing-control-mobile-v8157.css').read_text(); RUNTIME=(ROOT/'public/calloria-routing-control-mobile-v8157.js').read_text()
HTML=FIXTURE.read_text(); HTML=re.sub(r'<link[^>]+href="base.css"[^>]*>','',HTML); HTML=re.sub(r'<link[^>]+calloria-routing-control-mobile-v8157.css[^>]*>','',HTML); HTML=re.sub(r'<script[^>]+calloria-routing-control-mobile-v8157.js[^>]*></script>','',HTML)
viewports=[('phone-320',320,740),('phone-360',360,800),('phone-390',390,844),('phone-430',430,932),('landscape-844',844,390),('tablet-768',768,1024),('desktop-1024',1024,768),('desktop-1280',1280,800)]
results=[]
def check(name,passed,detail=''):results.append({'name':name,'passed':bool(passed),'detail':detail})
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for key,w,h in viewports:
  page=b.new_page(viewport={'width':w,'height':h},device_scale_factor=1); errors=[]; page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content(HTML,wait_until='domcontentloaded');page.add_style_tag(content=BASE);page.add_style_tag(content=MOBILE);page.add_script_tag(content=RUNTIME);page.wait_for_timeout(50)
  check(f'{key}: no document horizontal overflow',page.evaluate('document.documentElement.scrollWidth<=innerWidth && document.body.scrollWidth<=innerWidth'),f'{w}x{h}')
  toggle=page.locator('.routing-mobile-menu-toggle'); nav=page.locator('.topbar nav')
  if w<=760:
   check(f'{key}: menu button visible',toggle.is_visible());check(f'{key}: nav initially collapsed',not nav.evaluate("n=>n.classList.contains('is-mobile-open')"))
   toggle.click();check(f'{key}: menu opens and exposes expanded state',nav.evaluate("n=>n.classList.contains('is-mobile-open')") and toggle.get_attribute('aria-expanded')=='true')
   check(f'{key}: every nav action remains touch reachable',all((box:=nav.locator('a:visible,button:visible').nth(i).bounding_box()) and box['height']>=40 and box['x']>=-1 and box['x']+box['width']<=w+1 for i in range(nav.locator('a:visible,button:visible').count())))
   page.keyboard.press('Escape');check(f'{key}: Escape closes and restores focus',toggle.get_attribute('aria-expanded')=='false' and page.evaluate("document.activeElement.classList.contains('routing-mobile-menu-toggle')"))
   toggle.click();page.mouse.click(w-2,h-2);check(f'{key}: outside click closes the menu',toggle.get_attribute('aria-expanded')=='false')
   page.evaluate("document.querySelectorAll('.topbar nav a').forEach(a=>a.addEventListener('click',e=>e.preventDefault()))")
   toggle.click();nav.locator('a').first.click();check(f'{key}: selecting a route closes the menu',toggle.get_attribute('aria-expanded')=='false')
  else:
   check(f'{key}: compact menu hidden',not toggle.is_visible());check(f'{key}: desktop nav visible',nav.is_visible())
  metrics=page.locator('.metric').all()
  metric_ok=True
  for el in metrics:
   box=el.bounding_box();metric_ok=metric_ok and bool(box and box['x']>=-1 and box['x']+box['width']<=w+1)
  check(f'{key}: all queue metrics fit viewport',metric_ok)
  action=page.locator('#claim-next').bounding_box();refresh=page.locator('#refresh').bounding_box()
  check(f'{key}: claim and refresh actions are visible and reachable',bool(action and refresh and action['x']>=-1 and action['x']+action['width']<=w+1 and refresh['x']>=-1 and refresh['x']+refresh['width']<=w+1))
  queues=page.locator('#department-queues .queue-card').count(); check(f'{key}: queue cards render independently',queues==4,str(queues))
  assignments=page.locator('#my-assignments .assignment-card'); check(f'{key}: assignment history remains visible',assignments.count()==2)
  for i in range(assignments.count()):
   box=assignments.nth(i).bounding_box();check(f'{key}: assignment {i+1} stays within viewport',bool(box and box['x']>=-1 and box['x']+box['width']<=w+1))
  rules=page.locator('.rules-grid p').count();check(f'{key}: four routing rules remain readable',rules==4)
  if errors:check(f'{key}: no runtime errors',False,'; '.join(errors))
  else:check(f'{key}: no runtime errors',True)
  if key=='phone-320':
   toggle.click();page.screenshot(path=str(ROOT/'evidence/phone-320-menu-open.png'),full_page=False);page.keyboard.press('Escape');page.screenshot(path=str(ROOT/'evidence/phone-320-routing-main.png'),full_page=True)
   page.locator('#claim-next').focus();page.screenshot(path=str(ROOT/'evidence/phone-320-claim-action.png'),full_page=False)
  elif key=='desktop-1280':page.screenshot(path=str(ROOT/'evidence/desktop-1280-routing-main.png'),full_page=True)
  page.close()
 b.close()
summary={'version':'8.15.7','fixture':'synthetic source-derived markup; not production','viewports':[f'{w}x{h}' for _,w,h in viewports],'total':len(results),'passed':sum(r['passed'] for r in results),'failed':sum(not r['passed'] for r in results),'results':results}
(ROOT/'TEST-BROWSER-SMOKE-v8.15.7.json').write_text(json.dumps(summary,indent=2));print(f"Browser smoke: {summary['passed']}/{summary['total']} passed; {summary['failed']} failed")
for r in results:
 if not r['passed']:print('FAIL:',r['name'],r['detail'])
if summary['failed']:sys.exit(1)
