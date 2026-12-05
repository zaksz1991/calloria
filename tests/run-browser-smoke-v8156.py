#!/usr/bin/env python3
from pathlib import Path
import json, re, sys
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
FIXTURE = ROOT / 'tests' / 'fixtures' / 'performance-career-v8156.html'
BASE_CSS = (FIXTURE.parent / 'base.css').read_text()
MOBILE_CSS = (ROOT / 'public' / 'calloria-performance-career-mobile-v8156.css').read_text()
RUNTIME_JS = (ROOT / 'public' / 'calloria-performance-career-mobile-v8156.js').read_text()
HTML = FIXTURE.read_text()
HTML = re.sub(r'<link[^>]+href="(?:base\.css|\.\./\.\./public/calloria-performance-career-mobile-v8156\.css)"[^>]*>', '', HTML)
HTML = re.sub(r'<script[^>]+src="\.\./\.\./public/calloria-performance-career-mobile-v8156\.js"[^>]*></script>', '', HTML)

viewports = [
    ('phone-320',320,740),('phone-360',360,800),('phone-390',390,844),('phone-430',430,932),
    ('landscape-844',844,390),('tablet-768',768,1024),('desktop-1024',1024,768),('desktop-1280',1280,800)
]
results=[]
def check(name, passed, detail=''):
    results.append({'name':name,'passed':bool(passed),'detail':detail})

with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    for key,width,height in viewports:
        page=browser.new_page(viewport={'width':width,'height':height},device_scale_factor=1)
        errors=[]
        page.on('pageerror',lambda error:errors.append(str(error)))
        page.set_content(HTML,wait_until='domcontentloaded')
        page.add_style_tag(content=BASE_CSS)
        page.add_style_tag(content=MOBILE_CSS)
        page.add_script_tag(content=RUNTIME_JS)
        page.wait_for_timeout(70)
        overflow=page.evaluate('document.documentElement.scrollWidth <= window.innerWidth && document.body.scrollWidth <= window.innerWidth')
        check(f'{key}: no document horizontal overflow',overflow,f'{width}x{height}')

        toggle=page.locator('.perf-mobile-menu-toggle')
        if width<=760:
            check(f'{key}: compact menu control visible',toggle.is_visible())
            check(f'{key}: staff navigation initially collapsed',not page.locator('.perf-nav').evaluate("n=>n.classList.contains('is-mobile-open')"))
            toggle.click()
            check(f'{key}: menu opens and aria-expanded updates',page.locator('.perf-nav').evaluate("n=>n.classList.contains('is-mobile-open')") and toggle.get_attribute('aria-expanded')=='true')
            check(f'{key}: open nav causes no horizontal overflow',page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'))
            page.keyboard.press('Escape')
            check(f'{key}: Escape closes and restores focus',toggle.get_attribute('aria-expanded')=='false' and page.evaluate("document.activeElement.classList.contains('perf-mobile-menu-toggle')"))
        else:
            check(f'{key}: compact menu control hidden',not toggle.is_visible())
            check(f'{key}: desktop navigation stays visible',page.locator('.perf-nav').is_visible())

        if width<=760:
            row=page.locator('#perf-team-rows tr').first
            check(f'{key}: manager table becomes cards',row.evaluate("el=>getComputedStyle(el).display")=='block')
            labels=row.locator('td').evaluate_all("els=>els.map(e=>getComputedStyle(e,'::before').content)")
            check(f'{key}: all seven team columns receive mobile labels',len(labels)==7 and 'Staff' in labels[0] and 'Department' in labels[1] and 'Action' in labels[-1],str(labels))
            personal=page.locator('#perf-my-scorecards tr').first
            personal_labels=personal.locator('td').evaluate_all("els=>els.map(e=>getComputedStyle(e,'::before').content)")
            check(f'{key}: personal scorecard rows receive mobile labels',len(personal_labels)==5 and 'Period' in personal_labels[0] and 'Rating' in personal_labels[3],str(personal_labels))
        else:
            check(f'{key}: desktop manager table keeps table rows',page.locator('#perf-team-rows tr').first.evaluate("el=>getComputedStyle(el).display") in ['table-row','table-row-group'])

        qa_inputs=page.locator('#perf-qa-rubric input')
        contained=True
        for index in range(qa_inputs.count()):
            box=qa_inputs.nth(index).bounding_box()
            contained=contained and bool(box and box['x']>=-1 and box['x']+box['width']<=width+1)
        check(f'{key}: QA rubric inputs fit viewport',contained)

        # Open the scorecard modal; both its shell and action row must fit horizontally.
        page.locator('#perf-scorecard-dialog').evaluate('el=>el.showModal()')
        dlg=page.locator('#perf-scorecard-dialog')
        dbox=dlg.bounding_box()
        check(f'{key}: scorecard dialog remains horizontally within viewport',bool(dbox and dbox['x']>=-1 and dbox['x']+dbox['width']<=width+1),str(dbox))
        action=page.locator('#perf-scorecard-dialog .dialog-actions').bounding_box()
        check(f'{key}: scorecard actions remain horizontally reachable',bool(action and action['x']>=-1 and action['x']+action['width']<=width+1),str(action))
        page.locator('#perf-scorecard-dialog').evaluate('el=>el.scrollTop=el.scrollHeight')
        page.wait_for_timeout(50)
        action_after_scroll=page.locator('#perf-scorecard-dialog .dialog-actions').bounding_box()
        check(f'{key}: scorecard actions stay reachable after internal scroll',bool(action_after_scroll and action_after_scroll['y']>=-1 and action_after_scroll['y']+action_after_scroll['height']<=height+2),str(action_after_scroll))
        if width<=760:
            cols=page.locator('#perf-scorecard-dialog .kpi-inputs').first.evaluate("el=>getComputedStyle(el).gridTemplateColumns.split(' ').length")
            check(f'{key}: KPI score/sample/evidence inputs stack',cols==1,str(cols))
        page.locator('#perf-scorecard-dialog').evaluate('el=>el.close()')

        # Review dialog separately checks its long text inputs and actions.
        page.locator('#perf-review-dialog').evaluate('el=>el.showModal()')
        rbox=page.locator('#perf-review-dialog').bounding_box()
        check(f'{key}: review dialog remains in viewport width',bool(rbox and rbox['x']>=-1 and rbox['x']+rbox['width']<=width+1),str(rbox))
        page.locator('#perf-review-dialog').evaluate('el=>el.scrollTop=el.scrollHeight')
        review_actions=page.locator('#perf-review-dialog .dialog-actions').bounding_box()
        check(f'{key}: review dialog actions remain reachable',bool(review_actions and review_actions['y']>=-1 and review_actions['y']+review_actions['height']<=height+2),str(review_actions))
        page.locator('#perf-review-dialog').evaluate('el=>el.close()')

        # QA form notes and primary action remain contained.
        qa_note=page.locator('#perf-qa-panel textarea').first.bounding_box()
        qa_action=page.locator('#perf-qa-form button[type=submit]').bounding_box()
        check(f'{key}: QA notes and submit fit viewport',bool(qa_note and qa_action and qa_note['x']>=-1 and qa_note['x']+qa_note['width']<=width+1 and qa_action['x']>=-1 and qa_action['x']+qa_action['width']<=width+1))

        # Promotion exam remains a viewport-filling overlay with accessible answer targets.
        page.locator('#perf-exam-overlay').evaluate('el=>el.hidden=false')
        option=page.locator('.exam-option').first.bounding_box()
        check(f'{key}: promotion answer target remains usable',bool(option and option['width']<=width+1 and option['height']>=40),str(option))
        check(f'{key}: promotion exam has no horizontal overflow',page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'))

        if errors: check(f'{key}: no runtime errors',False,'; '.join(errors))
        else: check(f'{key}: no runtime errors',True)

        if key=='phone-320':
            page.locator('#perf-exam-overlay').evaluate('el=>el.hidden=true')
            page.screenshot(path=str(ROOT/'evidence/phone-320-performance-main.png'),full_page=True)
            toggle.click()
            page.screenshot(path=str(ROOT/'evidence/phone-320-navigation-open.png'),full_page=False)
            page.keyboard.press('Escape')
            page.locator('#perf-scorecard-dialog').evaluate('el=>el.showModal()')
            page.screenshot(path=str(ROOT/'evidence/phone-320-scorecard-dialog.png'),full_page=False)
            page.locator('#perf-scorecard-dialog').evaluate('el=>el.scrollTop=el.scrollHeight')
            page.wait_for_timeout(40)
            page.screenshot(path=str(ROOT/'evidence/phone-320-scorecard-dialog-scrolled.png'),full_page=False)
            page.locator('#perf-scorecard-dialog').evaluate('el=>el.close()')
            page.locator('#perf-exam-overlay').evaluate('el=>el.hidden=false')
            page.screenshot(path=str(ROOT/'evidence/phone-320-promotion-exam.png'),full_page=False)
        elif key=='desktop-1280':
            page.locator('#perf-exam-overlay').evaluate('el=>el.hidden=true')
            page.screenshot(path=str(ROOT/'evidence/desktop-1280-performance-main.png'),full_page=True)
        page.close()
    browser.close()

summary={'version':'8.15.6','fixture':'synthetic source-derived HTML structure; not production','viewports':[f'{w}x{h}' for _,w,h in viewports],'total':len(results),'passed':sum(x['passed'] for x in results),'failed':sum(not x['passed'] for x in results),'results':results}
(ROOT/'TEST-BROWSER-SMOKE-v8.15.6.json').write_text(json.dumps(summary,indent=2))
print(f"Browser smoke: {summary['passed']}/{summary['total']} passed; {summary['failed']} failed")
for row in results:
    if not row['passed']: print('FAIL:',row['name'],row['detail'])
if summary['failed']: sys.exit(1)
