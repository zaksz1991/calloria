import { createHash } from 'node:crypto';
import { appendFileSync, readFileSync } from 'node:fs';

export const HTML_ROUTES = Object.freeze([
  '/',
  '/customer-care',
  '/case-desk',
  '/customer-360',
  '/agent-desk',
  '/workforce',
  '/performance',
  '/sales-desk',
  '/support-router',
  '/routing-control',
  '/voice-simulator',
  '/whatsapp-inbox',
  '/email-inbox',
  '/live-chat-inbox',
  '/social-inbox',
  '/voice-console',
  '/sms-inbox',
  '/operations-intelligence',
  '/knowledge-operations',
  '/asset-inspector'
]);

export const RELEASE_MANIFEST_PATH = '/calloria-release.json';
export const STAFF_MANIFEST_PATH = '/assets/models/calloria-cc0-staff-manifest.json';
export const STAFF_DIAGNOSTICS_JSON_PATH = '/calloria-staff-glb-diagnostics.json';
export const STAFF_DIAGNOSTICS_HTML_PATH = '/calloria-staff-glb-diagnostics.html';
export const EXPECTED_STAFF_ASSETS = 5;

const RESOURCE_EXTENSION = /\.(?:m?js|css|svg|png|jpe?g|webp|avif|gif|ico|woff2?|ttf|otf|json|glb|wasm)(?:$|[?#])/i;
const MIME_BY_EXTENSION = Object.freeze({
  '.js': /(?:javascript|ecmascript)/i,
  '.mjs': /(?:javascript|ecmascript)/i,
  '.css': /text\/css/i,
  '.svg': /image\/svg\+xml/i,
  '.json': /application\/json|\+json/i,
  '.glb': /model\/gltf-binary|application\/octet-stream|binary\/octet-stream/i,
  '.wasm': /application\/wasm|application\/octet-stream/i,
  '.woff': /font\/woff|application\/font-woff|application\/octet-stream/i,
  '.woff2': /font\/woff2|application\/font-woff|application\/octet-stream/i,
  '.ttf': /font\/ttf|application\/octet-stream/i,
  '.otf': /font\/otf|application\/octet-stream/i,
  '.png': /image\/png/i,
  '.jpg': /image\/jpeg/i,
  '.jpeg': /image\/jpeg/i,
  '.webp': /image\/webp/i,
  '.avif': /image\/avif/i,
  '.gif': /image\/gif/i,
  '.ico': /image\/x-icon|image\/vnd\.microsoft\.icon|application\/octet-stream/i
});

function fail(message) {
  throw new Error(message);
}

export function validateReleaseManifest(manifest) {
  if (!manifest || manifest.product !== 'CALLORIA') fail('CALLORIA release manifest is missing or belongs to another product.');
  if (!/^v\d+(?:\.\d+){2,}$/.test(String(manifest.releaseVersion || ''))) fail('CALLORIA release manifest has an invalid releaseVersion.');
  const expected = `CALLORIA · RELEASE ${manifest.releaseVersion}`;
  if (manifest.releaseLabel !== expected) fail(`CALLORIA releaseLabel must exactly equal '${expected}'.`);
  if (!['PRE-CERTIFICATION', 'CERTIFIED'].includes(manifest.certificationState)) fail('CALLORIA release manifest has an invalid certificationState.');
  if (manifest.certificationState === 'CERTIFIED' && !manifest.certificationEvidence) {
    fail('A CERTIFIED release manifest must reference a completed certification evidence record.');
  }
  return manifest;
}

export function assertReleaseLabel(html, expectedReleaseLabel) {
  if (!String(html || '').includes(String(expectedReleaseLabel))) {
    const visible = String(html || '').match(/CALLORIA\s*[·|]\s*RELEASE\s+v[\d.]+/i)?.[0] || 'no release label found';
    fail(`Production release label mismatch: source manifest expects '${expectedReleaseLabel}', live page shows '${visible}'.`);
  }
  return true;
}

export function normalizeBaseUrl(value = 'https://calloria.vercel.app') {
  let parsed;
  try {
    parsed = new URL(String(value).trim());
  } catch {
    fail('Base URL must be an absolute HTTPS URL.');
  }
  if (parsed.protocol !== 'https:') fail('Production smoke tests require HTTPS.');
  if (parsed.username || parsed.password) fail('Base URL must not contain credentials.');
  if (parsed.search || parsed.hash) fail('Base URL must not contain a query string or fragment.');
  parsed.pathname = parsed.pathname.replace(/\/+$/, '') || '/';
  if (parsed.pathname !== '/') fail('Base URL must point to the deployment origin root, not a subdirectory.');
  return parsed;
}

function toPageUrl(reference, pageUrl, origin) {
  const raw = String(reference || '').trim();
  if (!raw || raw.startsWith('#') || /^(?:data:|blob:|javascript:|mailto:|tel:)/i.test(raw)) return null;
  let parsed;
  try {
    parsed = new URL(raw, pageUrl);
  } catch {
    return null;
  }
  if (parsed.origin !== origin || !RESOURCE_EXTENSION.test(parsed.pathname)) return null;
  parsed.hash = '';
  return `${parsed.pathname}${parsed.search}`;
}

export function extractHtmlAssetReferences(markup, pageUrl, origin = new URL(pageUrl).origin) {
  const found = new Set();
  const attributePattern = /\b(?:src|href|poster)\s*=\s*(["'])(.*?)\1/gi;
  for (const match of String(markup || '').matchAll(attributePattern)) {
    const path = toPageUrl(match[2], pageUrl, origin);
    if (path) found.add(path);
  }
  return [...found].sort();
}

export function extractCssAssetReferences(css, cssUrl, origin = new URL(cssUrl).origin) {
  const found = new Set();
  const urlPattern = /url\(\s*(["']?)(.*?)\1\s*\)/gi;
  for (const match of String(css || '').matchAll(urlPattern)) {
    const path = toPageUrl(match[2], cssUrl, origin);
    if (path) found.add(path);
  }
  const importPattern = /@import\s+(?:url\()?\s*(["'])(.*?)\1\s*\)?/gi;
  for (const match of String(css || '').matchAll(importPattern)) {
    const path = toPageUrl(match[2], cssUrl, origin);
    if (path) found.add(path);
  }
  return [...found].sort();
}

export function extractJsChunkReferences(source, jsUrl, origin = new URL(jsUrl).origin) {
  const found = new Set();
  const patterns = [
    /\bimport\s*\(\s*(["'])(.*?)\1\s*\)/g,
    /\bimport\s+[^;]*?\s+from\s*(["'])(.*?)\1/g
  ];
  for (const pattern of patterns) {
    for (const match of String(source || '').matchAll(pattern)) {
      const path = toPageUrl(match[2], jsUrl, origin);
      if (path) found.add(path);
    }
  }
  return [...found].sort();
}

function extensionOf(path) {
  const clean = String(path).split('?')[0].toLowerCase();
  const dot = clean.lastIndexOf('.');
  return dot >= 0 ? clean.slice(dot) : '';
}

export function validateContentType(path, contentType) {
  const extension = extensionOf(path);
  const expected = MIME_BY_EXTENSION[extension];
  if (!expected) return true;
  if (!expected.test(String(contentType || ''))) {
    fail(`${path}: unexpected Content-Type '${contentType || '(missing)'}' for ${extension}.`);
  }
  return true;
}

export function validateStaffDiagnostics(payload) {
  if (!payload || payload.product !== 'CALLORIA' || payload.schemaVersion !== 1) {
    fail('Staff GLB diagnostics JSON has an unknown product or schema.');
  }
  const bundle = payload.bundle || {};
  if (bundle.expectedAssets !== EXPECTED_STAFF_ASSETS
      || bundle.listedAssets !== EXPECTED_STAFF_ASSETS
      || bundle.bundledAssets !== EXPECTED_STAFF_ASSETS
      || bundle.unavailableAssets !== 0) {
    fail(`Staff GLB bundle is incomplete: expected ${EXPECTED_STAFF_ASSETS}, listed ${bundle.listedAssets}, bundled ${bundle.bundledAssets}, unavailable ${bundle.unavailableAssets}.`);
  }
  for (const role of ['staff', 'office']) {
    const status = payload.runtime?.[role]?.status;
    if (!['patched', 'already-patched'].includes(status)) {
      fail(`${role} GLB runtime integration is '${status || 'missing'}', not patched.`);
    }
  }
  if (!Array.isArray(payload.assets) || payload.assets.length !== EXPECTED_STAFF_ASSETS) {
    fail(`Staff GLB diagnostics must list exactly ${EXPECTED_STAFF_ASSETS} model records.`);
  }
  const ids = new Set();
  for (const asset of payload.assets) {
    if (!asset?.id || ids.has(asset.id)) fail('Staff GLB diagnostics contain a missing or duplicate asset ID.');
    ids.add(asset.id);
    if (asset.status === 'unavailable') fail(`Staff model ${asset.id} is unavailable.`);
    if (!String(asset.output || '').startsWith('/assets/models/')) fail(`Staff model ${asset.id} has no first-party production output path.`);
    if (!/^[a-f0-9]{64}$/i.test(String(asset.sha256 || ''))) fail(`Staff model ${asset.id} has no valid SHA-256 checksum.`);
    if (!(Number(asset.sizeBytes) > 0)) fail(`Staff model ${asset.id} has no valid size record.`);
  }
  return payload.assets;
}

export function validateStaffManifest(manifest, diagnosticsAssets) {
  if (!manifest || manifest.schemaVersion !== 2 || manifest.status !== 'complete') {
    fail('Staff GLB source manifest is missing, incompatible or not complete.');
  }
  if (manifest.validatedStaffModels !== EXPECTED_STAFF_ASSETS || manifest.failedStaffModels !== 0) {
    fail(`Staff GLB source manifest is incomplete: ${manifest.validatedStaffModels} validated and ${manifest.failedStaffModels} failed.`);
  }
  if (!Array.isArray(manifest.models) || manifest.models.length !== EXPECTED_STAFF_ASSETS) {
    fail(`Staff GLB source manifest must contain exactly ${EXPECTED_STAFF_ASSETS} models.`);
  }
  const expected = new Map((diagnosticsAssets || []).map((asset) => [asset.id, asset]));
  for (const asset of manifest.models) {
    const diagnostic = expected.get(asset.id);
    if (!diagnostic) fail(`Staff GLB source manifest contains an unexpected model '${asset.id}'.`);
    if (asset.status === 'unavailable' || asset.output !== diagnostic.output
        || asset.sha256 !== diagnostic.sha256 || Number(asset.sizeBytes) !== Number(diagnostic.sizeBytes)) {
      fail(`Staff GLB source manifest and deployment diagnostics disagree for '${asset.id}'.`);
    }
  }
  return manifest.models;
}

export function validateGlbBinary(input, asset) {
  const bytes = Buffer.isBuffer(input) ? input : Buffer.from(input);
  if (bytes.length < 12) fail(`${asset.id}: GLB file is shorter than its header.`);
  if (bytes.toString('ascii', 0, 4) !== 'glTF') fail(`${asset.id}: GLB header magic is missing.`);
  if (bytes.readUInt32LE(4) !== 2) fail(`${asset.id}: expected glTF binary version 2.`);
  if (bytes.readUInt32LE(8) !== bytes.length) fail(`${asset.id}: GLB declared length does not match the response body.`);
  if (Number(asset.sizeBytes) !== bytes.length) fail(`${asset.id}: deployed size differs from the build manifest.`);
  const digest = createHash('sha256').update(bytes).digest('hex');
  if (digest.toLowerCase() !== String(asset.sha256).toLowerCase()) fail(`${asset.id}: deployed SHA-256 differs from the build manifest.`);
  return { id: asset.id, bytes: bytes.length, sha256: digest };
}

export function isRetryableStatus(status) {
  return status === 408 || status === 425 || status === 429 || status >= 500;
}

async function fetchWithRetry(url, { fetchImpl, timeoutMs, attempts, delayMs, headers = {} }) {
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(new Error(`Timed out after ${timeoutMs} ms.`)), timeoutMs);
    let response;
    try {
      response = await fetchImpl(url, {
        method: 'GET',
        redirect: 'follow',
        cache: 'no-store',
        headers,
        signal: controller.signal
      });
    } catch (error) {
      lastError = error;
      clearTimeout(timer);
      if (attempt === attempts) break;
      await new Promise((resolve) => setTimeout(resolve, delayMs * attempt));
      continue;
    } finally {
      clearTimeout(timer);
    }
    if (response.ok) return response;
    const status = response.status;
    try { await response.body?.cancel(); } catch { /* Ignore response cleanup errors. */ }
    const httpError = new Error(`HTTP ${status} for ${url}.`);
    if (!isRetryableStatus(status) || attempt === attempts) throw httpError;
    lastError = httpError;
    await new Promise((resolve) => setTimeout(resolve, delayMs * attempt));
  }
  throw new Error(`Request failed after ${attempts} attempts: ${String(lastError?.message || lastError)}`);
}

async function mapLimit(items, limit, callback) {
  const results = new Array(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (true) {
      const index = next++;
      if (index >= items.length) return;
      results[index] = await callback(items[index], index);
    }
  });
  await Promise.all(workers);
  return results;
}

function resolvePath(baseUrl, path) {
  const url = new URL(path, baseUrl);
  if (url.origin !== baseUrl.origin) fail(`Refusing to request a cross-origin asset: ${url.href}`);
  return url;
}

async function readResponseBytes(response, { timeoutMs, maxBytes, path }) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      try { void response.body?.cancel(); } catch { /* Ignore cancellation failures. */ }
      reject(new Error(`${path}: response body timed out after ${timeoutMs} ms.`));
    }, timeoutMs);
  });
  try {
    const buffer = Buffer.from(await Promise.race([response.arrayBuffer(), timeout]));
    if (buffer.length > maxBytes) fail(`${path}: response exceeds the ${maxBytes} byte smoke-test limit.`);
    return buffer;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchText(baseUrl, path, fetchImpl, options) {
  const { timeoutMs } = options;
  const url = resolvePath(baseUrl, path);
  const response = await fetchWithRetry(url.href, { fetchImpl, ...options, headers: { Accept: 'text/html, text/css, application/javascript, application/json, */*' } });
  if (response.url) {
    const finalUrl = new URL(response.url);
    if (finalUrl.origin !== baseUrl.origin) fail(`Cross-origin redirect rejected for ${path}.`);
  }
  const contentType = response.headers.get('content-type') || '';
  validateContentType(path, contentType);
  const bytes = await readResponseBytes(response, { timeoutMs, maxBytes: 24 * 1024 * 1024, path });
  const text = bytes.toString('utf8');
  return { url: url.href, text, contentType, status: response.status };
}

async function fetchBinary(baseUrl, path, fetchImpl, options) {
  const { timeoutMs } = options;
  const url = resolvePath(baseUrl, path);
  const response = await fetchWithRetry(url.href, { fetchImpl, ...options, headers: { Accept: 'application/octet-stream, model/gltf-binary, */*' } });
  if (response.url) {
    const finalUrl = new URL(response.url);
    if (finalUrl.origin !== baseUrl.origin) fail(`Cross-origin redirect rejected for ${path}.`);
  }
  const contentType = response.headers.get('content-type') || '';
  validateContentType(path, contentType);
  return readResponseBytes(response, { timeoutMs, maxBytes: 48 * 1024 * 1024, path });
}

export async function runProductionSmoke({
  baseUrl = 'https://calloria.vercel.app',
  fetchImpl = globalThis.fetch,
  timeoutMs = 15000,
  attempts = 3,
  delayMs = 450,
  concurrency = 5,
  writeSummary = false,
  expectedReleaseManifest = null,
  releaseManifestPath = 'public/calloria-release.json'
} = {}) {
  if (typeof fetchImpl !== 'function') fail('A Fetch-compatible implementation is required.');
  const base = normalizeBaseUrl(baseUrl);
  const origin = base.origin;
  let sourceReleaseManifest = expectedReleaseManifest;
  if (!sourceReleaseManifest) {
    let sourceText;
    try { sourceText = readFileSync(releaseManifestPath, 'utf8'); }
    catch { fail(`Cannot read ${releaseManifestPath} to determine the source release identity.`); }
    try { sourceReleaseManifest = JSON.parse(sourceText); }
    catch { fail(`${releaseManifestPath} does not contain valid JSON.`); }
  }
  validateReleaseManifest(sourceReleaseManifest);
  const routeResults = await mapLimit(HTML_ROUTES, concurrency, async (route) => {
    const page = await fetchText(base, route, fetchImpl, { timeoutMs, attempts, delayMs });
    if (!/<html\b/i.test(page.text) || !/<!doctype\s+html/i.test(page.text)) {
      fail(`${route}: HTTP response is not a full HTML document.`);
    }
    return { route, url: page.url, text: page.text };
  });
  const rootPage = routeResults.find((item) => item.route === '/');
  assertReleaseLabel(rootPage?.text, sourceReleaseManifest.releaseLabel);

  const deployedReleaseResponse = await fetchText(base, RELEASE_MANIFEST_PATH, fetchImpl, { timeoutMs, attempts, delayMs });
  let deployedReleaseManifest;
  try { deployedReleaseManifest = JSON.parse(deployedReleaseResponse.text); }
  catch { fail('Deployed CALLORIA release manifest did not return valid JSON.'); }
  validateReleaseManifest(deployedReleaseManifest);
  for (const key of ['releaseVersion', 'releaseLabel', 'certificationState']) {
    if (deployedReleaseManifest[key] !== sourceReleaseManifest[key]) {
      fail(`Deployed release manifest mismatch for '${key}': source '${sourceReleaseManifest[key]}', deployed '${deployedReleaseManifest[key]}'.`);
    }
  }

  const resourceSet = new Set();
  for (const page of routeResults) {
    for (const path of extractHtmlAssetReferences(page.text, page.url, origin)) resourceSet.add(path);
  }

  const checkedResources = new Map();
  const pendingResources = [...resourceSet];
  while (pendingResources.length) {
    const batch = pendingResources.splice(0, pendingResources.length);
    const results = await mapLimit(batch, concurrency, async (path) => {
      const result = await fetchText(base, path, fetchImpl, { timeoutMs, attempts, delayMs });
      return { path, ...result };
    });
    for (const result of results) {
      checkedResources.set(result.path, result);
      const refs = extensionOf(result.path) === '.css'
        ? extractCssAssetReferences(result.text, result.url, origin)
        : ['.js', '.mjs'].includes(extensionOf(result.path))
          ? extractJsChunkReferences(result.text, result.url, origin)
          : [];
      for (const ref of refs) {
        if (!checkedResources.has(ref) && !resourceSet.has(ref)) {
          resourceSet.add(ref);
          pendingResources.push(ref);
        }
      }
    }
  }

  const diagnosticsHtml = await fetchText(base, STAFF_DIAGNOSTICS_HTML_PATH, fetchImpl, { timeoutMs, attempts, delayMs });
  if (!/<html\b/i.test(diagnosticsHtml.text) || !/Staff GLB Runtime Audit/i.test(diagnosticsHtml.text)) {
    fail('Staff GLB diagnostics HTML page is missing or invalid.');
  }
  const diagnosticsJsonResponse = await fetchText(base, STAFF_DIAGNOSTICS_JSON_PATH, fetchImpl, { timeoutMs, attempts, delayMs });
  let diagnostics;
  try { diagnostics = JSON.parse(diagnosticsJsonResponse.text); }
  catch { fail('Staff GLB diagnostics endpoint did not return valid JSON.'); }
  const staffAssets = validateStaffDiagnostics(diagnostics);

  const manifestResponse = await fetchText(base, STAFF_MANIFEST_PATH, fetchImpl, { timeoutMs, attempts, delayMs });
  let sourceManifest;
  try { sourceManifest = JSON.parse(manifestResponse.text); }
  catch { fail('Staff GLB source manifest endpoint did not return valid JSON.'); }
  validateStaffManifest(sourceManifest, staffAssets);

  const modelResults = await mapLimit(staffAssets, Math.min(3, concurrency), async (asset) => {
    const bytes = await fetchBinary(base, asset.output, fetchImpl, { timeoutMs, attempts, delayMs });
    return validateGlbBinary(bytes, asset);
  });

  const summary = {
    product: 'CALLORIA',
    baseUrl: base.href,
    expectedReleaseVersion: sourceReleaseManifest.releaseVersion,
    certificationState: deployedReleaseManifest.certificationState,
    pagesChecked: routeResults.length,
    htmlAssetReferencesChecked: checkedResources.size,
    staffModelsChecked: modelResults.length,
    staffModelBytes: modelResults.reduce((sum, item) => sum + item.bytes, 0),
    staffRuntime: diagnostics.runtime.staff.status,
    officeRuntime: diagnostics.runtime.office.status,
    staticPoseStaffModels: diagnostics.assets.filter((asset) => asset.renderMode === 'skinned-static-pose' || asset.renderMode === 'static-mesh').length,
    generatedAt: new Date().toISOString(),
    result: 'PASS'
  };

  if (writeSummary && process.env.GITHUB_STEP_SUMMARY) {
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, [
      '# CALLORIA production HTTP smoke',
      '',
      `- Result: **${summary.result}**`,
      `- Base URL: ${summary.baseUrl}`,
      `- Source release identity: ${summary.expectedReleaseVersion}`,
      `- HTML pages: ${summary.pagesChecked}/${HTML_ROUTES.length}`,
      `- First-party resources: ${summary.htmlAssetReferencesChecked}`,
      `- Staff GLB files: ${summary.staffModelsChecked}/${EXPECTED_STAFF_ASSETS}`,
      `- Staff runtime integration: ${summary.staffRuntime}`,
      `- Office runtime integration: ${summary.officeRuntime}`,
      `- Static-pose staff assets: ${summary.staticPoseStaffModels}`,
      `- GLB bytes verified by size, header and SHA-256: ${summary.staffModelBytes}`,
      `- Checked at: ${summary.generatedAt}`,
      '',
      '> This HTTP smoke verifies deployed page/resource delivery and the build-generated staff GLB manifest. It does not prove in-browser visual rendering or successful 3D scene placement.'
    ].join('\n') + '\n', 'utf8');
  }
  return summary;
}

function parseBaseUrlArgument(argv) {
  const prefix = '--base-url=';
  const arg = argv.find((item) => item.startsWith(prefix));
  return arg ? arg.slice(prefix.length) : 'https://calloria.vercel.app';
}

if (import.meta.url === `file://${process.argv[1]}`) {
  try {
    const summary = await runProductionSmoke({ baseUrl: parseBaseUrlArgument(process.argv.slice(2)), writeSummary: true });
    console.log(JSON.stringify(summary, null, 2));
  } catch (error) {
    const message = String(error?.stack || error?.message || error).slice(0, 12000);
    console.error(`CALLORIA production HTTP smoke failed: ${message}`);
    if (process.env.GITHUB_STEP_SUMMARY) {
      appendFileSync(process.env.GITHUB_STEP_SUMMARY, `\n# CALLORIA production HTTP smoke\n\n**Result: FAIL**\n\n\`\`\`text\n${message.replace(/```/g, "'''")}\n\`\`\`\n`, 'utf8');
    }
    process.exitCode = 1;
  }
}
