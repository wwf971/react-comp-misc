// Where the label of a lane stands while its scroll container scrolls.
//
// A lane is a tall band of a vertically scrolled list (a group of rows, a
// prefecture of a table of municipalities) with its label beside it, centered
// on the whole band. When the band is taller than the visible part of the
// list, the centered label is often out of view. This module decides, from the
// geometry alone, how the label is shown instead (a pure function: no DOM, so
// it is tested alone and reused by any renderer). The label is never drawn
// past an edge of the view: where the visible part of the lane cannot hold it
// whole, a small indicator stands in for it.
//
//   mode 'center'     a lane at least as tall as the view: the label at the
//                     middle of the view, or as near to it as the lane allows
//                     (an end of the lane in view pushes it along)
//   mode 'natural'    a shorter lane: the label at its own place, the middle of
//                     the lane, while it is seen there at least
//                     visibleRatioNaturalMin (75%); held at the edge of the view
//                     instead of passing it
//   mode 'indicator'  the label at its own place seen less than
//                     visibleRatioIndicatorMax (25%), or the visible part of the
//                     lane too short to hold the label whole: a small indicator
//                     (the text and an arrow pointing to where the label is)
//                     stands at the edge of the visible part of the lane, on the
//                     side of the label; when the lane is about to leave the view,
//                     the indicator is held inside the lane and leaves with it
//   mode 'outside'    the lane is not in view: nothing to place
//
// Between the two ratios (25% to 75% seen) the mode does not change: the label
// stays as it was shown (natural, held at the edge, or indicator), so it does
// not flicker while a lane passes the edge; the indicator appears where the
// label was held. Coming into that band from elsewhere (center, outside, the
// first placement), the nearer of the two is taken (50% seen).
//
//   ┌ viewport ─────┐      a lane as tall as the view    -> center
//   │ ┃             │      shorter, label seen >= 75%     -> natural (held at the edge)
//   │ ┃   三重 <────┼─ middle of the viewport
//   │ ┃             │      label seen < 25%, or no room   -> indicator:
//   └─┸─────────────┘        ↑ 三重 at the top edge of the lane's visible part
//
// labelShift and indicatorOffset say where the label then stands. On a page
// it is the browser that keeps it there while the list scrolls (position:
// sticky, LaneLabel.css), to the same geometry; laneLabelFollow.js writes only
// the mode and the side.
//
// Used by: map-styles, the municipality dropdown of shikuchoson (its prefecture
// and region lanes). Keep it general: nothing here knows a list, a language or
// a writing direction.

export const laneLabelPlacementConfigDefault = Object.freeze({
  // the label at its own place is kept when at least this share of it is seen
  visibleRatioNaturalMin: 0.75,
  // below this share seen, the indicator takes its place
  visibleRatioIndicatorMax: 0.25,
  // px between the edge of the visible part and the label or the indicator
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
//      labelShift,          px the label moves down from its own place (up when negative)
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
  // a label as tall as its lane, or none: at its own place, always
  if (labelSize === 0 || labelSize >= laneSize) return { ...placementNatural, visibleRatio };

  const visibleTop = Math.max(laneTop, viewportTop);
  const visibleBottom = Math.min(laneBottom, viewportBottom);
  // the label drawn whole inside the visible part of the lane, a gap from the edges of the view
  const isRoomForLabel = visibleBottom - visibleTop >= labelSize + 2 * indicatorGap;
  const placementIndicator = () => {
    const indicatorSide = labelTop + labelSize / 2 < (visibleTop + visibleBottom) / 2 ? 'top' : 'bottom';
    const offsetMax = Math.max(0, laneSize - indicatorSize);
    const offsetWanted = indicatorSide === 'top'
      ? visibleTop - laneTop + indicatorGap
      : visibleBottom - laneTop - indicatorSize - indicatorGap;
    return { mode: 'indicator', labelShift: 0, indicatorSide, indicatorOffset: Math.max(0, Math.min(offsetMax, offsetWanted)), visibleRatio };
  };
  if (!isRoomForLabel) return placementIndicator();

  // a lane as tall as the view: the label at the middle of the view, kept inside the lane
  if (laneSize >= viewportBottom - viewportTop) {
    const shiftMax = (laneSize - labelSize) / 2;
    const shift = (viewportTop + viewportBottom) / 2 - (laneTop + laneBottom) / 2;
    return { ...placementNatural, mode: 'center', labelShift: Math.max(-shiftMax, Math.min(shiftMax, shift)), visibleRatio };
  }

  let mode;
  if (visibleRatio >= visibleRatioNaturalMin) mode = 'natural';
  else if (visibleRatio < visibleRatioIndicatorMax) mode = 'indicator';
  else if (modePrevious === 'natural' || modePrevious === 'indicator') mode = modePrevious;
  else mode = visibleRatio >= 0.5 ? 'natural' : 'indicator';
  if (mode === 'indicator') return placementIndicator();

  // at its own place, held a gap inside the edges of the view, never past the ends of the lane
  const labelTopShown = Math.max(laneTop, Math.min(laneBottom - labelSize,
    Math.max(viewportTop + indicatorGap, Math.min(viewportBottom - indicatorGap - labelSize, labelTop))));
  return { ...placementNatural, labelShift: labelTopShown - labelTop, visibleRatio };
}

function numberGet(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}
