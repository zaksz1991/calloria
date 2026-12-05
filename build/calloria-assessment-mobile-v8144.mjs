/**
 * CALLORIA / FLOORSHIFT 3D v8.14.4 — Recruitment assessment phone layout.
 * Injects one assessment-specific stylesheet into the simulator entry only.
 * Does not alter assessment logic, scoring, answers, state or career progression.
 */
import fs from 'node:fs';
import path from 'node:path';

const PLUGIN_NAME = 'calloria-assessment-mobile-v8144';
const MOBILE_PLUGIN_NAME = 'calloria-mobile-first-rebuild-v814';
const INTEGRATION_GATE_NAME = 'calloria-production-integration-gate-v8';
const CSS_FILE = 'calloria-assessment-mobile-v8144.css';
const CSS_URL = `/${CSS_FILE}`;
const MARKER = 'data-calloria-assessment-mobile-v8144';

function pluginIndex(plugins, expectedName) {
  const indexes = [];
  plugins.forEach((plugin, index) => {
    if (plugin?.name === expectedName) indexes.push(index);
  });
  if (indexes.length !== 1) {
    throw new Error(`[${PLUGIN_NAME}] Expected ${expectedName} exactly once; found ${indexes.length}.`);
  }
  return indexes[0];
}

export function calloriaAssessmentMobileV8144Plugin() {
  return {
    name: PLUGIN_NAME,
    enforce: 'post',
    configResolved(config) {
      const plugins = Array.isArray(config.plugins) ? config.plugins : [];
      const gateIndex = pluginIndex(plugins, INTEGRATION_GATE_NAME);
      const mobileIndex = pluginIndex(plugins, MOBILE_PLUGIN_NAME);
      const ownIndex = pluginIndex(plugins, PLUGIN_NAME);

      if (mobileIndex <= gateIndex || ownIndex <= mobileIndex) {
        throw new Error(`[${PLUGIN_NAME}] Registration order must be integration gate → shared mobile layer → assessment layer.`);
      }
      if (config.base !== '/') {
        throw new Error(`[${PLUGIN_NAME}] The assessment stylesheet expects Vite base '/'; received '${config.base}'.`);
      }

      const root = config.root || process.cwd();
      const mainEntry = config.build?.rollupOptions?.input?.main;
      if (typeof mainEntry !== 'string' || path.basename(mainEntry) !== 'index.html') {
        throw new Error(`[${PLUGIN_NAME}] The simulator main entry must remain index.html.`);
      }
      const absoluteEntry = path.isAbsolute(mainEntry) ? mainEntry : path.resolve(root, mainEntry);
      if (!fs.existsSync(absoluteEntry) || !fs.statSync(absoluteEntry).isFile()) {
        throw new Error(`[${PLUGIN_NAME}] Simulator entry is missing: ${absoluteEntry}.`);
      }

      const publicDir = config.publicDir
        ? (path.isAbsolute(config.publicDir) ? config.publicDir : path.resolve(root, config.publicDir))
        : path.resolve(root, 'public');
      const cssPath = path.join(publicDir, CSS_FILE);
      if (!fs.existsSync(cssPath) || !fs.statSync(cssPath).isFile()) {
        throw new Error(`[${PLUGIN_NAME}] Required stylesheet is missing: ${cssPath}.`);
      }

      console.info(`[${PLUGIN_NAME}] Recruitment assessment mobile stylesheet ready for index.html.`);
    },
    transformIndexHtml: {
      order: 'post',
      handler(html, context = {}) {
        const filename = typeof context.filename === 'string'
          ? context.filename.replaceAll('\\', '/')
          : '';
        if (filename && path.posix.basename(filename) !== 'index.html') {
          return { html, tags: [] };
        }
        if (html.includes(`${MARKER}="css"`)) return { html, tags: [] };
        return {
          html,
          tags: [{
            tag: 'link',
            attrs: {
              rel: 'stylesheet',
              href: CSS_URL,
              [MARKER]: 'css'
            },
            injectTo: 'head'
          }]
        };
      }
    }
  };
}

export const CALLORIA_ASSESSMENT_MOBILE_V8144 = Object.freeze({
  version: '8.14.4',
  pluginName: PLUGIN_NAME,
  cssFile: CSS_FILE,
  cssUrl: CSS_URL,
  marker: MARKER,
  targetEntry: 'index.html'
});
