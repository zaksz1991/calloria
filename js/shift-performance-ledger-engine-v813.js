/**
 * CALLORIA v8.13.0 — player-facing shift work evidence ledger.
 * Stores only allow-listed operational event evidence. No customer names,
 * phone numbers, transcripts, free-text notes or raw case references are saved.
 */
export const SHIFT_PERFORMANCE_LEDGER_VERSION_V813 = '8.13.0';
export const SHIFT_PERFORMANCE_LEDGER_STORAGE_KEY_V813 = 'calloria:shift-performance-ledger:v813';
const MAX_TIMELINE_EVENTS = 60;
const MAX_DEDUPE_KEYS = 2000;
const EVENT_TYPES = new Set([
  'shift.started', 'voice.connected', 'inbound.case_saved',
  'outbound.case_saved', 'digital.case_saved', 'shift.ended'
]);
const DISPOSITIONS = new Set([
  'resolved', 'completed', 'escalated', 'callback', 'review', 'declined',
  'opt_out', 'no_answer', 'busy', 'voicemail', 'pending_customer', 'other'
]);

function finite(value, fallback = 0) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}
function clamp(value, min, max, fallback = min) {
  return Math.min(max, Math.max(min, finite(value, fallback)));
}
function cleanToken(value, max = 48) {
  return String(value ?? '').trim().replace(/[^a-zA-Z0-9._:-]/g, '').slice(0, max);
}
function iso(value, fallback = new Date().toISOString()) {
  const parsed = value == null ? NaN : Date.parse(value);
  return Number.isFinite(parsed) ? new Date(parsed).toISOString() : fallback;
}
function hashToken(value) {
  const text = String(value ?? 'event');
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}
function defaultMetrics() {
  return {
    voiceConnected: 0,
    inboundCases: 0,
    outboundAttempts: 0,
    outboundAnswered: 0,
    digitalCases: 0,
    resolved: 0,
    escalated: 0,
    callbacks: 0,
    reviewRequired: 0,
    criticalBreaches: 0,
    qaTotal: 0,
    qaCount: 0
  };
}
function safeMetrics(value = {}) {
  const defaults = defaultMetrics();
  return Object.fromEntries(Object.entries(defaults).map(([key]) => [
    key,
    key === 'qaTotal' ? clamp(value[key], 0, 100000, 0) : Math.max(0, Math.floor(clamp(value[key], 0, 100000, 0)))
  ]));
}
function makeShiftId(day, startedAt) {
  const date = iso(startedAt).slice(0, 10).replaceAll('-', '');
  return `SHIFT-${date}-D${Math.max(1, Math.floor(finite(day, 1)))}`;
}

export function createShiftPerformanceLedgerV813({
  shiftId = null,
  day = 1,
  department = '',
  startedAt = new Date().toISOString()
} = {}) {
  const timestamp = iso(startedAt);
  const safeDay = Math.max(1, Math.floor(finite(day, 1)));
  return {
    version: SHIFT_PERFORMANCE_LEDGER_VERSION_V813,
    shiftId: cleanToken(shiftId, 64) || makeShiftId(safeDay, timestamp),
    day: safeDay,
    department: String(department || '').replace(/[<>]/g, '').trim().slice(0, 48),
    startedAt: timestamp,
    endedAt: null,
    active: true,
    adherence: null,
    metrics: defaultMetrics(),
    dedupeKeys: [],
    events: []
  };
}

export function normalizeShiftPerformanceLedgerV813(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)
    || value.version !== SHIFT_PERFORMANCE_LEDGER_VERSION_V813) return null;
  const shiftId = cleanToken(value.shiftId, 64);
  if (!shiftId) return null;
  const events = Array.isArray(value.events) ? value.events.slice(-MAX_TIMELINE_EVENTS).map((item) => ({
    type: EVENT_TYPES.has(item?.type) ? item.type : 'shift.started',
    at: iso(item?.at),
    channel: ['inbound', 'outbound', 'email', 'live_chat', 'social', 'unknown'].includes(item?.channel) ? item.channel : 'unknown',
    disposition: DISPOSITIONS.has(item?.disposition) ? item.disposition : null,
    priority: ['critical', 'high', 'normal', 'low'].includes(item?.priority) ? item.priority : null,
    qaScore: Number.isFinite(Number(item?.qaScore)) ? clamp(item.qaScore, 0, 100) : null,
    breach: item?.breach === true,
    resolved: item?.resolved === true,
    connectionOutcome: cleanToken(item?.connectionOutcome, 24) || null,
    status: cleanToken(item?.status, 24) || null,
    eventKey: cleanToken(item?.eventKey, 24)
  })).filter((item) => item.eventKey) : [];
  return {
    version: SHIFT_PERFORMANCE_LEDGER_VERSION_V813,
    shiftId,
    day: Math.max(1, Math.floor(finite(value.day, 1))),
    department: String(value.department || '').replace(/[<>]/g, '').trim().slice(0, 48),
    startedAt: iso(value.startedAt),
    endedAt: value.endedAt ? iso(value.endedAt) : null,
    active: value.active === true && !value.endedAt,
    adherence: value.adherence == null ? null : clamp(value.adherence, 0, 100),
    metrics: safeMetrics(value.metrics),
    dedupeKeys: Array.isArray(value.dedupeKeys)
      ? value.dedupeKeys.map((key) => cleanToken(key, 24)).filter(Boolean).slice(-MAX_DEDUPE_KEYS)
      : events.map((event) => event.eventKey).slice(-MAX_DEDUPE_KEYS),
    events
  };
}

function eventKeyFor(input) {
  const entity = input.entityKey || input.reference || input.contactId || input.shiftId || input.day || input.at || 'shift';
  return hashToken(`${input.type}:${entity}`);
}
function normalizedDisposition(value) {
  const raw = String(value || '').trim().toLowerCase().replaceAll(' ', '_').replaceAll('-', '_');
  return DISPOSITIONS.has(raw) ? raw : (raw ? 'other' : null);
}
function updateMetrics(metrics, event) {
  if (event.type === 'voice.connected') metrics.voiceConnected += 1;
  if (event.type === 'inbound.case_saved') metrics.inboundCases += 1;
  if (event.type === 'outbound.case_saved') {
    metrics.outboundAttempts += 1;
    if (event.connectionOutcome === 'answered') metrics.outboundAnswered += 1;
  }
  if (event.type === 'digital.case_saved') metrics.digitalCases += 1;
  if (event.resolved) metrics.resolved += 1;
  if (event.disposition === 'escalated') metrics.escalated += 1;
  if (event.disposition === 'callback') metrics.callbacks += 1;
  if (event.disposition === 'review' || event.breach) metrics.reviewRequired += 1;
  if (event.breach) metrics.criticalBreaches += 1;
  if (event.qaScore !== null) {
    metrics.qaTotal += event.qaScore;
    metrics.qaCount += 1;
  }
}
function labelFor(type, event) {
  if (type === 'shift.started') return 'Shift started';
  if (type === 'voice.connected') return `Inbound voice connected${event.priority ? ` · ${event.priority} priority` : ''}`;
  const channel = type === 'inbound.case_saved' ? 'Inbound case'
    : type === 'outbound.case_saved' ? 'Outbound attempt'
      : type === 'digital.case_saved' ? `Digital ${event.channel === 'live_chat' ? 'live chat' : event.channel === 'email' ? 'email' : event.channel === 'social' ? 'social' : 'case'}`
        : 'Shift';
  if (type === 'shift.ended') return 'Shift closed';
  const outcome = event.breach ? ' · quality review' : event.disposition ? ` · ${event.disposition.replaceAll('_', ' ')}` : '';
  return `${channel} saved${outcome}`;
}

/** Mutates and returns the ledger. Duplicate event keys are ignored. */
export function recordShiftPerformanceEventV813(ledgerValue, input = {}) {
  const ledger = normalizeShiftPerformanceLedgerV813(ledgerValue);
  if (!ledger || !input || typeof input !== 'object' || !EVENT_TYPES.has(input.type)) return ledgerValue;
  if (input.type !== 'shift.started' && input.type !== 'shift.ended' && !ledger.active) return ledger;

  const eventKey = eventKeyFor(input);
  if (ledger.dedupeKeys.includes(eventKey)) return ledger;

  const event = {
    type: input.type,
    at: iso(input.at),
    channel: ['inbound', 'outbound', 'email', 'live_chat', 'social'].includes(input.channel) ? input.channel : 'unknown',
    disposition: normalizedDisposition(input.disposition),
    priority: ['critical', 'high', 'normal', 'low'].includes(input.priority) ? input.priority : null,
    qaScore: input.qaScore == null || input.qaScore === '' || !Number.isFinite(Number(input.qaScore))
      ? null : clamp(input.qaScore, 0, 100),
    breach: input.breach === true,
    resolved: input.resolved === true,
    connectionOutcome: cleanToken(input.connectionOutcome, 24).toLowerCase() || null,
    status: cleanToken(input.status, 24).toLowerCase() || null,
    eventKey
  };

  if (event.type === 'shift.started') {
    ledger.active = true;
    ledger.endedAt = null;
  }
  if (event.type === 'shift.ended') {
    ledger.active = false;
    ledger.endedAt = event.at;
    ledger.adherence = input.adherence == null ? null : clamp(input.adherence, 0, 100);
  }
  updateMetrics(ledger.metrics, event);
  ledger.dedupeKeys.push(eventKey);
  if (ledger.dedupeKeys.length > MAX_DEDUPE_KEYS) ledger.dedupeKeys = ledger.dedupeKeys.slice(-MAX_DEDUPE_KEYS);
  ledger.events.push(event);
  if (ledger.events.length > MAX_TIMELINE_EVENTS) ledger.events = ledger.events.slice(-MAX_TIMELINE_EVENTS);
  return ledger;
}

export function summarizeShiftPerformanceLedgerV813(value) {
  const ledger = normalizeShiftPerformanceLedgerV813(value);
  if (!ledger) return null;
  const metrics = ledger.metrics;
  return {
    version: ledger.version,
    shiftId: ledger.shiftId,
    day: ledger.day,
    department: ledger.department,
    status: ledger.active ? 'active' : 'closed',
    startedAt: ledger.startedAt,
    endedAt: ledger.endedAt,
    adherence: ledger.adherence,
    inboundConnections: metrics.voiceConnected,
    inboundCases: metrics.inboundCases,
    outboundAttempts: metrics.outboundAttempts,
    outboundAnswered: metrics.outboundAnswered,
    digitalCases: metrics.digitalCases,
    totalCasesSaved: metrics.inboundCases + metrics.outboundAttempts + metrics.digitalCases,
    resolved: metrics.resolved,
    escalated: metrics.escalated,
    callbacks: metrics.callbacks,
    reviewRequired: metrics.reviewRequired,
    criticalBreaches: metrics.criticalBreaches,
    averageQaScore: metrics.qaCount ? Math.round((metrics.qaTotal / metrics.qaCount) * 10) / 10 : null,
    timelineCount: ledger.events.length
  };
}

export function buildShiftPerformanceExportV813(value) {
  const ledger = normalizeShiftPerformanceLedgerV813(value);
  if (!ledger) return null;
  return {
    product: 'CALLORIA / FLOORSHIFT 3D',
    reportType: 'Simulated shift work evidence',
    privacy: 'Contains allow-listed aggregate work evidence only; no customer names, contact details, transcripts, notes or raw case references.',
    summary: summarizeShiftPerformanceLedgerV813(ledger),
    events: ledger.events.map((event) => ({
      type: event.type,
      at: event.at,
      channel: event.channel,
      disposition: event.disposition,
      priority: event.priority,
      qaScore: event.qaScore,
      breach: event.breach,
      resolved: event.resolved,
      connectionOutcome: event.connectionOutcome,
      status: event.status
    }))
  };
}
