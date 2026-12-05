/**
 * v8.13.0 bridge from existing live operations into the local shift evidence ledger.
 * This plugin adds evidence events only; it does not alter contact decisions,
 * queue routing, QA scoring, bonuses, experience or promotion eligibility.
 */
const MAIN_TARGET = '/js/main.js';
const MAIN_MARKER = '__CALLORIA_SHIFT_PERFORMANCE_LEDGER_BRIDGE_V813__';
const SCRIPT_MARKER = 'CALLORIA_SHIFT_PERFORMANCE_LEDGER_ENTRY_V813';

const OUTBOUND_CASE_ANCHOR = "pushOperationEvent('campaign',wrap.reference,`Outbound case saved · ${status}`,'saved',{campaignId:task.id,campaignContactId:workItem.id,attemptNumber:active.attemptNumber||workItem.attempts,disposition:outboundOutcome,connectionOutcome:wrap.connectionOutcome||'answered',qa:wrap.qa,conversationTurns:conversationSummary?.turns||0,customerPreference:conversation?.preference||null,customerDecision:conversation?.customerDecision||null,criticalBreaches:conversation?.criticalBreaches||[],nextEligibleAt:worklistResult.nextEligibleAt||worklistResult.callbackDueAt||null});";
const DIGITAL_CASE_ANCHOR = "pushOperationEvent('digital', contact.id, `${contact.channelLabel} interaction ${disposition.replaceAll('_',' ')}.`, disposition, { qaScore: contact.qaScore });";
const SHIFT_END_ANCHOR = "pushOperationEvent('shift',completed.id,`Shift ended. Adherence ${completed.adherence?.adherence??0}%.`,'completed');";

const RULES = Object.freeze([
  {
    name: 'outbound case completion event',
    anchor: OUTBOUND_CASE_ANCHOR,
    append: `\n     window.dispatchEvent(new CustomEvent('calloria:game-outbound-case-saved',{detail:{reference:wrap.reference,disposition:outboundOutcome,connectionOutcome:wrap.connectionOutcome||'answered',qa:wrap.qa,breach:Boolean(wrap.breach),resolved:outboundOutcome==='completed'&&!wrap.breach,status}}));`
  },
  {
    name: 'digital case completion event',
    anchor: DIGITAL_CASE_ANCHOR,
    append: `\n     window.dispatchEvent(new CustomEvent('calloria:game-digital-case-saved',{detail:{reference,contactId:contact.id,channel:String(contact.channel||'unknown').toLowerCase(),disposition,qaScore:contact.qaScore==null||contact.qaScore===''?null:(Number.isFinite(Number(contact.qaScore))?Number(contact.qaScore):null),resolved:disposition==='resolved',breach:false,status:statusLabel}}));`
  },
  {
    name: 'shift close event',
    anchor: SHIFT_END_ANCHOR,
    append: `\n  window.dispatchEvent(new CustomEvent('calloria:game-shift-ended',{detail:{shiftId:completed.id,day:completed.day,elapsedMinutes:completed.elapsedMinutes,adherence:completed.adherence?.adherence??0}}));`
  }
]);

function count(source, needle) { return source.split(needle).length - 1; }
function transformMain(context, source) {
  if (source.includes(MAIN_MARKER)) return null;
  let code = String(source).replace(/\r\n?/g, '\n');
  for (const rule of RULES) {
    const occurrences = count(code, rule.anchor);
    if (occurrences !== 1) {
      context.error(`CALLORIA v8.13 shift-ledger integration expected exactly one ${rule.name} anchor (${occurrences} found). Refusing a partial transform.`);
    }
    code = code.replace(rule.anchor, `${rule.anchor}${rule.append}`);
  }
  return { code: `/* ${MAIN_MARKER} */\n${code}`, map: null };
}

function transformIndexHtml(html, ctx = {}) {
  const path = String(ctx.path || ctx.filename || '').replaceAll('\\', '/');
  if (!path || (!path.endsWith('/index.html') && path !== 'index.html')) return html;
  if (html.includes(SCRIPT_MARKER)) return html;
  const script = `<script type="module" src="/js/shift-performance-ledger-v813.mjs" data-marker="${SCRIPT_MARKER}"></script>`;
  if (!html.includes('</body>')) throw new Error('CALLORIA v8.13 shift-ledger entry could not find </body> in index.html.');
  return html.replace('</body>', `${script}\n</body>`);
}

export function calloriaShiftPerformanceLedgerPluginV813() {
  return {
    name: 'calloria-shift-performance-ledger-v8-13',
    enforce: 'post',
    transform(source, id) {
      const normalizedId = String(id || '').split('?')[0].replaceAll('\\', '/');
      if (normalizedId.endsWith(MAIN_TARGET)) return transformMain(this, source);
      return null;
    },
    transformIndexHtml
  };
}

export const __shiftPerformanceLedgerPluginV813Test = Object.freeze({
  MAIN_TARGET, MAIN_MARKER, SCRIPT_MARKER,
  OUTBOUND_CASE_ANCHOR, DIGITAL_CASE_ANCHOR, SHIFT_END_ANCHOR,
  RULES, transformMain, transformIndexHtml
});
