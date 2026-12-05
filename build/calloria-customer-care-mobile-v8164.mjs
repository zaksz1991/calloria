/**
 * CALLORIA / FLOORSHIFT 3D v8.16.4 — Public Customer Care mobile experience.
 * Responsive presentation only: the existing customer-care workbench continues
 * to own enquiry inference, redaction, trusted links, case validation, consent,
 * private status lookup, Supabase calls and one-time access-code display.
 */
import fs from 'node:fs';
import path from 'node:path';

const PLUGIN_NAME = 'calloria-customer-care-mobile-v8164';
const REQUIRED_AFTER = 'calloria-operations-intelligence-mobile-v8162';
const ENTRY_KEY = 'customerCare';
const ENTRY_FILE = 'customer-care.html';
const CSS_FILE = 'calloria-customer-care-mobile-v8164.css';
const JS_FILE = 'calloria-customer-care-mobile-v8164.js';
const MARKER = 'data-calloria-customer-care-mobile-v8164';

const HTML_CONTRACTS = [
  'class="care-shell"',
  'class="care-header"',
  'class="care-brand"',
  'class="header-meta"',
  'class="care-layout"',
  'class="portfolio-panel"',
  'class="assistant-panel"',
  'class="topic-grid"',
  'id="conversation"',
  'id="care-status"',
  'class="case-tools"',
  'id="case-open-button"',
  'id="case-track-toggle"',
  'id="case-lookup-panel"',
  'id="case-lookup-form"',
  'id="case-dialog"',
  'id="case-create-form"',
  'id="case-consent"',
  'id="question-form"',
  'id="question"',
  'id="send-button"'
];

const WORKBENCH_CONTRACTS = [
  'askCustomerCare(supabase, { message, visitorId })',
  'redactCustomerMessage(message)',
  'validateCasePayload(',
  "supabase.functions.invoke('calloria-case-desk'",
  "supabase.functions.invoke('calloria-case-desk', { body: { action: 'lookup'",
  "if (caseDialog.showModal) caseDialog.showModal()",
  'caseCreatedResult.hidden = false',
  "caseContactInput.required = visible",
  "event.currentTarget.setAttribute('aria-expanded', String(opening))"
];

function uniqueIndex(plugins, name) {
  const indexes = [];
  plugins.forEach((plugin, index) => {
    if (plugin?.name === name) indexes.push(index);
  });
  if (indexes.length !== 1) {
    throw new Error(`[${PLUGIN_NAME}] Expected ${name} exactly once; found ${indexes.length}.`);
  }
  return indexes[0];
}

function resolveFile(root, value) {
  return path.isAbsolute(value) ? value : path.resolve(root, value);
}

export function calloriaCustomerCareMobileV8164Plugin() {
  return {
    name: PLUGIN_NAME,
    enforce: 'post',
    configResolved(config) {
      const plugins = Array.isArray(config.plugins) ? config.plugins : [];
      const previousIndex = uniqueIndex(plugins, REQUIRED_AFTER);
      const currentIndex = uniqueIndex(plugins, PLUGIN_NAME);
      if (currentIndex <= previousIndex) {
        throw new Error(`[${PLUGIN_NAME}] Must run after ${REQUIRED_AFTER}.`);
      }
      if (config.base !== '/') {
        throw new Error(`[${PLUGIN_NAME}] Public-root asset URLs require Vite base '/'.`);
      }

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
      if (!fs.existsSync(htmlPath) || !fs.statSync(htmlPath).isFile()) {
        throw new Error(`[${PLUGIN_NAME}] Required page is missing: ${htmlPath}.`);
      }
      const html = fs.readFileSync(htmlPath, 'utf8');
      for (const contract of HTML_CONTRACTS) {
        if (!html.includes(contract)) {
          throw new Error(`[${PLUGIN_NAME}] ${ENTRY_FILE} is missing required markup: ${contract}.`);
        }
      }

      const cssPath = resolveFile(root, 'styles/customer-care.css');
      const workbenchPath = resolveFile(root, 'js/customer-care-workbench.js');
      const enginePath = resolveFile(root, 'js/customer-care-engine.js');
      const caseEnginePath = resolveFile(root, 'js/case-desk-engine.js');
      for (const sourcePath of [cssPath, workbenchPath, enginePath, caseEnginePath]) {
        if (!fs.existsSync(sourcePath) || !fs.statSync(sourcePath).isFile()) {
          throw new Error(`[${PLUGIN_NAME}] Required original source file is missing: ${sourcePath}.`);
        }
      }

      const css = fs.readFileSync(cssPath, 'utf8');
      for (const contract of ['.assistant-panel', '.portfolio-panel', '.conversation', '.composer', '.case-dialog', '.case-form-footer']) {
        if (!css.includes(contract)) {
          throw new Error(`[${PLUGIN_NAME}] Existing customer-care stylesheet no longer contains ${contract}.`);
        }
      }
      const workbench = fs.readFileSync(workbenchPath, 'utf8');
      for (const contract of WORKBENCH_CONTRACTS) {
        if (!workbench.includes(contract)) {
          throw new Error(`[${PLUGIN_NAME}] Existing Customer Care workflow no longer satisfies contract: ${contract}.`);
        }
      }
      const engine = fs.readFileSync(enginePath, 'utf8');
      for (const contract of ['export async function askCustomerCare', 'export function redactCustomerMessage', 'CALLORIA_PLATFORMS']) {
        if (!engine.includes(contract)) {
          throw new Error(`[${PLUGIN_NAME}] Existing customer-care engine no longer satisfies contract: ${contract}.`);
        }
      }
      const caseEngine = fs.readFileSync(caseEnginePath, 'utf8');
      for (const contract of ['export function validateCasePayload', 'export function validateCaseLookup', 'export function validateCaseStatus']) {
        if (!caseEngine.includes(contract)) {
          throw new Error(`[${PLUGIN_NAME}] Existing case engine no longer satisfies contract: ${contract}.`);
        }
      }
      console.info(`[${PLUGIN_NAME}] Public Customer Care enquiry, redaction, consent and private case workflows validated.`);
    },
    transformIndexHtml: {
      order: 'post',
      handler(html, context = {}) {
        const filename = typeof context.filename === 'string'
          ? context.filename.replaceAll('\\', '/')
          : '';
        if (path.posix.basename(filename) !== ENTRY_FILE) return { html, tags: [] };
        const tags = [];
        if (!html.includes(`${MARKER}="css"`)) {
          tags.push({ tag: 'link', attrs: { rel: 'stylesheet', href: `/${CSS_FILE}`, [MARKER]: 'css' }, injectTo: 'head' });
        }
        if (!html.includes(`${MARKER}="runtime"`)) {
          tags.push({ tag: 'script', attrs: { type: 'module', src: `/${JS_FILE}`, [MARKER]: 'runtime' }, injectTo: 'body' });
        }
        return { html, tags };
      }
    }
  };
}

export const CALLORIA_CUSTOMER_CARE_MOBILE_V8164 = Object.freeze({
  version: '8.16.4',
  pluginName: PLUGIN_NAME,
  entry: ENTRY_FILE,
  cssFile: CSS_FILE,
  runtimeFile: JS_FILE,
  marker: MARKER
});
