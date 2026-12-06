import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  calloriaGLBStaffRuntimePlugin,
  __calloriaGLBStaffRuntimeTest as contract
} from '../build/calloria-glb-staff-runtime-plugin.mjs';

// Build the fixture from the plugin's published upstream anchors. The previous
// fixture described the pre-v2.8 idle branch and therefore did not represent
// the actual input module guarded by the current transform.
const fixture = [
  "import * as THREE from 'three';",
  contract.LOADER_IMPORT,
  "import { clone as cloneSkeleton } from 'three/addons/utils/SkeletonUtils.js';",
  'export async function integrateCalloriaGLBStaff({ staff }) {',
  contract.LOADER_CREATE,
  '  const loadedModels = new Map();',
  '  const rejected = [];',
  '  const candidates = [];',
  '  const maxCandidates = 3;',
  '  const staffTargets = staff.filter(Boolean);',
  '  const replacements = [];',
  '  const scene = { remove() {} };',
  '  for (const asset of candidates.slice(0, maxCandidates)) {',
  '    try {',
  '      const gltf = await loader.loadAsync(asset.url);',
  '      const metrics = inspectRuntimeModel(gltf);',
  '      const humanScale = metrics.size.y >= 1.0 && metrics.size.y <= 2.6;',
  contract.RIG_CHECK,
  '      const geometryValid = metrics.triangleCount > 0 && metrics.triangleCount <= maxTriangles && metrics.meshCount <= 90;',
  '      const texturesValid = metrics.maxTextureEdge <= 4096;',
  '      const requiredExtensions = gltf.parser?.json?.extensionsRequired || [];',
  contract.EXTENSION_CHECK,
  contract.REJECTION_CHECK,
  '        rejected.push({ id: asset.id }); continue;',
  '      }',
  contract.MODEL_STORE,
  '    } catch (error) { rejected.push({ id: asset.id, reason: String(error) }); }',
  '  }',
  '  const usable = [...loadedModels.values()];',
  '  for (const person of staffTargets) {',
  '    let selected = null; let clip = null; let useProceduralIdle = false;',
  '    let useStaticModel = false;',
  '    for (let offset = 0; offset < usable.length; offset += 1) {',
  '      const candidate = usable[offset];',
  '      const candidateClip = chooseClip(candidate.gltf.animations, Boolean(person.seated));',
  '      if (candidateClip) { selected = candidate; clip = candidateClip; break; }',
  contract.STATIC_IDLE_BRANCH,
  '    }',
  '    const clonedRoot = selected?.gltf?.scene?.clone?.(true);',
  '    const idleProfile = useProceduralIdle ? createProceduralIdlePose(clonedRoot) : null;',
  contract.NO_MOTION_GUARD,
  '      scene.remove(wrapper); continue;',
  '    }',
  '    replacements.push({ wrapper, mixer, person, idleProfile, phase: 0, staticModel: useStaticModel });',
  '  }',
  '  const status = {',
  contract.LOADED_STATUS,
  '    fallback: Math.max(0, staff.length - replacements.length)',
  '  };',
  '  return { status };',
  '}'
].join('\n');

function runTransform(source = fixture) {
  return calloriaGLBStaffRuntimePlugin().transform.call(
    { error(message) { throw new Error(message); } },
    source,
    '/repo/js/glb-world-integration.js'
  );
}

test('registers Meshopt decoder in the staff GLB loader', () => {
  const result = runTransform();
  assert.match(result.code, /import \{ MeshoptDecoder \} from 'three\/addons\/libs\/meshopt_decoder\.module\.js';/);
  assert.match(result.code, /loader\.setMeshoptDecoder\(MeshoptDecoder\);/);
});

test('removes the arbitrary minimum bone-count rejection', () => {
  const result = runTransform();
  assert.doesNotMatch(result.code, /metrics\.boneCount >= 15/);
  assert.match(result.code, /const hasUsableRig = metrics\.skinnedMeshCount > 0 && metrics\.skeletonCount > 0;/);
});

test('allows Meshopt while rejecting unsupported Draco compression', () => {
  const result = runTransform();
  assert.match(result.code, /requiredExtensions\.includes\('KHR_draco_mesh_compression'\)/);
  assert.doesNotMatch(result.code, /extensions\.includes\('EXT_meshopt_compression'\)/);
});

test('permits mesh-only GLBs at standing positions but protects seated positions', () => {
  const result = runTransform();
  assert.match(result.code, /if \(!person\.seated\) \{[\s\S]*?if \(!candidate\.hasUsableRig\) \{[\s\S]*?useStaticModel = true;/);
  assert.match(result.code, /if \(!clip && !idleProfile && !useStaticModel\)/);
});

test('reports animated and static replacements separately', () => {
  const result = runTransform();
  assert.match(result.code, /animatedLoaded: replacements\.filter/);
  assert.match(result.code, /staticLoaded: replacements\.filter/);
  assert.match(result.code, /Static GLB — no embedded animation/);
});

test('is idempotent and ignores unrelated modules', () => {
  const plugin = calloriaGLBStaffRuntimePlugin();
  const first = plugin.transform.call({ error(message) { throw new Error(message); } }, fixture, '/repo/js/glb-world-integration.js');
  assert.equal(plugin.transform.call({}, first.code, '/repo/js/glb-world-integration.js'), null);
  assert.equal(plugin.transform.call({}, fixture, '/repo/js/main.js'), null);
});

test('fails closed if the upstream legacy source contract changes', () => {
  const changed = fixture.replace(contract.RIG_CHECK, 'const rigValid = true;');
  assert.throws(() => runTransform(changed), /expected exactly one legacy 15-bone restriction anchor/);
});

test('Vite registers the current static staff copy and validated CC0 bundle in dependency order', async () => {
  const vite = await readFile(new URL('../vite.config.js', import.meta.url), 'utf8');
  const staticPosition = vite.indexOf('calloriaStaticGLBStaffPlugin()');
  const bundlePosition = vite.indexOf('calloriaCC0StaffGLBBundlePlugin()');
  const avatarPosition = vite.indexOf('calloriaCustomerAvatarPlugin()');
  assert.ok(staticPosition >= 0);
  assert.ok(bundlePosition > staticPosition);
  assert.ok(avatarPosition > bundlePosition);
  assert.doesNotMatch(vite, /calloriaGLBStaffRuntimePlugin\(\)/);
});
