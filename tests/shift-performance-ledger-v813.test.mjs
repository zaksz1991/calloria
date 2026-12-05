import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SHIFT_PERFORMANCE_LEDGER_VERSION_V813,
  createShiftPerformanceLedgerV813,
  normalizeShiftPerformanceLedgerV813,
  recordShiftPerformanceEventV813,
  summarizeShiftPerformanceLedgerV813,
  buildShiftPerformanceExportV813
} from '../js/shift-performance-ledger-engine-v813.js';

const at = '2026-12-05T09:00:00.000Z';

test('shift evidence ledger records connected voice and inbound case outcomes once', () => {
  let ledger = createShiftPerformanceLedgerV813({ day: 3, department: 'Customer Services', startedAt: at });
  ledger = recordShiftPerformanceEventV813(ledger, { type: 'shift.started', shiftId: ledger.shiftId, at });
  ledger = recordShiftPerformanceEventV813(ledger, { type: 'voice.connected', contactId: 'PRIVATE-CONTACT-1', priority: 'high', at });
  const saved = { type: 'inbound.case_saved', reference: 'PRIVATE-CASE-1', disposition: 'resolved', resolved: true, qaScore: 92, at };
  ledger = recordShiftPerformanceEventV813(ledger, saved);
  ledger = recordShiftPerformanceEventV813(ledger, saved);

  const summary = summarizeShiftPerformanceLedgerV813(ledger);
  assert.equal(summary.inboundConnections, 1);
  assert.equal(summary.inboundCases, 1);
  assert.equal(summary.resolved, 1);
  assert.equal(summary.averageQaScore, 92);
  assert.equal(summary.totalCasesSaved, 1);
  assert.equal(ledger.events.length, 3);
});

test('outbound attempts distinguish answered conversations from no-answer outcomes', () => {
  let ledger = createShiftPerformanceLedgerV813({ day: 1, startedAt: at });
  ledger = recordShiftPerformanceEventV813(ledger, { type: 'outbound.case_saved', reference: 'OUT-1', disposition: 'no_answer', connectionOutcome: 'no_answer', qaScore: null, at });
  ledger = recordShiftPerformanceEventV813(ledger, { type: 'outbound.case_saved', reference: 'OUT-2', disposition: 'completed', connectionOutcome: 'answered', qaScore: 84, resolved: true, at: '2026-12-05T09:05:00.000Z' });
  const summary = summarizeShiftPerformanceLedgerV813(ledger);
  assert.equal(summary.outboundAttempts, 2);
  assert.equal(summary.outboundAnswered, 1);
  assert.equal(summary.resolved, 1);
  assert.equal(summary.averageQaScore, 84);
});

test('digital email, live chat and social outcomes are separated from voice', () => {
  let ledger = createShiftPerformanceLedgerV813({ day: 2, startedAt: at });
  ledger = recordShiftPerformanceEventV813(ledger, { type: 'digital.case_saved', contactId: 'DIG-1', channel: 'email', disposition: 'resolved', resolved: true, qaScore: 90, at });
  ledger = recordShiftPerformanceEventV813(ledger, { type: 'digital.case_saved', contactId: 'DIG-2', channel: 'live_chat', disposition: 'escalated', qaScore: 70, at });
  ledger = recordShiftPerformanceEventV813(ledger, { type: 'digital.case_saved', contactId: 'DIG-3', channel: 'social', disposition: 'pending_customer', qaScore: null, at });
  const summary = summarizeShiftPerformanceLedgerV813(ledger);
  assert.equal(summary.digitalCases, 3);
  assert.equal(summary.inboundCases, 0);
  assert.equal(summary.escalated, 1);
  assert.equal(summary.resolved, 1);
  assert.equal(summary.averageQaScore, 80);
});

test('shift closure records adherence and prevents later interaction events', () => {
  let ledger = createShiftPerformanceLedgerV813({ day: 4, startedAt: at });
  ledger = recordShiftPerformanceEventV813(ledger, { type: 'shift.ended', shiftId: ledger.shiftId, adherence: 97.5, at: '2026-12-05T17:00:00.000Z' });
  ledger = recordShiftPerformanceEventV813(ledger, { type: 'inbound.case_saved', reference: 'AFTER-CLOSE', resolved: true, disposition: 'resolved', at: '2026-12-05T17:01:00.000Z' });
  const summary = summarizeShiftPerformanceLedgerV813(ledger);
  assert.equal(summary.status, 'closed');
  assert.equal(summary.adherence, 97.5);
  assert.equal(summary.inboundCases, 0);
  assert.equal(summary.endedAt, '2026-12-05T17:00:00.000Z');
});

test('export contains operational evidence but no raw contact, customer or case identifiers', () => {
  let ledger = createShiftPerformanceLedgerV813({ day: 1, startedAt: at });
  ledger = recordShiftPerformanceEventV813(ledger, {
    type: 'inbound.case_saved', reference: 'CUSTOMER-PRIVATE-REFERENCE-123', entityKey: 'CONTACT-PRIVATE-ABC',
    disposition: 'escalated', breach: true, qaScore: 55, at
  });
  const exported = JSON.stringify(buildShiftPerformanceExportV813(ledger));
  assert.match(exported, /Simulated shift work evidence/);
  assert.doesNotMatch(exported, /CUSTOMER-PRIVATE-REFERENCE-123|CONTACT-PRIVATE-ABC/);
  assert.match(exported, /criticalBreaches/);
});

test('normalization rejects unknown versions and malformed ledgers', () => {
  assert.equal(normalizeShiftPerformanceLedgerV813(null), null);
  assert.equal(normalizeShiftPerformanceLedgerV813({ version: '99.0.0', shiftId: 'X' }), null);
  assert.equal(SHIFT_PERFORMANCE_LEDGER_VERSION_V813, '8.13.0');
});
