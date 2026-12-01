import { useLayoutEffect, useState } from 'react';
import { getLaneLabelPlacement, laneLabelPlacementConfigDefault } from './laneLabelPlacement.js';

// Keeps the labels of the lanes of one scroll container where they can be
// read, as the container scrolls (the rules: laneLabelPlacement.js).
//
//   scroll container (any element with overflow-y: auto | scroll)
//     lane (a flex or grid item spanning the band, e.g. a cell of a row)
//       LaneLabel (fills the lane: its root is the lane's geometry)
//         [data-lane-label-main]       the label as it is drawn normally
//         [data-lane-label-indicator]  the small text and its arrow
//
// It works on the DOM directly: on a scroll it reads every label root of the
// container, then writes to each, in one animation frame, without a render
// of React (a scroll must stay smooth). It chooses how each label is shown and
// never where: the label at the middle of the view and the indicator at the
// edge are kept there by the browser (position: sticky, LaneLabel.css), in the
// same frame as the scroll. A position written here would come a frame or more
// after the scroll, and the label would be seen to leave its place and come
// back. So a scroll writes only when a label changes how it is shown:
//   on a LaneLabel root    data-lane-label-mode     center | natural | indicator | outside
//                          data-lane-label-side     top | bottom (indicator only)
//                          --lane-label-main-size   px, the label's height
//   on the container       --lane-label-view-size, --lane-label-inset-top,
//                          --lane-label-inset-bottom, --lane-label-gap (px)
// and the css of LaneLabel draws from them. The visible part is counted as a
// sticky offset is, from inside the container's padding. Without a follower
// (disabled, or none attached), a LaneLabel shows its label at its own place.
//
// A container holding another followed container: each label belongs to the
// nearest container marked data-lane-label-scroll.

const SCROLL_ATTRIBUTE = 'data-lane-label-scroll';

// elScroll: the scroll container. config: the placement config
// (laneLabelPlacementConfigDefault), and viewportInsetTop / viewportInsetBottom,
// px of the container covered by something standing over it (a sticky header).
// -> { update, dispose }: update places the labels now (after a change the
//    follower cannot see); dispose stops following and puts every label back.
export function createLaneLabelFollow(elScroll, config = {}) {
  const { viewportInsetTop = 0, viewportInsetBottom = 0, ...configPlacement } = config;
  const indicatorGap = configPlacement.indicatorGap ?? laneLabelPlacementConfigDefault.indicatorGap;
  const modeByLabel = new WeakMap();
  // what was last written, by label and on the container: written again only when it changes
  const writtenByLabel = new WeakMap();
  const writtenScroll = {};
  const labelObservedSet = new Set();
  let frameId = 0;
  let isDisposed = false;

  elScroll.setAttribute(SCROLL_ATTRIBUTE, '');

  const labelListGet = () => Array.from(elScroll.querySelectorAll('[data-lane-label]'))
    .filter((elLabel) => elLabel.parentElement?.closest(`[${SCROLL_ATTRIBUTE}]`) === elScroll);

  const update = () => {
    frameId = 0;
    if (isDisposed) return;
    const labelList = labelListGet();
    // read everything first, then write: one layout per frame. the visible part
    // as the browser counts a sticky offset: inside the container's padding
    const rectScroll = elScroll.getBoundingClientRect();
    const styleScroll = window.getComputedStyle(elScroll);
    const paddingTop = parseFloat(styleScroll.paddingTop) || 0;
    const paddingBottom = parseFloat(styleScroll.paddingBottom) || 0;
    const viewportTop = rectScroll.top + elScroll.clientTop + paddingTop + viewportInsetTop;
    const viewportBottom = rectScroll.top + elScroll.clientTop + elScroll.clientHeight - paddingBottom - viewportInsetBottom;
    const geometryList = labelList.map((elLabel) => {
      const rectLane = elLabel.getBoundingClientRect();
      return {
        viewportTop,
        viewportBottom,
        laneTop: rectLane.top,
        laneBottom: rectLane.bottom,
        labelSize: elLabel.querySelector('[data-lane-label-main]')?.offsetHeight ?? 0,
        indicatorSize: elLabel.querySelector('[data-lane-label-indicator]')?.offsetHeight ?? 0,
      };
    });
    styleWrite(elScroll, writtenScroll, {
      '--lane-label-view-size': `${Math.max(0, Math.round(viewportBottom - viewportTop))}px`,
      '--lane-label-inset-top': `${Math.round(viewportInsetTop)}px`,
      '--lane-label-inset-bottom': `${Math.round(viewportInsetBottom)}px`,
      '--lane-label-gap': `${Math.round(indicatorGap)}px`,
    });
    labelList.forEach((elLabel, index) => {
      const placement = getLaneLabelPlacement(geometryList[index], configPlacement, modeByLabel.get(elLabel) ?? '');
      // out of view: forget the mode, so coming back decides afresh
      modeByLabel.set(elLabel, placement.mode === 'outside' ? '' : placement.mode);
      if (!writtenByLabel.has(elLabel)) writtenByLabel.set(elLabel, {});
      placementWrite(elLabel, writtenByLabel.get(elLabel), placement, geometryList[index].labelSize);
    });
    // a lane changing size (a list typed into, columns changed) changes the placement
    for (const elLabel of labelObservedSet) {
      if (labelList.includes(elLabel)) continue;
      observerResize.unobserve(elLabel);
      labelObservedSet.delete(elLabel);
    }
    for (const elLabel of labelList) {
      if (labelObservedSet.has(elLabel)) continue;
      observerResize.observe(elLabel);
      labelObservedSet.add(elLabel);
    }
  };

  const updateSchedule = () => {
    if (frameId || isDisposed) return;
    frameId = window.requestAnimationFrame(update);
  };

  const observerResize = new ResizeObserver(updateSchedule);
  observerResize.observe(elScroll);
  // labels added or removed (a list rendered again): only the tree, never the
  // attributes this follower writes itself
  const observerMutation = new MutationObserver(updateSchedule);
  observerMutation.observe(elScroll, { childList: true, subtree: true });
  elScroll.addEventListener('scroll', updateSchedule, { passive: true });

  update();

  return {
    update,
    dispose() {
      isDisposed = true;
      if (frameId) window.cancelAnimationFrame(frameId);
      elScroll.removeEventListener('scroll', updateSchedule);
      observerResize.disconnect();
      observerMutation.disconnect();
      elScroll.removeAttribute(SCROLL_ATTRIBUTE);
      for (const name of Object.keys(writtenScroll)) elScroll.style.removeProperty(name);
      for (const elLabel of labelListGet()) placementClear(elLabel);
    },
  };
}

// The hook: returns a ref callback for the scroll container, so the follower
// is attached when the container is mounted and moves with it when it is
// replaced (a list shown again after an empty state):
//
//   const refScroll = useLaneLabelFollow({ isEnabled });
//   <div className="list" ref={refScroll}> ... <LaneLabel .../> ... </div>
//
// config.isEnabled (default true): false attaches nothing, and every LaneLabel
// shows its label at its own place. The other keys: those of createLaneLabelFollow.
export function useLaneLabelFollow(config = {}) {
  const {
    isEnabled = true,
    visibleRatioNaturalMin = laneLabelPlacementConfigDefault.visibleRatioNaturalMin,
    visibleRatioIndicatorMax = laneLabelPlacementConfigDefault.visibleRatioIndicatorMax,
    indicatorGap = laneLabelPlacementConfigDefault.indicatorGap,
    viewportInsetTop = 0,
    viewportInsetBottom = 0,
  } = config;
  const [elScroll, elScrollSet] = useState(null);
  // a layout effect: the labels are placed before the browser paints them
  useLayoutEffect(() => {
    if (!isEnabled || !elScroll) return undefined;
    const follow = createLaneLabelFollow(elScroll, {
      visibleRatioNaturalMin, visibleRatioIndicatorMax, indicatorGap, viewportInsetTop, viewportInsetBottom,
    });
    return () => follow.dispose();
  }, [elScroll, isEnabled, visibleRatioNaturalMin, visibleRatioIndicatorMax, indicatorGap, viewportInsetTop, viewportInsetBottom]);
  return elScrollSet;
}

// how a label is shown, written where it changed: a scroll that changes nothing
// writes nothing, so the browser has nothing to work out again
function placementWrite(elLabel, written, placement, labelSize) {
  if (written.mode !== placement.mode) {
    elLabel.setAttribute('data-lane-label-mode', placement.mode);
    written.mode = placement.mode;
  }
  if (written.side !== placement.indicatorSide) {
    if (placement.indicatorSide) elLabel.setAttribute('data-lane-label-side', placement.indicatorSide);
    else elLabel.removeAttribute('data-lane-label-side');
    written.side = placement.indicatorSide;
  }
  styleWrite(elLabel, written, { '--lane-label-main-size': `${Math.round(labelSize)}px` });
}

function styleWrite(element, written, valueByName) {
  for (const [name, value] of Object.entries(valueByName)) {
    if (written[name] === value) continue;
    element.style.setProperty(name, value);
    written[name] = value;
  }
}

function placementClear(elLabel) {
  elLabel.removeAttribute('data-lane-label-mode');
  elLabel.removeAttribute('data-lane-label-side');
  elLabel.style.removeProperty('--lane-label-main-size');
}
