// A text with the parts a search matched marked, by the browser's CSS Custom Highlight API: the text
// stays one text node (nothing wraps the marks, nothing changes size, the text is chosen and copied
// whole), the browser paints ranges given over it (ai-skills frontend-search.md). Where the API is
// missing, the text is shown unmarked.
//
//   <MarkedText text markList? name? />
//     markList   [[start, end]]: ranges of UTF-16 units of the text (what a search answered: computed by
//                the same rule it matched by)
//     name       the highlight it joins (default 'search-match', painted by the rule this module puts in
//                the page once)
//     className, style   of the span holding the text (an ellipsis where it is cut)
//
// The ranges of every MarkedText of one name are joined into one highlight, made again once after a
// render that changed any (many rows drawn at once cost one).
import { useLayoutEffect, useRef } from 'react';

const rangeByName = new Map();
const dirtySet = new Set();
let isStyled = false;

const isSupported = () => typeof CSS !== 'undefined' && CSS.highlights && typeof Highlight !== 'undefined';

function styleEnsure() {
  if (isStyled || typeof document === 'undefined') return;
  isStyled = true;
  const style = document.createElement('style');
  style.textContent = '::highlight(search-match) { background-color: rgb(250 204 21 / 45%); color: inherit; }';
  document.head.appendChild(style);
}

function highlightRebuild() {
  for (const name of dirtySet) {
    const byElement = rangeByName.get(name);
    const all = byElement ? [...byElement.values()].flat() : [];
    if (all.length) CSS.highlights.set(name, new Highlight(...all));
    else CSS.highlights.delete(name);
  }
  dirtySet.clear();
}

function rangeSet(name, element, rangeList) {
  if (!rangeByName.has(name)) rangeByName.set(name, new Map());
  const byElement = rangeByName.get(name);
  if (rangeList.length) byElement.set(element, rangeList);
  else if (!byElement.delete(element)) return;
  if (!dirtySet.size) queueMicrotask(highlightRebuild);
  dirtySet.add(name);
}

export function MarkedText({ text, markList, name = 'search-match', className, style }) {
  const ref = useRef(null);
  const markKey = markList?.length ? JSON.stringify(markList) : '';
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element || !isSupported()) return undefined;
    styleEnsure();
    const node = element.firstChild;
    const rangeList = [];
    if (node && node.nodeType === 3 && markList?.length) {
      for (const [start, end] of markList) {
        if (start >= end || end > node.length) continue;
        const range = new Range();
        range.setStart(node, start);
        range.setEnd(node, end);
        rangeList.push(range);
      }
    }
    rangeSet(name, element, rangeList);
    return () => rangeSet(name, element, []);
  }, [text, markKey, name]);
  return <span ref={ref} className={className} style={style}>{text}</span>;
}
