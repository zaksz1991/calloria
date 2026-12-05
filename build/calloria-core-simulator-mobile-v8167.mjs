/**
 * CALLORIA / FLOORSHIFT 3D v8.16.7 — core mobile navigation and immersive HUD.
 * Presentation-only. The existing simulator, Three.js world, recruitment, shift,
 * workstation and interaction engines remain authoritative.
 */
import fs from 'node:fs';
import path from 'node:path';

const PLUGIN_NAME = 'calloria-core-simulator-mobile-v8167';
const REQUIRED_AFTER = 'calloria-voice-operations-mobile-v8166';
const ENTRY_KEY = 'main';
const ENTRY_FILE = 'index.html';
const CSS_FILE = 'calloria-core-simulator-mobile-v8167.css';
const JS_FILE = 'calloria-core-simulator-mobile-v8167.js';
const MARKER = 'data-calloria-core-simulator-mobile-v8167';

const HTML_CONTRACTS = [
  'class="app-shell calloria-shell"', 'class="topbar"', 'class="brand-lockup"',
  'class="sidebar"', 'data-view="overview"', 'data-view="inbound"',
  'id="gameLaunchScreen"', 'id="launchPlayButton"', 'id="launchDeskButton"',
  'class="world-panel"', 'id="worldCanvas"', 'id="immersiveHud"',
  'id="exitFloorButton"', 'id="touchControls"', 'id="touchJoystick"',
  'id="touchSprintButton"', 'id="touchInteractButton"', 'id="stationPanel"',
  'id="viewRoot"'
];
const MAIN_WORKFLOW_CONTRACTS = [
  'async function initWorld()', 'function enter3dFloor()',
  'function exit3dFloor()', 'function open3dWorkView(view)',
  "productionWorld.enter()", "document.body.classList.add('calloria-game-playing')",
  "document.body.classList.remove('calloria-game-launch','calloria-game-playing')"
];
const WORLD_TOUCH_CONTRACTS = [
  "document.getElementById('touchJoystick')", "document.getElementById('touchSprintButton')",
  "document.getElementById('touchInteractButton')", "listen(joystick, 'pointerdown'",
  "listen(joystick, 'pointermove'", "listen(interactButton, 'click', useNearestStation)"
];
const BASE_STYLE_CONTRACTS = [
  '.touch-controls', '.touch-joystick', '.station-panel',
  '.world-panel.is-immersive', '@media(max-width:760px)'
];

function uniqueIndex(plugins, name) {
  const matches = [];
  plugins.forEach((plugin, index) => { if (plugin?.name === name) matches.push(index); });
  if (matches.length !== 1) throw new Error(`[${PLUGIN_NAME}] Expected ${name} exactly once; found ${matches.length}.`);
  return matches[0];
}
function resolveFile(root, value) { return path.isAbsolute(value) ? value : path.resolve(root, value); }
function requireFile(file, label) {
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) throw new Error(`[${PLUGIN_NAME}] Required ${label} is missing: ${file}.`);
  return fs.readFileSync(file, 'utf8');
}
function requireContracts(source, contracts, label) {
  for (const contract of contracts) {
    if (!source.includes(contract)) throw new Error(`[${PLUGIN_NAME}] ${label} no longer satisfies contract: ${contract}.`);
  }
}

export function calloriaCoreSimulatorMobileV8167Plugin() {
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
      for (const file of [CSS_FILE, JS_FILE]) requireFile(path.join(publicDir, file), 'mobile asset');
      const html = requireFile(htmlPath, ENTRY_FILE);
      requireContracts(html, HTML_CONTRACTS, ENTRY_FILE);
      const main = requireFile(resolveFile(root, 'js/main.js'), 'core application workflow');
      requireContracts(main, MAIN_WORKFLOW_CONTRACTS, 'js/main.js');
      const world = requireFile(resolveFile(root, 'js/production-world.js'), '3D world touch runtime');
      requireContracts(world, WORLD_TOUCH_CONTRACTS, 'js/production-world.js');
      const styles = requireFile(resolveFile(root, 'styles.css'), 'core responsive stylesheet');
      requireContracts(styles, BASE_STYLE_CONTRACTS, 'styles.css');

      console.info(`[${PLUGIN_NAME}] Core game shell and Three.js touch-control contracts validated for ${ENTRY_FILE}; original game/workstation logic retained.`);
    },
    transformIndexHtml: {
      order: 'post',
      handler(html, context = {}) {
        const filename = typeof context.filename === 'string' ? context.filename.replaceAll('\\', '/') : '';
        if (path.posix.basename(filename) !== ENTRY_FILE) return { html, tags: [] };
        const tags = [];
        if (!html.includes(`${MARKER}="css"`)) tags.push({
          tag: 'link', attrs: { rel: 'stylesheet', href: `/${CSS_FILE}`, [MARKER]: 'css' }, injectTo: 'head'
        });
        if (!html.includes(`${MARKER}="runtime"`)) tags.push({
          tag: 'script', attrs: { type: 'module', src: `/${JS_FILE}`, [MARKER]: 'runtime' }, injectTo: 'body'
        });
        return { html, tags };
      }
    }
  };
}

export const CALLORIA_CORE_SIMULATOR_MOBILE_V8167 = Object.freeze({
  version: '8.16.7', pluginName: PLUGIN_NAME, entry: ENTRY_FILE,
  cssFile: CSS_FILE, runtimeFile: JS_FILE, marker: MARKER
});
