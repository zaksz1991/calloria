/**
 * CALLORIA v8.13.2 bridge from live operations into the local shift evidence ledger.
 *
 * The ledger UI is imported by js/main.js so Vite follows and bundles it as part
 * of the main application entry. Do not inject a raw /js/... script URL into
 * index.html: that URL bypassed the Vite source-module graph and caused the
 * post-build artifact audit to look for a file that was never copied to dist/js.
 *
 * The bridge adds evidence events only; it does not alter contact decisions,
 * queue routing, QA scoring, bonuses, experience or promotion eligibility.
 */
const MAIN_TARGET = '/js/main.js';
const MAIN_MARKER = '__CALLORIA_SHIFT_PERFORMANCE_LEDGER_BRIDGE_V813__';
const LEDGER_IMPORT = "import './shift-performance-ledger-v813.mjs';";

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
  const original = String(source).replace(/\r\n?/g, '\n');
  if (original.includes(MAIN_MARKER)) {
    if (!original.split(LEDGER_IMPORT).length || count(original, LEDGER_IMPORT) !== 1) {
      context.error('CALLORIA v8.13.2 found its existing bridge marker without exactly one ledger module import. Refusing a partial transform.');
    }
    return null;
  }

  let code = original;
  for (const rule of RULES) {
    const occurrences = count(code, rule.anchor);
    if (occurrences !== 1) {
      context.error(`CALLORIA v8.13 shift-ledger integration expected exactly one ${rule.name} anchor (${occurrences} found). Refusing a partial transform.`);
    }
    code = code.replace(rule.anchor, `${rule.anchor}${rule.append}`);
  }

  const importCount = count(code, LEDGER_IMPORT);
  if (importCount > 1) {
    context.error('CALLORIA v8.13.2 found duplicate shift-ledger module imports. Refusing to bundle duplicate listeners.');
  }
  if (importCount === 0) code = `${LEDGER_IMPORT}\n${code}`;
  return { code: `/* ${MAIN_MARKER} */\n${code}`, map: null };
}

function transformIndexHtml(html, ctx = {}) {
  // v8.13.2 deliberately has no standalone HTML injection. The ledger module
  // is loaded through main.js's static import and is therefore Vite-bundled.
  // Returning HTML unchanged also prevents the old late-transform hook from
  // reintroducing a raw /js/shift-performance-ledger-v813.mjs reference.
  return html;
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
  MAIN_TARGET, MAIN_MARKER, LEDGER_IMPORT,
  OUTBOUND_CASE_ANCHOR, DIGITAL_CASE_ANCHOR, SHIFT_END_ANCHOR,
  RULES, transformMain, transformIndexHtml
});
