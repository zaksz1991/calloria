import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { calloriaAssetInspectorMobileV8165Plugin, CALLORIA_ASSET_INSPECTOR_MOBILE_V8165 } from '../build/calloria-asset-inspector-mobile-v8165.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const fixtureHtml = fs.readFileSync(path.join(here, 'fixtures/asset-inspector/index.html'), 'utf8');
const pluginName = CALLORIA_ASSET_INSPECTOR_MOBILE_V8165.pluginName;
const previousName = 'calloria-customer-care-mobile-v8164';

function fixtureProject() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'calloria-asset-inspector-v8165-'));
  const write = (relative, content) => {
    const target = path.join(root, relative);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, content);
  };
  write('asset-inspector.html', fixtureHtml);
  write('public/calloria-asset-inspector-mobile-v8165.css', fs.readFileSync(path.join(here, '../public/calloria-asset-inspector-mobile-v8165.css')));
  write('public/calloria-asset-inspector-mobile-v8165.js', fs.readFileSync(path.join(here, '../public/calloria-asset-inspector-mobile-v8165.js')));
  write('styles/glb-asset-inspector.css', '.workspace .asset-sidebar .detail-column .preview-host .preview-toolbar .metrics-grid .report-grid {}');
  write('js/glb-asset-inspector.js', [
    'function createViewer() {}', 'function resizeViewer() {}', 'function renderAssetList() {}',
    'async function selectAsset(id) {}', 'async function runFullScan() {}', 'function downloadReport() {}',
    'function canApproveForWorkplace(report) {}', 'renderer.setAnimationLoop(() => {});',
    'new OrbitControls(camera, renderer.domElement);', 'disposeGLTFResources(loaded.gltf);',
    'state.approvedAssetIds = [];', 'GLB_ASSET_REGISTRY;'
  ].join('\n'));
  write('js/glb-asset-loader.js', 'export class CalloriaGLBAssetLoader {}\nexport function disposeGLTFResources() {}\nexport function inspectGLTFAsset() {}');
  write('js/glb-asset-registry.js', 'export const GLB_ASSET_REGISTRY = [];');
  return root;
}

function config(root, plugins = [ { name: previousName }, calloriaAssetInspectorMobileV8165Plugin() ], overrides = {}) {
  return {
    root,
    base: '/',
    publicDir: 'public',
    plugins,
    build: { rollupOptions: { input: { assetInspector: path.join(root, 'asset-inspector.html') } } },
    ...overrides
  };
}

function withProject(fn) {
  const root = fixtureProject();
  try { return fn(root); }
  finally { fs.rmSync(root, { recursive: true, force: true }); }
}

test('registers a unique post-plugin after Customer Care', () => {
  const plugin = calloriaAssetInspectorMobileV8165Plugin();
  assert.equal(plugin.name, pluginName);
  assert.equal(plugin.enforce, 'post');
  const root = fixtureProject();
  try { assert.doesNotThrow(() => plugin.configResolved(config(root, [{ name: previousName }, plugin]))); }
  finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('validates page, workbench, loader, registry and original stylesheet contracts', () => {
  withProject((root) => assert.doesNotThrow(() => calloriaAssetInspectorMobileV8165Plugin().configResolved(config(root))));
});

test('injects exactly one stylesheet and runtime only into asset-inspector.html', () => {
  const plugin = calloriaAssetInspectorMobileV8165Plugin();
  const transform = plugin.transformIndexHtml;
  const first = transform.handler('<html><head></head><body></body></html>', { filename: '/project/asset-inspector.html' });
  assert.equal(first.tags.length, 2);
  assert.equal(first.tags[0].attrs.href, '/calloria-asset-inspector-mobile-v8165.css');
  assert.equal(first.tags[1].attrs.src, '/calloria-asset-inspector-mobile-v8165.js');
  const second = transform.handler('<html data-calloria-asset-inspector-mobile-v8165="css"><body data-calloria-asset-inspector-mobile-v8165="runtime"></body></html>', { filename: '/project/asset-inspector.html' });
  assert.equal(second.tags.length, 0);
  assert.equal(transform.handler('<html></html>', { filename: '/project/customer-care.html' }).tags.length, 0);
});

test('rejects execution before Customer Care', () => {
  withProject((root) => {
    const plugin = calloriaAssetInspectorMobileV8165Plugin();
    assert.throws(() => plugin.configResolved(config(root, [plugin, { name: previousName }])), /Must run after/);
  });
});

test('rejects duplicate plugin registration', () => {
  withProject((root) => {
    const plugin = calloriaAssetInspectorMobileV8165Plugin();
    assert.throws(() => plugin.configResolved(config(root, [{ name: previousName }, plugin, plugin])), /exactly once/);
  });
});

test('rejects non-root Vite base paths', () => {
  withProject((root) => {
    const plugin = calloriaAssetInspectorMobileV8165Plugin();
    assert.throws(() => plugin.configResolved(config(root, [{ name: previousName }, plugin], { base: '/app/' })), /base '\/'/);
  });
});

test('rejects an incorrect Rollup HTML entry', () => {
  withProject((root) => {
    const plugin = calloriaAssetInspectorMobileV8165Plugin();
    const cfg = config(root, [{ name: previousName }, plugin]);
    cfg.build.rollupOptions.input.assetInspector = path.join(root, 'customer-care.html');
    assert.throws(() => plugin.configResolved(cfg), /must point to asset-inspector.html/);
  });
});

test('rejects missing original GLB workflow source files', () => {
  withProject((root) => {
    fs.unlinkSync(path.join(root, 'js/glb-asset-loader.js'));
    const plugin = calloriaAssetInspectorMobileV8165Plugin();
    assert.throws(() => plugin.configResolved(config(root, [{ name: previousName }, plugin])), /Required original source file is missing/);
  });
});

test('rejects missing Three.js approval/scan workflow contracts', () => {
  withProject((root) => {
    fs.writeFileSync(path.join(root, 'js/glb-asset-inspector.js'), 'function createViewer() {}');
    const plugin = calloriaAssetInspectorMobileV8165Plugin();
    assert.throws(() => plugin.configResolved(config(root, [{ name: previousName }, plugin])), /Existing GLB inspection workflow no longer satisfies contract/);
  });
});

test('updated Vite config carries the v8.16.3 auth validator correction and adds Asset Inspector last', () => {
  const vite = fs.readFileSync(path.join(here, '../vite.config.js'), 'utf8');
  const ops = fs.readFileSync(path.join(here, '../build/calloria-operations-intelligence-mobile-v8162.mjs'), 'utf8');
  assert.ok(ops.includes('SESSION_BEARER_AUTHORIZATION = /') && ops.includes('session\\.access_token'));
  assert.match(vite, /calloriaAssetInspectorMobileV8165Plugin/);
  assert.ok(vite.indexOf('calloriaCustomerCareMobileV8164Plugin()') < vite.indexOf('calloriaAssetInspectorMobileV8165Plugin()'));
});
