// node --test mui/number-value.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { numberDragValue, numberNormalize } from './number-value.js';

test('a value is kept on its step and within its bounds', () => {
	assert.equal(numberNormalize(2.4, { step: 1 }), 2);
	assert.equal(numberNormalize(0.3, { step: 0.1 }), 0.3);
	assert.equal(numberNormalize(55, { min: 1, max: 40 }), 40);
});

test('a precision finer than the step keeps what is typed; the step is what a press and a drag move by', () => {
	const option = { min: 0.1, max: 40, step: 0.5, precision: 0.01 };
	assert.equal(numberNormalize(1.25, option), 1.25);
	assert.equal(numberNormalize(1.256, option), 1.26);
	assert.equal(numberNormalize(0.01, option), 0.1);
	assert.equal(numberNormalize(1.25 + 0.5, option), 1.75);
	assert.equal(numberDragValue(1.25, 16, option), 2.25);
	assert.equal(numberDragValue(1.25, -1000, option), 0.1);
});
