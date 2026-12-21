// A table whose rows stand in folders: a list as a file manager draws it, each folder opened in its
// place, what it holds under it one step in. Rows are dragged: to another place among those beside
// them, into a folder, out of one. General purpose: it draws, and says what the reader did; what a
// folder is and how an order is kept is the caller's (a rank a thing, for one: rank.js).
//
//   <TreeTable rowList columnList rowKey onRowClick empty tableId …of DataTable
//              parentKeyOf depthOf isFolderOf isOpenOf onFold labelOf?
//              onRowOpen? onMenu? isTakingOf? onMove? dragWhyOf? isPlaced? dropWhyNot? dropSays? dragDataOf? />
//
//   rowList         the rows as they are drawn, one under the other: what a folder holds follows it
//                   while it is open (the caller leaves out what a closed folder holds)
//   parentKeyOf(row)   the key of the folder a row stands in, null at the top; depthOf(row): 0 at the top
//   columnList      as of DataTable; the first column is the tree: its cells stand in by the depth of
//                   their row; at the top they stand right under the head of the column
//   isFolderOf, isOpenOf   the folders, and which are open. No arrow is drawn (it would set every name
//                   in from the head of its column): a press on the row opens and closes a folder, which
//                   is the caller's onRowClick, and the mark the caller draws before the name says which it is
//   onFold(row, isOpen)   a closed folder a dragged row rests on is opened
//   onRowOpen(row)  a double press on a row
//   onMenu(row, { x, y })   a right press on a row, or on the room around the rows (row null): the caller
//                   draws its menu there (PointMenu of MenuBar.jsx)
//   isPane          of DataTable: the table fills a pane of a fixed height, the room under its rows its own
//   isTakingOf(row)  which rows take a row let go on their middle (isFolderOf without it): also what
//                   holds things without being opened here
//   onMove(row, { parentKey, beforeKey?, afterKey? })   given: rows are dragged by their handle or by
//                   their name. Let go between two rows, a row stands right before or after one of
//                   them, in its folder; on a folder, it goes into it, at no place said. Where a
//                   folder ends, going to the left asks for the folder further out. Let go where it
//                   stands, nothing is said (tree-table-data.js)
//   dragWhyOf(row)  why a row is not dragged now ('' : it is); its handle is greyed, saying so
//   isPlaced(parentKey, row)   false: the things of that folder are sorted, not placed by hand. The row
//                   dragged goes into it and is drawn going into the whole of it; its own rows are not
//                   moved in it. A caller that puts a sorted folder into an order by hand when one of its
//                   rows is let go between two answers true for its own rows, and says so (dropSays)
//   dropWhyNot(row, parentKey)   why a row does not go into that folder ('' : it does)
//   dropSays(row, drop)   a few words drawn beside where it would go (drop: as treeTableDropGet says it)
//   dragDataOf(row)   { [type]: text } given to the browser's drag, for what takes a row elsewhere on
//                   the page (a tree beside the table)
//
// The handle takes the keyboard too: the arrows up and down move the row among those beside it. A
// folder the pointer rests on opens; near the edges of what scrolls, it scrolls; Escape gives the drag up.
import { useEffect, useRef } from 'react';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import DragIndicator from '@mui/icons-material/DragIndicator';
import { DataTable, WhyDisabled } from './index.jsx';
import { edgeScrollSpeed, scrollerOf, visibleOf } from './ReorderTable.jsx';
import { treeTableDropGet } from './tree-table-data.js';
import { t } from './host.js';
import { eventIsOwn } from './menu-point.js';

const INDENT = 20;
const OPEN_AFTER_MS = 700;
// how far beside the table a row dragged is still over it
const BESIDE = 80;
const DRAG_TYPE = 'application/x-tree-table-row';
const FRAME_MS = 1000 / 60;

export function TreeTable({
  rowList, columnList, rowKey, parentKeyOf, depthOf, isFolderOf, isOpenOf, onFold, labelOf, isTakingOf = isFolderOf,
  onMove, dragWhyOf = () => '', isPlaced = () => true, dropWhyNot = () => '', dropSays, dragDataOf, onRowOpen, onMenu, isPane = false, ...rest
}) {
  const boxRef = useRef(null);
  const lineRef = useRef(null);
  const dragRef = useRef(null);
  // what a drag reads, as it was last drawn (a folder opens while a row is dragged over it)
  const latest = useRef(null);
  latest.current = { rowList, onMove, onFold, isPlaced, dropWhyNot, dropSays };
  const nodeList = () => [...boxRef.current.querySelectorAll('tr[data-tree-row]')];
  const plainList = () => latest.current.rowList.map((row) => ({ key: rowKey(row), parentKey: parentKeyOf(row) ?? null, depth: depthOf(row), isFolder: Boolean(isTakingOf(row)), isOpen: Boolean(isFolderOf(row) && isOpenOf(row)) }));

  // ------------------------------------------------------------------ drawing where it would go

  const markClear = () => {
    if (lineRef.current) lineRef.current.style.display = 'none';
    boxRef.current?.removeAttribute('data-drop-into');
    for (const node of boxRef.current?.querySelectorAll('tr[data-drop-into]') ?? []) node.removeAttribute('data-drop-into');
  };

  const markDraw = (drag) => {
    markClear();
    const { drop } = drag;
    const line = lineRef.current;
    if (!drop || !line) return;
    const list = nodeList();
    const boxTop = boxRef.current.getBoundingClientRect().top;
    const says = drop.why || latest.current.dropSays?.(drag.row, drop) || '';
    line.dataset.kind = drop.why ? 'why' : drop.isInto ? 'into' : 'between';
    line.lastChild.textContent = says;
    line.lastChild.style.display = says ? 'block' : 'none';
    let y;
    if (drop.why || drop.isInto) {
      const at = latest.current.rowList.findIndex((row) => rowKey(row) === drop.parentKey);
      if (!drop.why) (at < 0 ? boxRef.current : list[at])?.setAttribute('data-drop-into', '');
      const over = list[drag.index]?.getBoundingClientRect();
      y = over ? over.bottom - boxTop : 0;
      line.style.left = '4px';
    } else {
      y = (drop.lineIndex < list.length ? list[drop.lineIndex].getBoundingClientRect().top : list.at(-1).getBoundingClientRect().bottom) - boxTop;
      const cell = list[0].querySelector('[data-tree-cell]');
      const inset = cell ? cell.getBoundingClientRect().left - depthOf(latest.current.rowList[0]) * INDENT - boxRef.current.getBoundingClientRect().left : 0;
      line.style.left = `${inset + drop.depth * INDENT}px`;
    }
    line.style.top = `${y - 1}px`;
    line.style.display = 'block';
  };

  // --------------------------------------------------------------------------- a drag

  const dragBegin = (row, x, y) => {
    dragRef.current = { row, key: rowKey(row), depth: depthOf(row), x0: x, x, y, index: -1, drop: null, carry: 0, heldSince: null, time: performance.now(), overKey: null, overSince: 0, frame: 0 };
  };

  const dragOver = (x, y) => {
    const drag = dragRef.current;
    if (!drag) return null;
    drag.x = x;
    drag.y = y;
    const list = nodeList();
    const rectList = list.map((node) => node.getBoundingClientRect());
    if (!rectList.length) return null;
    const found = rectList.findIndex((rect) => y < rect.bottom);
    drag.index = found < 0 ? rectList.length - 1 : found;
    const rect = rectList[drag.index];
    const part = Math.max(0, Math.min(1, (y - rect.top) / Math.max(1, rect.height)));
    const now = latest.current;
    drag.drop = treeTableDropGet({
      rowList: plainList(), dragKey: drag.key, index: drag.index, part, depthWanted: drag.depth + Math.round((x - drag.x0) / INDENT),
      isPlaced: (parentKey) => now.isPlaced(parentKey, drag.row), whyNot: (parentKey) => now.dropWhyNot(drag.row, parentKey),
    });
    // a closed folder the pointer rests on opens
    const over = now.rowList[drag.index];
    const overKey = over ? rowKey(over) : null;
    if (overKey !== drag.overKey) { drag.overKey = overKey; drag.overSince = performance.now(); }
    else if (over && isFolderOf(over) && !isOpenOf(over) && overKey !== drag.key && part > 0.25 && part < 0.75 && performance.now() - drag.overSince > OPEN_AFTER_MS) {
      drag.overSince = Infinity;
      now.onFold?.(over, true);
    }
    markDraw(drag);
    return drag.drop;
  };

  const dragEnd = (isDropped) => {
    const drag = dragRef.current;
    if (!drag) return;
    dragRef.current = null;
    drag.stop?.();
    markClear();
    if (!isDropped || !drag.drop || drag.drop.why) return;
    const { parentKey, beforeKey, afterKey } = drag.drop;
    latest.current.onMove(drag.row, { parentKey, ...(beforeKey !== undefined ? { beforeKey } : afterKey !== undefined ? { afterKey } : {}) });
  };
  useEffect(() => () => { dragRef.current?.stop?.(); }, []);

  // a drag of the browser, followed over the whole page: what takes the row itself goes first (a tree
  // beside the table), and beside the table, at the height of its rows, the drag is still over them (the
  // handles stand at its left edge, and going to the left means something)
  const pageFollow = (view) => {
    const isOver = (event) => {
      if (event.defaultPrevented || !boxRef.current) return false;
      const rect = boxRef.current.getBoundingClientRect();
      return event.clientY >= rect.top && event.clientY <= rect.bottom && event.clientX >= rect.left - BESIDE && event.clientX <= rect.right + BESIDE;
    };
    const over = (event) => {
      const drop = isOver(event) ? dragOver(event.clientX, event.clientY) : null;
      if (!drop && dragRef.current) { dragRef.current.drop = null; markClear(); }
      if (!drop || drop.why) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'move';
    };
    const drop = (event) => {
      if (!isOver(event)) return;
      event.preventDefault();
      dragEnd(true);
    };
    view.addEventListener('dragover', over);
    view.addEventListener('drop', drop);
    return () => { view.removeEventListener('dragover', over); view.removeEventListener('drop', drop); };
  };

  // with a mouse, the drag is the browser's: a row let go on something else of the page is taken by it
  const nativeProps = (row, isDragged) => (isDragged ? {
    draggable: true,
    onDragStart: (event) => {
      event.stopPropagation();
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData(DRAG_TYPE, String(rowKey(row)));
      for (const [type, text] of Object.entries(dragDataOf?.(row) ?? {})) event.dataTransfer.setData(type, text);
      const node = event.currentTarget.closest('tr');
      if (node) {
        event.dataTransfer.setDragImage(node.querySelector('[data-tree-words]') ?? node, 8, 12);
        node.setAttribute('data-dragged', '');
      }
      dragBegin(row, event.clientX, event.clientY);
      const unfollow = pageFollow(event.currentTarget.ownerDocument);
      dragRef.current.stop = () => { unfollow(); node?.removeAttribute('data-dragged'); };
    },
    onDragEnd: () => dragEnd(false),
  } : {});

  // with a finger or a pen, which start no drag of the browser: followed by hand, scrolling near the edges
  const touchStart = (event, row) => {
    if (event.pointerType === 'mouse' || dragRef.current) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragBegin(row, event.clientX, event.clientY);
    const drag = dragRef.current;
    const scroller = scrollerOf(boxRef.current);
    const frame = () => {
      if (dragRef.current !== drag) return;
      const now = performance.now();
      const { top, bottom } = visibleOf(scroller);
      if (!edgeScrollSpeed(drag.y, top, bottom)) drag.heldSince = null;
      else if (drag.heldSince === null) drag.heldSince = now;
      drag.carry += (drag.heldSince === null ? 0 : edgeScrollSpeed(drag.y, top, bottom, now - drag.heldSince)) * Math.min(64, now - drag.time) / FRAME_MS;
      drag.time = now;
      const step = Math.trunc(drag.carry);
      if (step) { drag.carry -= step; scroller.scrollTop += step; }
      dragOver(drag.x, drag.y);
      drag.frame = requestAnimationFrame(frame);
    };
    drag.frame = requestAnimationFrame(frame);
    drag.stop = () => cancelAnimationFrame(drag.frame);
  };

  const keyMove = (event, row) => {
    const step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const parentKey = parentKeyOf(row) ?? null;
    if (!isPlaced(parentKey, row)) return;
    const siblingList = rowList.filter((one) => (parentKeyOf(one) ?? null) === parentKey);
    const beside = siblingList[siblingList.indexOf(row) + step];
    if (beside) onMove(row, { parentKey, ...(step < 0 ? { beforeKey: rowKey(beside) } : { afterKey: rowKey(beside) }) });
  };

  // ------------------------------------------------------------------------- the cells

  const [treeColumn, ...otherColumnList] = columnList;
  const columnShownList = [
    ...(onMove ? [{
      key: '__handle', title: '', isTight: true, isNoWrap: true, ...(columnList.some((col) => col.width) ? { width: 30 } : {}),
      render: (row) => {
        const why = dragWhyOf(row);
        const name = labelOf ? labelOf(row) : '';
        const button = (
          <IconButton component="span" size="small" disableRipple disabled={Boolean(why)} aria-label={t('Drag to move {name}', { name })} title={why ? undefined : t('Drag to move it, or into a folder; the arrow keys move it up and down')}
            aria-keyshortcuts="ArrowUp ArrowDown" onClick={(event) => event.stopPropagation()} {...nativeProps(row, !why)}
            onPointerDown={(event) => { if (!why) touchStart(event, row); }} onPointerMove={(event) => { if (dragRef.current && event.pointerType !== 'mouse') { dragRef.current.x = event.clientX; dragRef.current.y = event.clientY; } }}
            onPointerUp={(event) => { if (event.pointerType !== 'mouse') dragEnd(true); }} onPointerCancel={(event) => { if (event.pointerType !== 'mouse') dragEnd(false); }}
            onKeyDown={(event) => { if (!why) keyMove(event, row); }}
            sx={{ p: '2px', mx: -0.5, fontSize: 16, cursor: why ? undefined : 'grab', touchAction: 'none', color: 'text.disabled', 'tr:hover &': { color: 'text.secondary' } }}>
            <DragIndicator fontSize="inherit" />
          </IconButton>
        );
        return why ? <WhyDisabled why={why}><span onClick={(event) => event.stopPropagation()}>{button}</span></WhyDisabled> : button;
      },
    }] : []),
    {
      ...treeColumn,
      render: (row) => {
        return (
          <Box data-tree-cell sx={{ display: 'flex', alignItems: 'center', minWidth: 0, ml: `${depthOf(row) * INDENT}px` }}>
            <Box component="span" data-tree-words sx={{ minWidth: 0, flex: '0 1 auto', display: 'inline-flex' }} {...nativeProps(row, Boolean(onMove) && !dragWhyOf(row))}>{treeColumn.render(row)}</Box>
          </Box>
        );
      },
    },
    ...otherColumnList,
  ];

  return (
    <Box ref={boxRef} onContextMenu={onMenu ? (event) => { if (!eventIsOwn(event) || event.target.closest('tr, input')) return; event.preventDefault(); onMenu(null, { x: event.clientX, y: event.clientY }); } : undefined}
      sx={{
        ...(isPane ? { flex: '1 1 0', minHeight: 0, minWidth: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' } : {}),
        position: 'relative', borderRadius: 1, '&[data-drop-into]': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: '1px' },
        '& tr[data-drop-into]': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: '-2px', bgcolor: 'action.hover' }, '& tr[data-dragged]': { opacity: 0.45 },
      }}>
      <DataTable {...rest} rowList={rowList} rowKey={rowKey} columnList={columnShownList} isPane={isPane}
        rowPropsOf={(row) => ({
          'data-tree-row': '',
          ...(onRowOpen ? { onDoubleClick: (event) => { if (eventIsOwn(event)) onRowOpen(row); } } : {}),
          ...(onMenu ? { onContextMenu: (event) => { if (!eventIsOwn(event) || event.target.closest('input')) return; event.preventDefault(); event.stopPropagation(); onMenu(row, { x: event.clientX, y: event.clientY }); } } : {}),
        })} />
      <Box ref={lineRef} aria-hidden sx={{
        display: 'none', position: 'absolute', right: 4, height: '2px', bgcolor: 'primary.main', zIndex: 3, pointerEvents: 'none', borderRadius: 1,
        '&::before': { content: '""', position: 'absolute', top: -3, left: -4, width: 8, height: 8, boxSizing: 'border-box', borderRadius: '50%', border: 2, borderColor: 'primary.main', bgcolor: 'background.paper' },
        '&[data-kind="into"], &[data-kind="why"]': { bgcolor: 'transparent', '&::before': { display: 'none' } },
      }}>
        <Box component="span" sx={{ position: 'absolute', right: 4, top: 4, px: 0.75, borderRadius: 0.5, fontSize: 11.5, lineHeight: '18px', whiteSpace: 'nowrap', bgcolor: 'text.primary', color: 'background.paper' }} />
      </Box>
    </Box>
  );
}
