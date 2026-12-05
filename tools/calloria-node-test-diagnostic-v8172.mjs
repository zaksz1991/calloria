#!/usr/bin/env node
/**
 * CALLORIA Node test diagnostics — public job-summary evidence (v8.17.5).
 *
 * Keeps the existing v8.17.2 aggregate-first gate and per-file isolation,
 * and adds bounded, redacted failure excerpts to GITHUB_STEP_SUMMARY.
 * The exit code remains non-zero whenever the aggregate suite fails.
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
fs.rmSync(outputDir, { recursive: true, force: true });
fs.mkdirSync(outputDir, { recursive: true });

const startedAt = new Date().toISOString();
const records = [];
const aggregateLogPath = path.join(outputDir, 'aggregate-test-run.log');
const summaryJsonPath = path.join(outputDir, 'summary.json');
const summaryMarkdownPath = path.join(outputDir, 'summary.md');

function redact(value) {
  let result = String(value ?? '');
  const secrets = Object.entries(process.env)
    .filter(([key, secret]) => /SECRET|TOKEN|PASSWORD|API_KEY|ANON_KEY|SERVICE_ROLE|PRIVATE_KEY/i.test(key)
      && typeof secret === 'string' && secret.length >= 8)
    .map(([, secret]) => secret)
    .sort((a, b) => b.length - a.length);
  for (const secret of secrets) result = result.split(secret).join('[REDACTED]');
  result = result.replace(/(Bearer\s+)[A-Za-z0-9._~+\/-]{16,}/gi, '$1[REDACTED]');
  result = result.replace(/((?:api[_-]?key|access[_-]?token|refresh[_-]?token|service[_-]?role[_-]?key|password|secret)\s*[=:]\s*["']?)[^\s"',;}]+/gi, '$1[REDACTED]');
  return result;
}

function writeLog(filePath, title, result, durationMs) {
  const stdout = redact(typeof result.stdout === 'string' ? result.stdout : '');
  const stderr = redact(typeof result.stderr === 'string' ? result.stderr : '');
  const error = result.error ? redact(result.error.message || result.error) : '';
  const contents = [
    title,
    `Exit code: ${result.status ?? 'not available'}`,
    `Signal: ${result.signal || 'none'}`,
    `Duration: ${durationMs}ms`,
    error ? `Spawn error: ${error}` : '',
    '',
    '--- STDOUT ---', stdout,
    '--- STDERR ---', stderr,
    ''
  ].join('\n');
  fs.writeFileSync(filePath, contents, 'utf8');
  return { stdout, stderr, error: error || null, contents };
}

function runNodeTest(args, timeoutMs) {
  const started = Date.now();
  const result = spawnSync(process.execPath, args, {
    cwd: root,
    encoding: 'utf8',
    timeout: timeoutMs,
    maxBuffer: 64 * 1024 * 1024,
    env: process.env,
    windowsHide: true
  });
  return { result, durationMs: Date.now() - started };
}

function tailExcerpt(stdout, stderr, error, { maxLines = 20, maxChars = 3600 } = {}) {
  const combined = redact([stdout, stderr, error].filter(Boolean).join('\n').trim());
  if (!combined) return '(No test output was captured. See the linked diagnostic log.)';
  const lines = combined.split(/\r?\n/).slice(-maxLines);
  let excerpt = lines.join('\n');
  if (excerpt.length > maxChars) excerpt = `[Earlier output omitted]\n${excerpt.slice(-maxChars)}`;
  return excerpt;
}

function asMarkdownCode(excerpt) {
  // Indented code keeps arbitrary test output from being interpreted as Markdown.
  return excerpt.split(/\r?\n/).map((line) => `    ${line}`).join('\n');
}

function appendPublicFailureEvidence(markdown, aggregateExcerpt, failedRecords, aggregatePassed) {
  const sections = [];
  if (aggregatePassed) return markdown;
  sections.push('## Failure evidence (redacted excerpts)', '');
  if (failedRecords.length) {
    let remainingChars = 10500;
    for (const record of failedRecords) {
      if (remainingChars <= 0) {
        sections.push('_Additional failure excerpts are in the per-file log artifacts._', '');
        break;
      }
      const excerpt = (record.failureExcerpt || '').slice(-Math.min(2600, remainingChars));
      sections.push(`### ${record.file}`, '', asMarkdownCode(excerpt), '');
      remainingChars -= excerpt.length;
    }
  } else {
    sections.push('### Aggregate-only failure', '',
      'Every test file passed in isolation, but the combined suite failed. This points to a possible order, concurrency, shared-state, or shared-resource interaction.', '',
      asMarkdownCode(aggregateExcerpt || '(No aggregate output was captured; see aggregate-test-run.log.)'), '');
  }
  return `${markdown}\n${sections.join('\n')}\n`;
}

function writeEarlyFailure(message) {
  fs.writeFileSync(aggregateLogPath, `${message}\n`, 'utf8');
  const summary = {
    schemaVersion: 3, startedAt, finishedAt: new Date().toISOString(), node: process.version,
    platform: process.platform, totalFiles: 0, aggregatePassed: false, aggregateExitCode: null,
    isolationPerformed: false, results: [], missingRequired: [], error: message
  };
  fs.writeFileSync(summaryJsonPath, `${JSON.stringify(summary, null, 2)}\n`, 'utf8');
  const markdown = `# CALLORIA Node Test Diagnostics\n\n${message}\n`;
  fs.writeFileSync(summaryMarkdownPath, markdown, 'utf8');
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${markdown}\n`, 'utf8');
  console.error(message);
  process.exit(1);
}

if (!fs.existsSync(testsRoot) || !fs.statSync(testsRoot).isDirectory()) {
  writeEarlyFailure(`Tests directory is missing: ${testsRoot}`);
}

// Exact expansion order for package.json: tests/*.test.mjs followed by the explicit CJS file.
const mjsFiles = fs.readdirSync(testsRoot)
  .filter((name) => name.endsWith('.test.mjs'))
  .sort((a, b) => a < b ? -1 : a > b ? 1 : 0);
const commitmentFile = 'commitment-engine-v69.test.cjs';
const testFiles = mjsFiles.map((name) => path.join(testsRoot, name));
const commitmentPath = path.join(testsRoot, commitmentFile);
const missingRequired = [];
if (fs.existsSync(commitmentPath)) testFiles.push(commitmentPath);
else missingRequired.push(path.posix.join('tests', commitmentFile));

if (testFiles.length === 0 || mjsFiles.length === 0 || missingRequired.length > 0) {
  const message = missingRequired.length
    ? `Required npm test file(s) are missing: ${missingRequired.join(', ')}`
    : 'No tests/*.test.mjs files matched package.json npm test patterns.';
  writeEarlyFailure(message);
}

console.log(`CALLORIA v8.17.5: running aggregate Node test suite across ${testFiles.length} files.`);
const aggregateTimeout = Number(process.env.CALLORIA_AGGREGATE_TEST_TIMEOUT_MS || 600000);
const aggregateRun = runNodeTest(['--test', ...testFiles], aggregateTimeout);
const aggregateResult = aggregateRun.result;
const aggregateLog = writeLog(aggregateLogPath, `Aggregate Node test run (${testFiles.length} files)`, aggregateResult, aggregateRun.durationMs);
const aggregatePassed = aggregateResult.status === 0 && !aggregateResult.error;
if (aggregatePassed) {
  console.log(redact(aggregateResult.stdout || 'Aggregate test suite passed.'));
} else {
  console.error('Aggregate test suite failed. Running per-file isolation to identify failures.');
  const isolationTimeout = Number(process.env.CALLORIA_TEST_FILE_TIMEOUT_MS || 120000);
  for (let index = 0; index < testFiles.length; index += 1) {
    const absolute = testFiles[index];
    const relative = path.posix.join('tests', path.basename(absolute));
    const safeName = path.basename(absolute).replace(/[^a-zA-Z0-9._-]/g, '_');
    const logName = `${String(index + 1).padStart(3, '0')}-${safeName}.log`;
    const logPath = path.join(outputDir, logName);
    const isolatedRun = runNodeTest(['--test', '--test-reporter=spec', absolute], isolationTimeout);
    const isolatedResult = isolatedRun.result;
    const isolatedLog = writeLog(logPath, `Isolated Node test file: ${relative}`, isolatedResult, isolatedRun.durationMs);
    const passed = isolatedResult.status === 0 && !isolatedResult.error;
    const record = {
      file: relative,
      passed,
      exitCode: isolatedResult.status,
      signal: isolatedResult.signal,
      durationMs: isolatedRun.durationMs,
      timedOut: isolatedResult.error?.code === 'ETIMEDOUT',
      spawnError: isolatedResult.error ? redact(isolatedResult.error.message || isolatedResult.error) : null,
      log: logName
    };
    if (!passed) {
      record.failureExcerpt = tailExcerpt(isolatedLog.stdout, isolatedLog.stderr, isolatedLog.error);
    }
    records.push(record);
    console.log(`[${index + 1}/${testFiles.length}] ${passed ? 'PASS' : 'FAIL'} ${relative} (${isolatedRun.durationMs}ms)`);
    if (!passed) console.error(record.failureExcerpt);
  }
}

const finishedAt = new Date().toISOString();
const failed = records.filter((item) => !item.passed);
const aggregateExcerpt = aggregatePassed ? '' : tailExcerpt(aggregateLog.stdout, aggregateLog.stderr, aggregateLog.error, { maxLines: 24, maxChars: 4200 });
const summary = {
  schemaVersion: 3,
  startedAt,
  finishedAt,
  node: process.version,
  platform: process.platform,
  totalFiles: testFiles.length,
  aggregatePassed,
  aggregateExitCode: aggregateResult.status,
  aggregateSignal: aggregateResult.signal,
  aggregateDurationMs: aggregateRun.durationMs,
  aggregateTimedOut: aggregateResult.error?.code === 'ETIMEDOUT',
  isolationPerformed: !aggregatePassed,
  isolatedFilesPassed: aggregatePassed ? null : records.length - failed.length,
  isolatedFilesFailed: aggregatePassed ? null : failed.length,
  aggregateFailureExcerpt: failed.length ? null : aggregateExcerpt || null,
  results: records
};
fs.writeFileSync(summaryJsonPath, `${JSON.stringify(summary, null, 2)}\n`, 'utf8');

let markdown = [
  '# CALLORIA Node Test Diagnostics', '',
  `- Started: ${startedAt}`,
  `- Finished: ${finishedAt}`,
  `- Node: ${process.version}`,
  `- Test files discovered: ${testFiles.length}`,
  `- Aggregate suite: ${aggregatePassed ? 'PASS' : 'FAIL'}`,
  `- Aggregate exit code: ${aggregateResult.status ?? 'unknown'}`,
  `- Aggregate duration: ${aggregateRun.durationMs}ms`,
  `- Per-file isolation performed: ${!aggregatePassed ? 'yes' : 'no'}`,
  ...(aggregatePassed ? [] : [`- Isolated files passed: ${records.length - failed.length}`, `- Isolated files failed: ${failed.length}`]), '',
  '## Aggregate log', '', '`aggregate-test-run.log`', '',
  ...(aggregatePassed ? [] : [
    '## Per-file isolation results', '',
    '| Status | Test file | Duration | Log |', '|---|---|---:|---|',
    ...records.map((item) => `| ${item.passed ? 'PASS' : 'FAIL'} | \`${item.file}\` | ${item.durationMs}ms | \`${item.log}\` |`), '',
    ...(failed.length
      ? ['## Failing test files', '', ...failed.map((item) => `- \`${item.file}\`: exit=${item.exitCode ?? 'unknown'}; signal=${item.signal || 'none'}; timeout=${item.timedOut}; ${item.spawnError || ''}`)]
      : ['## Per-file isolation', '', 'All files passed separately. The failure occurs only in the aggregate suite, suggesting an order-, concurrency-, or shared-resource interaction.'])
  ]), ''
].join('\n');
markdown = appendPublicFailureEvidence(markdown, aggregateExcerpt, failed, aggregatePassed);
fs.writeFileSync(summaryMarkdownPath, markdown, 'utf8');
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${markdown}\n`, 'utf8');

console.log(`\nAggregate Node suite: ${aggregatePassed ? 'PASS' : 'FAIL'}.`);
console.log(`Diagnostic reports: ${path.relative(root, outputDir)}`);
if (!aggregatePassed) process.exitCode = 1;
