import test from 'node:test';
import assert from 'node:assert/strict';
test('diagnostic fixture B passes', () => assert.deepEqual(['a', 'b'], ['a', 'b']));
