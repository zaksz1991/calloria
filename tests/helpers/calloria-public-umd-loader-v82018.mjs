/**
 * CALLORIA Node-test compatibility hook.
 *
 * The production browser engines in public/ are classic-script UMD files.
 * The application package is ESM (`type: module`), so Node otherwise treats
 * those .js files as ESM and createRequire()/default imports receive an empty
 * namespace instead of the UMD `module.exports` API. This test-only hook marks
 * only the known classic UMD files as CommonJS while Node runs tests.
 *
 * It does not alter source files, Vite output, or browser script semantics.
 * Requires the repository's pinned Node 22.16.0+ (module.registerHooks).
 */
import { registerHooks } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repositoryRoot = path.resolve(process.cwd());
const classicUmdFiles = new Set([
  'public/agent-workbench-engine.js',
  'public/billing-operations-engine.js',
  'public/career-progression-engine.js',
  'public/customer-journey-engine.js',
  'public/finance-reconciliation-engine.js',
  'public/knowledge-operations-engine.js',
  'public/learning-academy-engine.js',
  'public/live-floor-engine.js',
  'public/office-floor-engine.js',
  'public/office-routine-engine.js',
  'public/people-operations-engine.js',
  'public/performance-career-engine.js',
  'public/sales-operations-engine.js',
  'public/service-reliability-engine.js',
  'public/voice-of-customer-engine.js',
  'public/workforce-control-engine.js',
  'tests/fixtures/customer-journey-engine.v54.js'
]);

registerHooks({
  load(url, context, nextLoad) {
    if (!url.startsWith('file:')) return nextLoad(url, context);

    let filename;
    try {
      filename = fileURLToPath(url);
    } catch {
      return nextLoad(url, context);
    }

    const relativePath = path.relative(repositoryRoot, filename).split(path.sep).join('/');
    if (!classicUmdFiles.has(relativePath)) return nextLoad(url, context);

    return nextLoad(url, { ...context, format: 'commonjs' });
  }
});
