import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  calloriaUnity6IntegrationPlugin,
  transformCalloriaIndexHtml,
  transformCalloriaMainSource
} from '../build/calloria-unity6-integration-v82026.mjs';

const mainFixture = [
  "function open3dStationPanel(station){ $('#stationPanel')?.classList.remove('hidden'); }",
  "function close3dStationPanel(){ $('#stationPanel')?.classList.add('hidden'); }",
  "function enter3dFloor(){ if(productionWorld){document.body.classList.remove('calloria-assessment-mode');startPublicGameServices();$('#mouseLookNote')?.classList.add('hidden');document.body.classList.add('calloria-game-launch','calloria-game-playing');productionWorld.enter();} }",
  "function exit3dFloor(){ close3dStationPanel();productionWorld?.exit();document.body.classList.remove('calloria-game-playing'); }"
].join('\n');

function makeUnityBuild(root, dist = false) {
  const base = path.join(root, dist ? 'dist' : 'public', 'unity', 'calloria');
  const build = path.join(base, 'CALLORIA', 'Build');
  fs.mkdirSync(build, { recursive: true });
  for (const file of ['CALLORIA.loader.js', 'CALLORIA.data', 'CALLORIA.framework.js', 'CALLORIA.wasm']) {
    fs.writeFileSync(path.join(build, file), 'test-player-file');
  }
  const config = {
    schemaVersion: 1,
    unityVersion: '6000.3.30f1',
    buildTarget: 'WebGL',
    loaderUrl: '/unity/calloria/CALLORIA/Build/CALLORIA.loader.js',
    dataUrl: '/unity/calloria/CALLORIA/Build/CALLORIA.data',
    frameworkUrl: '/unity/calloria/CALLORIA/Build/CALLORIA.framework.js',
    codeUrl: '/unity/calloria/CALLORIA/Build/CALLORIA.wasm',
    streamingAssetsUrl: '/unity/calloria/CALLORIA/StreamingAssets',
    companyName: 'RuffNeck Entertainment',
    productName: 'CALLORIA',
    productVersion: '8.20.28',
    compression: 'disabled'
  };
  if (!dist) {
    fs.writeFileSync(path.join(base, 'calloria-unity-config.json'), JSON.stringify(config, null, 2));
  } else {
    fs.mkdirSync(base, { recursive: true });
    fs.writeFileSync(path.join(base, 'calloria-unity-config.json'), JSON.stringify(config, null, 2));
  }
}

test('main.js bridge uses the current production-world entry and exit anchors', () => {
  const transformed = transformCalloriaMainSource(mainFixture);
  assert.match(transformed, /async function enter3dFloor\(\)/);
  assert.match(transformed, /window\.CalloriaUnity6&&await window\.CalloriaUnity6\.isAvailable\(\)/);
  assert.match(transformed, /window\.CalloriaUnity6\.enter\(/);
  assert.match(transformed, /productionWorld\.enter\(\)/);
  assert.match(transformed, /window\.CalloriaUnity6\?\.exit\?\.\(\)/);
  assert.match(transformed, /open3dStationPanel\(\{id:Number\(detail\.stationId\)/);
  assert.match(transformed, /calloria:unity-practice-requested/);
  assert.match(transformed, /heading&&state\.hired\)heading\.textContent=label/);
  assert.match(transformed, /calloria:unity-progress/);
  assert.match(transformed, /LOADING UNITY 6 SIMULATION/);
  assert.match(transformed, /THREE\.JS WORKPLACE · FALLBACK MODE/);
  assert.match(transformed, /state\.roleTitle\|\|'Employee'/);
});

test('main.js transform refuses unknown source anchors instead of silently breaking launch', () => {
  assert.throws(() => transformCalloriaMainSource('function enter3dFloor(){}'), /anchors changed/);
});

test('index transform installs the Unity host before the existing CALLORIA main module', () => {
  const html = '<html><body><div id="worldCanvas"></div><script type="module" src="/js/main.js"></script></body></html>';
  const transformed = transformCalloriaIndexHtml(html);
  assert.ok(transformed.indexOf('/js/calloria-unity6-host.js') < transformed.indexOf('/js/main.js'));
  assert.match(transformed, /calloria-unity6-host\.css/);
  assert.match(transformed, /<script type=\"module\" src=\"\/js\/calloria-unity6-host\.js\"><\/script>/);
  assert.equal(transformCalloriaIndexHtml(transformed), transformed);
});

test('index transform upgrades an already-installed Unity host by loading the voice runtime before the host', () => {
  const html = '<html><body><div id="worldCanvas"></div><link rel="stylesheet" href="/js/calloria-unity6-host.css" /><script type="module" src="/js/calloria-unity6-host.js"></script><script type="module" src="/js/main.js"></script></body></html>';
  const transformed = transformCalloriaIndexHtml(html);
  assert.ok(transformed.indexOf('/js/calloria-unity6-voice-runtime-v82028.js') < transformed.indexOf('/js/calloria-unity6-host.js'));
  assert.equal(transformCalloriaIndexHtml(transformed), transformed);
});

test('index transform leaves non-simulator pages untouched', () => {
  const html = '<html><body><main>Customer care</main></body></html>';
  assert.equal(transformCalloriaIndexHtml(html), html);
});

test('Vite plugin transforms only js/main.js and leaves other modules untouched', () => {
  const plugin = calloriaUnity6IntegrationPlugin();
  const result = plugin.transform(mainFixture, '/repo/js/main.js');
  assert.match(result.code, /async function enter3dFloor/);
  assert.equal(plugin.transform(mainFixture, '/repo/js/customer-care.js'), null);
});

test('Vite plugin validates the Unity manifest and all production player files', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'calloria-unity6-pass-'));
  try {
    makeUnityBuild(root, false);
    makeUnityBuild(root, true);
    const plugin = calloriaUnity6IntegrationPlugin();
    plugin.configResolved({ root, build: { outDir: 'dist' } });
    assert.doesNotThrow(() => plugin.closeBundle());
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('Vite plugin rejects a manifest that points at a missing Unity player artifact', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'calloria-unity6-fail-'));
  try {
    makeUnityBuild(root, false);
    fs.unlinkSync(path.join(root, 'public/unity/calloria/CALLORIA/Build/CALLORIA.wasm'));
    const plugin = calloriaUnity6IntegrationPlugin();
    plugin.configResolved({ root, build: { outDir: 'dist' } });
    assert.throws(() => plugin.closeBundle(), /Referenced Web player file is missing/);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});


test('complete Vite config replacement preserves the repository build entries and registers Unity exactly once', () => {
  const root = path.resolve(import.meta.dirname, '..');
  const viteConfig = fs.readFileSync(path.join(root, 'replacements/vite.config.js'), 'utf8');
  assert.equal((viteConfig.match(/calloriaUnity6IntegrationPlugin\(\)/g) || []).length, 1);
  assert.match(viteConfig, /import \{ calloriaUnity6IntegrationPlugin \} from '\.\/build\/calloria-unity6-integration-v82026\.mjs';/);
  assert.match(viteConfig, /\.\.\.calloriaWorkforceDevelopmentSuitePluginsV8\(\)/);
  for (const entry of ['index.html', 'customer-care.html', 'case-desk.html', 'customer-360.html', 'voice-console.html', 'asset-inspector.html']) {
    assert.ok(viteConfig.includes(`'${entry}'`), `Vite config must preserve ${entry}`);
  }
  assert.ok(viteConfig.indexOf('calloriaSupervisorCommandCentreMobileV8170Plugin()') < viteConfig.indexOf('calloriaUnity6IntegrationPlugin()'));
});

test('Unity browser host preserves Input System controls and never resizes the WebGL canvas backing store manually', () => {
  const root = path.resolve(import.meta.dirname, '..');
  const host = fs.readFileSync(path.join(root, 'js/calloria-unity6-host.js'), 'utf8');
  const player = fs.readFileSync(path.join(root, 'unity/CALLORIA/Assets/Calloria/Scripts/CalloriaPlayerController.cs'), 'utf8');
  assert.match(host, /matchWebGLToCanvasSize: true/);
  assert.match(host, /safePath\(config\.loaderUrl/);
  assert.doesNotMatch(host, /canvas\.width\s*=/);
  assert.match(player, /using UnityEngine\.InputSystem;/);
  assert.doesNotMatch(player, /\bInput\.(GetAxis|GetTouch|touchCount|GetKey|GetMouseButton)/);
  assert.match(player, /Touchscreen\.current/);
  assert.match(player, /Keyboard\.current/);
  assert.match(player, /Mouse\.current/);
  assert.match(player, /moveActive/);
  assert.match(player, /HOLD TO RUN/);
  assert.match(player, /rightButton\.wasPressedThisFrame/);
  assert.match(player, /Cursor\.lockState = CursorLockMode\.Locked/);
  const bootstrap = fs.readFileSync(path.join(root, 'unity/CALLORIA/Assets/Calloria/Scripts/CalloriaRuntimeBootstrap.cs'), 'utf8');
  assert.match(bootstrap, /bridge\.AddComponent<CalloriaBridge>\(\)/);
  const editorBuild = fs.readFileSync(path.join(root, 'unity/CALLORIA/Assets/Editor/CalloriaUnityBuild.cs'), 'utf8');
  assert.match(editorBuild, /RequirePinnedEditor/);
  assert.match(editorBuild, /6000\.3\.30f1/);
  assert.match(editorBuild, /PlayerSettings\.WebGL\.dataCaching = true/);
});
