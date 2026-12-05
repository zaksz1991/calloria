/**
 * CALLORIA / FLOORSHIFT 3D v8.15.2 — Case Desk + Customer 360 mobile workflow.
 * Adds page-scoped CSS/runtime only. Does not alter authentication, API calls,
 * permissions, customer consent, case updates, or CRM business logic.
 */
import fs from 'node:fs';
import path from 'node:path';

const PLUGIN_NAME = 'calloria-case-crm-mobile-v8152';
const REQUIRED_ORDER = [
  'calloria-production-integration-gate-v8',
  'calloria-mobile-first-rebuild-v814',
  'calloria-assessment-mobile-v8144',
  'calloria-agent-desk-mobile-v8150',
  'calloria-agent-desk-mobile-v8151',
  PLUGIN_NAME
];
const CSS_FILE = 'calloria-case-crm-mobile-v8152.css';
const RUNTIME_FILE = 'calloria-case-crm-mobile-v8152.js';
const MARKER = 'data-calloria-case-crm-mobile-v8152';
const TARGETS = Object.freeze({
  'case-desk.html': {
    inputKey: 'caseDesk',
    markup: ['class="desk-header"', 'class="desk-brand"', 'id="case-list"', 'id="case-detail-panel"'],
    // The case editor is created only after a case is selected; it is not in the HTML shell.
    renderedMarkup: ["'case-editor'"],
    stylesheet: 'styles/case-desk.css',
    script: 'js/case-desk-workbench.js'
  },
  'customer-360.html': {
    inputKey: 'customer360',
    markup: ['class="crm-header"', 'class="brand"', 'id="search-results"', 'id="profile-content"', 'class="modal-form"'],
    stylesheet: 'styles/customer-360.css',
    script: 'js/customer-360-workbench.js'
  }
});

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

function resolveFile(root, value) {
  return path.isAbsolute(value) ? value : path.resolve(root, value);
}

export function calloriaCaseCrmMobileV8152Plugin() {
  return {
    name: PLUGIN_NAME,
    enforce: 'post',
    configResolved(config) {
      const plugins = Array.isArray(config.plugins) ? config.plugins : [];
      const indices = REQUIRED_ORDER.map(name => uniqueIndex(plugins, name));
      if (!indices.every((index, position) => position === 0 || indices[position - 1] < index)) {
        throw new Error(`[${PLUGIN_NAME}] Required registration order: production gate → shared mobile → assessment → Agent Desk 8.15.0 → Agent Desk 8.15.1 → Case/CRM 8.15.2.`);
      }
      if (config.base !== '/') {
        throw new Error(`[${PLUGIN_NAME}] Public-root asset URLs require Vite base '/'; received '${config.base}'.`);
      }

      const root = config.root || process.cwd();
      const input = config.build?.rollupOptions?.input || {};
      for (const [filename, target] of Object.entries(TARGETS)) {
        const entry = input[target.inputKey];
        if (typeof entry !== 'string' || path.basename(entry) !== filename) {
          throw new Error(`[${PLUGIN_NAME}] The ${target.inputKey} HTML build input must point to ${filename}.`);
        }
        const absoluteEntry = resolveFile(root, entry);
        if (!fs.existsSync(absoluteEntry) || !fs.statSync(absoluteEntry).isFile()) {
          throw new Error(`[${PLUGIN_NAME}] Required HTML entry is missing: ${absoluteEntry}.`);
        }
        const html = fs.readFileSync(absoluteEntry, 'utf8');
        for (const marker of target.markup) {
          if (!html.includes(marker)) throw new Error(`[${PLUGIN_NAME}] ${filename} is missing required markup: ${marker}.`);
        }
        for (const source of [target.stylesheet, target.script]) {
          const sourcePath = path.resolve(root, source);
          if (!fs.existsSync(sourcePath) || !fs.statSync(sourcePath).isFile()) {
            throw new Error(`[${PLUGIN_NAME}] Required existing source file is missing: ${sourcePath}.`);
          }
        }
        // Validate dynamically rendered structures against their renderer source,
        // not the static HTML shell. Case Desk builds .case-editor inside drawDetail().
        if (Array.isArray(target.renderedMarkup) && target.renderedMarkup.length) {
          const scriptPath = path.resolve(root, target.script);
          const script = fs.readFileSync(scriptPath, 'utf8');
          for (const marker of target.renderedMarkup) {
            if (!script.includes(marker)) {
              throw new Error(`[${PLUGIN_NAME}] ${target.script} is missing required dynamically rendered markup marker: ${marker}.`);
            }
          }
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
      console.info(`[${PLUGIN_NAME}] Case Desk and Customer 360 mobile layer ready (v8.15.3 build-gate correction).`);
    },
    transformIndexHtml: {
      order: 'post',
      handler(html, context = {}) {
        const filename = typeof context.filename === 'string'
          ? context.filename.replaceAll('\\', '/')
          : '';
        const basename = path.posix.basename(filename);
        if (!Object.hasOwn(TARGETS, basename)) return { html, tags: [] };
        const pageMarker = basename === 'case-desk.html' ? 'case-desk' : 'customer-360';
        const markerValue = `${pageMarker}`;
        const tags = [];
        if (!html.includes(`${MARKER}="css"`)) {
          tags.push({ tag: 'link', attrs: { rel: 'stylesheet', href: `/${CSS_FILE}`, [MARKER]: 'css', 'data-calloria-mobile-page': markerValue }, injectTo: 'head' });
        }
        if (!html.includes(`${MARKER}="runtime"`)) {
          tags.push({ tag: 'script', attrs: { type: 'module', src: `/${RUNTIME_FILE}`, [MARKER]: 'runtime', 'data-calloria-mobile-page': markerValue }, injectTo: 'body' });
        }
        return { html, tags };
      }
    }
  };
}

export const CALLORIA_CASE_CRM_MOBILE_V8152 = Object.freeze({
  version: '8.15.3',
  pluginName: PLUGIN_NAME,
  cssFile: CSS_FILE,
  runtimeFile: RUNTIME_FILE,
  marker: MARKER,
  targetEntries: Object.freeze(['case-desk.html', 'customer-360.html'])
});
