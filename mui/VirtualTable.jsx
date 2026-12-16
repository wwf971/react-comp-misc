// Rows in columns, as many as there are (a million found files), drawn only where they are seen: the
// rows of the view and a few more, read by the caller a window at a time (onRangeNeed) as the reader
// scrolls. What a file manager's list does: rows selected by a click, Ctrl/⌘ (one more), Shift (a
// span), the arrows and Ctrl+A, opened by a double click or Enter, a menu on the right button,
// dragged out (the caller starts the drag of the system: files dragged to another program). Columns
// resized by their edges (kept under tableId) and sorted by a click on their head.
//
//   <VirtualTable tableId columnList rowCount rowAt onRangeNeed selection onSelectionChange
//                 sort? onSortChange? onOpen? onRowContextMenu? onSpaceContextMenu? onDragOut? onKeyDown?
//                 rowHeight? scrollKey? empty? label? actionRef? isDimmedOf? />
//
//   columnList     [{ id, label, width, widthMin?, align?: 'right', isSortable?, render(row, at) }]: the
//                  last stands at the left of an empty filler taking the rest of the width
//   rowCount       how many rows there are; rowAt(at): the row, or undefined while not read (a faint
//                  bar is drawn)
//   onRangeNeed(start, end)   the rows from start to end (end excluded) are in sight: read them
//   selection      { rangeList, focus, anchor } (virtual-table-data.js): kept by the caller, changed by
//                  onSelectionChange(next); ranges of places, so all of a million rows is one range
//   sort           { by, isDesc }; onSortChange(id): a sortable column's head clicked
//   onOpen(at, event)                    a double click, or Enter on the focused row
//   onRowContextMenu(at, { x, y }, event)   the right button on a row (it is selected first when it was not)
//   onSpaceContextMenu({ x, y }, event)  the right button under the rows
//   onDragOut(event)                     a selected row pressed and moved: the caller starts a drag of the
//                                        system (the selection is what is dragged)
//   onKeyDown(event)                     every key first; the caller's own (Ctrl+C) prevent the table's
//   scrollKey      changed: back to the top (a new search)
//   readKey        changed: the rows in sight are asked for again (what they are read from changed, the
//                  scroll kept)
//   rowVersion     changed: rows came in (rowAt answers more): the table is a plain component, drawn again
//                  when its props change; the caller's observer reads its rows' version and hands it here
//   actionRef      given { focus(), scrollTo(at) }
//   isDimmedOf(row)   the row is drawn dimmed (a file gone since it was found)
import { eventIsOwn } from './menu-point.js';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import ArrowDownwardOutlined from '@mui/icons-material/ArrowDownwardOutlined';
import ArrowUpwardOutlined from '@mui/icons-material/ArrowUpwardOutlined';
import { host, t } from './host.js';
import { rangeListHas, scrollTopOf, selectionAll, selectionClick, selectionStep, viewOf } from './virtual-table-data.js';

export const VIRTUAL_ROW_HEIGHT = 26;
const HEAD_HEIGHT = 28;
const WIDTH_MIN = 48;
// a press moved this far is a drag
const DRAG_DISTANCE = 5;

export function VirtualTable({ tableId, columnList, rowCount, rowAt, onRangeNeed, selection, onSelectionChange, sort, onSortChange, onOpen, onRowContextMenu, onSpaceContextMenu, onDragOut, onKeyDown,
  rowHeight = VIRTUAL_ROW_HEIGHT, scrollKey, readKey, rowVersion, empty = null, label, actionRef, isDimmedOf }) {
  const scrollerRef = useRef(null);
  const pressRef = useRef(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [viewHeight, setViewHeight] = useState(400);
  const [isFocused, setIsFocused] = useState(false);
  const [widthById, setWidthById] = useState(() => (tableId ? host.uiState.get(`table.width.${tableId}`) : null) ?? {});
  const latest = useRef({});
  latest.current = { selection, onSelectionChange, rowCount };

  const widthOf = (col) => Math.max(col.widthMin ?? WIDTH_MIN, widthById[col.id] ?? col.width ?? 120);
  const widthTotal = columnList.reduce((sum, col) => sum + widthOf(col), 0);
  const { firstAt, offset, height } = viewOf({ scrollTop, viewHeight, rowCount, rowHeight });
  const shownCount = Math.ceil(viewHeight / rowHeight) + 1;
  const lastAt = Math.min(rowCount, firstAt + shownCount);

  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return undefined;
    const measure = () => setViewHeight(Math.max(rowHeight, scroller.clientHeight - HEAD_HEIGHT));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(scroller);
    return () => observer.disconnect();
  }, [rowHeight]);

  useEffect(() => {
    if (scrollerRef.current) scrollerRef.current.scrollTop = 0;
    setScrollTop(0);
  }, [scrollKey]);

  useEffect(() => {
    if (rowCount > 0) onRangeNeed?.(firstAt, lastAt);
  }, [firstAt, lastAt, rowCount, scrollKey, readKey]);

  const scrollTo = (at) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const next = scrollTopOf({ at, rowCount: latest.current.rowCount, rowHeight, viewHeight, scrollTop: scroller.scrollTop });
    if (next !== scroller.scrollTop) scroller.scrollTop = next;
  };
  if (actionRef) actionRef.current = { focus: () => scrollerRef.current?.focus(), scrollTo };

  const selectionSet = (next) => latest.current.onSelectionChange?.(next);
  const atOf = (event) => {
    const row = event.target.closest?.('[data-vt-at]');
    return row ? Number(row.dataset.vtAt) : null;
  };

  const pointerDown = (event) => {
    const at = atOf(event);
    if (at === null) return;
    const { selection: now } = latest.current;
    const isOn = rangeListHas(now.rangeList, at);
    if (event.button === 2) {
      if (!isOn) selectionSet(selectionClick(now, at, { rowCount }));
      return;
    }
    if (event.button !== 0) return;
    scrollerRef.current?.focus({ preventScroll: true });
    const isToggle = event.ctrlKey || event.metaKey;
    const isSpan = event.shiftKey;
    // a press on a row already selected keeps the selection until it is let go: it may be a drag of them all
    const isDeferred = isOn && !isToggle && !isSpan;
    if (!isDeferred) selectionSet(selectionClick(now, at, { isToggle, isSpan, rowCount }));
    pressRef.current = { at, x: event.clientX, y: event.clientY, isDeferred, isDragged: false, isMovable: !isToggle || !isOn };
  };
  const pointerMove = (event) => {
    const press = pressRef.current;
    if (!press || press.isDragged || !(event.buttons & 1) || !onDragOut || !press.isMovable) return;
    if (Math.hypot(event.clientX - press.x, event.clientY - press.y) < DRAG_DISTANCE) return;
    press.isDragged = true;
    onDragOut(event);
    // the system's drag takes the pointer: its letting go never comes here
    pressRef.current = null;
  };
  const pointerUp = () => {
    const press = pressRef.current;
    pressRef.current = null;
    if (press?.isDeferred && !press.isDragged) selectionSet(selectionClick(latest.current.selection, press.at, { rowCount }));
  };

  const keyDown = (event) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    const { selection: now } = latest.current;
    const focus = now.focus >= 0 ? now.focus : -1;
    const page = Math.max(1, Math.floor(viewHeight / rowHeight) - 1);
    let target = null;
    if (event.key === 'ArrowDown') target = focus + 1;
    else if (event.key === 'ArrowUp') target = Math.max(0, focus - 1);
    else if (event.key === 'PageDown') target = focus + page;
    else if (event.key === 'PageUp') target = Math.max(0, focus - page);
    else if (event.key === 'Home') target = 0;
    else if (event.key === 'End') target = rowCount - 1;
    else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'a') {
      event.preventDefault();
      selectionSet(selectionAll(rowCount));
      return;
    } else if (event.key === 'Enter' && focus >= 0) {
      event.preventDefault();
      onOpen?.(focus, event);
      return;
    }
    if (target === null || rowCount <= 0) return;
    event.preventDefault();
    const next = selectionStep(now, Math.min(rowCount - 1, target), { isSpan: event.shiftKey, rowCount });
    selectionSet(next);
    scrollTo(next.focus);
  };

  const resizeStart = (event, col) => {
    event.preventDefault();
    event.stopPropagation();
    const startX = event.clientX;
    const startWidth = widthOf(col);
    const target = event.currentTarget;
    target.setPointerCapture(event.pointerId);
    let widthNow = startWidth;
    const move = (moveEvent) => {
      widthNow = Math.max(col.widthMin ?? WIDTH_MIN, startWidth + moveEvent.clientX - startX);
      setWidthById((before) => ({ ...before, [col.id]: widthNow }));
    };
    const up = () => {
      target.removeEventListener('pointermove', move);
      target.removeEventListener('pointerup', up);
      setWidthById((before) => {
        const next = { ...before, [col.id]: widthNow };
        if (tableId) host.uiState.set(`table.width.${tableId}`, next);
        return next;
      });
    };
    target.addEventListener('pointermove', move);
    target.addEventListener('pointerup', up);
  };
  const widthReset = (col) => {
    setWidthById((before) => {
      const next = { ...before };
      delete next[col.id];
      if (tableId) host.uiState.set(`table.width.${tableId}`, next);
      return next;
    });
  };

  const rowList = [];
  for (let at = firstAt; at < lastAt; at += 1) {
    const row = rowAt(at);
    const isSelected = rangeListHas(selection.rangeList, at);
    const isFocus = isFocused && selection.focus === at;
    rowList.push(
      <Box key={at} role="row" aria-selected={isSelected} data-vt-at={at}
        sx={{ display: 'flex', height: rowHeight, alignItems: 'center', fontSize: 13, cursor: 'default',
          bgcolor: isSelected ? (isFocused ? 'var(--vt-selected-focused)' : 'action.selected') : 'transparent',
          boxShadow: isFocus ? 'inset 0 0 0 1px var(--mui-palette-primary-main)' : 'none',
          opacity: row && isDimmedOf?.(row) ? 0.45 : 1,
          '&:hover': { bgcolor: isSelected ? undefined : 'action.hover' } }}>
        {columnList.map((col) => (
          <Box key={col.id} role="gridcell" sx={{ width: widthOf(col), flex: 'none', px: 1, minWidth: 0, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis',
            textAlign: col.align ?? 'left', fontVariantNumeric: 'tabular-nums', display: 'flex', alignItems: 'center', justifyContent: col.align === 'right' ? 'flex-end' : 'flex-start', gap: 0.75 }}>
            {row ? col.render(row, at) : <Box sx={{ height: 8, width: '60%', borderRadius: 4, bgcolor: 'action.hover' }} />}
          </Box>
        ))}
      </Box>,
    );
  }

  return (
    <Box ref={scrollerRef} tabIndex={0} role="grid" aria-label={label} aria-rowcount={rowCount}
      onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
      onFocus={() => setIsFocused(true)} onBlur={() => setIsFocused(false)}
      onKeyDown={keyDown} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp}
      onDragStart={(event) => event.preventDefault()}
      onDoubleClick={(event) => { const at = atOf(event); if (at !== null) onOpen?.(at, event); }}
      onContextMenu={(event) => {
        // a right click on a menu or a dialog drawn from inside the table is not one on its rows (menu-point.js)
        if (!eventIsOwn(event)) return;
        const at = atOf(event);
        if (at !== null && onRowContextMenu) { event.preventDefault(); onRowContextMenu(at, { x: event.clientX, y: event.clientY }, event); return; }
        if (at === null && onSpaceContextMenu && !event.target.closest?.('[data-vt-head]')) { event.preventDefault(); onSpaceContextMenu({ x: event.clientX, y: event.clientY }, event); }
      }}
      sx={{ position: 'relative', flex: '1 1 0', minHeight: 0, overflow: 'auto', outline: 'none', overscrollBehavior: 'contain', userSelect: 'none',
        '--vt-selected-focused': 'rgba(var(--mui-palette-primary-mainChannel) / 0.16)' }}>
      <Box sx={{ width: widthTotal, minWidth: '100%', height: HEAD_HEIGHT + Math.max(height, viewHeight) }}>
        <Box role="row" data-vt-head sx={{ position: 'sticky', top: 0, zIndex: 2, display: 'flex', height: HEAD_HEIGHT, bgcolor: 'background.paper', borderBottom: 1, borderColor: 'divider' }}>
          {columnList.map((col) => {
            const isSorted = sort?.by === col.id;
            const SortIcon = sort?.isDesc ? ArrowDownwardOutlined : ArrowUpwardOutlined;
            return (
              <Box key={col.id} role="columnheader" aria-sort={isSorted ? (sort.isDesc ? 'descending' : 'ascending') : undefined}
                onClick={() => { if (col.isSortable && onSortChange) onSortChange(col.id); }}
                title={col.isSortable ? t('Sort by this column') : undefined}
                sx={{ position: 'relative', width: widthOf(col), flex: 'none', display: 'flex', alignItems: 'center', gap: 0.5, px: 1, fontSize: 12.5, color: 'text.secondary', fontWeight: 600,
                  justifyContent: col.align === 'right' ? 'flex-end' : 'flex-start', cursor: col.isSortable ? 'pointer' : 'default', whiteSpace: 'nowrap', overflow: 'hidden',
                  '&:hover': col.isSortable ? { color: 'text.primary' } : undefined }}>
                <Box component="span" sx={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{col.label}</Box>
                {isSorted ? <SortIcon sx={{ fontSize: 14, flex: 'none' }} /> : null}
                <Box role="separator" aria-orientation="vertical" onPointerDown={(event) => resizeStart(event, col)} onClick={(event) => event.stopPropagation()}
                  onDoubleClick={(event) => { event.stopPropagation(); widthReset(col); }}
                  sx={{ position: 'absolute', right: 0, top: 4, bottom: 4, width: 7, cursor: 'col-resize', borderRight: 1, borderColor: 'divider', '&:hover': { borderColor: 'primary.main' } }} />
              </Box>
            );
          })}
        </Box>
        <Box sx={{ position: 'sticky', top: HEAD_HEIGHT, height: viewHeight, overflow: 'hidden' }}>
          {rowCount === 0 ? (
            <Box sx={{ p: 3, color: 'text.secondary', fontSize: 13, textAlign: 'center' }}>{empty}</Box>
          ) : (
            <Box style={{ transform: `translateY(${offset}px)` }}>{rowList}</Box>
          )}
        </Box>
      </Box>
    </Box>
  );
}
