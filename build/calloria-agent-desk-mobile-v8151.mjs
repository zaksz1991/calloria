/**
 * CALLORIA / FLOORSHIFT 3D v8.15.1 — Agent Desk mobile navigation and composer.
 * Adds a compact accessible navigation toggle and phone-first manual work-item
 * dialog styling. It does not change authentication, permissions, Supabase,
 * CRM, case references, validation, or work-item business logic.
 */
import fs from 'node:fs';
import path from 'node:path';

const PLUGIN_NAME = 'calloria-agent-desk-mobile-v8151';
const REQUIRED_ORDER = [
  'calloria-production-integration-gate-v8',
  'calloria-mobile-first-rebuild-v814',
  'calloria-assessment-mobile-v8144',
  'calloria-agent-desk-mobile-v8150',
  PLUGIN_NAME
];
const CSS_FILE = 'calloria-agent-desk-mobile-v8151.css';
const RUNTIME_FILE = 'calloria-agent-desk-mobile-v8151.js';
const MARKER = 'data-calloria-agent-desk-mobile-v8151';

function uniqueIndex(plugins, name) {
  const matches = [];
  plugins.forEach((plugin, index) => {
    if (plugin?.name === name) matches.push(index);
  });
  if (matches.length !== 1) {
    throw new Error(`[${PLUGIN_NAME}] Expected ${name} exactly once; found ${matches.length}.`);
  }
  return matches[0];
}

export function calloriaAgentDeskMobileV8151Plugin() {
  return {
    name: PLUGIN_NAME,
    enforce: 'post',
    configResolved(config) {
      const plugins = Array.isArray(config.plugins) ? config.plugins : [];
      const indices = REQUIRED_ORDER.map(name => uniqueIndex(plugins, name));
      if (!indices.every((index, position) => position === 0 || indices[position - 1] < index)) {
        throw new Error(`[${PLUGIN_NAME}] Required registration order: integration gate → shared mobile → assessment → Agent Desk v8.15.0 → Agent Desk v8.15.1.`);
      }
      if (config.base !== '/') {
        throw new Error(`[${PLUGIN_NAME}] Public-root asset URLs require Vite base '/'; received '${config.base}'.`);
      }
      const root = config.root || process.cwd();
      const input = config.build?.rollupOptions?.input || {};
      const entry = input.agentDesk;
      if (typeof entry !== 'string' || path.basename(entry) !== 'agent-desk.html') {
        throw new Error(`[${PLUGIN_NAME}] The agentDesk HTML build input must point to agent-desk.html.`);
      }
      const absoluteEntry = path.isAbsolute(entry) ? entry : path.resolve(root, entry);
      if (!fs.existsSync(absoluteEntry) || !fs.statSync(absoluteEntry).isFile()) {
        throw new Error(`[${PLUGIN_NAME}] Agent Desk entry is missing: ${absoluteEntry}.`);
      }
      const html = fs.readFileSync(absoluteEntry, 'utf8');
      for (const marker of ['class="topnav"', 'id="new-item-dialog"', 'id="new-item-form"']) {
        if (!html.includes(marker)) throw new Error(`[${PLUGIN_NAME}] Agent Desk entry is missing required markup: ${marker}.`);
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
      console.info(`[${PLUGIN_NAME}] Agent Desk navigation and composer mobile layer ready.`);
    },
    transformIndexHtml: {
      order: 'post',
      handler(html, context = {}) {
        const filename = typeof context.filename === 'string'
          ? context.filename.replaceAll('\\', '/')
          : '';
        if (!filename || path.posix.basename(filename) !== 'agent-desk.html') return { html, tags: [] };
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

export const CALLORIA_AGENT_DESK_MOBILE_V8151 = Object.freeze({
  version: '8.15.1',
  pluginName: PLUGIN_NAME,
  cssFile: CSS_FILE,
  runtimeFile: RUNTIME_FILE,
  marker: MARKER,
  targetEntry: 'agent-desk.html'
});
