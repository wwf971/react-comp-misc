// Where the label of a lane stands while its scroll container scrolls.
//
// A lane is a tall band of a vertically scrolled list (a group of rows, a
// prefecture of a table of municipalities) with its label beside it, centered
// on the whole band. When the band is taller than the visible part of the
// list, the centered label is often out of view. This module decides, from the
// geometry alone, how the label is shown instead (a pure function: no DOM, so
// it is tested alone and reused by any renderer):
//
//   mode 'center'     the lane spans the whole visible part: the label stands
//                     at the middle of the visible part (it follows the scroll)
//   mode 'natural'    the label at its own place, the middle of the lane, is
//                     seen at least visibleRatioNaturalMin (75%)
//   mode 'indicator'  it is seen less than visibleRatioIndicatorMax (25%), or
//                     not at all: a small indicator (the text and an arrow
//                     pointing to where the label is) stands at the edge of
//                     the visible part of the lane, on the side of the label;
//                     when the lane is about to leave the view, the indicator
//                     is held inside the lane and leaves with it
//   mode 'outside'    the lane is not in view: nothing to place
//
// Between the two ratios (25% to 75% seen) the mode does not change: the label
// stays as it was shown (natural or indicator), so it does not flicker while a
// lane passes the edge. Coming into that band from elsewhere (center, outside,
// the first placement), the nearer of the two is taken (50% seen).
//
//   ┌ viewport ─────┐      lane spans the viewport  -> center
//   │ ┃             │      lane partly in, label seen >= 75%  -> natural
//   │ ┃   三重 <────┼─ middle of the viewport
//   │ ┃             │      lane partly in, label seen < 25%   -> indicator:
//   └─┸─────────────┘        ↑ 三重 at the top edge of the lane's visible part
//
// Used by: map-styles, the municipality dropdown of shikuchoson (its prefecture
// and region lanes). Keep it general: nothing here knows a list, a language or
// a writing direction.

export const laneLabelPlacementConfigDefault = Object.freeze({
  // the label at its own place is kept when at least this share of it is seen
  visibleRatioNaturalMin: 0.75,
  // below this share seen, the indicator takes its place
  visibleRatioIndicatorMax: 0.25,
  // px between the edge of the visible part and the indicator
  indicatorGap: 2,
});

// geometry: px in one vertical coordinate system (client px, for instance):
//   viewportTop, viewportBottom   the visible part of the scroll container
//   laneTop, laneBottom           the lane the label belongs to
//   labelSize                     the height of the label shown normally
//   indicatorSize                 the height of the indicator
// config: laneLabelPlacementConfigDefault, any of its keys
// modePrevious: the mode of the last placement of this lane ('' when none)
// -> {
//      mode: 'center' | 'natural' | 'indicator' | 'outside',
//      labelShift,          px the label moves down from its own place (center: up or down)
//      indicatorSide,       'top' | 'bottom' ('' unless indicator): where the label is, where the arrow points
//      indicatorOffset,     px from the top of the lane to the top of the indicator
//      visibleRatio,        share of the label seen at its own place, 0 to 1
//    }
export function getLaneLabelPlacement(geometry, config = {}, modePrevious = '') {
  const { visibleRatioNaturalMin, visibleRatioIndicatorMax, indicatorGap } = { ...laneLabelPlacementConfigDefault, ...config };
  const viewportTop = numberGet(geometry.viewportTop);
  const viewportBottom = Math.max(viewportTop, numberGet(geometry.viewportBottom));
  const laneTop = numberGet(geometry.laneTop);
  const laneBottom = Math.max(laneTop, numberGet(geometry.laneBottom));
  const labelSize = Math.max(0, numberGet(geometry.labelSize));
  const indicatorSize = Math.max(0, numberGet(geometry.indicatorSize));
  const laneSize = laneBottom - laneTop;
  const placementNatural = { mode: 'natural', labelShift: 0, indicatorSide: '', indicatorOffset: 0 };

  if (laneBottom <= viewportTop || laneTop >= viewportBottom) {
    return { ...placementNatural, mode: 'outside', visibleRatio: 0 };
  }
  const labelTop = laneTop + (laneSize - labelSize) / 2;
  const visibleRatio = labelSize > 0
    ? Math.max(0, Math.min(labelTop + labelSize, viewportBottom) - Math.max(labelTop, viewportTop)) / labelSize
    : 1;

  // the lane spans the whole visible part: the label at its middle, kept inside the lane
  if (laneTop <= viewportTop && laneBottom >= viewportBottom) {
    const shiftMax = Math.max(0, (laneSize - labelSize) / 2);
    const shift = (viewportTop + viewportBottom) / 2 - (laneTop + laneBottom) / 2;
    return { ...placementNatural, mode: 'center', labelShift: Math.max(-shiftMax, Math.min(shiftMax, shift)), visibleRatio };
  }

  let mode;
  if (labelSize === 0 || labelSize >= laneSize || visibleRatio >= visibleRatioNaturalMin) mode = 'natural';
  else if (visibleRatio < visibleRatioIndicatorMax) mode = 'indicator';
  else if (modePrevious === 'natural' || modePrevious === 'indicator') mode = modePrevious;
  else mode = visibleRatio >= 0.5 ? 'natural' : 'indicator';
  if (mode === 'natural') return { ...placementNatural, visibleRatio };

  // the indicator: at the edge of the visible part of the lane on the side of the
  // label, never past the ends of the lane (it leaves the view with the lane)
  const visibleTop = Math.max(laneTop, viewportTop);
  const visibleBottom = Math.min(laneBottom, viewportBottom);
  const indicatorSide = labelTop + labelSize / 2 < (visibleTop + visibleBottom) / 2 ? 'top' : 'bottom';
  const offsetMax = Math.max(0, laneSize - indicatorSize);
  const offsetWanted = indicatorSide === 'top'
    ? visibleTop - laneTop + indicatorGap
    : visibleBottom - laneTop - indicatorSize - indicatorGap;
  return {
    mode: 'indicator',
    labelShift: 0,
    indicatorSide,
    indicatorOffset: Math.max(0, Math.min(offsetMax, offsetWanted)),
    visibleRatio,
  };
}

function numberGet(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}
