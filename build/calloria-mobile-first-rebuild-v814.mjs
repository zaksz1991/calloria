/**
 * CALLORIA / FLOORSHIFT 3D v8.14.2
 * Activates the shared mobile-first layer across every configured Vite HTML page.
 * The v8.14 assets existed in the repository but were not registered in vite.config.js.
 */
import fs from 'node:fs';
import path from 'node:path';

const CSS_FILE = 'calloria-mobile-first-v814.css';
const RUNTIME_FILE = 'calloria-mobile-first-v814.js';
const CSS_PATH = `/${CSS_FILE}`;
const RUNTIME_PATH = `/${RUNTIME_FILE}`;
const MARKER = 'data-calloria-mobile-first-v814';
const EXPECTED_HTML_ENTRIES = 20;
const PLUGIN_NAME = 'calloria-mobile-first-rebuild-v814';
const GATE_NAME = 'calloria-production-integration-gate-v8';

function htmlInputs(input) {
  const values = Array.isArray(input)
    ? input
    : (input && typeof input === 'object' ? Object.values(input) : [input]);
  return values.filter((value) => typeof value === 'string' && /\.html?$/i.test(value));
}

export function calloriaMobileFirstRebuildPluginV814() {
  return {
    name: PLUGIN_NAME,
    enforce: 'post',
    configResolved(config) {
      const plugins = Array.isArray(config.plugins) ? config.plugins : [];
      const ownIndexes = [];
      const gateIndexes = [];
      plugins.forEach((plugin, index) => {
        if (plugin?.name === PLUGIN_NAME) ownIndexes.push(index);
        if (plugin?.name === GATE_NAME) gateIndexes.push(index);
      });
      if (ownIndexes.length !== 1) {
        throw new Error(`[${PLUGIN_NAME}] Expected exactly one registered mobile plugin; found ${ownIndexes.length}.`);
      }
      if (gateIndexes.length !== 1 || ownIndexes[0] <= gateIndexes[0]) {
        throw new Error(`[${PLUGIN_NAME}] Must be registered exactly once after the production integration gate.`);
      }

      const entries = htmlInputs(config.build?.rollupOptions?.input);
      if (entries.length !== EXPECTED_HTML_ENTRIES) {
        throw new Error(`[${PLUGIN_NAME}] Expected ${EXPECTED_HTML_ENTRIES} HTML entries; found ${entries.length}.`);
      }
      const missing = entries.filter((entry) => {
        const absolute = path.isAbsolute(entry) ? entry : path.resolve(config.root || process.cwd(), entry);
        return !fs.existsSync(absolute) || !fs.statSync(absolute).isFile();
      });
      if (missing.length) {
        throw new Error(`[${PLUGIN_NAME}] Missing HTML entry file(s): ${missing.join(', ')}.`);
      }

      const publicDir = config.publicDir || path.resolve(config.root || process.cwd(), 'public');
      for (const asset of [CSS_FILE, RUNTIME_FILE]) {
        const assetPath = path.join(publicDir, asset);
        if (!fs.existsSync(assetPath) || !fs.statSync(assetPath).isFile()) {
          throw new Error(`[${PLUGIN_NAME}] Required mobile asset is missing: ${assetPath}.`);
        }
      }
      if (config.base !== '/') {
        throw new Error(`[${PLUGIN_NAME}] Public-root asset URLs require Vite base '/'; received '${config.base}'.`);
      }
      console.info(`[${PLUGIN_NAME}] Mobile CSS/runtime activated for ${entries.length} HTML entries.`);
    },
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        const tags = [];
        if (!html.includes(`${MARKER}="css"`)) {
          tags.push({
            tag: 'link',
            attrs: { rel: 'stylesheet', href: CSS_PATH, [MARKER]: 'css' },
            injectTo: 'head'
          });
        }
        if (!html.includes(`${MARKER}="runtime"`)) {
          tags.push({
            tag: 'script',
            attrs: { type: 'module', src: RUNTIME_PATH, [MARKER]: 'runtime' },
            injectTo: 'body'
          });
        }
        return { html, tags };
      }
    }
  };
}

export const CALLORIA_MOBILE_FIRST_V8141 = Object.freeze({
  version: '8.14.2',
  pluginName: PLUGIN_NAME,
  cssPath: CSS_PATH,
  runtimePath: RUNTIME_PATH,
  expectedHtmlEntries: EXPECTED_HTML_ENTRIES
});
