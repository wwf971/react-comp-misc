// node --test src/layout/lane-label/laneLabelPlacement.test.js
import assert from 'node:assert/strict';
import test from 'node:test';
import { getLaneLabelPlacement } from './laneLabelPlacement.js';

// a viewport 0..300, a label 40 high, an indicator 30 high
const place = (laneTop, laneBottom, modePrevious = '') => getLaneLabelPlacement({
  viewportTop: 0, viewportBottom: 300, laneTop, laneBottom, labelSize: 40, indicatorSize: 30,
}, {}, modePrevious);

test('a lane spanning the viewport: the label at the middle of the viewport', () => {
  const placement = place(-500, 700);
  assert.equal(placement.mode, 'center');
  // lane middle 100, viewport middle 150: 50 down from its own place
  assert.equal(placement.labelShift, 50);
  assert.equal(place(-200, 300).mode, 'center', 'touching both edges still spans');
});

test('a lane partly in view, its label seen enough at its own place: natural', () => {
  const placement = place(100, 500);
  // label 280..320: 20 of 40 seen, 50%: no previous mode -> the nearer, natural
  assert.equal(placement.visibleRatio, 0.5);
  assert.equal(placement.mode, 'natural');
  assert.equal(place(50, 400).mode, 'natural', 'label 205..245, all seen');
  assert.equal(place(0, 200).mode, 'natural', 'a lane wholly in view');
});

test('a lane partly in view, its label seen less than 25%: the indicator on the side of the label', () => {
  const below = place(200, 800);
  // label 480..520, not seen: below the visible part 200..300
  assert.equal(below.mode, 'indicator');
  assert.equal(below.indicatorSide, 'bottom');
  // at the bottom edge: 300 - 30 - 2 = 268, from the lane top 200: 68
  assert.equal(below.indicatorOffset, 68);
  const above = place(-600, 100);
  assert.equal(above.mode, 'indicator');
  assert.equal(above.indicatorSide, 'top');
  // at the top edge of the viewport: 0 - (-600) + 2
  assert.equal(above.indicatorOffset, 602);
});

test('between 25% and 75% seen, the mode stays as it was', () => {
  // label 290..330: 10 of 40 seen, 25%
  assert.equal(place(110, 510).visibleRatio, 0.25);
  assert.equal(place(110, 510, 'natural').mode, 'natural');
  assert.equal(place(110, 510, 'indicator').mode, 'indicator');
  // label 270..310, 75%: natural whatever it was
  assert.equal(place(90, 490, 'indicator').mode, 'natural');
  // label 291..331, 22.5%: the indicator whatever it was
  assert.equal(place(111, 511, 'natural').mode, 'indicator');
  // from center or outside: the nearer one
  assert.equal(place(110, 510, 'center').mode, 'indicator');
});

test('a lane about to leave the view: the indicator held inside it, leaving with it', () => {
  // lane -600..20: the top edge would put the indicator at 2..32, past the lane end 20
  const leaving = place(-600, 20);
  assert.equal(leaving.mode, 'indicator');
  assert.equal(leaving.indicatorSide, 'top');
  // the last 30 px of the lane: offset 620 - 30
  assert.equal(leaving.indicatorOffset, 590);
  const leavingDown = place(290, 900);
  assert.equal(leavingDown.indicatorSide, 'bottom');
  assert.equal(leavingDown.indicatorOffset, 0, 'held at the lane top, which is 10 px from the bottom edge');
});

test('a lane out of view, a label as tall as its lane, nonsense numbers', () => {
  assert.equal(place(300, 600).mode, 'outside');
  assert.equal(place(-300, 0).mode, 'outside');
  assert.equal(getLaneLabelPlacement({ viewportTop: 0, viewportBottom: 300, laneTop: 280, laneBottom: 310, labelSize: 40, indicatorSize: 30 }).mode, 'natural');
  assert.equal(getLaneLabelPlacement({ viewportTop: 0, viewportBottom: 300, laneTop: 'x', laneBottom: 100 }).mode, 'natural');
});

test('the ratios are configurable', () => {
  const geometry = { viewportTop: 0, viewportBottom: 300, laneTop: 100, laneBottom: 500, labelSize: 40, indicatorSize: 30 };
  assert.equal(getLaneLabelPlacement(geometry, { visibleRatioNaturalMin: 0.5 }, 'indicator').mode, 'natural');
  assert.equal(getLaneLabelPlacement(geometry, { visibleRatioIndicatorMax: 0.6 }, 'natural').mode, 'indicator');
});
