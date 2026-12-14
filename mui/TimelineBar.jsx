// A span of time drawn as a bar to choose a part of it (README.md#which-component), as a video editor
// has one: a ruler of times over a track, the part kept between two handles, a pointer standing where
// the thing is (the frame of a video shown), marks along the track (where it may be cut). Zoomed in and
// out, and scrolled, for a long span. General purpose: what the time is of, what a mark means and every
// word are the caller's.
//
//   <TimelineBar duration range? onRangeChange? position? onPositionChange? markList? isSnapping? ... />
//
//   duration        the whole span, ms
//   range           [from, to], the part kept, ms; left out: no handles
//   onRangeChange(range, { which, isDone })   a handle moved (which: 'from' | 'to'): while it is dragged
//                   (isDone false), once it is let go or moved by a key (isDone true)
//   position        where the pointer stands, ms; left out: no pointer
//   onPositionChange(ms, { isDone })          the ruler or the track pressed and dragged (scrubbing), the
//                   pointer dragged or moved by a key
//   markList        times marked along the track (ms, sorted), each a thin tick: drawn whether or not
//                   the handles snap to them
//   isSnapping      the handles stand only at a mark (or at the end of the span): dragged, they snap
//                   to the nearest; the marks are drawn stronger
//   markLabel       what a mark is, said under the pointer ("Key frame")
//   minLength       the shortest part kept, ms (default a step, else 1)
//   stepMs          one press of ← or → (a frame), ms; the bar zooms in until a step is 60 px wide
//   timeText(ms)    how a time is written for a person (default 01:02.35)
//   label           what the bar is, to a screen reader
//
// The bar zooms around the pointer of the mouse by Ctrl + the wheel (a pinch of a touchpad) or by its
// buttons (−, +, the whole span), and is scrolled sideways by the wheel or its scrollbar once zoomed in;
// the pointer moving out of sight (a video playing) brings the view after it. Only the ticks and marks in
// sight are drawn, so a span of hours with thousands of marks stays light. The handles and the pointer
// are sliders to the keyboard: ← → a step (the next mark when snapping), Shift ten, Home and End.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import { alpha } from '@mui/material/styles';
import FitScreenOutlined from '@mui/icons-material/FitScreenOutlined';
import ZoomInOutlined from '@mui/icons-material/ZoomInOutlined';
import ZoomOutOutlined from '@mui/icons-material/ZoomOutOutlined';
import { t } from './host.js';
import { WhyDisabled } from './index.jsx';
import { clockText, markShownList, rulerStepOf, rulerTextOf, rulerTickList, scrollAfterZoom, snapNextOf, snapOf, zoomMaxOf } from './timeline-data.js';

export { clockText };

// room at both ends for a handle standing there
const PAD = 12;
const RULER_HEIGHT = 18;
const TRACK_HEIGHT = 30;
const TRACK_TOP = RULER_HEIGHT + 3;
const HANDLE_WIDTH = 10;
export const TIMELINE_BAR_HEIGHT = TRACK_TOP + TRACK_HEIGHT + 4;

const clamp = (value, low, high) => Math.min(Math.max(value, low), high);

const sliderSx = { outline: 'none', '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.dark', outlineOffset: 1 } };

export function TimelineBar({
  duration, range, onRangeChange, position, onPositionChange, markList = [], isSnapping = false, markLabel,
  minLength, stepMs = 0, timeText = clockText, label, sx,
}) {
  const view = useRef(null);
  const [viewWidth, viewWidthSet] = useState(0);
  const [zoom, zoomSet] = useState(1);
  const [scroll, scrollSet] = useState(0);
  const [drag, dragSet] = useState('');
  const [hoverMs, hoverMsSet] = useState(null);
  const scrollPending = useRef(null);

  useLayoutEffect(() => {
    const element = view.current;
    if (!element) return undefined;
    const measure = () => viewWidthSet(element.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const span = Math.max(Number(duration) || 0, 1);
  const zoomMax = zoomMaxOf(span, viewWidth, stepMs);
  const zoomNow = clamp(zoom, 1, zoomMax);
  const innerWidth = Math.max(viewWidth, 2 * PAD + 1) * zoomNow;
  const pxPerMs = Math.max(innerWidth - 2 * PAD, 1) / span;
  const xOf = (ms) => PAD + clamp(ms, 0, span) * pxPerMs;
  const least = minLength ?? (stepMs || 1);
  // where the handles may stand when they snap: the marks and the end of the span
  const snapList = useMemo(() => [...new Set([...markList.filter((ms) => ms >= 0 && ms <= span), span])].sort((a, b) => a - b), [markList, span]);

  // what the handlers attached once read: the values of the last draw
  const now = useRef({});
  now.current = { zoomNow, zoomMax, pxPerMs, viewWidth, span };

  const msOfClient = (clientX) => {
    const box = view.current.getBoundingClientRect();
    return clamp((clientX - box.left + view.current.scrollLeft - PAD) / pxPerMs, 0, span);
  };

  // zoomed so the time under `offsetPx` of the view stays under it
  const zoomTo = (next, atMs, offsetPx) => {
    const { zoomMax: high, viewWidth: width, span: whole } = now.current;
    const zoomNext = clamp(next, 1, high);
    const pxNext = Math.max(Math.max(width, 2 * PAD + 1) * zoomNext - 2 * PAD, 1) / whole;
    scrollPending.current = scrollAfterZoom({ atMs, offsetPx, pad: PAD, pxPerMs: pxNext });
    zoomSet(zoomNext);
  };
  useLayoutEffect(() => {
    if (scrollPending.current === null || !view.current) return;
    view.current.scrollLeft = scrollPending.current;
    scrollSet(view.current.scrollLeft);
    scrollPending.current = null;
  }, [innerWidth]);

  // the wheel: with Ctrl (a pinch) it zooms where the mouse is; else, zoomed in, it scrolls sideways
  useEffect(() => {
    const element = view.current;
    if (!element) return undefined;
    const onWheel = (event) => {
      const { zoomNow: zoomThen, pxPerMs: pxThen } = now.current;
      if (event.ctrlKey || event.metaKey) {
        event.preventDefault();
        const offset = event.clientX - element.getBoundingClientRect().left;
        zoomTo(zoomThen * Math.exp(-event.deltaY * 0.0025), (offset + element.scrollLeft - PAD) / pxThen, offset);
      } else if (zoomThen > 1 && Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
        event.preventDefault();
        element.scrollLeft += event.deltaY;
      }
    };
    element.addEventListener('wheel', onWheel, { passive: false });
    return () => element.removeEventListener('wheel', onWheel);
  }, []);

  // the pointer moved out of sight while nothing is dragged (playing): the view follows it
  useEffect(() => {
    const element = view.current;
    if (!element || drag || position === undefined || position === null || zoomNow <= 1) return;
    const x = xOf(position);
    if (x < element.scrollLeft + PAD || x > element.scrollLeft + element.clientWidth - PAD) element.scrollLeft = x - element.clientWidth * 0.15;
  }, [position, zoomNow]);

  const rangeMove = (which, ms, isDone) => {
    if (!range || !onRangeChange) return;
    const [from, to] = range;
    if (which === 'from') {
      const value = isSnapping ? snapOf(snapList, ms, 0, to - least) : clamp(Math.round(ms), 0, to - least);
      onRangeChange([value ?? from, to], { which, isDone });
    } else {
      const value = isSnapping ? snapOf(snapList, ms, from + least, span) : clamp(Math.round(ms), from + least, span);
      onRangeChange([from, value ?? to], { which, isDone });
    }
  };
  const positionMove = (ms, isDone) => onPositionChange?.(clamp(Math.round(ms), 0, span), { isDone });

  // a press: on a handle it drags the handle, anywhere else the pointer (scrubbing)
  const onPointerDown = (event) => {
    if (event.button !== 0) return;
    const which = event.target.closest?.('[data-drag]')?.dataset.drag || 'position';
    if (which === 'position' && !onPositionChange) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    event.target.closest?.('[data-drag]')?.focus?.({ preventScroll: true });
    dragSet(which);
    if (which === 'position') positionMove(msOfClient(event.clientX), false);
  };
  const onPointerMove = (event) => {
    const ms = msOfClient(event.clientX);
    if (!drag) {
      hoverMsSet(ms);
      return;
    }
    // dragged past an end of the view: it scrolls on
    const box = view.current.getBoundingClientRect();
    if (event.clientX < box.left + 14) view.current.scrollLeft -= 18;
    else if (event.clientX > box.right - 14) view.current.scrollLeft += 18;
    if (drag === 'position') positionMove(ms, false);
    else rangeMove(drag, ms, false);
  };
  const onPointerUp = (event) => {
    if (!drag) return;
    const ms = msOfClient(event.clientX);
    if (drag === 'position') positionMove(ms, true);
    else rangeMove(drag, ms, true);
    dragSet('');
  };

  const onKeyDown = (which) => (event) => {
    const value = which === 'from' ? range[0] : which === 'to' ? range[1] : position;
    const direction = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[event.key];
    let next;
    if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = span;
    else if (direction) {
      const count = event.shiftKey ? 10 : 1;
      if (isSnapping && which !== 'position') {
        next = value;
        for (let index = 0; index < count; index += 1) next = snapNextOf(snapList, next, direction) ?? next;
      } else next = value + direction * (stepMs || 100) * count;
    } else return;
    event.preventDefault();
    if (which === 'position') positionMove(next, true);
    else rangeMove(which, next, true);
  };

  // what is in sight, with a margin: the ticks of the ruler and the marks
  const fromMs = Math.max(0, (scroll - PAD) / pxPerMs - 80 / pxPerMs);
  const toMs = Math.min(span, (scroll + viewWidth) / pxPerMs + 80 / pxPerMs);
  const rulerStep = useMemo(() => rulerStepOf(pxPerMs), [pxPerMs]);
  const tickList = useMemo(() => rulerTickList(fromMs, toMs, rulerStep), [Math.floor(fromMs), Math.ceil(toMs), rulerStep]);
  const markShown = useMemo(() => markShownList(markList, fromMs, toMs, pxPerMs), [markList, Math.floor(fromMs), Math.ceil(toMs), pxPerMs]);
  const isLong = span >= 3600000;

  const slider = (which, value, name) => ({
    role: 'slider', tabIndex: 0, 'aria-label': name, 'aria-valuemin': 0, 'aria-valuemax': Math.round(span), 'aria-valuenow': Math.round(value),
    'aria-valuetext': timeText(value), title: `${name}: ${timeText(value)}`, onKeyDown: onKeyDown(which), 'data-drag': which,
  });
  const grip = <Box aria-hidden="true" sx={{ width: 2, height: 12, borderLeft: '1px solid', borderRight: '1px solid', borderColor: 'rgba(255,255,255,0.85)', boxSizing: 'content-box' }} />;
  const [from, to] = range ?? [0, span];
  const hasPosition = position !== undefined && position !== null;

  return (
    <Box role="group" aria-label={label} sx={{ display: 'flex', alignItems: 'center', gap: 0.5, minWidth: 0, ...sx }}>
      <Box ref={view} onScroll={(event) => scrollSet(event.currentTarget.scrollLeft)}
        sx={{ flex: 1, minWidth: 0, overflowX: 'auto', overflowY: 'hidden', overscrollBehaviorX: 'contain', scrollbarWidth: 'thin' }}>
        <Box onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={() => dragSet('')} onPointerLeave={() => hoverMsSet(null)}
          sx={{ position: 'relative', width: innerWidth, height: TIMELINE_BAR_HEIGHT, touchAction: 'none', userSelect: 'none', cursor: onPositionChange ? 'pointer' : 'default' }}>
          {/* the ruler */}
          <Box sx={{ position: 'absolute', left: 0, right: 0, top: 0, height: RULER_HEIGHT, borderBottom: 1, borderColor: 'divider' }} />
          {tickList.map((tick) => (
            <Box key={tick.ms} aria-hidden="true" sx={{ position: 'absolute', left: xOf(tick.ms), top: tick.isLabel ? 4 : RULER_HEIGHT - 5, width: '1px', height: tick.isLabel ? RULER_HEIGHT - 4 : 5, bgcolor: 'text.disabled' }}>
              {tick.isLabel && xOf(tick.ms) + 46 <= innerWidth
                ? <Box component="span" sx={{ position: 'absolute', left: 3, top: -3, fontSize: 10.5, lineHeight: 1.4, color: 'text.secondary', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>{rulerTextOf(tick.ms, rulerStep.step, isLong)}</Box>
                : null}
            </Box>
          ))}
          {/* the track, the part kept */}
          <Box sx={{ position: 'absolute', left: PAD, width: innerWidth - 2 * PAD, top: TRACK_TOP, height: TRACK_HEIGHT, borderRadius: '3px', bgcolor: (theme) => alpha(theme.palette.text.primary, 0.13) }} />
          {range
            ? <Box sx={{ position: 'absolute', left: xOf(from), width: Math.max(xOf(to) - xOf(from), 1), top: TRACK_TOP, height: TRACK_HEIGHT, bgcolor: (theme) => alpha(theme.palette.info.main, 0.2), borderTop: 2, borderBottom: 2, borderColor: 'info.main', boxSizing: 'border-box' }} />
            : null}
          {/* the marks */}
          {markShown.map((ms) => (
            <Box key={ms} title={markLabel ? `${markLabel}: ${timeText(ms)}` : timeText(ms)}
              sx={{ position: 'absolute', left: xOf(ms) - (isSnapping ? 1 : 0.5), top: TRACK_TOP + TRACK_HEIGHT - 12, width: isSnapping ? '2px' : '1px', height: 10, bgcolor: isSnapping ? 'warning.dark' : 'text.secondary', opacity: isSnapping ? 1 : 0.55, borderRadius: '1px' }} />
          ))}
          {/* the handles: brackets outside the part kept */}
          {range ? (
            <>
              <Box {...slider('from', from, t('Start of the range'))}
                sx={{ ...sliderSx, position: 'absolute', left: xOf(from) - HANDLE_WIDTH, top: TRACK_TOP - 2, width: HANDLE_WIDTH, height: TRACK_HEIGHT + 4, bgcolor: 'info.main', borderRadius: '5px 0 0 5px', cursor: 'ew-resize', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1 }}>{grip}</Box>
              <Box {...slider('to', to, t('End of the range'))}
                sx={{ ...sliderSx, position: 'absolute', left: xOf(to), top: TRACK_TOP - 2, width: HANDLE_WIDTH, height: TRACK_HEIGHT + 4, bgcolor: 'info.main', borderRadius: '0 5px 5px 0', cursor: 'ew-resize', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1 }}>{grip}</Box>
            </>
          ) : null}
          {/* where the mouse is, while nothing is dragged */}
          {hoverMs !== null && !drag ? (
            <Box aria-hidden="true" sx={{ position: 'absolute', left: xOf(hoverMs), top: 0, width: '1px', height: TIMELINE_BAR_HEIGHT, bgcolor: 'text.secondary', opacity: 0.45, pointerEvents: 'none', zIndex: 2 }} />
          ) : null}
          {/* the pointer: a line, and its head on the ruler to drag */}
          {hasPosition ? (
            <>
              <Box aria-hidden="true" sx={{ position: 'absolute', left: xOf(position) - 1, top: 6, width: 2, height: TIMELINE_BAR_HEIGHT - 6, bgcolor: 'error.main', pointerEvents: 'none', zIndex: 3 }} />
              <Box {...slider('position', position, t('Position'))}
                sx={{ ...sliderSx, position: 'absolute', left: xOf(position) - 7, top: 0, width: 14, height: 12, bgcolor: 'error.main', clipPath: 'polygon(0 0, 100% 0, 100% 45%, 50% 100%, 0 45%)', cursor: 'ew-resize', zIndex: 3 }} />
            </>
          ) : null}
        </Box>
      </Box>
      <Box sx={{ flex: 'none', display: 'flex', alignItems: 'center' }}>
        <WhyDisabled why={zoomNow <= 1 ? t('It is shown whole already.') : ''}>
          <IconButton size="small" aria-label={t('Zoom out')} title={t('Zoom out (Ctrl + the wheel)')} disabled={zoomNow <= 1}
            onClick={() => zoomTo(zoomNow / 2, hasPosition ? position : span / 2, hasPosition ? clamp(xOf(position) - scroll, 0, viewWidth) : viewWidth / 2)}><ZoomOutOutlined fontSize="small" /></IconButton>
        </WhyDisabled>
        <WhyDisabled why={zoomNow >= zoomMax ? t('Zoomed in as far as it goes.') : ''}>
          <IconButton size="small" aria-label={t('Zoom in')} title={t('Zoom in (Ctrl + the wheel)')} disabled={zoomNow >= zoomMax}
            onClick={() => zoomTo(zoomNow * 2, hasPosition ? position : span / 2, hasPosition ? clamp(xOf(position) - scroll, 0, viewWidth) : viewWidth / 2)}><ZoomInOutlined fontSize="small" /></IconButton>
        </WhyDisabled>
        <WhyDisabled why={zoomNow <= 1 ? t('It is shown whole already.') : ''}>
          <IconButton size="small" aria-label={t('Show it whole')} title={t('Show it whole')} disabled={zoomNow <= 1} onClick={() => zoomTo(1, 0, 0)}><FitScreenOutlined fontSize="small" /></IconButton>
        </WhyDisabled>
      </Box>
    </Box>
  );
}
