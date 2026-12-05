from pathlib import Path
import json
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
FIXTURE = ROOT / 'tests' / 'fixtures' / 'customer-care' / 'index.html'
BASE_CSS = FIXTURE.with_name('base.css').read_text()
MOBILE_CSS = (ROOT / 'public' / 'calloria-customer-care-mobile-v8164.css').read_text()
RUNTIME_JS = (ROOT / 'public' / 'calloria-customer-care-mobile-v8164.js').read_text()
HTML = FIXTURE.read_text()
HTML = HTML.replace('</head>', f'<style>{BASE_CSS}\n{MOBILE_CSS}</style></head>')
HTML = HTML.replace('</body>', '''<script>
  document.querySelector('#case-open-button').addEventListener('click', () => document.querySelector('#case-dialog').showModal());
  document.querySelector('#case-dialog-close').addEventListener('click', () => document.querySelector('#case-dialog').close());
  document.querySelector('#case-track-toggle').addEventListener('click', event => {
    const panel = document.querySelector('#case-lookup-panel');
    const opening = panel.hidden; panel.hidden = !opening;
    event.currentTarget.setAttribute('aria-expanded', String(opening));
    if (opening) document.querySelector('#case-reference').focus();
  });
</script></body>''')

viewports = [
    (320, 740, 'phone-320'),
    (360, 800, 'phone-360'),
    (390, 844, 'phone-390'),
    (430, 932, 'phone-430'),
    (844, 390, 'landscape-844'),
    (768, 1024, 'tablet-768'),
    (1024, 768, 'desktop-1024'),
    (1280, 800, 'desktop-1280'),
]

checks = []
def record(name, passed, detail=''):
    checks.append({'check': name, 'passed': bool(passed), 'detail': detail})
    if not passed:
        raise AssertionError(f'{name}: {detail}')

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    page = browser.new_page()
    for width, height, label in viewports:
        page.set_viewport_size({'width': width, 'height': height})
        page.set_content(HTML, wait_until='domcontentloaded')
        page.add_script_tag(content=RUNTIME_JS)
        page.wait_for_timeout(80)
        mobile = width <= 740
        overflow = page.evaluate('document.documentElement.scrollWidth > window.innerWidth || document.body.scrollWidth > window.innerWidth')
        record(f'{label}: no horizontal document overflow', not overflow, f'{width}x{height}')
        if mobile:
            body_class = page.locator('body').evaluate("el => el.classList.contains('care-mobile-chat-first')")
            record(f'{label}: starts in chat-first mode', body_class)
            assistant_visible = page.locator('.assistant-panel').is_visible()
            portfolio_hidden = not page.locator('.portfolio-panel').is_visible()
            record(f'{label}: assistant is first and product panel is collapsed', assistant_visible and portfolio_hidden)
            if width == 320 and height == 740:
                page.screenshot(path=str(ROOT / 'evidence' / 'phone-320-assistant.png'), full_page=True)
            menu = page.locator('#care-mobile-menu-toggle')
            record(f'{label}: mobile menu button is visible and touch-sized', menu.is_visible() and menu.evaluate("el => el.getBoundingClientRect().height >= 40"))
            menu.click()
            if width == 320 and height == 740:
                page.screenshot(path=str(ROOT / 'evidence' / 'phone-320-menu-open.png'), full_page=True)
            record(f'{label}: menu opens accessibly', menu.get_attribute('aria-expanded') == 'true' and page.locator('#care-header-links').is_visible())
            page.keyboard.press('Escape')
            record(f'{label}: Escape closes menu and restores focus', menu.get_attribute('aria-expanded') == 'false' and page.evaluate("document.activeElement.id === 'care-mobile-menu-toggle'"))
            products = page.locator('#care-mobile-products-toggle')
            products.click()
            record(f'{label}: products/privacy view opens', page.locator('.portfolio-panel').is_visible() and not page.locator('.assistant-panel').is_visible())
            page.keyboard.press('Escape')
            if width == 320 and height == 740:
                page.screenshot(path=str(ROOT / 'evidence' / 'phone-320-products-privacy.png'), full_page=True)
            record(f'{label}: Escape returns to assistant view', page.locator('.assistant-panel').is_visible() and not page.locator('body').evaluate("el => el.classList.contains('care-mobile-products-open')"))
            track = page.locator('#care-mobile-track-case')
            track.click()
            record(f'{label}: private case tracker expands', not page.locator('#case-lookup-panel').evaluate("el => el.hidden") and page.locator('#case-track-toggle').get_attribute('aria-expanded') == 'true')
            case_ref = page.locator('#case-reference').bounding_box()
            record(f'{label}: case reference field fits viewport', bool(case_ref and case_ref['x'] >= 0 and case_ref['x'] + case_ref['width'] <= width + 1))
            page.locator('#case-track-toggle').evaluate('(el) => el.click()')  # close hidden original control through its existing handler
            page.locator('#care-mobile-open-case').click()
            dialog = page.locator('#case-dialog')
            box = dialog.bounding_box()
            record(f'{label}: support dialog opens within viewport', dialog.is_visible() and bool(box and box['x'] >= 0 and box['y'] >= 0 and box['x'] + box['width'] <= width + 1 and box['y'] + box['height'] <= height + 1), str(box))
            contact_label = page.locator('#case-contact-label')
            record(f'{label}: optional contact field remains hidden by default', contact_label.evaluate("el => el.hidden && getComputedStyle(el).display === 'none'"))
            page.locator('#case-contact-preference').select_option('email')
            record(f'{label}: selected follow-up method reveals contact field', contact_label.is_visible() and page.locator('#case-contact').evaluate('el => el.required'))
            page.locator('#case-contact-preference').select_option('none')
            record(f'{label}: clearing follow-up method hides contact field again', not contact_label.is_visible() and not page.locator('#case-contact').evaluate('el => el.required'))
            consent_box = page.locator('.case-consent').bounding_box()
            record(f'{label}: consent statement remains in dialog scroll flow', bool(consent_box and consent_box['height'] >= 44))
            if width == 320 and height == 740:
                page.screenshot(path=str(ROOT / 'evidence' / 'phone-320-case-dialog.png'), full_page=False)
                page.locator('.case-consent').scroll_into_view_if_needed()
                page.screenshot(path=str(ROOT / 'evidence' / 'phone-320-case-consent.png'), full_page=False)
            page.locator('#case-create-submit').scroll_into_view_if_needed()
            form_button = page.locator('#case-create-submit').bounding_box()
            record(f'{label}: case submit control is reachable after form scroll', bool(form_button and form_button['height'] >= 42 and form_button['x'] >= 0 and form_button['x'] + form_button['width'] <= width + 1 and form_button['y'] >= 0 and form_button['y'] + form_button['height'] <= height + 1))
            if width == 320 and height == 740:
                page.screenshot(path=str(ROOT / 'evidence' / 'phone-320-case-dialog-scrolled.png'), full_page=False)
            page.locator('#case-dialog-close').click()
            composer = page.locator('#question')
            composer_box = composer.bounding_box()
            record(f'{label}: enquiry composer fits and uses mobile text size', bool(composer_box and composer_box['x'] >= 0 and composer_box['x'] + composer_box['width'] <= width + 1 and page.evaluate("getComputedStyle(document.querySelector('#question')).fontSize") == '16px'))
        else:
            record(f'{label}: desktop keeps two-panel layout', page.locator('.portfolio-panel').is_visible() and page.locator('.assistant-panel').is_visible())
            if width >= 1024:
                panel_bounds = page.locator('.portfolio-panel').bounding_box()
                heading_bounds = page.locator('.portfolio-panel h1').bounding_box()
                first_card_bounds = page.locator('.platform-card').first.bounding_box()
                record(f'{label}: desktop portfolio content stays within its column', bool(panel_bounds and heading_bounds and first_card_bounds and heading_bounds['x'] + heading_bounds['width'] <= panel_bounds['x'] + panel_bounds['width'] + 1 and first_card_bounds['x'] + first_card_bounds['width'] <= panel_bounds['x'] + panel_bounds['width'] + 1))
            record(f'{label}: mobile-only controls remain hidden', not page.locator('#care-mobile-menu-toggle').is_visible() and not page.locator('.care-mobile-tools').is_visible())
            if width == 1280:
                page.screenshot(path=str(ROOT / 'evidence' / 'desktop-1280-customer-care.png'), full_page=True)
    browser.close()

result = {
    'version': '8.16.4',
    'suite': 'Customer Care mobile browser smoke',
    'viewports': [{'width': w, 'height': h, 'name': name} for w, h, name in viewports],
    'assertions': len(checks),
    'passed': sum(1 for c in checks if c['passed']),
    'failed': sum(1 for c in checks if not c['passed']),
    'checks': checks,
    'scope_note': 'Synthetic fixture reproduces the inspected customer-care page structure. It does not execute the production Supabase workbench or send live enquiries.'
}
(ROOT / 'TEST-BROWSER-SMOKE-v8.16.4.json').write_text(json.dumps(result, indent=2) + '\n')
print(f"Browser checks: {result['passed']}/{result['assertions']} passed")
