import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const repositoryRoot = path.resolve(here, '../..');
export const nodeExecutable = process.execPath;
const rootGuardPath = path.join(repositoryRoot, 'tools/calloria-build-preflight.mjs');
const guardSource = fs.readFileSync(rootGuardPath, 'utf8');

function quotedEntries(block) {
  return [...block.matchAll(/'([^']+)'/g)].map((match) => match[1]);
}
function requiredPaths() {
  const block = guardSource.match(/for \(const file of \[([\s\S]*?)\]\) requireFile\(file,/);
  if (!block) throw new Error('Unable to read CALLORIA preflight required-file list.');
  return quotedEntries(block[1]);
}
function workflowPaths() {
  const block = guardSource.match(/const PRODUCTION_WORKFLOWS = \[([\s\S]*?)\];/);
  if (!block) throw new Error('Unable to read CALLORIA production workflow list.');
  return quotedEntries(block[1]);
}
function writeFile(root, relative, contents = 'export {};\n') {
  const target = path.join(root, relative);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, contents);
}

export function createCalloriaPreflightFixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'calloria-preflight-v82021-'));
  const pkg = JSON.parse(fs.readFileSync(path.join(repositoryRoot, 'package.json'), 'utf8'));
  writeFile(root, 'package.json', `${JSON.stringify(pkg, null, 2)}\n`);
  writeFile(root, '.nvmrc', '22.16.0\n');
  writeFile(root, '.npmrc', 'strict-allow-scripts=true\n');
  writeFile(root, 'vercel.json', `${JSON.stringify({ installCommand: 'npm install', buildCommand: 'npm run build', outputDirectory: 'dist' })}\n`);
  writeFile(root, 'tools/calloria-build-preflight.mjs', guardSource);

  for (const relative of requiredPaths()) writeFile(root, relative);
  const diagnosticLoader = 'tests/helpers/calloria-public-umd-loader-v82018.mjs';
  const diagnosticTest = 'tests/calloria-public-umd-loader-v82018.test.mjs';
  writeFile(root, diagnosticLoader, 'export {};\n');
  writeFile(root, diagnosticTest, 'export {};\n');
  writeFile(root, 'tools/calloria-build-artifact-audit.mjs', 'export {};\n');
  writeFile(root, 'tools/calloria-navigation-integrity-audit.mjs', 'export {};\n');
  writeFile(root, 'tools/calloria-v8-integration-audit.mjs', 'export {};\n');
  writeFile(root, 'tools/calloria-node-test-diagnostic-v8172.mjs', [
    `const umdTestLoader = '${diagnosticLoader}';`,
    "const aggregateArgs = ['--import', umdTestLoader, '--test', '--test-concurrency=1'];",
    "const isolatedArgs = ['--import', umdTestLoader, '--test', '--test-reporter=spec'];",
    'export { aggregateArgs, isolatedArgs };'
  ].join('\n') + '\n');
  const workflow = [
    'name: CALLORIA test workflow fixture',
    'jobs:',
    '  test:',
    '    steps:',
    '      - run: node tools/calloria-node-test-diagnostic-v8172.mjs',
    '      - if: always()',
    '        uses: actions/upload-artifact@v4',
    '        with:',
    '          path: calloria-test-diagnostics/'
  ].join('\n') + '\n';
  for (const relative of workflowPaths()) writeFile(root, relative, workflow);

  // A minimal, structurally valid multi-entry Vite config exercises import and entry guards.
  writeFile(root, 'vite.config.js', [
    "import plugin from './build/plugin.js';",
    "import path from 'node:path';",
    "export default { plugins: [plugin], build: { rollupOptions: { input: { main: path.resolve(process.cwd(), 'index.html'), widget: path.resolve(process.cwd(), 'widgets/calloria-chat.js') } } } };"
  ].join('\n') + '\n');
  writeFile(root, 'build/plugin.js', 'export default {};\n');
  writeFile(root, 'index.html', '<!doctype html><html><body></body></html>\n');
  writeFile(root, 'widgets/calloria-chat.js', 'export {};\n');

  for (const [dependency, version] of [
    ['vite', '6.4.5'],
    ['three', '0.170.0'],
    ['@supabase/supabase-js', '2.119.0'],
    ['esbuild', '0.25.12']
  ]) writeFile(root, `node_modules/${dependency}/package.json`, `${JSON.stringify({ name: dependency, version })}\n`);

  return { root, pkg, cleanup: () => fs.rmSync(root, { recursive: true, force: true }) };
}

export function runCalloriaPreflight(root, mode = '--manifest', env = {}) {
  return spawnSync(nodeExecutable, ['tools/calloria-build-preflight.mjs', mode], {
    cwd: root,
    encoding: 'utf8',
    env: { ...process.env, ...env },
    timeout: 30000
  });
}
