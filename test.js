import test from 'node:test';
import assert from 'node:assert';
import { parseVerdict } from './investigate.js';
test('parses fenced JSON with think block', () => {
  const o = parseVerdict('<think>x {y}</think>```json\n{"verdict":"false","headline":"h"}\n```');
  assert.equal(o.verdict, 'false'); assert.deepEqual(o.sources, []);
});
test('bad verdict becomes unverifiable', () => assert.equal(parseVerdict('{"verdict":"maybe"}').verdict, 'unverifiable'));
