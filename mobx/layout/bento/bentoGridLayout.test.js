import assert from 'node:assert/strict';
import test from 'node:test';
import { colCountGet, rowSpanGet, spanAt, spanGet } from './bentoGridLayout.js';

test('a width holds as many columns of the least width as fit, gaps counted', () => {
  assert.equal(colCountGet(940, { colWidth: 400, gap: 14 }), 2);
  assert.equal(colCountGet(813, { colWidth: 400, gap: 14 }), 1);
  assert.equal(colCountGet(814, { colWidth: 400, gap: 14 }), 2);
  assert.equal(colCountGet(1400, { colWidth: 400, gap: 14 }), 3);
  assert.equal(colCountGet(360, { colWidth: 400, gap: 14 }), 1);
  assert.equal(colCountGet(0, { colWidth: 400 }), 1);
  assert.equal(colCountGet(3000, { colWidth: 400, gap: 14, colCountMax: 4 }), 4);
});

test('an item takes the columns it asks for, never more than there are', () => {
  assert.equal(spanGet(2, 3), 2);
  assert.equal(spanGet(3, 2), 2);
  assert.equal(spanGet(2, 1), 1);
  assert.equal(spanGet(undefined, 3), 1);
  assert.equal(spanGet(0, 3), 1);
});

test('a span may ask by the columns there are', () => {
  assert.equal(spanAt({ 2: 2, 3: 1 }, 1), 1);
  assert.equal(spanAt({ 2: 2, 3: 1 }, 2), 2);
  assert.equal(spanAt({ 2: 2, 3: 1 }, 3), 1);
  assert.equal(spanAt({ 2: 2, 3: 1 }, 5), 1);
  assert.equal(spanAt({ 3: 3 }, 2), 1);
  assert.equal(spanGet({ 2: 2, 3: 1 }, 2), 2);
  assert.equal(spanGet({ 2: 4 }, 3), 3);
});

test('an item takes the rows it asks for, one where there is one column', () => {
  assert.equal(rowSpanGet(3, 3), 3);
  assert.equal(rowSpanGet(3, 1), 1);
  assert.equal(rowSpanGet({ 3: 3 }, 2), 1);
  assert.equal(rowSpanGet({ 3: 3 }, 4), 3);
  assert.equal(rowSpanGet(undefined, 3), 1);
});
