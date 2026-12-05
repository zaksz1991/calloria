#!/usr/bin/env python3
"""Chromium viewport checks for Supervisor Desk and Promise Control fixtures."""
from __future__ import annotations
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
FIXTURES = ROOT / 'tests' / 'fixtures'
EVIDENCE = ROOT / 'evidence'
EVIDENCE.mkdir(exist_ok=True)
VIEWPORTS = [
    (320, 740, 'phone-320'),
    (360, 800, 'phone-360'),
    (375, 812, 'phone-375'),
    (390, 844, 'phone-390'),
    (430, 932, 'phone-430'),
    (844, 390, 'landscape-844'),
    (768, 1024, 'tablet-768'),
    (1024, 768, 'desktop-1024'),
    (1280, 800, 'desktop-1280'),
]

results = []
failures = []

def record(page_name: str, viewport: str, label: str, passed: bool, detail: str = '') -> None:
    results.append({
        'page': page_name,
        'viewport': viewport,
        'check': label,
        'passed': bool(passed),
        'detail': detail,
    })
    if not passed:
        failures.append(f'{page_name} {viewport}: {label} ({detail})')


def check_promise_empty_states(page, vp_label: str) -> None:
    state = page.evaluate("""() => {
      const riskBody = document.querySelector('.promise-control-table tbody');
      const ownerBody = document.querySelector('.promise-control-panel + .grid.two > .panel:first-child .table-wrap tbody');
      const originalRisk = riskBody.innerHTML;
      const originalOwner = ownerBody.innerHTML;
      riskBody.innerHTML = '<tr><td colspan="7"><div class="empty-state"><h3>No open customer promises</h3><p>Callback commitments appear here.</p></div></td></tr>';
      ownerBody.innerHTML = '<tr><td colspan="6">No owner workload recorded.</td></tr>';
      const riskCell = riskBody.querySelector('td');
      const ownerCell = ownerBody.querySelector('td');
      const result = {
        riskDisplay: getComputedStyle(riskCell).display,
        riskBefore: getComputedStyle(riskCell, '::before').content,
        ownerDisplay: getComputedStyle(ownerCell).display,
        ownerBefore: getComputedStyle(ownerCell, '::before').content,
        riskText: riskCell.innerText,
        ownerText: ownerCell.innerText
      };
      riskBody.innerHTML = originalRisk;
      ownerBody.innerHTML = originalOwner;
      return result;
    }""")
    record('promise-empty-state', vp_label, 'risk portfolio empty state remains a single readable block', state['riskDisplay'] == 'block' and state['riskBefore'] in ('none', 'normal', '""'), f"display={state['riskDisplay']}, before={state['riskBefore']}")
    record('promise-empty-state', vp_label, 'owner workload empty state remains a single readable block', state['ownerDisplay'] == 'block' and state['ownerBefore'] in ('none', 'normal', '""'), f"display={state['ownerDisplay']}, before={state['ownerBefore']}")

def check_view(page, page_name: str, width: int, height: int, vp_label: str) -> None:
    metrics = page.evaluate("""() => ({
      innerWidth: window.innerWidth,
      documentWidth: document.documentElement.scrollWidth,
      bodyWidth: document.body.scrollWidth,
      summaryColumns: getComputedStyle(document.querySelector('.ops-summary-grid')).gridTemplateColumns,
      panelColumns: document.querySelector('.supervisor-control-grid') ? getComputedStyle(document.querySelector('.supervisor-control-grid')).gridTemplateColumns : null,
      triageColumns: document.querySelector('.supervisor-triage-row') ? getComputedStyle(document.querySelector('.supervisor-triage-row')).gridTemplateColumns : null,
      promiseTableDisplay: document.querySelector('.promise-control-table table') ? getComputedStyle(document.querySelector('.promise-control-table table')).display : null,
      riskRowDisplay: document.querySelector('.promise-risk-row') ? getComputedStyle(document.querySelector('.promise-risk-row')).display : null,
      promiseLabelContent: document.querySelector('.promise-control-table td:nth-child(1)') ? getComputedStyle(document.querySelector('.promise-control-table td:nth-child(1)', '::before')).content : null,
      touchButtons: [...document.querySelectorAll('.supervisor-mode-button, .supervisor-triage-row button, .supervisor-handover-create button, .supervisor-escalation-resolution button, .promise-row-actions button, .promise-escalation-card button')].map(el => Math.round(el.getBoundingClientRect().height)),
      tableWrapScrollWidth: document.querySelector('.promise-control-table')?.scrollWidth ?? null,
      tableWrapClientWidth: document.querySelector('.promise-control-table')?.clientWidth ?? null,
      promiseCellCount: document.querySelectorAll('.promise-risk-row td').length,
      ownerTableDisplay: document.querySelector('.promise-control-panel + .grid.two > .panel:first-child .table-wrap table') ? getComputedStyle(document.querySelector('.promise-control-panel + .grid.two > .panel:first-child .table-wrap table')).display : null,
      ownerRowDisplay: document.querySelector('.promise-control-panel + .grid.two > .panel:first-child .table-wrap tbody tr') ? getComputedStyle(document.querySelector('.promise-control-panel + .grid.two > .panel:first-child .table-wrap tbody tr')).display : null,
      ownerCells: document.querySelectorAll('.promise-control-panel + .grid.two > .panel:first-child .table-wrap tbody tr:first-child td').length,
      ownerLabels: [...document.querySelectorAll('.promise-control-panel + .grid.two > .panel:first-child .table-wrap tbody tr:first-child td')].map(el => getComputedStyle(el, '::before').content),
      pseudoLabels: [...document.querySelectorAll('.promise-risk-row td')].map(el => getComputedStyle(el, '::before').content)
    })""")
    record(page_name, vp_label, 'no document horizontal overflow', metrics['documentWidth'] <= width and metrics['bodyWidth'] <= width,
           f"inner={width}, document={metrics['documentWidth']}, body={metrics['bodyWidth']}")
    is_mobile = width <= 760
    if page_name == 'supervisor':
        cols = len(metrics['summaryColumns'].split())
        record(page_name, vp_label, 'supervisor KPI grid uses two columns on phones', (cols == 2) if is_mobile else (cols >= 4), metrics['summaryColumns'])
        pcols = len(metrics['panelColumns'].split()) if metrics['panelColumns'] else 0
        record(page_name, vp_label, 'queue intake control stacks on phones', (pcols == 1) if is_mobile else (pcols >= 2), str(metrics['panelColumns']))
        tcols = len(metrics['triageColumns'].split()) if metrics['triageColumns'] else 0
        expected_triage = 2 if is_mobile else (3 if width <= 1100 else 6)
        record(page_name, vp_label, 'triage controls reflow for viewport', tcols == expected_triage, str(metrics['triageColumns']))
        min_touch = min(metrics['touchButtons']) if metrics['touchButtons'] else 0
        record(page_name, vp_label, 'supervisor action buttons meet touch-height target', (min_touch >= 42) if is_mobile else True, f'min={min_touch}px')
        record(page_name, vp_label, 'handover history remains available', page.locator('.supervisor-handover-history').count() == 1, 'history section present')
    else:
        cols = len(metrics['summaryColumns'].split())
        expected_kpis = 2 if is_mobile else (3 if width <= 1100 else 6)
        record(page_name, vp_label, 'promise KPI grid uses source-consistent columns', cols == expected_kpis, metrics['summaryColumns'])
        record(page_name, vp_label, 'promise portfolio is card-based on phones and table on desktop',
               (metrics['promiseTableDisplay'] == 'block' and metrics['riskRowDisplay'] == 'grid') if is_mobile else (metrics['promiseTableDisplay'] == 'table'),
               f"table={metrics['promiseTableDisplay']}, row={metrics['riskRowDisplay']}")
        labels_ok = len(metrics['pseudoLabels']) >= 7 and len(metrics['pseudoLabels']) % 7 == 0 and all(x not in ('none', 'normal', '""') for x in metrics['pseudoLabels']) if is_mobile else True
        record(page_name, vp_label, 'seven promise fields have mobile labels', labels_ok, str(metrics['pseudoLabels']))
        record(page_name, vp_label, 'each promise risk record retains seven fields', metrics['promiseCellCount'] >= 7 and metrics['promiseCellCount'] % 7 == 0, f"cells={metrics['promiseCellCount']}")
        owner_labels_ok = metrics['ownerCells'] == 6 and all(x not in ('none', 'normal', '""') for x in metrics['ownerLabels']) if is_mobile else True
        record(page_name, vp_label, 'owner exposure records display six labelled fields on phones', owner_labels_ok, str(metrics['ownerLabels']))
        record(page_name, vp_label, 'owner exposure table becomes labelled cards on phones', (metrics['ownerTableDisplay'] == 'block' and metrics['ownerRowDisplay'] == 'grid') if is_mobile else (metrics['ownerTableDisplay'] == 'table'), f"table={metrics['ownerTableDisplay']}, row={metrics['ownerRowDisplay']}")
        min_touch = min(metrics['touchButtons']) if metrics['touchButtons'] else 0
        record(page_name, vp_label, 'promise action buttons meet touch-height target', (min_touch >= 42) if is_mobile else True, f'min={min_touch}px')

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    for file_name, page_name in [('supervisor-command-centre-v8170.html', 'supervisor'), ('promise-control-mobile-v8170.html', 'promise')]:
        raw_html = (FIXTURES / file_name).read_text(encoding='utf-8')
        mobile_css = (ROOT / 'public' / 'calloria-supervisor-command-centre-mobile-v8170.css').read_text(encoding='utf-8')
        import re
        html = re.sub(r'<link rel=\"stylesheet\" href=\"../../public/calloria-supervisor-command-centre-mobile-v8170.css\">', '<style>' + mobile_css + '</style>', raw_html)
        for width, height, vp_label in VIEWPORTS:
            page = browser.new_page(viewport={'width': width, 'height': height}, device_scale_factor=1)
            page.set_content(html, wait_until='domcontentloaded')
            page.wait_for_timeout(50)
            check_view(page, page_name, width, height, vp_label)
            if page_name == 'promise' and width == 320:
                check_promise_empty_states(page, vp_label)
            # Capture useful mobile and desktop evidence.
            if (width, height) in [(320, 740), (844, 390), (1280, 800)]:
                suffix = 'main' if page_name == 'supervisor' else 'portfolio'
                page.screenshot(path=str(EVIDENCE / f'{page_name}-{vp_label}-{suffix}.png'), full_page=True)
            page.close()
    browser.close()

payload = {
    'release': '8.17.0',
    'test_scope': 'Synthetic HTML fixtures based on inspected production renderer markup; not live production app.',
    'browser': 'Chromium via Playwright',
    'viewports': [{'width': w, 'height': h, 'label': label} for w, h, label in VIEWPORTS],
    'checks_total': len(results),
    'passed': sum(1 for item in results if item['passed']),
    'failed': sum(1 for item in results if not item['passed']),
    'results': results,
    'failures': failures,
}
(ROOT / 'TEST-BROWSER-SMOKE-v8.17.0.json').write_text(json.dumps(payload, indent=2), encoding='utf-8')
print(json.dumps({k: payload[k] for k in ['checks_total', 'passed', 'failed', 'failures']}, indent=2))
if failures:
    raise SystemExit(1)
