/**
 * CALLORIA / FLOORSHIFT 3D v8.16.6 — Voice Operations mobile layer.
 * Presentation-only: authentication, permission checks, callback approvals,
 * idempotent outbound requests and provider API calls remain in the original workbench.
 */
import fs from 'node:fs';
import path from 'node:path';

const PLUGIN_NAME = 'calloria-voice-operations-mobile-v8166';
const REQUIRED_AFTER = 'calloria-asset-inspector-mobile-v8165';
const ENTRY_KEY = 'voiceConsole';
const ENTRY_FILE = 'voice-console.html';
const CSS_FILE = 'calloria-voice-operations-mobile-v8166.css';
const JS_FILE = 'calloria-voice-operations-mobile-v8166.js';
const MARKER = 'data-calloria-voice-operations-mobile-v8166';

const HTML_CONTRACTS = [
  'class="voice-shell"', 'class="topbar"', 'class="brand-lockup"',
  'class="top-links"', 'id="login-panel"', 'id="workspace"',
  'id="login-form"', 'id="callback-request-form"',
  'id="outbound-form"', 'id="callback-list"',
  'id="call-history"', 'id="refresh-voice"',
  'id="provider-state"', 'id="global-status"'
];

const WORKBENCH_CONTRACTS = [
  'async function api(action, payload = {})',
  "api('request_callback'",
  "api('start_outbound'",
  "api('decide_callback'",
  'function renderCallbacks()',
  'function renderCalls()',
  'async function refreshVoice()',
  'customerConfirmed: $(\'#callback-confirmed\').checked',
  'idempotencyKey: idempotency.value'
];

function uniqueIndex(plugins, name) {
  const indexes = [];
  plugins.forEach((plugin, index) => { if (plugin?.name === name) indexes.push(index); });
  if (indexes.length !== 1) throw new Error(`[${PLUGIN_NAME}] Expected ${name} exactly once; found ${indexes.length}.`);
  return indexes[0];
}
function resolveFile(root, value) { return path.isAbsolute(value) ? value : path.resolve(root, value); }

export function calloriaVoiceOperationsMobileV8166Plugin() {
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
      const htmlPath = resolveFile(root, input[ENTRY_KEY]);
      const publicDir = config.publicDir
        ? (path.isAbsolute(config.publicDir) ? config.publicDir : path.resolve(root, config.publicDir))
        : path.resolve(root, 'public');
      for (const file of [CSS_FILE, JS_FILE]) {
        const assetPath = path.join(publicDir, file);
        if (!fs.existsSync(assetPath) || !fs.statSync(assetPath).isFile()) {
          throw new Error(`[${PLUGIN_NAME}] Required asset is missing: ${assetPath}.`);
        }
      }
      if (!fs.existsSync(htmlPath) || !fs.statSync(htmlPath).isFile()) throw new Error(`[${PLUGIN_NAME}] Required page is missing: ${htmlPath}.`);
      const html = fs.readFileSync(htmlPath, 'utf8');
      for (const contract of HTML_CONTRACTS) if (!html.includes(contract)) throw new Error(`[${PLUGIN_NAME}] ${ENTRY_FILE} is missing required markup: ${contract}.`);

      const cssPath = resolveFile(root, 'styles/voice-console.css');
      const workbenchPath = resolveFile(root, 'js/voice-console-workbench.js');
      for (const sourcePath of [cssPath, workbenchPath]) {
        if (!fs.existsSync(sourcePath) || !fs.statSync(sourcePath).isFile()) throw new Error(`[${PLUGIN_NAME}] Required original source file is missing: ${sourcePath}.`);
      }
      const css = fs.readFileSync(cssPath, 'utf8');
      for (const contract of ['.top-links', '.metric-grid', '.content-grid', '.form-grid', '.record-card', '.table-wrap']) {
        if (!css.includes(contract)) throw new Error(`[${PLUGIN_NAME}] Existing Voice Operations stylesheet no longer contains ${contract}.`);
      }
      const workbench = fs.readFileSync(workbenchPath, 'utf8');
      for (const contract of WORKBENCH_CONTRACTS) if (!workbench.includes(contract)) throw new Error(`[${PLUGIN_NAME}] Existing voice workflow no longer satisfies contract: ${contract}.`);
      const authPattern = /(?:['"]Authorization['"]|Authorization)\s*:\s*`Bearer \$\{session\.access_token\}`/;
      if (!authPattern.test(workbench)) throw new Error(`[${PLUGIN_NAME}] Voice API must use the signed-in session Bearer token.`);

      console.info(`[${PLUGIN_NAME}] Voice Operations mobile layer validated; staff auth, callback approval, consent evidence, idempotency and provider actions remain in the existing workbench.`);
    },
    transformIndexHtml: {
      order: 'post',
      handler(html, context = {}) {
        const filename = typeof context.filename === 'string' ? context.filename.replaceAll('\\', '/') : '';
        if (path.posix.basename(filename) !== ENTRY_FILE) return { html, tags: [] };
        const tags = [];
        if (!html.includes(`${MARKER}="css"`)) tags.push({ tag: 'link', attrs: { rel: 'stylesheet', href: `/${CSS_FILE}`, [MARKER]: 'css' }, injectTo: 'head' });
        if (!html.includes(`${MARKER}="runtime"`)) tags.push({ tag: 'script', attrs: { type: 'module', src: `/${JS_FILE}`, [MARKER]: 'runtime' }, injectTo: 'body' });
        return { html, tags };
      }
    }
  };
}

export const CALLORIA_VOICE_OPERATIONS_MOBILE_V8166 = Object.freeze({
  version: '8.16.6', pluginName: PLUGIN_NAME, entry: ENTRY_FILE, cssFile: CSS_FILE, runtimeFile: JS_FILE, marker: MARKER
});
