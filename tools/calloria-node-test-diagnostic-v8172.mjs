#!/usr/bin/env node
/**
 * CALLORIA production Node-test diagnostics.
 *
 * The production gate now runs the exact npm-test file set serially across
 * files. This avoids hidden dependence on concurrent file scheduling while
 * keeping every assertion active. If the serial aggregate fails, each file
 * is rerun independently and detailed, redacted logs are written.
 *
 * The historical filename is retained because package preflight and both
 * production workflows deliberately pin this path.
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
const aggregateLogPath = path.join(outputDir, 'aggregate-test-run.log');
const summaryJsonPath = path.join(outputDir, 'summary.json');
const summaryMarkdownPath = path.join(outputDir, 'summary.md');
const SERIAL_CONCURRENCY = 1;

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
  return { result, durationMs: Date.now() - started, args };
}

function writeLog(filePath, title, execution) {
  const { result, durationMs, args } = execution;
  const stdout = redact(typeof result.stdout === 'string' ? result.stdout : '');
  const stderr = redact(typeof result.stderr === 'string' ? result.stderr : '');
  const error = result.error ? redact(result.error.message || result.error) : '';
  const contents = [
    title,
    `Command: ${process.execPath} ${args.join(' ')}`,
    `Exit code: ${result.status ?? 'not available'}`,
    `Signal: ${result.signal || 'none'}`,
    `Duration: ${durationMs}ms`,
    error ? `Spawn error: ${error}` : '',
    '', '--- STDOUT ---', stdout,
    '--- STDERR ---', stderr, ''
  ].join('\n');
  fs.writeFileSync(filePath, contents, 'utf8');
  return { stdout, stderr, error: error || null, contents };
}

function tailExcerpt(stdout, stderr, error, maxLines = 24, maxChars = 4200) {
  const combined = redact([stdout, stderr, error].filter(Boolean).join('\n').trim());
  if (!combined) return '(No test output was captured. See the linked diagnostic log.)';
  const lines = combined.split(/\r?\n/).slice(-maxLines);
  let excerpt = lines.join('\n');
  if (excerpt.length > maxChars) excerpt = `[Earlier output omitted]\n${excerpt.slice(-maxChars)}`;
  return excerpt;
}

function asMarkdownCode(excerpt) {
  return String(excerpt).split(/\r?\n/).map((line) => `    ${line}`).join('\n');
}

function writeEarlyFailure(message) {
  fs.writeFileSync(aggregateLogPath, `${message}\n`, 'utf8');
  const summary = {
    schemaVersion: 4,
    startedAt,
    finishedAt: new Date().toISOString(),
    node: process.version,
    platform: process.platform,
    concurrency: SERIAL_CONCURRENCY,
    totalFiles: 0,
    aggregatePassed: false,
    aggregateExitCode: null,
    isolationPerformed: false,
    results: [],
    error: message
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

// Match package.json's file set exactly: tests/*.test.mjs, then the explicit CJS file.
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

console.log(`CALLORIA CI test gate: running ${testFiles.length} test files with cross-file concurrency=${SERIAL_CONCURRENCY}.`);
const aggregateTimeout = Number(process.env.CALLORIA_AGGREGATE_TEST_TIMEOUT_MS || 600000);
const isolationTimeout = Number(process.env.CALLORIA_TEST_FILE_TIMEOUT_MS || 120000);
const aggregateArgs = ['--test', `--test-concurrency=${SERIAL_CONCURRENCY}`, ...testFiles];
const aggregateRun = runNodeTest(aggregateArgs, aggregateTimeout);
const aggregateLog = writeLog(aggregateLogPath, `Serial aggregate Node test run (${testFiles.length} files; concurrency=${SERIAL_CONCURRENCY})`, aggregateRun);
const aggregateResult = aggregateRun.result;
const aggregatePassed = aggregateResult.status === 0 && !aggregateResult.error;
const records = [];

if (aggregatePassed) {
  console.log(redact(aggregateResult.stdout || 'Serial aggregate test suite passed.'));
} else {
  console.error('Serial aggregate test suite failed. Running per-file isolation to identify failing files.');
  for (let index = 0; index < testFiles.length; index += 1) {
    const absolute = testFiles[index];
    const relative = path.posix.join('tests', path.basename(absolute));
    const safeName = path.basename(absolute).replace(/[^a-zA-Z0-9._-]/g, '_');
    const logName = `${String(index + 1).padStart(3, '0')}-${safeName}.log`;
    const logPath = path.join(outputDir, logName);
    const isolatedRun = runNodeTest(['--test', '--test-reporter=spec', absolute], isolationTimeout);
    const isolatedLog = writeLog(logPath, `Isolated Node test file: ${relative}`, isolatedRun);
    const isolatedResult = isolatedRun.result;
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
    if (!passed) record.failureExcerpt = tailExcerpt(isolatedLog.stdout, isolatedLog.stderr, isolatedLog.error, 20, 3200);
    records.push(record);
    console.log(`[${index + 1}/${testFiles.length}] ${passed ? 'PASS' : 'FAIL'} ${relative} (${isolatedRun.durationMs}ms)`);
    if (!passed) console.error(record.failureExcerpt);
  }
}

const finishedAt = new Date().toISOString();
const failed = records.filter((item) => !item.passed);
const aggregateExcerpt = aggregatePassed ? null : tailExcerpt(aggregateLog.stdout, aggregateLog.stderr, aggregateLog.error);
const summary = {
  schemaVersion: 4,
  startedAt,
  finishedAt,
  node: process.version,
  platform: process.platform,
  concurrency: SERIAL_CONCURRENCY,
  totalFiles: testFiles.length,
  aggregatePassed,
  aggregateExitCode: aggregateResult.status,
  aggregateSignal: aggregateResult.signal,
  aggregateDurationMs: aggregateRun.durationMs,
  aggregateTimedOut: aggregateResult.error?.code === 'ETIMEDOUT',
  isolationPerformed: !aggregatePassed,
  isolatedFilesPassed: aggregatePassed ? null : records.length - failed.length,
  isolatedFilesFailed: aggregatePassed ? null : failed.length,
  aggregateFailureExcerpt: failed.length ? null : aggregateExcerpt,
  results: records
};
fs.writeFileSync(summaryJsonPath, `${JSON.stringify(summary, null, 2)}\n`, 'utf8');

const markdown = [
  '# CALLORIA Node Test Diagnostics', '',
  `- Started: ${startedAt}`,
  `- Finished: ${finishedAt}`,
  `- Node: ${process.version}`,
  `- Test files discovered: ${testFiles.length}`,
  `- Cross-file concurrency: ${SERIAL_CONCURRENCY}`,
  `- Aggregate serial suite: ${aggregatePassed ? 'PASS' : 'FAIL'}`,
  `- Aggregate exit code: ${aggregateResult.status ?? 'unknown'}`,
  `- Aggregate duration: ${aggregateRun.durationMs}ms`,
  `- Per-file isolation performed: ${aggregatePassed ? 'no' : 'yes'}`,
  ...(aggregatePassed ? [] : [
    `- Isolated files passed: ${records.length - failed.length}`,
    `- Isolated files failed: ${failed.length}`
  ]), '',
  '## Aggregate log', '', '`aggregate-test-run.log`', '',
  ...(aggregatePassed ? [] : [
    '## Per-file isolation results', '',
    '| Status | Test file | Duration | Log |', '|---|---|---:|---|',
    ...records.map((item) => `| ${item.passed ? 'PASS' : 'FAIL'} | \`${item.file}\` | ${item.durationMs}ms | \`${item.log}\` |`), '',
    ...(failed.length
      ? ['## Failing test files', '', ...failed.map((item) => `- \`${item.file}\`: exit=${item.exitCode ?? 'unknown'}; signal=${item.signal || 'none'}; timeout=${item.timedOut}; ${item.spawnError || ''}`)]
      : ['## Aggregate-only failure', '', 'Every file passed independently, but the serial aggregate failed. This indicates a cross-file ordering, shared-resource or suite-level setup interaction.'])
  ]), '',
  ...(aggregatePassed ? ['## Result', '', 'The complete repository test set passed with one test file running at a time.'] : [
    '## Result', '', 'The complete serial test set failed. The CI step remains failed; inspect the redacted failure evidence below and attached full logs before making application-code changes.'
  ])
].join('\n');

// Make actionable, redacted evidence visible in the GitHub Actions job summary.
// Keep a strict size ceiling so a large failure set cannot overwhelm the summary.
function asIndentedCode(value) {
  return String(value).split(/\r?\n/).map((line) => `    ${line}`).join('\n');
}
function appendFailureEvidence(baseMarkdown) {
  if (aggregatePassed) return baseMarkdown;
  const sections = ['## Failure evidence (redacted excerpts)', ''];
  let remainingChars = 12000;
  if (failed.length > 0) {
    for (const record of failed) {
      if (remainingChars <= 0) {
        sections.push('_Additional failure details are available in the per-file diagnostic artifact._', '');
        break;
      }
      const excerpt = String(record.failureExcerpt || '(No excerpt captured; inspect the linked per-file log.)')
        .slice(-Math.min(2400, remainingChars));
      sections.push(`### ${record.file}`, '', asIndentedCode(excerpt), '');
      remainingChars -= excerpt.length;
    }
  } else {
    const excerpt = String(aggregateExcerpt || '(No aggregate excerpt captured; inspect aggregate-test-run.log.)')
      .slice(-Math.min(4200, remainingChars));
    sections.push('### Aggregate-only failure', '',
      'Every test file passed individually, but the combined suite failed. Review this aggregate output for ordering, global setup, shared-resource, or process-level interactions.', '',
      asIndentedCode(excerpt), '');
  }
  return `${baseMarkdown}\n${sections.join('\n')}\n`;
}

const completeMarkdown = appendFailureEvidence(markdown);
fs.writeFileSync(summaryMarkdownPath, completeMarkdown, 'utf8');
if (process.env.GITHUB_STEP_SUMMARY) {
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${completeMarkdown}\n`, 'utf8');
}

console.log(`\nSerial aggregate Node suite: ${aggregatePassed ? 'PASS' : 'FAIL'}.`);
console.log(`Diagnostic reports: ${path.relative(root, outputDir)}`);
if (!aggregatePassed) process.exitCode = 1;
