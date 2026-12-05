import '../styles/shift-performance-ledger-v813.css';
import {
  SHIFT_PERFORMANCE_LEDGER_STORAGE_KEY_V813,
  createShiftPerformanceLedgerV813,
  normalizeShiftPerformanceLedgerV813,
  recordShiftPerformanceEventV813,
  summarizeShiftPerformanceLedgerV813,
  buildShiftPerformanceExportV813
} from './shift-performance-ledger-engine-v813.js';

const ROOT_ID = 'calloria-shift-ledger-v813';

function safeStorage(win) {
  try { return win.localStorage; } catch { return null; }
}
function readLedger(storage) {
  try {
    const raw = storage?.getItem(SHIFT_PERFORMANCE_LEDGER_STORAGE_KEY_V813);
    return raw ? normalizeShiftPerformanceLedgerV813(JSON.parse(raw)) : null;
  } catch { return null; }
}
function writeLedger(storage, ledger) {
  try { storage?.setItem(SHIFT_PERFORMANCE_LEDGER_STORAGE_KEY_V813, JSON.stringify(ledger)); } catch { /* private browsing/quota: keep in memory */ }
}
function safeText(value, fallback = '—') {
  const text = String(value ?? '').trim();
  return text || fallback;
}
function fmtTime(value) {
  const parsed = Date.parse(value || '');
  return Number.isFinite(parsed) ? new Date(parsed).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—';
}
function setText(node, value) { if (node) node.textContent = String(value); }

export function startCalloriaShiftPerformanceLedgerV813({
  window: win = globalThis.window,
  document: doc = globalThis.document,
  storage = safeStorage(win),
  now = () => new Date().toISOString()
} = {}) {
  if (!win || !doc || doc.getElementById(ROOT_ID)) return null;

  let ledger = readLedger(storage);
  const root = doc.createElement('section');
  root.id = ROOT_ID;
  root.className = 'calloria-shift-ledger';
  root.hidden = !ledger;
  root.innerHTML = `
    <button class="calloria-shift-ledger__toggle" type="button" aria-expanded="false" aria-controls="calloria-shift-ledger-panel">
      <span class="calloria-shift-ledger__live-dot" aria-hidden="true"></span>
      <span data-ledger-toggle-label>SHIFT EVIDENCE</span>
    </button>
    <section id="calloria-shift-ledger-panel" class="calloria-shift-ledger__panel" aria-label="Shift work evidence" hidden>
      <header class="calloria-shift-ledger__header">
        <div><span class="calloria-shift-ledger__eyebrow">AGENT OPERATIONS</span><h2>Shift work evidence</h2><p data-ledger-status>Waiting for a shift</p></div>
        <button class="calloria-shift-ledger__close" type="button" aria-label="Close shift evidence">×</button>
      </header>
      <div class="calloria-shift-ledger__stats" aria-live="polite">
        <div><strong data-ledger-inbound>0</strong><span>Inbound</span></div>
        <div><strong data-ledger-outbound>0</strong><span>Outbound</span></div>
        <div><strong data-ledger-digital>0</strong><span>Digital</span></div>
        <div><strong data-ledger-resolved>0</strong><span>Resolved</span></div>
        <div><strong data-ledger-escalated>0</strong><span>Escalated</span></div>
        <div><strong data-ledger-qa>—</strong><span>Average QA</span></div>
      </div>
      <div class="calloria-shift-ledger__timeline-head"><h3>Recent activity</h3><button type="button" data-ledger-export>Export report</button></div>
      <ol class="calloria-shift-ledger__timeline" data-ledger-timeline><li class="is-empty">No work events recorded yet.</li></ol>
      <p class="calloria-shift-ledger__privacy">Local simulated work evidence. This is not an official employer, payroll or HR record.</p>
    </section>`;
  doc.body.append(root);

  const toggle = root.querySelector('.calloria-shift-ledger__toggle');
  const panel = root.querySelector('.calloria-shift-ledger__panel');
  const timeline = root.querySelector('[data-ledger-timeline]');
  const exportButton = root.querySelector('[data-ledger-export]');

  function save() { if (ledger) writeLedger(storage, ledger); }
  function openPanel(open) {
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
  }
  function render() {
    if (!ledger) { root.hidden = true; return; }
    root.hidden = false;
    const summary = summarizeShiftPerformanceLedgerV813(ledger);
    setText(root.querySelector('[data-ledger-toggle-label]'), `SHIFT ${String(summary.day).padStart(2, '0')} · ${summary.totalCasesSaved} CASES`);
    setText(root.querySelector('[data-ledger-status]'), `${summary.status === 'active' ? 'LIVE SHIFT' : 'SHIFT CLOSED'} · ${safeText(summary.department, 'Contact Centre')} · Day ${summary.day}`);
    setText(root.querySelector('[data-ledger-inbound]'), summary.inboundCases);
    setText(root.querySelector('[data-ledger-outbound]'), `${summary.outboundAttempts}${summary.outboundAnswered ? ` / ${summary.outboundAnswered} answered` : ''}`);
    setText(root.querySelector('[data-ledger-digital]'), summary.digitalCases);
    setText(root.querySelector('[data-ledger-resolved]'), summary.resolved);
    setText(root.querySelector('[data-ledger-escalated]'), summary.escalated);
    setText(root.querySelector('[data-ledger-qa]'), summary.averageQaScore == null ? '—' : `${summary.averageQaScore}%`);
    timeline.replaceChildren();
    const rows = [...ledger.events].reverse().slice(0, 12);
    if (!rows.length) {
      const empty = doc.createElement('li');
      empty.className = 'is-empty'; empty.textContent = 'No work events recorded yet.'; timeline.append(empty);
    } else {
      for (const event of rows) {
        const item = doc.createElement('li');
        const title = doc.createElement('strong');
        const meta = doc.createElement('span');
        const label = event.type === 'shift.started' ? 'Shift started'
          : event.type === 'shift.ended' ? 'Shift closed'
            : event.type === 'voice.connected' ? `Inbound call connected${event.priority ? ` · ${event.priority}` : ''}`
              : event.type === 'inbound.case_saved' ? `Inbound case · ${event.disposition || 'saved'}`
                : event.type === 'outbound.case_saved' ? `Outbound attempt · ${event.disposition || 'saved'}`
                  : `Digital case · ${event.channel.replaceAll('_', ' ')} · ${event.disposition || 'saved'}`;
        title.textContent = label;
        meta.textContent = `${fmtTime(event.at)}${event.qaScore == null ? '' : ` · QA ${event.qaScore}%`}${event.breach ? ' · Review required' : ''}`;
        item.append(title, meta); timeline.append(item);
      }
    }
    save();
  }
  function record(input) {
    if (!ledger || !ledger.active) return;
    ledger = recordShiftPerformanceEventV813(ledger, { ...input, at: input.at || now() });
    render();
  }
  function on(name, handler) { win.addEventListener(name, handler); }

  on('calloria:game-shift-started', (event) => {
    const detail = event.detail || {};
    ledger = createShiftPerformanceLedgerV813({ day: detail.day, department: detail.department, startedAt: now() });
    ledger = recordShiftPerformanceEventV813(ledger, { type: 'shift.started', entityKey: ledger.shiftId, at: ledger.startedAt });
    render(); openPanel(false);
  });
  on('calloria:game-call-connected', (event) => {
    const detail = event.detail || {};
    record({ type: 'voice.connected', channel: 'inbound', contactId: detail.contactId, priority: detail.priority });
  });
  on('calloria:game-case-saved', (event) => {
    const detail = event.detail || {};
    record({ type: 'inbound.case_saved', channel: 'inbound', reference: detail.reference,
      disposition: detail.disposition, qaScore: detail.qa, breach: detail.breach, resolved: detail.resolved, status: detail.status });
  });
  on('calloria:game-outbound-case-saved', (event) => {
    const detail = event.detail || {};
    record({ type: 'outbound.case_saved', channel: 'outbound', reference: detail.reference,
      disposition: detail.disposition, connectionOutcome: detail.connectionOutcome,
      qaScore: detail.qa, breach: detail.breach, resolved: detail.resolved, status: detail.status });
  });
  on('calloria:game-digital-case-saved', (event) => {
    const detail = event.detail || {};
    record({ type: 'digital.case_saved', channel: detail.channel, contactId: detail.contactId,
      disposition: detail.disposition, qaScore: detail.qaScore, resolved: detail.resolved,
      breach: detail.breach, status: detail.status });
  });
  on('calloria:game-shift-ended', (event) => {
    const detail = event.detail || {};
    if (!ledger || !ledger.active) return;
    ledger = recordShiftPerformanceEventV813(ledger, { type: 'shift.ended', shiftId: detail.shiftId || ledger.shiftId,
      adherence: detail.adherence, at: now() });
    render(); openPanel(true);
  });

  toggle.addEventListener('click', () => openPanel(panel.hidden));
  root.querySelector('.calloria-shift-ledger__close').addEventListener('click', () => openPanel(false));
  exportButton.addEventListener('click', () => {
    if (!ledger) return;
    const payload = buildShiftPerformanceExportV813(ledger);
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = win.URL.createObjectURL(blob);
    const link = doc.createElement('a');
    link.href = url; link.download = `calloria-shift-evidence-day-${ledger.day}.json`;
    doc.body.append(link); link.click(); link.remove(); win.URL.revokeObjectURL(url);
  });
  win.addEventListener('pagehide', save);
  render();
  return { getLedger: () => ledger, render, destroy() { root.remove(); } };
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  startCalloriaShiftPerformanceLedgerV813();
}
