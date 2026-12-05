/**
 * CALLORIA / FLOORSHIFT 3D v8.15.8 — Voice Practice Studio mobile workspace.
 * The layer only changes page presentation and accessible controls. Supabase
 * sign-in, Agent Desk authorization, scenario engine, scoring, TTS and local
 * practice-history logic remain in voice-simulator-workbench.js/engine.js.
 */
import fs from 'node:fs';
import path from 'node:path';

const PLUGIN_NAME = 'calloria-voice-practice-mobile-v8158';
const REQUIRED_ORDER = [
  'calloria-production-integration-gate-v8',
  'calloria-mobile-first-rebuild-v814',
  'calloria-assessment-mobile-v8144',
  'calloria-agent-desk-mobile-v8150',
  'calloria-agent-desk-mobile-v8151',
  'calloria-case-crm-mobile-v8152',
  'calloria-knowledge-operations-mobile-v8154',
  'calloria-workforce-control-mobile-v8155',
  'calloria-performance-career-mobile-v8156',
  'calloria-routing-control-mobile-v8157',
  PLUGIN_NAME
];
const ENTRY = 'voice-simulator.html';
const CSS_FILE = 'calloria-voice-practice-mobile-v8158.css';
const RUNTIME_FILE = 'calloria-voice-practice-mobile-v8158.js';
const MARKER = 'data-calloria-voice-practice-mobile-v8158';
const REQUIRED_MARKUP = [
  'class="shell"', 'class="topbar"', 'class="brand"', 'class="topnav"',
  'id="login-panel"', 'id="workspace"', 'id="login-form"', 'id="sign-out"',
  'class="setup-card panel"', 'class="setup-controls"', 'id="scenario-select"',
  'id="start-call"', 'class="call-layout"', 'class="call-panel panel"',
  'class="call-head"', 'class="caller-card"', 'class="call-controls"',
  'id="conversation"', 'class="coach-panel panel"', 'id="agent-wording"',
  'id="action-grid"', 'id="acw-panel"', 'id="acw-form"',
  'id="score-panel"', 'id="score-criteria"', 'class="history-panel panel"',
  'id="history-list"'
];
function uniqueIndex(plugins, name) {
  const indices = [];
  plugins.forEach((plugin, index) => { if (plugin?.name === name) indices.push(index); });
  if (indices.length !== 1) throw new Error(`[${PLUGIN_NAME}] Expected ${name} exactly once; found ${indices.length}.`);
  return indices[0];
}
function resolveFile(root, value) { return path.isAbsolute(value) ? value : path.resolve(root, value); }

export function calloriaVoicePracticeMobileV8158Plugin() {
  return {
    name: PLUGIN_NAME,
    enforce: 'post',
    configResolved(config) {
      const plugins = Array.isArray(config.plugins) ? config.plugins : [];
      const indices = REQUIRED_ORDER.map(name => uniqueIndex(plugins, name));
      if (!indices.every((index, position) => position === 0 || indices[position - 1] < index)) {
        throw new Error(`[${PLUGIN_NAME}] Required order: production gate → shared mobile → existing workspace layers through Routing Control → Voice Practice.`);
      }
      if (config.base !== '/') throw new Error(`[${PLUGIN_NAME}] Public-root asset URLs require Vite base '/'; received '${config.base}'.`);
      const root = config.root || process.cwd();
      const input = config.build?.rollupOptions?.input || {};
      const entry = input.voiceSimulator;
      if (typeof entry !== 'string' || path.basename(entry) !== ENTRY) {
        throw new Error(`[${PLUGIN_NAME}] The voiceSimulator HTML build input must point to ${ENTRY}.`);
      }
      const absoluteEntry = resolveFile(root, entry);
      if (!fs.existsSync(absoluteEntry) || !fs.statSync(absoluteEntry).isFile()) throw new Error(`[${PLUGIN_NAME}] Required HTML entry is missing: ${absoluteEntry}.`);
      const html = fs.readFileSync(absoluteEntry, 'utf8');
      for (const marker of REQUIRED_MARKUP) if (!html.includes(marker)) throw new Error(`[${PLUGIN_NAME}] ${ENTRY} is missing required markup: ${marker}.`);
      const cssSource = path.resolve(root, 'styles/voice-simulator.css');
      const jsSource = path.resolve(root, 'js/voice-simulator-workbench.js');
      const engineSource = path.resolve(root, 'js/voice-simulator-engine.js');
      for (const source of [cssSource, jsSource, engineSource]) {
        if (!fs.existsSync(source) || !fs.statSync(source).isFile()) throw new Error(`[${PLUGIN_NAME}] Required existing source file is missing: ${source}.`);
      }
      const workbench = fs.readFileSync(jsSource, 'utf8');
      const engine = fs.readFileSync(engineSource, 'utf8');
      for (const contract of [
        "import { createClient } from '@supabase/supabase-js'",
        'async function verifyAgentDesk(token)', 'createCallSession(', 'applyAgentAction(',
        'holdCall(practice)', 'resumeCall(practice)', 'moveToAfterContactWork(practice,disposition)',
        'completeCall(practice,summary)', 'buildPracticeRecord(',
        "$('#login-form').addEventListener('submit'", "$('#acw-form').addEventListener('submit',completePractice)"
      ]) if (!workbench.includes(contract)) throw new Error(`[${PLUGIN_NAME}] Existing Voice Practice workflow no longer matches required source contract: ${contract}.`);
      for (const contract of ['function createCallSession(', 'function applyAgentAction(', 'function holdCall(', 'function resumeCall(', 'function completeCall(']) {
        if (!engine.includes(contract)) throw new Error(`[${PLUGIN_NAME}] Existing Voice Practice engine contract is missing: ${contract}.`);
      }
      const publicDir = config.publicDir ? (path.isAbsolute(config.publicDir) ? config.publicDir : path.resolve(root, config.publicDir)) : path.resolve(root, 'public');
      for (const asset of [CSS_FILE, RUNTIME_FILE]) {
        const assetPath = path.join(publicDir, asset);
        if (!fs.existsSync(assetPath) || !fs.statSync(assetPath).isFile()) throw new Error(`[${PLUGIN_NAME}] Required mobile asset is missing: ${assetPath}.`);
      }
      console.info(`[${PLUGIN_NAME}] Voice Practice mobile layer ready for ${ENTRY}.`);
    },
    transformIndexHtml: {
      order: 'post',
      handler(html, context = {}) {
        const filename = typeof context.filename === 'string' ? context.filename.replaceAll('\\', '/') : '';
        if (path.posix.basename(filename) !== ENTRY) return { html, tags: [] };
        const tags = [];
        if (!html.includes(`${MARKER}="css"`)) tags.push({ tag: 'link', attrs: { rel: 'stylesheet', href: `/${CSS_FILE}`, [MARKER]: 'css' }, injectTo: 'head' });
        if (!html.includes(`${MARKER}="runtime"`)) tags.push({ tag: 'script', attrs: { type: 'module', src: `/${RUNTIME_FILE}`, [MARKER]: 'runtime' }, injectTo: 'body' });
        return { html, tags };
      }
    }
  };
}
export const CALLORIA_VOICE_PRACTICE_MOBILE_V8158 = Object.freeze({ version:'8.15.8', pluginName:PLUGIN_NAME, entry:ENTRY, cssFile:CSS_FILE, runtimeFile:RUNTIME_FILE, marker:MARKER });
