const test = require('node:test');
const assert = require('node:assert/strict');
test('diagnostic CJS fixture passes', () => assert.equal('cjs', 'cjs'));
