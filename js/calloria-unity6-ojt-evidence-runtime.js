const SCENARIOS = Object.freeze({
  'inbound-delayed-delivery-v1': Object.freeze({ label: 'Inbound customer care', channel: 'VOICE · INBOUND' }),
  'outbound-service-followup-v1': Object.freeze({ label: 'Outbound service follow-up', channel: 'VOICE · OUTBOUND' }),
  'digital-support-account-access-v1': Object.freeze({ label: 'Digital support', channel: 'LIVE CHAT' }),
  'voice-inbound-roleplay-v1': Object.freeze({ label: 'Voice roleplay', channel: 'VOICE · ROLEPLAY' }),
  'qa-call-calibration-v1': Object.freeze({ label: 'QA calibration', channel: 'QUALITY · CALIBRATION' }),
  'supervisor-escalation-coaching-v1': Object.freeze({ label: 'Supervisor escalation & coaching', channel: 'SUPERVISOR · ESCALATION' }),
  'workforce-planning-shift-control-v1': Object.freeze({ label: 'Workforce planning & shift control', channel: 'WORKFORCE · SHIFT PLANNING' })
});
const MAX_RECORDS = 20;
const PASS_THRESHOLD = 75;
const DUPLICATE_WINDOW_MS = 2000;
let fallbackIdSequence = 0;

function createRecordId(nowMs) {
  try {
    const id = globalThis.crypto?.randomUUID?.();
    if (typeof id === 'string' && id.length <= 64) return `unity-${id}`;
  } catch { /* Use the non-security identifier fallback below. */ }
  fallbackIdSequence += 1;
  return `unity-${Number(nowMs).toString(36)}-${fallbackIdSequence.toString(36)}`;
}

function safeTimestamp(value) {
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function isValidSavedRecord(item) {
  if (!item || typeof item !== 'object' || !Object.hasOwn(SCENARIOS, item.scenarioId)) return false;
  const score = Number(item.score);
  return Number.isInteger(score) && score >= 0 && score <= 100 && item.maximumScore === 100 && item.passed === (score >= PASS_THRESHOLD);
}

/**
 * Save a Unity practice result as supplementary onboarding evidence.
 * It deliberately never changes any of the four required OJT module flags.
 */
export function recordCalloriaUnityPracticeEvidence(state, detail, options = {}) {
  if (state?.hired !== true || !state?.onboarding || state.onboarding.status !== 'in_progress') {
    return { ok: false, reason: 'employee-onboarding-not-active' };
  }
  if (!detail || typeof detail !== 'object' || detail.authority !== 'session-only-practice-feedback') {
    return { ok: false, reason: 'untrusted-practice-result' };
  }

  const scenarioId = String(detail.scenarioId || '');
  if (!Object.hasOwn(SCENARIOS, scenarioId)) return { ok: false, reason: 'unknown-scenario' };

  const score = Number(detail.score);
  const maximumScore = Number(detail.maxScore);
  const passed = detail.passed === true;
  if (!Number.isInteger(score) || score < 0 || score > 100 || maximumScore !== 100 || passed !== (score >= PASS_THRESHOLD)) {
    return { ok: false, reason: 'invalid-score-contract' };
  }

  const now = options.now instanceof Date ? options.now : new Date();
  const nowMs = now.getTime();
  if (!Number.isFinite(nowMs)) return { ok: false, reason: 'invalid-timestamp' };
  const completedAt = now.toISOString();
  const existing = Array.isArray(state.onboarding.unityPracticeSessions)
    ? state.onboarding.unityPracticeSessions.filter(isValidSavedRecord)
    : [];
  const previous = existing[existing.length - 1];
  if (previous && previous.scenarioId === scenarioId && previous.score === score && previous.passed === passed &&
      Math.abs(nowMs - safeTimestamp(previous.completedAt)) <= DUPLICATE_WINDOW_MS) {
    return { ok: true, duplicate: true, record: previous, count: existing.length };
  }

  const record = Object.freeze({
    id: createRecordId(nowMs),
    scenarioId,
    scenario: SCENARIOS[scenarioId].label,
    channel: SCENARIOS[scenarioId].channel,
    score,
    maximumScore: 100,
    passed,
    passThreshold: PASS_THRESHOLD,
    completedAt,
    source: 'unity-6.3-lts-simulator',
    recordType: 'training-only-supplement',
    countedAsOJTModule: false,
    countedAsLiveContact: false,
    countedAsProductionQA: false
  });

  state.onboarding.unityPracticeSessions = [...existing, record].slice(-MAX_RECORDS);
  return { ok: true, duplicate: false, record, count: state.onboarding.unityPracticeSessions.length };
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

/** Renders a separate read-only Unity practice summary inside employee OJT. */
export function renderCalloriaUnityPracticeEvidence(onboarding) {
  const records = Array.isArray(onboarding?.unityPracticeSessions)
    ? onboarding.unityPracticeSessions.filter(isValidSavedRecord).slice(-MAX_RECORDS)
    : [];
  const scenarioRows = Object.entries(SCENARIOS).map(([scenarioId, scenario]) => {
    const attempts = records.filter(item => item.scenarioId === scenarioId);
    const latest = attempts[attempts.length - 1];
    const best = attempts.reduce((value, item) => Math.max(value, Number(item.score) || 0), 0);
    const latestLabel = latest
      ? `${Number(latest.score)}/100 · ${latest.passed === true ? 'PRACTICE THRESHOLD MET' : 'PRACTICE AGAIN'}`
      : 'NOT ATTEMPTED';
    return `<div class="data-row"><span><strong>${escapeHtml(scenario.label)}</strong><small>${escapeHtml(scenario.channel)} · ${attempts.length} attempt${attempts.length === 1 ? '' : 's'} · best ${best}/100</small></span><span class="pill ${latest?.passed === true ? 'green' : latest ? 'amber' : ''}">${escapeHtml(latestLabel)}</span></div>`;
  }).join('');
  const passedCount = records.filter(item => item.passed === true).length;
  const summary = records.length
    ? `${records.length} saved practice attempt${records.length === 1 ? '' : 's'} · ${passedCount} met the ${PASS_THRESHOLD}/100 practice threshold.`
    : 'No Unity practice attempts have been saved to this employee profile yet.';
  return `<section class="panel calloria-unity-ojt-evidence" aria-labelledby="calloria-unity-ojt-heading" style="margin-top:14px;border-top:3px solid #277cba"><div class="panel-head"><div><span class="subtle-label">UNITY 6 · SUPPLEMENTARY SIMULATOR PRACTICE</span><h3 id="calloria-unity-ojt-heading">In-world practice history</h3><p>${escapeHtml(summary)}</p></div><span class="pill blue">${records.length} / ${MAX_RECORDS}</span></div><div class="data-list">${scenarioRows}</div><p class="muted-note" style="margin-top:10px">These scores are saved as supplementary training-only attempts in this employee profile. They do not complete or replace any required OJT module, supervised-practice assessment, trainer review, workstation allocation or certification. They do not affect live contacts, CRM, production QA, salary or incentives.</p></section>`;
}

export const __calloriaUnityOjtEvidence = Object.freeze({ SCENARIOS, MAX_RECORDS, PASS_THRESHOLD, DUPLICATE_WINDOW_MS });
