import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FOLD_ALL, FOLD_NONE, foldIs, foldToggle } from './document-fold-data.js';

test('a part is folded by itself, or all are but those opened one by one', () => {
  const one = foldToggle(FOLD_NONE, 'a');
  assert.deepEqual([foldIs(one, 'a'), foldIs(one, 'b')], [true, false]);
  assert.deepEqual(foldToggle(one, 'a'), FOLD_NONE);
  const opened = foldToggle(FOLD_ALL, 'a');
  assert.deepEqual([foldIs(opened, 'a'), foldIs(opened, 'b'), foldIs(undefined, 'a')], [false, true, false]);
});
