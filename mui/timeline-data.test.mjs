// node --test mui/timeline-data.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { clockText, indexAtLeast, markShownList, rulerStepOf, rulerTextOf, rulerTickList, scrollAfterZoom, snapNextOf, snapOf, zoomMaxOf } from './timeline-data.js';

test('the ruler is marked in a step whose labels stand apart, with ticks between when there is room', () => {
	// 10 minutes in 800 px: a label each minute, a tick each 10 s
	assert.deepEqual(rulerStepOf(800 / 600000), { step: 60000, minor: 10000 });
	// an hour in 400 px: a label each 15 minutes, a tick each 5
	assert.deepEqual(rulerStepOf(400 / 3600000), { step: 900000, minor: 300000 });
	// 10 s in 800 px: a label each second, a tick each fifth
	assert.deepEqual(rulerStepOf(800 / 10000), { step: 1000, minor: 200 });
	const tickList = rulerTickList(950, 3100, { step: 1000, minor: 500 });
	assert.deepEqual(tickList.map((tick) => tick.ms), [500, 1000, 1500, 2000, 2500, 3000]);
	assert.deepEqual(tickList.filter((tick) => tick.isLabel).map((tick) => tick.ms), [1000, 2000, 3000]);
});

test('a ruler writes a time as precisely as its step; a person reads it to the hundredth', () => {
	assert.equal(clockText(62345), '01:02.35');
	assert.equal(clockText(3662345), '1:01:02.35');
	assert.equal(rulerTextOf(65000, 5000, false), '01:05');
	assert.equal(rulerTextOf(65400, 200, false), '01:05.4');
	assert.equal(rulerTextOf(65430, 50, false), '01:05.43');
	assert.equal(rulerTextOf(3725000, 60000, true), '1:02:05');
});

test('of marks too close to tell apart, one is drawn', () => {
	const list = [0, 100, 200, 300, 1000, 1001, 5000];
	assert.equal(indexAtLeast(list, 250), 3);
	// 0.01 px a ms: 0, 100, 200 and 300 within 3 px of each other
	assert.deepEqual(markShownList(list, 0, 5000, 0.01), [0, 300, 1000, 5000]);
	assert.deepEqual(markShownList(list, 150, 1000, 1), [200, 300, 1000]);
});

test('a handle snaps to the nearest mark inside its bounds, and steps to the next', () => {
	const list = [0, 1000, 2000, 3000, 4000];
	assert.equal(snapOf(list, 1400), 1000);
	assert.equal(snapOf(list, 1600), 2000);
	// the start may not pass the end: 2900 is nearest 3000, which is out of bounds
	assert.equal(snapOf(list, 2900, 0, 2500), 2000);
	assert.equal(snapOf(list, 100, 1500, 4000), 2000);
	assert.equal(snapOf(list, 100, 1500, 1800), null);
	assert.equal(snapNextOf(list, 1000, 1), 2000);
	assert.equal(snapNextOf(list, 1500, -1), 1000);
	assert.equal(snapNextOf(list, 4000, 1), null);
	assert.equal(snapNextOf(list, 1000, 1, 0, 1500), null);
});

test('the bar zooms until a frame is a finger wide, and keeps the time under the mouse where it was', () => {
	// an hour at 30 frames a second in 1000 px: a frame of 33.3 ms 60 px wide
	assert.ok(Math.abs(zoomMaxOf(3600000, 1000, 1000 / 30) - 6480) < 1);
	assert.equal(zoomMaxOf(1000, 1000, 0), 1);
	// at 2 px a ms, 5000 ms under 300 px of the view: scrolled to 10000 + pad - 300
	assert.equal(scrollAfterZoom({ atMs: 5000, offsetPx: 300, pad: 12, pxPerMs: 2 }), 9712);
	assert.equal(scrollAfterZoom({ atMs: 0, offsetPx: 300, pad: 12, pxPerMs: 2 }), 0);
});
