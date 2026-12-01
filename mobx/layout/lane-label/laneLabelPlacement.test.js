// node --test mobx/layout/lane-label/laneLabelPlacement.test.js
import assert from 'node:assert/strict';
import test from 'node:test';
import { getLaneLabelPlacement } from './laneLabelPlacement.js';

// a viewport 0..300, a label 40 high, an indicator 30 high, a gap of 2
const place = (laneTop, laneBottom, modePrevious = '') => getLaneLabelPlacement({
  viewportTop: 0, viewportBottom: 300, laneTop, laneBottom, labelSize: 40, indicatorSize: 30,
}, {}, modePrevious);
// where the label is drawn: its own place (the middle of the lane) moved by labelShift
const labelTopDrawn = (laneTop, laneBottom, placement) => laneTop + (laneBottom - laneTop - 40) / 2 + placement.labelShift;

test('a lane as tall as the view, spanning it: the label at the middle of the view', () => {
  const placement = place(-500, 700);
  assert.equal(placement.mode, 'center');
  // lane middle 100, viewport middle 150: 50 down from its own place
  assert.equal(placement.labelShift, 50);
  assert.equal(place(-200, 300).mode, 'center', 'touching both edges still spans');
});

test('a lane as tall as the view with an end in view: still at the middle, then pushed by the end', () => {
  // the end at 200, below the middle: the label stays at the middle (130..170)
  const endBelowMiddle = place(-500, 200);
  assert.equal(endBelowMiddle.mode, 'center');
  assert.equal(labelTopDrawn(-500, 200, endBelowMiddle), 130);
  // the end at 60: the label rides it, 20..60, still whole in view
  const endNearTop = place(-660, 60);
  assert.equal(endNearTop.mode, 'center');
  assert.equal(labelTopDrawn(-660, 60, endNearTop), 20);
  // the lane coming in from below: the label at the lane top, 250..290
  const comingIn = place(250, 900);
  assert.equal(comingIn.mode, 'center');
  assert.equal(labelTopDrawn(250, 900, comingIn), 250);
});

test('no room for the label in the visible part of the lane: the indicator, never a label past the edge', () => {
  // 40 px of the lane in view: less than the label and two gaps (44)
  const leavingUp = place(-660, 40);
  assert.equal(leavingUp.mode, 'indicator');
  assert.equal(leavingUp.indicatorSide, 'top');
  // at the top edge: 0 - (-660) + 2
  assert.equal(leavingUp.indicatorOffset, 662);
  const comingIn = place(260, 900);
  assert.equal(comingIn.mode, 'indicator');
  assert.equal(comingIn.indicatorSide, 'bottom');
  // a short lane, its label seen 87.5% at its own place, but only 40 px of it in view
  assert.equal(place(-10, 40).mode, 'indicator');
});

test('a shorter lane, its label seen at its own place: natural, held at the edge rather than past it', () => {
  // label 80..120 in a lane 0..200: where it is
  const inView = place(0, 200);
  assert.equal(inView.mode, 'natural');
  assert.equal(inView.labelShift, 0);
  // label -15..25 at its own place, 62.5% seen: natural (no previous mode, the nearer), held at 2
  const atTheEdge = place(-120, 130);
  assert.equal(atTheEdge.visibleRatio, 0.625);
  assert.equal(atTheEdge.mode, 'natural');
  assert.equal(labelTopDrawn(-120, 130, atTheEdge), 2);
  // the same at the bottom edge: label 275..315, held at 300 - 2 - 40
  const atTheBottom = place(150, 440);
  assert.equal(atTheBottom.mode, 'natural');
  assert.equal(labelTopDrawn(150, 440, atTheBottom), 258);
});

test('a shorter lane, its label seen less than 25%: the indicator on the side of the label', () => {
  // label -35..5: 12.5% seen
  const above = place(-140, 110);
  assert.equal(above.mode, 'indicator');
  assert.equal(above.indicatorSide, 'top');
  assert.equal(above.indicatorOffset, 142);
  // label 313..353, below the view: not seen
  const below = place(193, 473);
  assert.equal(below.mode, 'indicator');
  assert.equal(below.indicatorSide, 'bottom');
  // at the bottom edge: 300 - 30 - 2 = 268, from the lane top 193: 75
  assert.equal(below.indicatorOffset, 75);
});

test('between 25% and 75% seen, the mode stays as it was', () => {
  // label -21..19: 47.5% seen
  assert.equal(place(-126, 124).visibleRatio, 0.475);
  assert.equal(place(-126, 124, 'natural').mode, 'natural');
  assert.equal(labelTopDrawn(-126, 124, place(-126, 124, 'natural')), 2, 'held at the edge');
  assert.equal(place(-126, 124, 'indicator').mode, 'indicator');
  // label -10..30, 75%: natural whatever it was
  assert.equal(place(-115, 135, 'indicator').mode, 'natural');
  // label -31..9, 22.5%: the indicator whatever it was
  assert.equal(place(-136, 114, 'natural').mode, 'indicator');
  // from center or outside: the nearer one
  assert.equal(place(-126, 124, 'center').mode, 'indicator');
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
  // a lane -120..130: its label 62.5% seen
  const geometry = { viewportTop: 0, viewportBottom: 300, laneTop: -120, laneBottom: 130, labelSize: 40, indicatorSize: 30 };
  assert.equal(getLaneLabelPlacement(geometry, { visibleRatioNaturalMin: 0.5 }, 'indicator').mode, 'natural');
  assert.equal(getLaneLabelPlacement(geometry, { visibleRatioIndicatorMax: 0.7 }, 'natural').mode, 'indicator');
});
