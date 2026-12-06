const TARGET = '/js/main.js';
const MARKER = '__CALLORIA_UNITY6_OJT_EVIDENCE_V82027__';
const IMPORT = "import { recordCalloriaUnityPracticeEvidence, renderCalloriaUnityPracticeEvidence } from './calloria-unity6-ojt-evidence-runtime.js';";
const OJT_RENDER_ANCHOR = 'function calloriaRenderOJT() {';
const ALLOCATION_PANEL_ANCHOR = '${calloriaRenderTrainerAllocationPanel(o, done)}';
const UNITY_COMPLETION_DISPATCH_ANCHOR = "new CustomEvent('calloria:unity-practice-completed'";

export function transformCalloriaUnityOjtEvidence(source) {
  if (typeof source !== 'string') throw new TypeError('CALLORIA Unity OJT evidence expects main.js source text.');
  if (source.includes(MARKER)) return null;

  const count = (value, anchor) => value.split(anchor).length - 1;
  const requirements = [
    [OJT_RENDER_ANCHOR, 'OJT render function'],
    [ALLOCATION_PANEL_ANCHOR, 'OJT trainer/allocation panel'],
    ["window.addEventListener('calloria:unity-message'", 'Unity message bridge']
  ];
  for (const [anchor, label] of requirements) {
    const found = count(source, anchor);
    if (found !== 1) throw new Error(`[CALLORIA Unity OJT evidence] Expected exactly one ${label} anchor; found ${found}. Refusing a partial integration.`);
  }
  if (!source.includes(UNITY_COMPLETION_DISPATCH_ANCHOR)) {
    throw new Error('[CALLORIA Unity OJT evidence] The Unity practice completion event is missing. Register the v8.20.26 Unity integration first.');
  }

  let code = source.replace(/\r\n?/g, '\n');
  if (!code.includes(IMPORT)) code = `${IMPORT}\n${code}`;

  code = code.replace(ALLOCATION_PANEL_ANCHOR, `
    \${renderCalloriaUnityPracticeEvidence(o)}
    \${calloriaRenderTrainerAllocationPanel(o, done)}`);

  const listener = `
/* ${MARKER} */
window.addEventListener('calloria:unity-practice-completed', event => {
  const result = recordCalloriaUnityPracticeEvidence(state, event.detail);
  if (!result.ok || result.duplicate) return;
  saveState();
  if (state.currentView === 'overview' && typeof calloriaOJTRequired === 'function' && calloriaOJTRequired()) {
    renderView();
  }
  const outcome = result.record.passed ? 'practice threshold met' : 'more practice recommended';
  if (typeof toast === 'function') toast('Unity 6 practice saved to your employee training profile: ' + result.record.scenario + ' · ' + result.record.score + '/100 · ' + outcome + '. Required OJT modules and trainer sign-off are unchanged.', result.record.passed ? 'success' : 'warning');
});
`;
  code = code.replace(OJT_RENDER_ANCHOR, `${listener}\n${OJT_RENDER_ANCHOR}`);
  return code;
}

export function calloriaUnity6OjtEvidencePlugin() {
  return {
    name: 'calloria-unity6-ojt-evidence-v82027',
    enforce: 'post',
    transform(source, id) {
      const normalized = String(id || '').split('?')[0].replaceAll('\\', '/');
      if (!normalized.endsWith(TARGET)) return null;
      const code = transformCalloriaUnityOjtEvidence(source);
      return code ? { code, map: null } : null;
    }
  };
}

export const __calloriaUnity6OjtEvidenceTest = Object.freeze({ TARGET, MARKER, IMPORT, OJT_RENDER_ANCHOR, ALLOCATION_PANEL_ANCHOR, UNITY_COMPLETION_DISPATCH_ANCHOR });
