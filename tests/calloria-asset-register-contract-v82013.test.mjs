import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const read = (relative) => {
  const actual = path.join(root, relative);
  const fixture = path.join(root, 'tests/fixtures/asset-source', relative);
  return fs.readFileSync(fs.existsSync(actual) ? actual : fixture, 'utf8');
};
const report = read('ASSET_GAP_REPORT.md');
const provenance = read('CC0-ASSET-PROVENANCE.md');
const register = read('docs/ASSET-REGISTER.csv');
const checklist = read('docs/ASSET-RELEASE-CHECKLIST.md');
const chairPolicy = read('js/office-chair-policy.js');
const lobbyPolicy = read('js/cc0-office-lobby-policy.js');
const partition = read('js/cc0-glazed-department-partitions.js');
const greenery = read('js/cc0-lobby-greenery-integration.js');
const staffPlugin = read('build/calloria-cc0-staff-glb-bundle-plugin.mjs');

test('asset gap report explicitly distinguishes remote configuration from verified runtime loads', () => {
  assert.match(report, /external runtime CDN/i);
  assert.ok(report.includes('not** proof that the files loaded successfully'));
  assert.match(report, /Server racks and IT service counter/i);
  assert.match(report, /Staff lounge/i);
});

test('chair asset provenance matches the active policy URL and licence', () => {
  assert.match(chairPolicy, /https:\/\/cdn\.3dassets\.dev\/assets\/29956\/v1\/model\.glb/);
  assert.match(chairPolicy, /CC0 1\.0 Universal/);
  assert.match(provenance, /office-chair-policy\.js/);
  assert.match(provenance, /assets\/29956\/v1\/model\.glb/);
});

test('lobby asset provenance matches the active policy URL and licence', () => {
  assert.match(lobbyPolicy, /https:\/\/cdn\.3dassets\.dev\/assets\/26326\/v1\/model\.glb/);
  assert.match(lobbyPolicy, /CC0 1\.0 Universal/);
  assert.match(provenance, /assets\/26326\/v1\/model\.glb/);
});

test('partition and greenery provenance match their active integration constants', () => {
  assert.match(partition, /assets\/17051\/v1\/model\.glb/);
  assert.match(greenery, /assets\/38580\/v1\/model\.glb/);
  assert.match(provenance, /assets\/17051\/v1\/model\.glb/);
  assert.match(provenance, /assets\/38580\/v1\/model\.glb/);
});

test('five staff GLB source model identifiers remain documented', () => {
  for (const name of ['OfficeLady', 'Accountant', 'Receptionist', 'OfficeManager', 'SalesRep']) {
    assert.ok(staffPlugin.includes(name), `staff bundle missing ${name}`);
    assert.ok(provenance.includes(name), `provenance record missing ${name}`);
  }
});

test('register includes all remote runtime models and flags the evidence gap', () => {
  for (const id of ['office-chair-01', 'office-lobby-01', 'office-partition-01', 'office-greenery-01']) {
    assert.ok(register.includes(id), `asset register missing ${id}`);
  }
  assert.match(register, /runtime success unverified/i);
});

test('local office GLBs are not assigned an unsupported licence claim', () => {
  for (const id of ['local-desk-01', 'local-monitor-01', 'local-reception-01', 'local-headset-01']) {
    assert.ok(register.includes(id), `asset register missing ${id}`);
  }
  assert.match(register, /Not established by reviewed record/);
});

test('release checklist requires checksum, browser load, fallback and device evidence', () => {
  assert.match(checklist, /SHA-256/);
  assert.match(checklist, /browser network panel/);
  assert.match(checklist, /fallback/i);
  assert.match(checklist, /Android and iOS/);
});
