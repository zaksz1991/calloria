#!/usr/bin/env node
/**
 * CALLORIA v8.17.1 — per-file Node test diagnostics.
 * Runs the exact test-file set used by package.json's npm test script, one file
 * per Node process, preserving the original non-zero failure gate while writing
 * a readable log and machine-readable summary for GitHub Actions artifacts.
 * No application runtime, database, or business logic is modified.
 */
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { spawnSync } from 'node:child_process';

const root = process.cwd();
const testsRoot = path.join(root, 'tests');
const outputArg = process.env.CALLORIA_TEST_DIAGNOSTICS_DIR || 'calloria-test-diagnostics';
const outputDir = path.resolve(root, outputArg);
const relativeOutput = path.relative(root, outputDir);
if (!relativeOutput || relativeOutput.startsWith('..') || path.isAbsolute(relativeOutput)) {
  throw new Error(`Diagnostics directory must be inside the repository: ${outputArg}`);
}
if (!fs.existsSync(testsRoot) || !fs.statSync(testsRoot).isDirectory()) {
  throw new Error(`Tests directory is missing: ${testsRoot}`);
}

const testFiles = fs.readdirSync(testsRoot)
  .filter((name) => name.endsWith('.test.mjs') || name === 'commitment-engine-v69.test.cjs')
  .sort((a, b) => a.localeCompare(b));
if (testFiles.length === 0) throw new Error('No test files matched npm test script patterns.');

fs.rmSync(outputDir, { recursive: true, force: true });
fs.mkdirSync(outputDir, { recursive: true });
const records = [];
const startedAt = new Date().toISOString();
const timeoutMs = Number(process.env.CALLORIA_TEST_FILE_TIMEOUT_MS || 180000);

for (let index = 0; index < testFiles.length; index += 1) {
  const name = testFiles[index];
  const absolute = path.join(testsRoot, name);
  const relative = path.posix.join('tests', name);
  const safeName = name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const logPath = path.join(outputDir, `${String(index + 1).padStart(3, '0')}-${safeName}.log`);
  const start = Date.now();
  const result = spawnSync(process.execPath, ['--test', '--test-reporter=spec', absolute], {
    cwd: root,
    encoding: 'utf8',
    timeout: timeoutMs,
    maxBuffer: 32 * 1024 * 1024,
    env: process.env
  });
  const durationMs = Date.now() - start;
  const stdout = typeof result.stdout === 'string' ? result.stdout : '';
  const stderr = typeof result.stderr === 'string' ? result.stderr : '';
  const spawnError = result.error ? String(result.error.message || result.error) : null;
  const log = [
    `CALLORIA Node test file: ${relative}`,
    `Exit code: ${result.status ?? 'not available'}`,
    `Signal: ${result.signal || 'none'}`,
    `Duration: ${durationMs}ms`,
    spawnError ? `Spawn error: ${spawnError}` : '',
    '', stdout, stderr
  ].filter(Boolean).join('\n');
  fs.writeFileSync(logPath, log, 'utf8');
  const passed = result.status === 0 && !result.error;
  records.push({
    file: relative,
    passed,
    exitCode: result.status,
    signal: result.signal,
    durationMs,
    timedOut: Boolean(result.error?.code === 'ETIMEDOUT'),
    spawnError,
    log: path.posix.join(relativeOutput.split(path.sep).join('/'), path.basename(logPath))
  });
  console.log(`[${index + 1}/${testFiles.length}] ${passed ? 'PASS' : 'FAIL'} ${relative} (${durationMs}ms)`);
  if (!passed) {
    const lines = log.split(/\r?\n/);
    console.error(lines.slice(-100).join('\n'));
  }
}

const finishedAt = new Date().toISOString();
const passedCount = records.filter((item) => item.passed).length;
const failed = records.filter((item) => !item.passed);
const summary = {
  schemaVersion: 1,
  generatedAt: finishedAt,
  startedAt,
  finishedAt,
  node: process.version,
  platform: process.platform,
  totalFiles: records.length,
  passedFiles: passedCount,
  failedFiles: failed.length,
  totalDurationMs: records.reduce((sum, item) => sum + item.durationMs, 0),
  results: records
};
fs.writeFileSync(path.join(outputDir, 'summary.json'), `${JSON.stringify(summary, null, 2)}\n`, 'utf8');
const markdown = [
  '# CALLORIA Node Test Diagnostics', '',
  `- Started: ${startedAt}`,
  `- Finished: ${finishedAt}`,
  `- Node: ${process.version}`,
  `- Files: ${records.length}`,
  `- Passed: ${passedCount}`,
  `- Failed: ${failed.length}`,
  `- Duration: ${summary.totalDurationMs}ms`, '',
  '## Per-file results', '',
  '| Status | Test file | Duration | Log |',
  '|---|---|---:|---|',
  ...records.map((item) => `| ${item.passed ? 'PASS' : 'FAIL'} | \`${item.file}\` | ${item.durationMs}ms | \`${path.basename(item.log)}\` |`),
  '',
  failed.length ? '## Failures' : '## Failures\n\nNone.',
  ...failed.map((item) => `- \`${item.file}\`: exit=${item.exitCode ?? 'unknown'}; signal=${item.signal || 'none'}; timeout=${item.timedOut}; ${item.spawnError || ''}`),
  ''
].join('\n');
fs.writeFileSync(path.join(outputDir, 'summary.md'), markdown, 'utf8');
console.log(`\nNode test diagnostics: ${passedCount}/${records.length} files passed; ${failed.length} failed.`);
console.log(`Diagnostic reports: ${path.relative(root, outputDir)}`);
if (failed.length) process.exitCode = 1;
