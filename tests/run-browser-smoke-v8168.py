from pathlib import Path
import json
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
FIXTURE = ROOT / 'tests' / 'fixtures' / 'organisation-workspace-v8168.html'
CSS = ROOT / 'public' / 'calloria-organization-admin-mobile-v8168.css'
EVIDENCE = ROOT / 'evidence'
EVIDENCE.mkdir(exist_ok=True)
VIEWPORTS = [
    ('phone-320', 320, 740), ('phone-360', 360, 800), ('phone-390', 390, 844),
    ('phone-430', 430, 932), ('landscape-844', 844, 390), ('tablet-768', 768, 1024),
    ('compact-desktop-1024', 1024, 768), ('desktop-1280', 1280, 800)
]
results = []
failures = []
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/chromium', headless=True, args=['--no-sandbox'])
    page = browser.new_page()
    for label, width, height in VIEWPORTS:
        page.set_viewport_size({'width': width, 'height': height})
        page.set_content(FIXTURE.read_text())
        page.add_style_tag(path=str(CSS))
        page.wait_for_timeout(30)
        checks = {
            'document_no_horizontal_overflow': page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'),
            'view_root_no_horizontal_overflow': page.locator('#viewRoot').evaluate('(e) => e.scrollWidth <= e.clientWidth + 1'),
            'organisation_panels_fit': page.locator('#viewRoot .org-grid').evaluate('(e) => e.scrollWidth <= e.clientWidth + 1'),
            'role_table_visible': page.locator('.org-role-table').count() == 1,
            'member_cards_exist': page.locator('.org-member').count() >= 3,
            'audit_events_exist': page.locator('.org-audit-row').count() >= 3,
        }
        if width <= 760:
            checks['role_table_mobile_cards'] = page.locator('.org-role-table tbody').evaluate('(e) => getComputedStyle(e).display === "grid"')
            checks['role_table_fits'] = page.locator('.org-role-table').evaluate('(e) => e.getBoundingClientRect().width <= e.parentElement.getBoundingClientRect().width + 1')
            checks['summary_two_columns'] = page.locator('.org-summary-grid').evaluate('(e) => getComputedStyle(e).gridTemplateColumns.split(" ").length === 2')
            checks['form_single_column'] = page.locator('.org-form-grid').evaluate('(e) => getComputedStyle(e).gridTemplateColumns.split(" ").length === 1')
            checks['controls_touch_height'] = page.locator('.org-form input').first.evaluate('(e) => e.getBoundingClientRect().height >= 44')
            checks['tenant_banner_stacked'] = page.locator('.cloud-tenant-banner').evaluate('(e) => getComputedStyle(e).flexDirection === "column"')
        else:
            checks['desktop_role_table_keeps_wide_layout'] = page.locator('.org-role-table').evaluate('(e) => parseFloat(getComputedStyle(e).minWidth) >= 570')
        for name, passed in checks.items():
            results.append({'viewport': label, 'width': width, 'height': height, 'check': name, 'passed': bool(passed)})
            if not passed:
                failures.append(f'{label}: {name}')
        if label == 'phone-320':
            page.screenshot(path=str(EVIDENCE / 'phone-320-organisation-overview.png'), full_page=True)
            page.locator('.org-role-table').scroll_into_view_if_needed()
            page.screenshot(path=str(EVIDENCE / 'phone-320-role-matrix.png'), full_page=True)
            page.locator('.cloud-tenant-banner').scroll_into_view_if_needed()
            page.screenshot(path=str(EVIDENCE / 'phone-320-cloud-tenant.png'), full_page=True)
        if label == 'landscape-844':
            page.locator('.org-role-table').scroll_into_view_if_needed()
            page.screenshot(path=str(EVIDENCE / 'landscape-844-role-matrix.png'), full_page=True)
        if label == 'desktop-1280':
            page.screenshot(path=str(EVIDENCE / 'desktop-1280-organisation.png'), full_page=True)
    browser.close()

summary = {
    'release': 'v8.16.8', 'suite': 'Organisation Administration responsive browser smoke',
    'fixture': 'Synthetic fixture matching the inspected dynamic Organisation view classes; not production data or a live application run.',
    'viewports': [{'name': n, 'width': w, 'height': h} for n, w, h in VIEWPORTS],
    'assertion_count': len(results), 'passed': sum(1 for r in results if r['passed']),
    'failed': sum(1 for r in results if not r['passed']), 'failures': failures, 'results': results
}
(ROOT / 'TEST-BROWSER-SMOKE-v8.16.8.json').write_text(json.dumps(summary, indent=2))
print(json.dumps({k: summary[k] for k in ['assertion_count', 'passed', 'failed', 'failures']}))
if failures:
    raise SystemExit(1)
