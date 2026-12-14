import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PANEL_SIDE_NARROW_WIDTH_DEFAULT,
  panelSideIsNarrowGet,
  panelSideLengthText,
  panelSideModeGet,
  panelSideSwipeIsClose,
} from './panelSideRule.js';

test('the mode: one of three, auto otherwise', () => {
  assert.equal(panelSideModeGet('drawer'), 'drawer');
  assert.equal(panelSideModeGet('inline'), 'inline');
  assert.equal(panelSideModeGet('sideways'), 'auto');
  assert.equal(panelSideModeGet(undefined), 'auto');
});

test('auto: a drawer at or under the narrow width, inline above it', () => {
  assert.equal(panelSideIsNarrowGet({ width: 390 }), true);
  assert.equal(panelSideIsNarrowGet({ width: PANEL_SIDE_NARROW_WIDTH_DEFAULT }), true);
  assert.equal(panelSideIsNarrowGet({ width: PANEL_SIDE_NARROW_WIDTH_DEFAULT + 1 }), false);
  assert.equal(panelSideIsNarrowGet({ width: 700, narrowWidth: 640 }), false);
  assert.equal(panelSideIsNarrowGet({ width: 600, narrowWidth: 640 }), true);
  // a narrow width that is none: the default
  assert.equal(panelSideIsNarrowGet({ width: 700, narrowWidth: 0 }), true);
});

test('auto: a box not measured yet is inline', () => {
  assert.equal(panelSideIsNarrowGet({ width: 0 }), false);
  assert.equal(panelSideIsNarrowGet({}), false);
});

test('inline and drawer do not look at the width', () => {
  assert.equal(panelSideIsNarrowGet({ width: 320, mode: 'inline' }), false);
  assert.equal(panelSideIsNarrowGet({ width: 1600, mode: 'drawer' }), true);
  assert.equal(panelSideIsNarrowGet({ width: 0, mode: 'drawer' }), true);
});

test('a swipe toward the edge of the side closes it', () => {
  // the side at the left (start, left to right): a swipe to the left
  assert.equal(panelSideSwipeIsClose({ dx: -80, dy: 10 }), true);
  assert.equal(panelSideSwipeIsClose({ dx: 80, dy: 10 }), false);
  // too short
  assert.equal(panelSideSwipeIsClose({ dx: -30, dy: 0 }), false);
  // more a scroll than a swipe
  assert.equal(panelSideSwipeIsClose({ dx: -80, dy: 70 }), false);
  // the side at the right: a swipe to the right
  assert.equal(panelSideSwipeIsClose({ dx: 80, dy: 0, side: 'end' }), true);
  assert.equal(panelSideSwipeIsClose({ dx: -80, dy: 0, side: 'end' }), false);
  // right to left: the start is the right
  assert.equal(panelSideSwipeIsClose({ dx: 80, dy: 0, isRtl: true }), true);
  assert.equal(panelSideSwipeIsClose({ dx: -80, dy: 0, side: 'end', isRtl: true }), true);
});

test('a length: a number is px, a string as it is', () => {
  assert.equal(panelSideLengthText(300), '300px');
  assert.equal(panelSideLengthText('min(320px, 86%)'), 'min(320px, 86%)');
  assert.equal(panelSideLengthText(''), '');
  assert.equal(panelSideLengthText(undefined), '');
  assert.equal(panelSideLengthText(Number.NaN), '');
});
