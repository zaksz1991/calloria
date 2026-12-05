/**
 * CALLORIA / FLOORSHIFT 3D v8.16.5 — GLB Asset Inspector mobile workflow.
 * Presentation-only enhancement: the existing Three.js viewer, GLB loader,
 * scanning, report generation and explicit workplace approval remain authoritative.
 */
import fs from 'node:fs';
import path from 'node:path';

const PLUGIN_NAME = 'calloria-asset-inspector-mobile-v8165';
const REQUIRED_AFTER = 'calloria-customer-care-mobile-v8164';
const ENTRY_KEY = 'assetInspector';
const ENTRY_FILE = 'asset-inspector.html';
const CSS_FILE = 'calloria-asset-inspector-mobile-v8165.css';
const JS_FILE = 'calloria-asset-inspector-mobile-v8165.js';
const MARKER = 'data-calloria-asset-inspector-mobile-v8165';

const HTML_CONTRACTS = [
  'class="topbar"', 'class="page-shell"', 'class="intro-row"',
  'id="scanAllButton"', 'id="downloadReportButton"',
  'class="summary-grid"', 'class="scan-status"',
  'class="workspace"', 'class="asset-sidebar panel"',
  'id="assetSearch"', 'id="categoryFilters"', 'id="assetList"',
  'class="detail-column"', 'class="preview-panel panel"',
  'id="previewHost"', 'id="animationSelect"',
  'id="playAnimationButton"', 'id="resetCameraButton"',
  'id="approveModelButton"', 'class="metrics-grid"',
  'id="reportDetails"', 'id="warningList"'
];

const WORKBENCH_CONTRACTS = [
  'function createViewer()',
  'function resizeViewer()',
  'function renderAssetList()',
  'async function selectAsset(id)',
  'async function runFullScan()',
  'function downloadReport()',
  'function canApproveForWorkplace(report)',
  'renderer.setAnimationLoop',
  'new OrbitControls(camera, renderer.domElement)',
  'disposeGLTFResources(loaded.gltf)',
  'state.approvedAssetIds',
  'GLB_ASSET_REGISTRY'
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

export function calloriaAssetInspectorMobileV8165Plugin() {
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

      const cssPath = resolveFile(root, 'styles/glb-asset-inspector.css');
      const workbenchPath = resolveFile(root, 'js/glb-asset-inspector.js');
      const loaderPath = resolveFile(root, 'js/glb-asset-loader.js');
      const registryPath = resolveFile(root, 'js/glb-asset-registry.js');
      for (const sourcePath of [cssPath, workbenchPath, loaderPath, registryPath]) {
        if (!fs.existsSync(sourcePath) || !fs.statSync(sourcePath).isFile()) {
          throw new Error(`[${PLUGIN_NAME}] Required original source file is missing: ${sourcePath}.`);
        }
      }

      const css = fs.readFileSync(cssPath, 'utf8');
      for (const contract of ['.workspace', '.asset-sidebar', '.detail-column', '.preview-host', '.preview-toolbar', '.metrics-grid', '.report-grid']) {
        if (!css.includes(contract)) {
          throw new Error(`[${PLUGIN_NAME}] Existing asset-inspector stylesheet no longer contains ${contract}.`);
        }
      }
      const workbench = fs.readFileSync(workbenchPath, 'utf8');
      for (const contract of WORKBENCH_CONTRACTS) {
        if (!workbench.includes(contract)) {
          throw new Error(`[${PLUGIN_NAME}] Existing GLB inspection workflow no longer satisfies contract: ${contract}.`);
        }
      }
      const loader = fs.readFileSync(loaderPath, 'utf8');
      for (const contract of ['export class CalloriaGLBAssetLoader', 'disposeGLTFResources', 'inspectGLTFAsset']) {
        if (!loader.includes(contract)) {
          throw new Error(`[${PLUGIN_NAME}] Existing GLB loader no longer satisfies contract: ${contract}.`);
        }
      }
      const registry = fs.readFileSync(registryPath, 'utf8');
      if (!registry.includes('GLB_ASSET_REGISTRY')) {
        throw new Error(`[${PLUGIN_NAME}] GLB asset registry export is missing.`);
      }

      console.info(`[${PLUGIN_NAME}] GLB asset library, Three.js preview, sequential scan, technical reports and explicit approval workflow validated.`);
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

export const CALLORIA_ASSET_INSPECTOR_MOBILE_V8165 = Object.freeze({
  version: '8.16.5',
  pluginName: PLUGIN_NAME,
  entry: ENTRY_FILE,
  cssFile: CSS_FILE,
  runtimeFile: JS_FILE,
  marker: MARKER
});
