/**
 * CALLORIA / FLOORSHIFT 3D v8.15.0 — Agent Desk mobile workflow.
 * Injects only into agent-desk.html. It does not change queue, ownership,
 * Supabase, CRM, case, disposition, permissions or work-item business logic.
 */
import fs from 'node:fs';
import path from 'node:path';

const PLUGIN_NAME = 'calloria-agent-desk-mobile-v8150';
const GATE_NAME = 'calloria-production-integration-gate-v8';
const SHARED_MOBILE_NAME = 'calloria-mobile-first-rebuild-v814';
const ASSESSMENT_MOBILE_NAME = 'calloria-assessment-mobile-v8144';
const CSS_FILE = 'calloria-agent-desk-mobile-v8150.css';
const RUNTIME_FILE = 'calloria-agent-desk-mobile-v8150.js';
const MARKER = 'data-calloria-agent-desk-mobile-v8150';

function uniqueIndex(plugins, name) {
  const found = [];
  plugins.forEach((plugin, index) => { if (plugin?.name === name) found.push(index); });
  if (found.length !== 1) {
    throw new Error(`[${PLUGIN_NAME}] Expected ${name} exactly once; found ${found.length}.`);
  }
  return found[0];
}

export function calloriaAgentDeskMobileV8150Plugin() {
  return {
    name: PLUGIN_NAME,
    enforce: 'post',
    configResolved(config) {
      const plugins = Array.isArray(config.plugins) ? config.plugins : [];
      const gate = uniqueIndex(plugins, GATE_NAME);
      const shared = uniqueIndex(plugins, SHARED_MOBILE_NAME);
      const assessment = uniqueIndex(plugins, ASSESSMENT_MOBILE_NAME);
      const own = uniqueIndex(plugins, PLUGIN_NAME);
      if (!(gate < shared && shared < assessment && assessment < own)) {
        throw new Error(`[${PLUGIN_NAME}] Required registration order: integration gate → shared mobile → assessment → Agent Desk.`);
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
      const publicDir = config.publicDir
        ? (path.isAbsolute(config.publicDir) ? config.publicDir : path.resolve(root, config.publicDir))
        : path.resolve(root, 'public');
      for (const asset of [CSS_FILE, RUNTIME_FILE]) {
        const assetPath = path.join(publicDir, asset);
        if (!fs.existsSync(assetPath) || !fs.statSync(assetPath).isFile()) {
          throw new Error(`[${PLUGIN_NAME}] Required mobile asset is missing: ${assetPath}.`);
        }
      }
      console.info(`[${PLUGIN_NAME}] Agent Desk mobile workflow ready for agent-desk.html.`);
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

export const CALLORIA_AGENT_DESK_MOBILE_V8150 = Object.freeze({
  version: '8.15.0',
  pluginName: PLUGIN_NAME,
  cssFile: CSS_FILE,
  runtimeFile: RUNTIME_FILE,
  marker: MARKER,
  targetEntry: 'agent-desk.html'
});
