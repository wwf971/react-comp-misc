// The arithmetic of TimelineBar (TimelineBar.jsx), apart from what draws it: which times a ruler marks,
// which of many marks are drawn where they would touch, where a handle snaps, how far the bar may be
// zoomed. Times are in ms; widths in pixels. Pure: tested by timeline-data.test.mjs.

// a time as a video player writes it: 01:02.35 (1:01:02.35 past an hour)
export function clockText(ms) {
  const whole = Math.max(0, Math.round(ms / 10));
  const hour = Math.floor(whole / 360000);
  const minute = Math.floor((whole % 360000) / 6000);
  const second = (whole % 6000) / 100;
  const tail = `${String(minute).padStart(2, '0')}:${second.toFixed(2).padStart(5, '0')}`;
  return hour ? `${hour}:${tail}` : tail;
}

// the steps a ruler is marked in, ms: the smallest whose labels stand far enough apart is taken
export const RULER_STEP_LIST = [
  1, 2, 5, 10, 20, 50, 100, 200, 500,
  1000, 2000, 5000, 10000, 15000, 30000,
  60000, 120000, 300000, 600000, 900000, 1800000,
  3600000, 7200000, 18000000, 36000000, 86400000,
];

// the step of the ruler's labels and of its small ticks, for so many pixels a ms
export function rulerStepOf(pxPerMs, { labelGap = 72, tickGap = 9 } = {}) {
  const step = RULER_STEP_LIST.find((one) => one * pxPerMs >= labelGap) ?? RULER_STEP_LIST[RULER_STEP_LIST.length - 1];
  // the finest step of the list dividing it that still leaves room between ticks (else none)
  const minor = RULER_STEP_LIST.find((one) => one < step && step % one === 0 && step / one <= 10 && one * pxPerMs >= tickGap) ?? 0;
  return { step, minor };
}

// the times of the ruler between two times: [{ ms, isLabel }]
export function rulerTickList(fromMs, toMs, { step, minor }) {
  const list = [];
  const each = minor || step;
  for (let ms = Math.max(0, Math.floor(fromMs / each) * each); ms <= toMs; ms += each) {
    list.push({ ms, isLabel: ms % step === 0 });
  }
  return list;
}

// a time as a ruler writes it: as precise as its step needs, hours only when the span has them
export function rulerTextOf(ms, step, isLong) {
  const whole = Math.round(ms);
  const hour = Math.floor(whole / 3600000);
  const minute = Math.floor((whole % 3600000) / 60000);
  const second = Math.floor((whole % 60000) / 1000);
  const rest = whole % 1000;
  const head = isLong ? `${hour}:${String(minute).padStart(2, '0')}` : String(minute).padStart(2, '0');
  const tail = step >= 1000 ? '' : step >= 100 ? `.${Math.floor(rest / 100)}` : step >= 10 ? `.${String(Math.floor(rest / 10)).padStart(2, '0')}` : `.${String(rest).padStart(3, '0')}`;
  return `${head}:${String(second).padStart(2, '0')}${tail}`;
}

// the first index of a sorted list whose value is at least `value`
export function indexAtLeast(sortedList, value) {
  let low = 0;
  let high = sortedList.length;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (sortedList[middle] < value) low = middle + 1;
    else high = middle;
  }
  return low;
}

// the marks between two times that are drawn: one where several would stand within `gapPx` of each other
export function markShownList(sortedList, fromMs, toMs, pxPerMs, gapPx = 3) {
  const shown = [];
  let lastPx = -Infinity;
  for (let index = indexAtLeast(sortedList, fromMs); index < sortedList.length && sortedList[index] <= toMs; index += 1) {
    const px = sortedList[index] * pxPerMs;
    if (px - lastPx >= gapPx) {
      shown.push(sortedList[index]);
      lastPx = px;
    }
  }
  return shown;
}

// the value of a sorted list nearest to `value` within [low, high]; null when none is in it
export function snapOf(sortedList, value, low = -Infinity, high = Infinity) {
  let best = null;
  const at = indexAtLeast(sortedList, value);
  for (const index of [at - 1, at, at - 2, at + 1]) {
    const one = sortedList[index];
    if (one === undefined || one < low || one > high) continue;
    if (best === null || Math.abs(one - value) < Math.abs(best - value)) best = one;
  }
  if (best !== null) return best;
  // the nearest ones are out of the bounds: the one inside them nearest to the value
  const inside = sortedList.filter((one) => one >= low && one <= high);
  return inside.length ? inside.reduce((pick, one) => (Math.abs(one - value) < Math.abs(pick - value) ? one : pick)) : null;
}

// the next value of a sorted list after (direction 1) or before (-1) `value`, within bounds; null if none
export function snapNextOf(sortedList, value, direction, low = -Infinity, high = Infinity) {
  if (direction > 0) {
    const one = sortedList[indexAtLeast(sortedList, value + 1e-6)];
    return one !== undefined && one <= high && one >= low ? one : null;
  }
  const one = sortedList[indexAtLeast(sortedList, value - 1e-6) - 1];
  return one !== undefined && one >= low && one <= high ? one : null;
}

// how far the bar may be zoomed: until a step (a frame) is `stepPx` wide, else a ms half a pixel
export function zoomMaxOf(durationMs, viewWidthPx, stepMs, stepPx = 60) {
  if (!durationMs || !viewWidthPx) return 1;
  const pxPerMsMax = stepMs > 0 ? stepPx / stepMs : 0.5;
  return Math.max(1, (durationMs * pxPerMsMax) / viewWidthPx);
}

// where the bar is scrolled after a zoom, so the time under `offsetPx` of the view stays under it
export function scrollAfterZoom({ atMs, offsetPx, pad, pxPerMs }) {
  return Math.max(0, pad + atMs * pxPerMs - offsetPx);
}
