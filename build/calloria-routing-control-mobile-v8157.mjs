/**
 * CALLORIA / FLOORSHIFT 3D v8.15.7 — Routing Control mobile workspace.
 * Page-scoped responsive enhancement. Supabase authentication, staff scope,
 * queue calculation, eligibility, priority, capacity, claim and server actions
 * remain in the original routing workbench / Edge Function.
 */
import fs from 'node:fs';
import path from 'node:path';

const PLUGIN_NAME = 'calloria-routing-control-mobile-v8157';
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
  PLUGIN_NAME
];
const ENTRY = 'routing-control.html';
const CSS_FILE = 'calloria-routing-control-mobile-v8157.css';
const RUNTIME_FILE = 'calloria-routing-control-mobile-v8157.js';
const MARKER = 'data-calloria-routing-control-mobile-v8157';
const REQUIRED_MARKUP = [
  'class="topbar"', 'class="brand"', '<nav>',
  'id="login-panel"', 'id="workspace"', 'id="staff-name"', 'id="staff-scope"',
  'class="metric-grid"', 'id="metric-queued"', 'id="metric-urgent"',
  'id="metric-high"', 'id="metric-oldest"', 'class="action-row"',
  'id="claim-next"', 'id="refresh"', 'id="action-status"',
  'class="main-grid"', 'id="department-queues"', 'id="my-assignments"',
  'class="rules-grid"'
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

export function calloriaRoutingControlMobileV8157Plugin() {
  return {
    name: PLUGIN_NAME,
    enforce: 'post',
    configResolved(config) {
      const plugins = Array.isArray(config.plugins) ? config.plugins : [];
      const indices = REQUIRED_ORDER.map(name => uniqueIndex(plugins, name));
      if (!indices.every((index, position) => position === 0 || indices[position - 1] < index)) {
        throw new Error(`[${PLUGIN_NAME}] Required order: production gate → shared mobile → assessment → Agent Desk → Case/CRM → Knowledge Operations → Workforce Control → Performance & Career → Routing Control.`);
      }
      if (config.base !== '/') {
        throw new Error(`[${PLUGIN_NAME}] Public-root asset URLs require Vite base '/'; received '${config.base}'.`);
      }
      const root = config.root || process.cwd();
      const input = config.build?.rollupOptions?.input || {};
      const entry = input.routingControl;
      if (typeof entry !== 'string' || path.basename(entry) !== ENTRY) {
        throw new Error(`[${PLUGIN_NAME}] The routingControl HTML build input must point to ${ENTRY}.`);
      }
      const absoluteEntry = resolveFile(root, entry);
      if (!fs.existsSync(absoluteEntry) || !fs.statSync(absoluteEntry).isFile()) {
        throw new Error(`[${PLUGIN_NAME}] Required HTML entry is missing: ${absoluteEntry}.`);
      }
      const html = fs.readFileSync(absoluteEntry, 'utf8');
      for (const marker of REQUIRED_MARKUP) {
        if (!html.includes(marker)) throw new Error(`[${PLUGIN_NAME}] ${ENTRY} is missing required markup: ${marker}.`);
      }
      const cssSource = path.resolve(root, 'styles/routing-control.css');
      const jsSource = path.resolve(root, 'js/routing-control-workbench.js');
      for (const source of [cssSource, jsSource]) {
        if (!fs.existsSync(source) || !fs.statSync(source).isFile()) {
          throw new Error(`[${PLUGIN_NAME}] Required existing source file is missing: ${source}.`);
        }
      }
      const workbench = fs.readFileSync(jsSource, 'utf8');
      for (const contract of [
        "api('queues')", "api('whoami')", "api('claim_next')",
        'function renderQueues()', 'function renderClaims()',
        "$('#claim-next').addEventListener('click'", "$('#refresh').addEventListener('click'"
      ]) {
        if (!workbench.includes(contract)) {
          throw new Error(`[${PLUGIN_NAME}] Existing Routing Control workflow no longer matches required source contract: ${contract}.`);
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
      console.info(`[${PLUGIN_NAME}] Routing Control mobile layer ready for ${ENTRY}.`);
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

export const CALLORIA_ROUTING_CONTROL_MOBILE_V8157 = Object.freeze({
  version: '8.15.7', pluginName: PLUGIN_NAME, entry: ENTRY,
  cssFile: CSS_FILE, runtimeFile: RUNTIME_FILE, marker: MARKER
});
