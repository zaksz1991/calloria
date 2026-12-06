'use strict';

/**
 * CALLORIA test-only CommonJS bridge for legacy browser UMD scripts.
 *
 * CALLORIA is an ES-module package, but several long-lived browser engines are
 * intentionally plain UMD scripts under public/ and tests/fixtures/. Node 22
 * otherwise treats their .js files as ES modules when they are loaded through
 * createRequire(), which returns an empty namespace for scripts that publish
 * their API through module.exports/globalThis.
 *
 * This preload intercepts only .js files inside those two test asset folders
 * and compiles them as CommonJS. It does not alter application source or Vite's
 * browser runtime. It is enabled only for the regression-test workflow step.
 */
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');

const root = path.resolve(process.env.GITHUB_WORKSPACE || process.cwd());
const allowedRoots = [
  path.join(root, 'public'),
  path.join(root, 'tests', 'fixtures')
];
const originalRequire = Module.prototype.require;

function isInside(parent, candidate) {
  const relative = path.relative(parent, candidate);
  return relative === '' || (!relative.startsWith(`..${path.sep}`) && relative !== '..' && !path.isAbsolute(relative));
}

function isLegacyUmdPath(filename) {
  return typeof filename === 'string'
    && filename.endsWith('.js')
    && allowedRoots.some((directory) => isInside(directory, filename));
}

Module.prototype.require = function calloriaUmdAwareRequire(request) {
  let resolved;
  try {
    resolved = Module._resolveFilename(request, this, false);
  } catch (_) {
    return originalRequire.call(this, request);
  }

  if (!isLegacyUmdPath(resolved) || resolved.startsWith('node:')) {
    return originalRequire.call(this, request);
  }

  const cached = Module._cache[resolved];
  if (cached) return cached.exports;

  const source = fs.readFileSync(resolved, 'utf8');

  // Keep any genuine ES module on Node's normal loader path.
  if (/^\s*(?:import|export)\s/m.test(source)) {
    return originalRequire.call(this, request);
  }

  const child = new Module(resolved, this);
  child.filename = resolved;
  child.paths = Module._nodeModulePaths(path.dirname(resolved));
  Module._cache[resolved] = child;
  this.children.push(child);

  try {
    child._compile(source, resolved);
    child.loaded = true;
    return child.exports;
  } catch (error) {
    delete Module._cache[resolved];
    this.children = this.children.filter((entry) => entry !== child);
    throw error;
  }
};
