import test from 'node:test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import {
  HTML_ROUTES,
  EXPECTED_STAFF_ASSETS,
  normalizeBaseUrl,
  validateReleaseManifest,
  assertReleaseLabel,
  extractHtmlAssetReferences,
  extractCssAssetReferences,
  extractJsChunkReferences,
  validateContentType,
  validateStaffDiagnostics,
  validateStaffManifest,
  validateGlbBinary,
  isRetryableStatus,
  runProductionSmoke
} from '../tools/calloria-production-http-smoke-v82014.mjs';

function syntheticGlb() {
  const bytes = Buffer.alloc(20);
  bytes.write('glTF', 0, 'ascii');
  bytes.writeUInt32LE(2, 4);
  bytes.writeUInt32LE(bytes.length, 8);
  return bytes;
}

function syntheticDiagnostics(glb) {
  const names = ['female-agent', 'male-agent', 'gp5-woman', 'mr-r', 'office-lady-character'];
  const sha256 = createHash('sha256').update(glb).digest('hex');
  const assets = names.map((id) => ({
    id,
    output: `/assets/models/characters/agents/${id}.glb`,
    status: 'downloaded-and-compatible',
    sizeBytes: glb.length,
    sha256,
    renderMode: 'skinned-static-pose'
  }));
  return {
    schemaVersion: 1,
    product: 'CALLORIA',
    bundle: { expectedAssets: 5, listedAssets: 5, bundledAssets: 5, unavailableAssets: 0 },
    runtime: { staff: { status: 'patched' }, office: { status: 'patched' } },
    assets
  };
}

function jsonResponse(value) {
  return new Response(JSON.stringify(value), { status: 200, headers: { 'content-type': 'application/json; charset=utf-8' } });
}

const baseUrl = 'https://calloria.test';
const testDir = dirname(fileURLToPath(import.meta.url));
const sourceReleaseManifest = JSON.parse(readFileSync(resolve(testDir, '../public/calloria-release.json'), 'utf8'));
const glb = syntheticGlb();
const diagnostics = syntheticDiagnostics(glb);
const releaseManifest = { product: 'CALLORIA', releaseVersion: 'v8.20.14', releaseLabel: 'CALLORIA · RELEASE v8.20.14', certificationState: 'PRE-CERTIFICATION' };

function mockFetch(urlValue) {
  const url = new URL(urlValue);
  if (HTML_ROUTES.includes(url.pathname === '/' ? '/' : url.pathname)) {
    return new Response('<!doctype html><html><head><link rel="stylesheet" href="/styles.css"></head><body><div class="version-label">CALLORIA · RELEASE v8.20.14</div><script type="module" src="/assets/app.js"></script></body></html>', {
      status: 200, headers: { 'content-type': 'text/html; charset=utf-8' }
    });
  }
  if (url.pathname === '/styles.css') return new Response("body{background:#123;background-image:url('/assets/mark.svg')}", { status: 200, headers: { 'content-type': 'text/css' } });
  if (url.pathname === '/assets/app.js') return new Response("import('./chunk.js');", { status: 200, headers: { 'content-type': 'application/javascript' } });
  if (url.pathname === '/assets/chunk.js') return new Response('export const ready = true;', { status: 200, headers: { 'content-type': 'application/javascript' } });
  if (url.pathname === '/assets/mark.svg') return new Response('<svg xmlns="http://www.w3.org/2000/svg"></svg>', { status: 200, headers: { 'content-type': 'image/svg+xml' } });
  if (url.pathname === '/calloria-release.json') return jsonResponse(releaseManifest);
  if (url.pathname === '/calloria-staff-glb-diagnostics.html') return new Response('<!doctype html><html><title>Staff GLB Runtime Audit</title></html>', { status: 200, headers: { 'content-type': 'text/html' } });
  if (url.pathname === '/calloria-staff-glb-diagnostics.json') return jsonResponse(diagnostics);
  if (url.pathname === '/assets/models/calloria-cc0-staff-manifest.json') return jsonResponse({ schemaVersion: 2, status: 'complete', validatedStaffModels: 5, failedStaffModels: 0, models: diagnostics.assets });
  if (diagnostics.assets.some((asset) => asset.output === url.pathname)) return new Response(glb, { status: 200, headers: { 'content-type': 'model/gltf-binary' } });
  return new Response('not found', { status: 404, headers: { 'content-type': 'text/plain' } });
}

test('production route register covers all 20 Vite HTML entries exactly once', () => {
  assert.equal(HTML_ROUTES.length, 20);
  assert.equal(new Set(HTML_ROUTES).size, HTML_ROUTES.length);
  assert.equal(HTML_ROUTES[0], '/');
  assert.ok(HTML_ROUTES.includes('/asset-inspector'));
});

test('release manifest is valid and visible homepage label must match it', () => {
  assert.equal(validateReleaseManifest(releaseManifest).releaseVersion, 'v8.20.14');
  assert.equal(validateReleaseManifest(sourceReleaseManifest).certificationState, 'PRE-CERTIFICATION');
  assert.equal(assertReleaseLabel('<span>CALLORIA · RELEASE v8.20.14</span>', releaseManifest.releaseLabel), true);
  assert.throws(() => assertReleaseLabel('<span>CALLORIA · RELEASE v8.19.5</span>', releaseManifest.releaseLabel), /release label mismatch/);
  assert.throws(() => validateReleaseManifest({ ...releaseManifest, releaseLabel: 'CALLORIA · RELEASE v8.19.5' }), /must exactly equal/);
  assert.throws(() => validateReleaseManifest({ ...releaseManifest, certificationState: 'CERTIFIED' }), /evidence record/);
});

test('base URL accepts HTTPS only and strips a trailing slash', () => {
  assert.equal(normalizeBaseUrl('https://calloria.vercel.app/').href, 'https://calloria.vercel.app/');
  assert.throws(() => normalizeBaseUrl('http://calloria.vercel.app'), /HTTPS/);
  assert.throws(() => normalizeBaseUrl('https://user:pass@calloria.vercel.app'), /credentials/);
  assert.throws(() => normalizeBaseUrl('https://calloria.vercel.app/?preview=1'), /query string/);
});

test('HTML parser discovers same-origin asset files and ignores external/navigation links', () => {
  const html = '<link rel="stylesheet" href="/styles.css"><script src="./js/main.js"></script><a href="/workforce">Workforce</a><link href="https://fonts.googleapis.com/a.css"><a href="mailto:help@example.com">Mail</a>';
  assert.deepEqual(extractHtmlAssetReferences(html, 'https://calloria.test/', 'https://calloria.test'), ['/js/main.js', '/styles.css']);
});

test('CSS parser discovers local url() and @import resources', () => {
  const css = "@import '/styles/extra.css'; .a{background:url('../assets/a.svg')} .b{src:url(https://cdn.example/x.woff2)}";
  assert.deepEqual(extractCssAssetReferences(css, 'https://calloria.test/styles/main.css', 'https://calloria.test'), ['/assets/a.svg', '/styles/extra.css']);
});

test('JavaScript parser discovers bundled dynamic chunks only on the same origin', () => {
  const source = "import('./chunk-a.js'); import('https://cdn.example/chunk-b.js');";
  assert.deepEqual(extractJsChunkReferences(source, 'https://calloria.test/assets/main.js', 'https://calloria.test'), ['/assets/chunk-a.js']);
});

test('content-type guard accepts correct types and rejects HTML fallbacks for assets', () => {
  assert.equal(validateContentType('/assets/app.js', 'application/javascript'), true);
  assert.equal(validateContentType('/styles.css', 'text/css'), true);
  assert.throws(() => validateContentType('/assets/app.js', 'text/html'), /unexpected Content-Type/);
});

test('staff diagnostics require complete five-model bundle and patched staff/office transforms', () => {
  assert.equal(validateStaffDiagnostics(diagnostics).length, EXPECTED_STAFF_ASSETS);
  assert.throws(() => validateStaffDiagnostics({ ...diagnostics, bundle: { ...diagnostics.bundle, bundledAssets: 4 } }), /incomplete/);
  assert.throws(() => validateStaffDiagnostics({ ...diagnostics, runtime: { ...diagnostics.runtime, office: { status: 'skipped' } } }), /office GLB runtime/);
});

test('source manifest must be complete and byte-identical to generated deployment diagnostics', () => {
  const manifest = { schemaVersion: 2, status: 'complete', validatedStaffModels: 5, failedStaffModels: 0, models: diagnostics.assets };
  assert.equal(validateStaffManifest(manifest, diagnostics.assets).length, 5);
  assert.throws(() => validateStaffManifest({ ...manifest, status: 'partial' }, diagnostics.assets), /not complete/);
  assert.throws(() => validateStaffManifest({ ...manifest, models: manifest.models.slice(0, 4) }, diagnostics.assets), /exactly 5/);
  assert.throws(() => validateStaffManifest({ ...manifest, models: manifest.models.map((item, index) => index ? item : { ...item, sha256: 'f'.repeat(64) }) }, diagnostics.assets), /disagree/);
});

test('GLB delivery check validates header, declared length, manifest size and SHA-256', () => {
  const asset = diagnostics.assets[0];
  assert.equal(validateGlbBinary(glb, asset).sha256, asset.sha256);
  const corrupted = Buffer.from(glb); corrupted[0] = 0;
  assert.throws(() => validateGlbBinary(corrupted, asset), /magic/);
  assert.throws(() => validateGlbBinary(glb, { ...asset, sha256: '0'.repeat(64) }), /SHA-256/);
});

test('retry policy covers transient HTTP errors but not permanent client errors', () => {
  for (const status of [408, 425, 429, 500, 502, 503, 504]) assert.equal(isRetryableStatus(status), true);
  for (const status of [400, 401, 403, 404, 410]) assert.equal(isRetryableStatus(status), false);
});

test('full mocked production smoke checks 20 routes, referenced resources, diagnostics and all five GLBs', async () => {
  const result = await runProductionSmoke({
    baseUrl,
    fetchImpl: async (url) => mockFetch(url),
    timeoutMs: 1000,
    attempts: 1,
    delayMs: 0,
    concurrency: 4,
    expectedReleaseManifest: releaseManifest
  });
  assert.equal(result.result, 'PASS');
  assert.equal(result.pagesChecked, 20);
  assert.equal(result.staffModelsChecked, 5);
  assert.equal(result.staffRuntime, 'patched');
  assert.equal(result.officeRuntime, 'patched');
  assert.ok(result.htmlAssetReferencesChecked >= 4);
});

test('full mocked production smoke fails closed when a page is missing', async () => {
  const failingFetch = async (urlValue) => {
    const url = new URL(urlValue);
    if (url.pathname === '/asset-inspector') return new Response('not found', { status: 404, headers: { 'content-type': 'text/plain' } });
    return mockFetch(urlValue);
  };
  await assert.rejects(() => runProductionSmoke({ baseUrl, fetchImpl: failingFetch, attempts: 1, delayMs: 0, expectedReleaseManifest: releaseManifest }), /HTTP 404/);
});
