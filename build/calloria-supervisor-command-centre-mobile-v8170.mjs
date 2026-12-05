/**
 * CALLORIA / FLOORSHIFT 3D v8.17.0 — Supervisor Desk + Promise Control mobile layout.
 * Presentation-only. Queue simulation, intake controls, case ownership, promise
 * calculations, escalations, reviews and audit events remain in js/main.js and
 * their existing engines.
 */
import fs from 'node:fs';
import path from 'node:path';

const PLUGIN_NAME = 'calloria-supervisor-command-centre-mobile-v8170';
const REQUIRED_AFTER = 'calloria-organization-admin-mobile-v8168';
const ENTRY_KEY = 'main';
const ENTRY_FILE = 'index.html';
const CSS_FILE = 'calloria-supervisor-command-centre-mobile-v8170.css';
const MARKER = 'data-calloria-supervisor-command-centre-mobile-v8170';

const HTML_CONTRACTS = [
  'id="viewRoot"',
  'data-view="supervisor"',
  'data-view="promiseControl"'
];
const MAIN_FUNCTION_CONTRACTS = [
  'function renderSupervisor()',
  'function renderPromiseControl()'
];
const MAIN_CLASS_CONTRACTS = [
  'supervisor-control-panel', 'supervisor-control-grid', 'supervisor-control-status',
  'supervisor-mode-wrap', 'supervisor-mode-list', 'supervisor-mode-button',
  'supervisor-control-reason', 'supervisor-intake-metrics', 'supervisor-triage-row',
  'supervisor-contact-copy', 'supervisor-reason', 'supervisor-escalation-desk',
  'supervisor-escalation-metrics', 'supervisor-escalation-card',
  'supervisor-escalation-resolution', 'supervisor-escalation-reassign',
  'supervisor-handover-panel', 'supervisor-handover-metrics',
  'supervisor-handover-compose', 'supervisor-handover-card',
  'supervisor-handover-action', 'supervisor-handover-history',
  'promise-control-metrics', 'promise-control-panel', 'promise-control-table',
  'promise-risk-row', 'promise-row-actions', 'promise-escalation-card',
  'promise-escalation-head'
];
const MAIN_ACTION_CONTRACTS = [
  'supervisor-toggle-intake', 'supervisor-intake-mode', 'data-supervisor-triage',
  'data-supervisor-escalation-resolve', 'data-supervisor-handover-create',
  'raise-promise-escalation', 'data-commitment-id'
];
const BASE_STYLE_CLASS_CONTRACTS = [
  'supervisor-control-grid', 'supervisor-intake-metrics', 'supervisor-triage-row',
  'supervisor-escalation-metrics', 'supervisor-escalation-card',
  'supervisor-handover-metrics', 'supervisor-handover-compose',
  'supervisor-handover-card', 'promise-control-table', 'promise-risk-row',
  'promise-row-actions', 'promise-escalation-card'
];

function uniqueIndex(plugins, name) {
  const matches = [];
  plugins.forEach((plugin, index) => { if (plugin?.name === name) matches.push(index); });
  if (matches.length !== 1) throw new Error(`[${PLUGIN_NAME}] Expected ${name} exactly once; found ${matches.length}.`);
  return matches[0];
}
function resolveFile(root, value) { return path.isAbsolute(value) ? value : path.resolve(root, value); }
function requireFile(file, label) {
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) {
    throw new Error(`[${PLUGIN_NAME}] Required ${label} is missing: ${file}.`);
  }
  return fs.readFileSync(file, 'utf8');
}
function requireContracts(source, contracts, label) {
  for (const contract of contracts) {
    if (!source.includes(contract)) throw new Error(`[${PLUGIN_NAME}] ${label} no longer satisfies contract: ${contract}.`);
  }
}

/**
 * Pull class tokens from static HTML/template-literal attributes. This accepts
 * class="grid two supervisor-control-grid" and removes ${...} expressions
 * before tokenisation, avoiding the exact-attribute false positive fixed in
 * v8.16.9.
 */
export function extractStaticClassTokens(source) {
  const tokens = new Set();
  const pattern = /\bclass\s*=\s*(["'`])([\s\S]*?)\1/g;
  for (const match of source.matchAll(pattern)) {
    const staticValue = match[2].replace(/\$\{[\s\S]*?\}/g, ' ');
    for (const token of staticValue.split(/\s+/).filter(Boolean)) tokens.add(token);
  }
  return tokens;
}
function requireClassTokens(source, contracts, label) {
  const available = extractStaticClassTokens(source);
  for (const token of contracts) {
    if (!available.has(token)) throw new Error(`[${PLUGIN_NAME}] ${label} no longer contains required class token: ${token}.`);
  }
}
function hasCssClassSelector(source, className) {
  const escaped = className.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`\\.${escaped}(?=[\\s.#:[,>+~{])`).test(source);
}
function requireCssClassSelectors(source, classes, label) {
  for (const className of classes) {
    if (!hasCssClassSelector(source, className)) {
      throw new Error(`[${PLUGIN_NAME}] ${label} no longer defines selector for .${className}.`);
    }
  }
}

export function calloriaSupervisorCommandCentreMobileV8170Plugin() {
  return {
    name: PLUGIN_NAME,
    enforce: 'post',
    configResolved(config) {
      const plugins = Array.isArray(config.plugins) ? config.plugins : [];
      const previousIndex = uniqueIndex(plugins, REQUIRED_AFTER);
      const currentIndex = uniqueIndex(plugins, PLUGIN_NAME);
      if (currentIndex <= previousIndex) throw new Error(`[${PLUGIN_NAME}] Must run after ${REQUIRED_AFTER}.`);
      if (config.base !== '/') throw new Error(`[${PLUGIN_NAME}] Public-root asset URLs require Vite base '/'.`);

      const root = config.root || process.cwd();
      const input = config.build?.rollupOptions?.input || {};
      if (typeof input[ENTRY_KEY] !== 'string' || path.basename(input[ENTRY_KEY]) !== ENTRY_FILE) {
        throw new Error(`[${PLUGIN_NAME}] ${ENTRY_KEY} must point to ${ENTRY_FILE}.`);
      }
      const html = requireFile(resolveFile(root, input[ENTRY_KEY]), ENTRY_FILE);
      requireContracts(html, HTML_CONTRACTS, ENTRY_FILE);
      const main = requireFile(resolveFile(root, 'js/main.js'), 'supervisor and promise-control renderers');
      requireContracts(main, MAIN_FUNCTION_CONTRACTS, 'js/main.js');
      requireClassTokens(main, MAIN_CLASS_CONTRACTS, 'js/main.js');
      requireContracts(main, MAIN_ACTION_CONTRACTS, 'js/main.js');
      const styles = requireFile(resolveFile(root, 'styles.css'), 'supervisor and promise-control base styles');
      requireCssClassSelectors(styles, BASE_STYLE_CLASS_CONTRACTS, 'styles.css');
      const publicDir = config.publicDir
        ? (path.isAbsolute(config.publicDir) ? config.publicDir : path.resolve(root, config.publicDir))
        : path.resolve(root, 'public');
      requireFile(path.join(publicDir, CSS_FILE), 'mobile stylesheet');

      console.info(`[${PLUGIN_NAME}] Supervisor intake, voice/digital triage, escalation ownership, shift handover and customer-promise portfolio contracts validated; operational engines remain authoritative.`);
    },
    transformIndexHtml: {
      order: 'post',
      handler(html, context = {}) {
        const filename = typeof context.filename === 'string' ? context.filename.replaceAll('\\', '/') : '';
        if (path.posix.basename(filename) !== ENTRY_FILE) return { html, tags: [] };
        if (html.includes(`${MARKER}="css"`)) return { html, tags: [] };
        return { html, tags: [{
          tag: 'link',
          attrs: { rel: 'stylesheet', href: `/${CSS_FILE}`, [MARKER]: 'css' },
          injectTo: 'head'
        }] };
      }
    }
  };
}

export const CALLORIA_SUPERVISOR_COMMAND_CENTRE_MOBILE_V8170 = Object.freeze({
  version: '8.17.0', pluginName: PLUGIN_NAME, requiredAfter: REQUIRED_AFTER,
  entry: ENTRY_FILE, cssFile: CSS_FILE, marker: MARKER
});
