// What VirtualTable keeps, pure: which rows are selected, as ranges of their places (a selection of a
// million rows is one range, never a million keys), and which rows are drawn for a scroll position
// (a list taller than a browser draws is scrolled in proportion).
//
//   selection   { rangeList: [[start, end]] (inclusive, sorted, apart), focus, anchor }
//   selectionEmpty                       nothing selected, no focus
//   rangeListHas(rangeList, at)          whether a row is selected
//   rangeListCount(rangeList)            how many
//   rangeListAdd(rangeList, start, end)  rows added (joined with their neighbours)
//   rangeListRemove(rangeList, start, end)
//   selectionClick(selection, at, { isToggle, isSpan, rowCount })   what a click does: alone, toggled
//                                        (Ctrl/⌘), from the anchor to it (Shift), both (added)
//   selectionStep(selection, at, { isSpan, rowCount })              what a key moving to a row does
//   selectionAll(rowCount)
//   viewOf({ scrollTop, viewHeight, rowCount, rowHeight, heightMax })   the rows in sight: { firstAt,
//                                        offset, height } (height: what the scroller holds)
//   scrollTopOf({ at, rowCount, rowHeight, viewHeight, heightMax, scrollTop })   where to scroll so a row is seen

export const HEIGHT_MAX = 15_000_000;

export const selectionEmpty = () => ({ rangeList: [], focus: -1, anchor: -1 });

export function rangeListHas(rangeList, at) {
  let low = 0;
  let high = rangeList.length - 1;
  while (low <= high) {
    const middle = (low + high) >> 1;
    const [start, end] = rangeList[middle];
    if (at < start) high = middle - 1;
    else if (at > end) low = middle + 1;
    else return true;
  }
  return false;
}

export const rangeListCount = (rangeList) => rangeList.reduce((sum, [start, end]) => sum + end - start + 1, 0);

export function rangeListAdd(rangeList, start, end) {
  const [low, high] = start <= end ? [start, end] : [end, start];
  const out = [];
  let merged = [low, high];
  for (const one of rangeList) {
    if (one[1] < merged[0] - 1) out.push(one);
    else if (one[0] > merged[1] + 1) out.push(one);
    else merged = [Math.min(one[0], merged[0]), Math.max(one[1], merged[1])];
  }
  out.push(merged);
  return out.sort((a, b) => a[0] - b[0]);
}

export function rangeListRemove(rangeList, start, end) {
  const [low, high] = start <= end ? [start, end] : [end, start];
  const out = [];
  for (const [one, two] of rangeList) {
    if (two < low || one > high) { out.push([one, two]); continue; }
    if (one < low) out.push([one, low - 1]);
    if (two > high) out.push([high + 1, two]);
  }
  return out;
}

export function selectionClick(selection, at, { isToggle = false, isSpan = false, rowCount = Infinity } = {}) {
  if (at < 0 || at >= rowCount) return selection;
  if (isSpan && selection.anchor >= 0) {
    const base = isToggle ? selection.rangeList : [];
    return { rangeList: rangeListAdd(base, selection.anchor, at), focus: at, anchor: selection.anchor };
  }
  if (isToggle) {
    const isOn = rangeListHas(selection.rangeList, at);
    return { rangeList: isOn ? rangeListRemove(selection.rangeList, at, at) : rangeListAdd(selection.rangeList, at, at), focus: at, anchor: at };
  }
  return { rangeList: [[at, at]], focus: at, anchor: at };
}

export function selectionStep(selection, at, { isSpan = false, rowCount = Infinity } = {}) {
  if (rowCount <= 0) return selection;
  const target = Math.max(0, Math.min(rowCount - 1, at));
  if (isSpan) {
    const anchor = selection.anchor >= 0 ? selection.anchor : target;
    return { rangeList: rangeListAdd([], anchor, target), focus: target, anchor };
  }
  return { rangeList: [[target, target]], focus: target, anchor: target };
}

export const selectionAll = (rowCount) => (rowCount > 0 ? { rangeList: [[0, rowCount - 1]], focus: 0, anchor: 0 } : selectionEmpty());

export function viewOf({ scrollTop, viewHeight, rowCount, rowHeight, heightMax = HEIGHT_MAX }) {
  const full = rowCount * rowHeight;
  const height = Math.min(full, heightMax);
  const room = Math.max(0, height - viewHeight);
  const fullRoom = Math.max(0, full - viewHeight);
  // where the top of the view stands in the whole list: as scrolled, or in proportion when it is taller than drawn
  const top = room > 0 ? (Math.min(scrollTop, room) / room) * fullRoom : 0;
  const firstAt = Math.floor(top / rowHeight);
  return { firstAt, offset: -(top - firstAt * rowHeight), height };
}

export function scrollTopOf({ at, rowCount, rowHeight, viewHeight, heightMax = HEIGHT_MAX, scrollTop }) {
  const full = rowCount * rowHeight;
  const height = Math.min(full, heightMax);
  const room = Math.max(0, height - viewHeight);
  const fullRoom = Math.max(0, full - viewHeight);
  if (room <= 0 || fullRoom <= 0) return 0;
  const top = room > 0 ? (Math.min(scrollTop, room) / room) * fullRoom : 0;
  const rowTop = at * rowHeight;
  let wanted = top;
  if (rowTop < top) wanted = rowTop;
  else if (rowTop + rowHeight > top + viewHeight) wanted = rowTop + rowHeight - viewHeight;
  else return scrollTop;
  return Math.round((Math.min(wanted, fullRoom) / fullRoom) * room);
}
