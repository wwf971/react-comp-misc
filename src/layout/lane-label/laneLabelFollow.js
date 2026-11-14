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
// of React (a scroll must stay smooth). It writes only to the LaneLabel roots:
//   data-lane-label-mode     center | natural | indicator | outside
//   data-lane-label-side     top | bottom (indicator only)
//   --lane-label-shift              px, translateY of the label (center)
//   --lane-label-indicator-offset   px, from the top of the lane to the indicator
// and the css of LaneLabel draws from them. Without a follower (disabled, or
// none attached), a LaneLabel shows its label at its own place.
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
  const modeByLabel = new WeakMap();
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
    // read everything first, then write: one layout per frame
    const rectScroll = elScroll.getBoundingClientRect();
    const viewportTop = rectScroll.top + elScroll.clientTop + viewportInsetTop;
    const viewportBottom = rectScroll.top + elScroll.clientTop + elScroll.clientHeight - viewportInsetBottom;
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
    labelList.forEach((elLabel, index) => {
      const placement = getLaneLabelPlacement(geometryList[index], configPlacement, modeByLabel.get(elLabel) ?? '');
      // out of view: forget the mode, so coming back decides afresh
      modeByLabel.set(elLabel, placement.mode === 'outside' ? '' : placement.mode);
      placementWrite(elLabel, placement);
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

function placementWrite(elLabel, placement) {
  elLabel.setAttribute('data-lane-label-mode', placement.mode);
  if (placement.indicatorSide) elLabel.setAttribute('data-lane-label-side', placement.indicatorSide);
  else elLabel.removeAttribute('data-lane-label-side');
  elLabel.style.setProperty('--lane-label-shift', `${Math.round(placement.labelShift)}px`);
  elLabel.style.setProperty('--lane-label-indicator-offset', `${Math.round(placement.indicatorOffset)}px`);
}

function placementClear(elLabel) {
  elLabel.removeAttribute('data-lane-label-mode');
  elLabel.removeAttribute('data-lane-label-side');
  elLabel.style.removeProperty('--lane-label-shift');
  elLabel.style.removeProperty('--lane-label-indicator-offset');
}
