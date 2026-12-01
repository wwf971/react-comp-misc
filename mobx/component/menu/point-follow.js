import { useEffect, useLayoutEffect, useRef, useState } from 'react';

// Something opened at a point of the screen (a menu, a small popup) stays at that point of what lies under it
// while what holds it scrolls (comp_menu.md#menu-behavior-when-scrolling-when-menu-is-open): the element it was
// opened from (anchorElement), else the element under the point as it opens, is followed, the point's offset in
// it kept; once that element is scrolled out of the container scrolling it, it is gone (onLeave: a menu closes).

// the nearest ancestor of an element that scrolls what it holds: where the element can be scrolled out of sight
export function scrollParentGet(element) {
  for (let node = element?.parentElement ?? null; node && node !== document.body && node !== document.documentElement; node = node.parentElement) {
    const style = getComputedStyle(node);
    const isScrollY = /(auto|scroll|overlay)/.test(style.overflowY) && node.scrollHeight > node.clientHeight;
    const isScrollX = /(auto|scroll|overlay)/.test(style.overflowX) && node.scrollWidth > node.clientWidth;
    if (isScrollY || isScrollX) return node;
  }
  return null;
}

// the anchor of what is opened at a point (the shape of a Menu's config.anchor): { getRect, getVisibilityRoot,
// offsetX, offsetY }, or null where nothing is under the point (a point off the screen)
//   anchorElement   the element it was opened from (a button); else the element under the point
//   isSkipped(el)   an element under the point that is not it (the popup itself, its backdrop)
// An element taken out of the page keeps its last place
export function pointAnchorGet(point, { anchorElement = null, isSkipped = () => false } = {}) {
  if (typeof document === 'undefined') return null;
  const x = Number(point?.x);
  const y = Number(point?.y);
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  let element = anchorElement;
  if (!element) {
    if (typeof document.elementsFromPoint !== 'function' || x < 0 || y < 0 || x > window.innerWidth || y > window.innerHeight) return null;
    element = document.elementsFromPoint(x, y).find((one) => !isSkipped(one)) ?? null;
  }
  if (!element || element === document.documentElement || typeof element.getBoundingClientRect !== 'function') return null;
  const rectFirst = element.getBoundingClientRect();
  let rectLast = rectFirst;
  const root = scrollParentGet(element);
  return {
    getRect: () => {
      if (element.isConnected) rectLast = element.getBoundingClientRect();
      return rectLast;
    },
    getVisibilityRoot: () => (root?.isConnected ? root : null),
    offsetX: x - rectFirst.left,
    offsetY: y - rectFirst.top,
  };
}

// whether an anchor is in sight in the container scrolling it
export function pointAnchorIsVisible(anchor) {
  const rect = anchor?.getRect?.();
  if (!rect) return false;
  const root = anchor.getVisibilityRoot?.();
  if (!root) return true;
  const box = root.getBoundingClientRect();
  return rect.right > box.left && rect.left < box.right && rect.bottom > box.top && rect.top < box.bottom;
}

// the point something opened at a point stands at now: { x, y }, following what was under it (or anchorElement)
// while anything scrolls; onLeave() once that is scrolled out of sight. point: { x, y } or null (closed).
// isSkipped: as pointAnchorGet (the popup's own element, which stands on the point once drawn)
export function usePointFollow(point, { anchorElement = null, isSkipped, onLeave } = {}) {
  const [now, nowSet] = useState(point);
  const skipRef = useRef(isSkipped);
  skipRef.current = isSkipped;
  const leaveRef = useRef(onLeave);
  leaveRef.current = onLeave;
  const isPoint = Boolean(point) && Number.isFinite(Number(point.x)) && Number.isFinite(Number(point.y));
  // a point given anew: drawn there first, before what was under it is looked for
  useLayoutEffect(() => {
    nowSet(isPoint ? { x: point.x, y: point.y } : point);
  }, [isPoint, point?.x, point?.y]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!isPoint) return undefined;
    const anchor = pointAnchorGet(point, { anchorElement, isSkipped: (element) => skipRef.current?.(element) === true });
    if (!anchor) return undefined;
    const update = () => {
      if (!pointAnchorIsVisible(anchor)) {
        leaveRef.current?.();
        return;
      }
      const rect = anchor.getRect();
      const next = { x: rect.left + anchor.offsetX, y: rect.top + anchor.offsetY };
      nowSet((before) => (before && before.x === next.x && before.y === next.y ? before : next));
    };
    window.addEventListener('scroll', update, true);
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update, true);
      window.removeEventListener('resize', update);
    };
  }, [isPoint, point?.x, point?.y, anchorElement]); // eslint-disable-line react-hooks/exhaustive-deps
  return now;
}
