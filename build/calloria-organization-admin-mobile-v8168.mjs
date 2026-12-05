/**
 * CALLORIA / FLOORSHIFT 3D v8.16.8 — organisation administration mobile layout.
 * Presentation-only. Local/cloud tenant data, role checks, forms and Supabase
 * operations remain owned by js/main.js and the existing organisation services.
 */
import fs from 'node:fs';
import path from 'node:path';

const PLUGIN_NAME = 'calloria-organization-admin-mobile-v8168';
const REQUIRED_AFTER = 'calloria-core-simulator-mobile-v8167';
const ENTRY_KEY = 'main';
const ENTRY_FILE = 'index.html';
const CSS_FILE = 'calloria-organization-admin-mobile-v8168.css';
const MARKER = 'data-calloria-organization-admin-mobile-v8168';

const HTML_CONTRACTS = [
  'id="viewRoot"', 'data-view="organization"', 'aria-label="Organisation administration"'
];
const MAIN_CONTRACTS = [
  'function renderOrganizationWorkspace()', 'function renderCloudOrganizationWorkspace(cloud)',
  'class="org-grid"', 'class="org-summary-grid"', 'class="org-member-list"',
  'class="org-member-actions"', 'class="org-form-grid"', 'class="org-policy-grid"',
  'class="org-role-table"', 'class="org-audit-list"', 'class="org-audit-row"',
  'class="cloud-tenant-banner"',
  'class="cloud-local-progress-note"', 'class="org-security-note"'
];
const BASE_STYLE_CONTRACTS = [
  '.org-grid{', '.org-role-table{min-width:570px}', '.org-member-list{',
  '.org-policy-grid{', '.org-audit-row{'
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

export function calloriaOrganizationAdminMobileV8168Plugin() {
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
      const html = requireFile(resolveFile(root, input[ENTRY_KEY]), ENTRY_FILE);
      requireContracts(html, HTML_CONTRACTS, ENTRY_FILE);
      const main = requireFile(resolveFile(root, 'js/main.js'), 'organisation workspace renderer');
      requireContracts(main, MAIN_CONTRACTS, 'js/main.js');
      const styles = requireFile(resolveFile(root, 'styles.css'), 'organisation base styles');
      requireContracts(styles, BASE_STYLE_CONTRACTS, 'styles.css');
      const publicDir = config.publicDir
        ? (path.isAbsolute(config.publicDir) ? config.publicDir : path.resolve(root, config.publicDir))
        : path.resolve(root, 'public');
      requireFile(path.join(publicDir, CSS_FILE), 'mobile stylesheet');

      console.info(`[${PLUGIN_NAME}] Local/cloud organisation workspace, member, policy, role-matrix and audit contracts validated; permissions and persistence remain unchanged.`);
    },
    transformIndexHtml: {
      order: 'post',
      handler(html, context = {}) {
        const filename = typeof context.filename === 'string' ? context.filename.replaceAll('\\', '/') : '';
        if (path.posix.basename(filename) !== ENTRY_FILE) return { html, tags: [] };
        if (html.includes(`${MARKER}="css"`)) return { html, tags: [] };
        return { html, tags: [{
          tag: 'link', attrs: { rel: 'stylesheet', href: `/${CSS_FILE}`, [MARKER]: 'css' }, injectTo: 'head'
        }] };
      }
    }
  };
}

export const CALLORIA_ORGANIZATION_ADMIN_MOBILE_V8168 = Object.freeze({
  version: '8.16.8', pluginName: PLUGIN_NAME, requiredAfter: REQUIRED_AFTER,
  entry: ENTRY_FILE, cssFile: CSS_FILE, marker: MARKER
});
