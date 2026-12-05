/**
 * CALLORIA / FLOORSHIFT 3D v8.15.5 — Workforce Control mobile workspace.
 * Page-scoped layout enhancement. Supabase authentication, staff permissions,
 * clock-in/out, activity logging, shift planning, briefing and roster APIs
 * remain in the existing workforce workbench.
 */
import fs from 'node:fs';
import path from 'node:path';

const PLUGIN_NAME = 'calloria-workforce-control-mobile-v8155';
const REQUIRED_ORDER = [
  'calloria-production-integration-gate-v8',
  'calloria-mobile-first-rebuild-v814',
  'calloria-assessment-mobile-v8144',
  'calloria-agent-desk-mobile-v8150',
  'calloria-agent-desk-mobile-v8151',
  'calloria-case-crm-mobile-v8152',
  'calloria-knowledge-operations-mobile-v8154',
  PLUGIN_NAME
];
const ENTRY = 'workforce.html';
const CSS_FILE = 'calloria-workforce-control-mobile-v8155.css';
const RUNTIME_FILE = 'calloria-workforce-control-mobile-v8155.js';
const MARKER = 'data-calloria-workforce-control-mobile-v8155';
const REQUIRED_MARKUP = [
  'class="wfm-topbar"',
  'nav class="wfm-nav" aria-label="Staff tools"',
  'class="wfm-metrics"',
  'class="wfm-grid"',
  'class="activity-buttons"',
  'id="wfm-team-panel"',
  'id="wfm-team-rows"',
  'id="wfm-shift-dialog"'
];

function uniqueIndex(plugins, name) {
  const indices = [];
  plugins.forEach((plugin, index) => { if (plugin?.name === name) indices.push(index); });
  if (indices.length !== 1) {
    throw new Error(`[${PLUGIN_NAME}] Expected ${name} exactly once; found ${indices.length}.`);
  }
  return indices[0];
}
function resolveFile(root, value) {
  return path.isAbsolute(value) ? value : path.resolve(root, value);
}

export function calloriaWorkforceControlMobileV8155Plugin() {
  return {
    name: PLUGIN_NAME,
    enforce: 'post',
    configResolved(config) {
      const plugins = Array.isArray(config.plugins) ? config.plugins : [];
      const indices = REQUIRED_ORDER.map(name => uniqueIndex(plugins, name));
      if (!indices.every((index, position) => position === 0 || indices[position - 1] < index)) {
        throw new Error(`[${PLUGIN_NAME}] Required order: production gate → shared mobile → assessment → Agent Desk → Case/CRM → Knowledge Operations → Workforce Control.`);
      }
      if (config.base !== '/') {
        throw new Error(`[${PLUGIN_NAME}] Public-root asset URLs require Vite base '/'; received '${config.base}'.`);
      }
      const root = config.root || process.cwd();
      const input = config.build?.rollupOptions?.input || {};
      const entry = input.workforce;
      if (typeof entry !== 'string' || path.basename(entry) !== ENTRY) {
        throw new Error(`[${PLUGIN_NAME}] The workforce HTML build input must point to ${ENTRY}.`);
      }
      const absoluteEntry = resolveFile(root, entry);
      if (!fs.existsSync(absoluteEntry) || !fs.statSync(absoluteEntry).isFile()) {
        throw new Error(`[${PLUGIN_NAME}] Required HTML entry is missing: ${absoluteEntry}.`);
      }
      const html = fs.readFileSync(absoluteEntry, 'utf8');
      for (const marker of REQUIRED_MARKUP) {
        if (!html.includes(marker)) throw new Error(`[${PLUGIN_NAME}] ${ENTRY} is missing required markup: ${marker}.`);
      }
      const cssSource = path.resolve(root, 'styles/workforce.css');
      const jsSource = path.resolve(root, 'js/wfm-workbench.js');
      for (const source of [cssSource, jsSource]) {
        if (!fs.existsSync(source) || !fs.statSync(source).isFile()) {
          throw new Error(`[${PLUGIN_NAME}] Required existing source file is missing: ${source}.`);
        }
      }
      const workbench = fs.readFileSync(jsSource, 'utf8');
      for (const contract of ['function renderTeam()', 'values.forEach((value, index)', 'body.append(row)', "api('clock_in'", "api('clock_out'", "api('change_activity'"]) {
        if (!workbench.includes(contract)) {
          throw new Error(`[${PLUGIN_NAME}] Existing Workforce workbench no longer matches required data contract: ${contract}.`);
        }
      }
      const publicDir = config.publicDir
        ? (path.isAbsolute(config.publicDir) ? config.publicDir : path.resolve(root, config.publicDir))
        : path.resolve(root, 'public');
      for (const asset of [CSS_FILE, RUNTIME_FILE]) {
        const assetPath = path.join(publicDir, asset);
        if (!fs.existsSync(assetPath) || !fs.statSync(assetPath).isFile()) {
          throw new Error(`[${PLUGIN_NAME}] Required mobile asset is missing: ${assetPath}.`);
        }
      }
      console.info(`[${PLUGIN_NAME}] Workforce Control mobile layer ready for ${ENTRY}.`);
    },
    transformIndexHtml: {
      order: 'post',
      handler(html, context = {}) {
        const filename = typeof context.filename === 'string'
          ? context.filename.replaceAll('\\', '/') : '';
        if (path.posix.basename(filename) !== ENTRY) return { html, tags: [] };
        const tags = [];
        if (!html.includes(`${MARKER}="css"`)) {
          tags.push({ tag: 'link', attrs: { rel: 'stylesheet', href: `/${CSS_FILE}`, [MARKER]: 'css' }, injectTo: 'head' });
        }
        if (!html.includes(`${MARKER}="runtime"`)) {
          tags.push({ tag: 'script', attrs: { type: 'module', src: `/${RUNTIME_FILE}`, [MARKER]: 'runtime' }, injectTo: 'body' });
        }
        return { html, tags };
      }
    }
  };
}

export const CALLORIA_WORKFORCE_CONTROL_MOBILE_V8155 = Object.freeze({
  version: '8.15.5', pluginName: PLUGIN_NAME, entry: ENTRY,
  cssFile: CSS_FILE, runtimeFile: RUNTIME_FILE, marker: MARKER
});
