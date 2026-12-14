// node --test mui/virtual-table-data.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { rangeListAdd, rangeListCount, rangeListHas, rangeListRemove, scrollTopOf, selectionAll, selectionClick, selectionEmpty, selectionStep, viewOf } from './virtual-table-data.js';

test('ranges join their neighbours and come apart', () => {
	let list = rangeListAdd([], 5, 3);
	assert.deepEqual(list, [[3, 5]]);
	list = rangeListAdd(list, 6, 6);
	assert.deepEqual(list, [[3, 6]]);
	list = rangeListAdd(list, 10, 12);
	assert.deepEqual(list, [[3, 6], [10, 12]]);
	assert.equal(rangeListHas(list, 11), true);
	assert.equal(rangeListHas(list, 8), false);
	assert.equal(rangeListCount(list), 7);
	assert.deepEqual(rangeListRemove(list, 4, 11), [[3, 3], [12, 12]]);
});

test('a click selects alone, Ctrl toggles, Shift spans from the anchor', () => {
	let selection = selectionClick(selectionEmpty(), 4);
	assert.deepEqual(selection.rangeList, [[4, 4]]);
	selection = selectionClick(selection, 8, { isSpan: true });
	assert.deepEqual(selection.rangeList, [[4, 8]]);
	assert.equal(selection.anchor, 4);
	selection = selectionClick(selection, 6, { isToggle: true });
	assert.deepEqual(selection.rangeList, [[4, 5], [7, 8]]);
	selection = selectionClick(selection, 12, { isToggle: true, isSpan: true });
	assert.deepEqual(selection.rangeList, [[4, 12]], 'Ctrl+Shift adds the span to what was selected');
	assert.deepEqual(selectionStep(selection, 99, { rowCount: 20 }).rangeList, [[19, 19]]);
	assert.deepEqual(selectionStep({ rangeList: [[3, 3]], focus: 3, anchor: 3 }, 1, { isSpan: true, rowCount: 20 }).rangeList, [[1, 3]]);
	assert.deepEqual(selectionAll(1_000_000).rangeList, [[0, 999_999]]);
});

test('a list taller than is drawn is scrolled in proportion', () => {
	const small = viewOf({ scrollTop: 260, viewHeight: 500, rowCount: 100, rowHeight: 26 });
	assert.deepEqual([small.firstAt, small.offset, small.height], [10, -0, 2600]);
	const huge = viewOf({ scrollTop: 15_000_000 - 500, viewHeight: 500, rowCount: 3_000_000, rowHeight: 26 });
	assert.equal(huge.height, 15_000_000);
	assert.equal(huge.firstAt, Math.floor((3_000_000 * 26 - 500) / 26));
	const top = scrollTopOf({ at: 50, rowCount: 100, rowHeight: 26, viewHeight: 260, scrollTop: 0 });
	assert.equal(top, 51 * 26 - 260);
	assert.equal(scrollTopOf({ at: 3, rowCount: 100, rowHeight: 26, viewHeight: 260, scrollTop: 0 }), 0);
});
