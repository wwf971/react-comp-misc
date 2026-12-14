// The rules of PanelSide (comp_panel_side.md) as plain functions: whether the side is a drawer, what
// a swipe means, how a length given as a number is written. Tested by panelSideRule.test.js
// (node --test).

// at or under this width of its own box (px), the side of an `auto` PanelSide is a drawer: the side
// (some 280-320px) and a main area of some 400px still stand side by side above it
export const PANEL_SIDE_NARROW_WIDTH_DEFAULT = 720;

//   auto     inline above narrowWidth, a drawer at or under it (the default)
//   inline   always beside the main area
//   drawer   always over the main area
export const PANEL_SIDE_MODE_LIST = ['auto', 'inline', 'drawer'];

// a swipe that closes the drawer: at least this far (px) toward the edge the side stands at, and
// clearly more along that way than across it (a scroll of the list is never taken for one)
export const PANEL_SIDE_SWIPE_DISTANCE_MIN = 56;
export const PANEL_SIDE_SWIPE_RATIO_MIN = 1.5;

export function panelSideModeGet(mode) {
  return PANEL_SIDE_MODE_LIST.includes(mode) ? mode : 'auto';
}

// whether the side is a drawer. width: of the box of the PanelSide (0: not measured yet, or not shown:
// inline, so nothing is hidden before the box is known)
export function panelSideIsNarrowGet({ width = 0, mode = 'auto', narrowWidth = PANEL_SIDE_NARROW_WIDTH_DEFAULT } = {}) {
  const modeKnown = panelSideModeGet(mode);
  if (modeKnown === 'inline') return false;
  if (modeKnown === 'drawer') return true;
  if (!(width > 0)) return false;
  const limit = Number(narrowWidth) > 0 ? Number(narrowWidth) : PANEL_SIDE_NARROW_WIDTH_DEFAULT;
  return width <= limit;
}

// whether a touch that went from one point to another (dx, dy: its end minus its start, px) closes
// the drawer: a swipe toward the edge the side stands at. side: 'start' | 'end' (the inline start is
// the left in a left-to-right page, the right in a right-to-left one)
export function panelSideSwipeIsClose({
  dx = 0,
  dy = 0,
  side = 'start',
  isRtl = false,
  distanceMin = PANEL_SIDE_SWIPE_DISTANCE_MIN,
} = {}) {
  const isToLeft = (side === 'end') === isRtl;
  const along = isToLeft ? -dx : dx;
  return along >= distanceMin && Math.abs(dx) >= Math.abs(dy) * PANEL_SIDE_SWIPE_RATIO_MIN;
}

// a length given to the component: a number is px, a string is a css length as it is; anything else
// is no length (the stylesheet's default stands)
export function panelSideLengthText(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return `${value}px`;
  if (typeof value === 'string' && value.trim()) return value.trim();
  return '';
}
