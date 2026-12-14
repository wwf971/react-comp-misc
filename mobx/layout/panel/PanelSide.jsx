import { createContext, useCallback, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { observer } from 'mobx-react-lite';
import {
  panelSideIsNarrowGet,
  panelSideLengthText,
  panelSideModeGet,
  panelSideSwipeIsClose,
} from './panelSideRule.js';
import './PanelSide.css';

// A side panel beside a main area that becomes a drawer over it where its box is narrow
// (comp_panel_side.md). The side is anything: a list of things, a tree, filters; the main area is what
// a choice in it shows.
//
//   wide (its box above config.narrowWidth)       narrow (at or under it)
//   ┌ side ──────┐┌ main ────────────────┐         ┌ main ─────────────┐   ┌ side ───────┐▒▒▒▒▒┐
//   │            ││                      │         │                   │   │             │▒▒▒▒▒│
//   │            ││                      │   ──►   │                   │   │  a drawer   │▒▒▒▒▒│
//   │            ││                      │         │                   │   │  over it    │▒▒▒▒▒│
//   └────────────┘└──────────────────────┘         └───────────────────┘   └─────────────┘▒▒▒▒▒┘
//                                                     closed                  open: the rest dimmed
//
// Narrow or not is decided by the width of the PanelSide's own box (a ResizeObserver), not of the
// window: the same component may fill a window, stand in a column of a page or in a dialog. The drawer
// is opened by a toggle (PanelSideToggle, wherever the host puts it), and closed by a click on the
// dimmed rest, by Escape, by a swipe toward its edge, or by the host (after a choice made in it).
//
//   data      { isOpen?, sideId? }
//               isOpen   the drawer is open (controlled; a PanelSideStore is such a data). Absent: the
//                        component keeps it itself (uncontrolled), from config.isOpenDefault
//               sideId   the id of the side, when a store names it (the toggle's aria-controls)
//   config    mode           'auto' (default) | 'inline' (never a drawer) | 'drawer' (always one)
//             narrowWidth    at or under this width of its box (px) the side is a drawer (720)
//             side           'start' (default: the left of a left-to-right page) | 'end'
//             sideWidth      the width of the side beside the main area (a number is px; 280px)
//             drawerWidth    the width of the drawer (min(320px, 86%))
//             gap            between the side and the main area, beside each other (0)
//             sideLabel      what the drawer is called to assistive technology ('Side panel')
//             sideId         the id of the side element (default: data.sideId, else one of its own)
//             isOpenDefault  uncontrolled: the drawer is open at first
//             isSwipeOff     no swipe closes the drawer
//             isFocusReturnOff   focus is not given back to where it was when the drawer closes
//             className, sideClassName, mainClassName, style
//   compSide  what the side holds; children: what the main area holds
//   onEvent   ('openChange', { isOpen, reason })   reason: toggle | backdrop | escape | swipe | app |
//                                                   narrow | wide (the side changed between inline
//                                                   and drawer: an open drawer is closed)
//             ('narrowChange', { isNarrow, width })   the side became a drawer, or inline again; also
//                                                   once when the box is first measured
//
// Under it (in compSide or children), usePanelSide() answers { isNarrow, isOpen, sideId, open(reason),
// close(reason), toggle(reason) }: a list in the drawer closes it after a choice.

export const PanelSideContext = createContext(null);

export function usePanelSide() {
  return useContext(PanelSideContext);
}

const PanelSide = observer(function PanelSide({ data, config = {}, compSide = null, children = null, onEvent }) {
  const rootRef = useRef(null);
  const sideRef = useRef(null);
  const mainRef = useRef(null);
  const idOwn = useId();
  const sideId = `${config?.sideId ?? data?.sideId ?? ''}`.trim() || `panel-side${idOwn.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const mode = panelSideModeGet(config?.mode);
  const side = config?.side === 'end' ? 'end' : 'start';

  // the width of its own box: what decides between beside and over
  const [width, widthSet] = useState(0);
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const measure = () => widthSet(Math.round(root.getBoundingClientRect().width));
    measure();
    if (typeof ResizeObserver !== 'function') {
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
    }
    const observerResize = new ResizeObserver(measure);
    observerResize.observe(root);
    return () => observerResize.disconnect();
  }, []);
  const isMeasured = mode !== 'auto' || width > 0;
  const isNarrow = panelSideIsNarrowGet({ width, mode, narrowWidth: config?.narrowWidth });

  const isControlled = typeof data?.isOpen === 'boolean';
  const [isOpenOwn, isOpenOwnSet] = useState(config?.isOpenDefault === true);
  const isOpenAsked = isControlled ? data.isOpen : isOpenOwn;
  const isOpen = isNarrow && isOpenAsked;

  const onEventRef = useRef(onEvent);
  onEventRef.current = onEvent;
  const isControlledRef = useRef(isControlled);
  isControlledRef.current = isControlled;
  const isOpenAskedRef = useRef(isOpenAsked);
  isOpenAskedRef.current = isOpenAsked;
  const openSet = useCallback((isOpenNext, reason = 'app') => {
    if (isOpenAskedRef.current === isOpenNext) return;
    isOpenAskedRef.current = isOpenNext;
    if (!isControlledRef.current) isOpenOwnSet(isOpenNext);
    onEventRef.current?.('openChange', { isOpen: isOpenNext, reason });
  }, []);

  // between inline and drawer: said to the host (before the first paint), and an open drawer closed,
  // so a phone turned sideways and back does not find it open over the main area
  const narrowLastRef = useRef(null);
  useLayoutEffect(() => {
    if (!isMeasured) return;
    const narrowLast = narrowLastRef.current;
    if (narrowLast === isNarrow) return;
    narrowLastRef.current = isNarrow;
    if (narrowLast !== null && isOpenAskedRef.current) openSet(false, isNarrow ? 'narrow' : 'wide');
    onEventRef.current?.('narrowChange', { isNarrow, width });
  }, [isMeasured, isNarrow]);  // eslint-disable-line react-hooks/exhaustive-deps

  // the drawer moves only once it stood still in its place: never while the side changes between
  // inline and drawer
  const [isAnimated, isAnimatedSet] = useState(false);
  useEffect(() => {
    isAnimatedSet(false);
    if (!isNarrow || typeof requestAnimationFrame !== 'function') return undefined;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => isAnimatedSet(true));
    });
    return () => cancelAnimationFrame(frame);
  }, [isNarrow]);

  // what is hidden is out of reach of the keyboard and of assistive technology: the closed drawer, and
  // the main area under the open one (set on the element: React versions differ on the attribute)
  useLayoutEffect(() => {
    if (sideRef.current) sideRef.current.inert = isNarrow && !isOpen;
    if (mainRef.current) mainRef.current.inert = isOpen;
  }, [isNarrow, isOpen]);

  // focus: into the drawer as it opens, back to where it was (the toggle) as it closes, if it was in it
  const focusReturnRef = useRef(null);
  const isOpenLastRef = useRef(false);
  const isFocusReturnOff = config?.isFocusReturnOff === true;
  useEffect(() => {
    const sideElement = sideRef.current;
    const active = typeof document === 'undefined' ? null : document.activeElement;
    if (isOpen && !isOpenLastRef.current) {
      focusReturnRef.current = active && active !== document.body && !sideElement?.contains(active) ? active : null;
      if (sideElement && !sideElement.contains(active)) sideElement.focus({ preventScroll: true });
    } else if (!isOpen && isOpenLastRef.current) {
      const back = focusReturnRef.current;
      focusReturnRef.current = null;
      const isFocusInSide = !active || active === document.body || Boolean(sideElement?.contains(active));
      if (!isFocusReturnOff && isFocusInSide && back?.isConnected) back.focus({ preventScroll: true });
    }
    isOpenLastRef.current = isOpen;
  }, [isOpen, isFocusReturnOff]);

  // Escape closes the open drawer: pressed in it, on its toggle, or with nothing focused. A part in it
  // that takes Escape for itself (a menu, a field) marks it handled (preventDefault) and keeps it open
  useEffect(() => {
    if (!isOpen) return undefined;
    const keyDown = (event) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      const target = event.target;
      const isOwn = !target || target === document.body || target === document.documentElement
        || Boolean(sideRef.current?.contains(target))
        || Boolean(target.closest?.(`[aria-controls="${sideId}"]`));
      if (!isOwn) return;
      event.preventDefault();
      openSet(false, 'escape');
    };
    document.addEventListener('keydown', keyDown);
    return () => document.removeEventListener('keydown', keyDown);
  }, [isOpen, openSet, sideId]);

  // a swipe toward the edge of the side closes it (on the drawer, or on the dimmed rest)
  const touchRef = useRef(null);
  const isSwipeOff = config?.isSwipeOff === true;
  const touchStart = (event) => {
    touchRef.current = null;
    if (!isOpen || isSwipeOff || event.touches.length !== 1) return;
    // a touch in a layer drawn elsewhere (a menu opened from the side) is not the drawer's
    if (!event.currentTarget.contains(event.target)) return;
    touchRef.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
  };
  const touchEnd = (event) => {
    const start = touchRef.current;
    touchRef.current = null;
    const touch = event.changedTouches?.[0];
    if (!start || !touch || !isOpen) return;
    const isRtl = rootRef.current ? getComputedStyle(rootRef.current).direction === 'rtl' : false;
    if (panelSideSwipeIsClose({ dx: touch.clientX - start.x, dy: touch.clientY - start.y, side, isRtl })) openSet(false, 'swipe');
  };
  const touchCancel = () => { touchRef.current = null; };

  const contextValue = useMemo(() => ({
    isNarrow,
    isOpen,
    sideId,
    open: (reason = 'app') => openSet(true, reason),
    close: (reason = 'app') => openSet(false, reason),
    toggle: (reason = 'toggle') => openSet(!isOpenAskedRef.current, reason),
  }), [isNarrow, isOpen, sideId, openSet]);

  const style = { ...(config?.style ?? {}) };
  const sideWidth = panelSideLengthText(config?.sideWidth);
  const drawerWidth = panelSideLengthText(config?.drawerWidth);
  const gap = panelSideLengthText(config?.gap);
  if (sideWidth) style['--panel-side-width'] = sideWidth;
  if (drawerWidth) style['--panel-side-drawer-width'] = drawerWidth;
  if (gap) style['--panel-side-gap'] = gap;
  const sideLabel = `${config?.sideLabel ?? ''}`.trim() || 'Side panel';
  const classNameOf = (base, extra) => (extra ? `${base} ${extra}` : base);

  return (
    <PanelSideContext.Provider value={contextValue}>
      <div
        ref={rootRef}
        className={classNameOf('panel-side', config?.className)}
        style={style}
        data-side={side}
        data-narrow={isNarrow ? '' : undefined}
        data-open={isOpen ? '' : undefined}
        data-animated={isNarrow && isAnimated ? '' : undefined}
      >
        <div
          ref={sideRef}
          id={sideId}
          className={classNameOf('panel-side-side', config?.sideClassName)}
          role={isNarrow ? 'dialog' : undefined}
          aria-label={isNarrow ? sideLabel : undefined}
          tabIndex={isNarrow ? -1 : undefined}
          onTouchStart={touchStart}
          onTouchEnd={touchEnd}
          onTouchCancel={touchCancel}
        >
          {compSide}
        </div>
        {isNarrow ? (
          <div
            className="panel-side-backdrop"
            aria-hidden="true"
            onClick={() => openSet(false, 'backdrop')}
            onTouchStart={touchStart}
            onTouchEnd={touchEnd}
            onTouchCancel={touchCancel}
          />
        ) : null}
        <div ref={mainRef} className={classNameOf('panel-side-main', config?.mainClassName)}>
          {children}
        </div>
      </div>
    </PanelSideContext.Provider>
  );
});

export default PanelSide;
