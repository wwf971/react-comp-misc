// The tabs of the documents an app has open (README.md#the-chrome-of-a-window): one line of tabs,
// each closed by its cross, as an editor or a browser has them. General purpose: what a tab stands
// for is the caller's, and every word.
//
//   <TabStrip tabList activeId onActivate onClose? onMenu? onReorder? onRename? renameAskId? onRenameEnd? after? end? closeLabel? label? />
//
//   tabList     [{ id, label, title?, isMarked?, Icon? }]; isMarked: it holds something not saved (a mark
//               before its name); title: what is said under the pointer (its whole name, where it is)
//   activeId    the tab shown
//   onActivate(id)            a tab pressed
//   onClose(id)               its cross pressed, or the middle button on it; left out: tabs are not closed
//   onMenu(id, { x, y })      a right click on a tab ('' on the empty room after the tabs): the caller draws its menu
//   onReorder(id, index)      a tab dragged to another place in the line; left out: tabs are not dragged
//   onRename(id, name)        given: a tab's name is typed in its place, asked by renameAskId (Rename of the
//                             caller's menu, a key) or a double click on its name. Enter or leaving the
//                             field says the new name (only when it changed), Escape gives it up
//   renameAskId               the id of the tab whose name is to be typed now; onRenameEnd(id) says when
//                             its field is left, renamed or not, so that the caller forgets the ask
//   after                     what stands right after the last tab, moving with the tabs (a + opening a new tab,
//                             as a browser has it): the caller's
//   end                       what stands at the right end of the line (the caller's)
//
// Tabs that find no room are scrolled: by the wheel, and by two arrows that appear at the right end.
// The tab shown is always brought into sight. A tab is as wide as its name, up to a width where the
// name ends in "…"; it keeps that width whether it is shown or not (its name is never bold by a condition).
//
// A tab is drawn again only when what it shows changed (its name, its mark, whether it is the one shown):
// with a hundred tabs open, showing another one draws two tabs, not a hundred.
import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import ChevronLeftOutlined from '@mui/icons-material/ChevronLeftOutlined';
import ChevronRightOutlined from '@mui/icons-material/ChevronRightOutlined';
import CloseOutlined from '@mui/icons-material/CloseOutlined';
import { t } from './host.js';
import { RenameField } from './RenameField.jsx';

export const TAB_STRIP_HEIGHT = 30;

// one tab of the line: values alone, and `tell(kind, id, event)` for what is done to it
const TabItem = memo(function TabItem({ id, label, title, isMarked, Icon: TabIcon, isActive, isRenaming, isDragged, dropEdge, isDraggable, isClosable, closeLabel, tell }) {
  return (
    <Box role="tab" data-tab-id={id} aria-selected={isActive} tabIndex={isActive ? 0 : -1} title={isRenaming ? undefined : title ?? label}
      draggable={isDraggable && !isRenaming}
      onDragStart={(event) => tell('dragStart', id, event)}
      onDragEnd={(event) => tell('dragEnd', id, event)}
      onMouseDown={(event) => tell('mouseDown', id, event)}
      onAuxClick={(event) => tell('auxClick', id, event)}
      onContextMenu={(event) => tell('contextMenu', id, event)}
      onDoubleClick={(event) => tell('doubleClick', id, event)}
      onKeyDown={(event) => tell('keyDown', id, event)}
      sx={{
        position: 'relative', display: 'flex', alignItems: 'center', gap: '5px', flex: '0 0 auto', minWidth: 96, maxWidth: 260, pl: 1, pr: '4px', cursor: 'default', fontSize: 13,
        borderRight: 1, borderColor: 'divider', color: isActive ? 'text.primary' : 'text.secondary',
        bgcolor: isActive ? 'background.paper' : 'transparent', opacity: isDragged ? 0.5 : 1,
        '&:hover': { bgcolor: isActive ? 'background.paper' : 'action.hover' },
        '&:focus-visible': { outline: 2, outlineColor: 'primary.main', outlineOffset: -2 },
        // the tab shown reaches the place under it: the line under the tabs is not drawn below it
        '&::after': isActive ? { content: '""', position: 'absolute', left: 0, right: 0, bottom: -1, height: '1px', bgcolor: 'background.paper' } : undefined,
        '&::before': dropEdge ? { content: '""', position: 'absolute', top: 3, bottom: 3, [dropEdge]: -1, width: '2px', bgcolor: 'info.main' } : undefined,
      }}>
      {isMarked ? <Box aria-hidden="true" sx={{ flex: 'none', width: 7, height: 7, transform: 'rotate(45deg)', bgcolor: 'error.main', borderRadius: '1px' }} /> : TabIcon ? <TabIcon sx={{ fontSize: 15, flex: 'none' }} /> : null}
      {isRenaming
        // as wide as the name was, wider when the name is short: what is typed is seen
        ? <RenameField name={label ?? ''} label={t('Name')} onDone={(name) => tell('renameDone', id, name)} sx={{ minWidth: 150, mr: 0, fontVariantNumeric: 'tabular-nums' }} />
        : <Box component="span" sx={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>{label}</Box>}
      {isClosable ? (
        <ButtonBase className="tab-strip-close" disableRipple tabIndex={-1} aria-label={closeLabel} title={closeLabel}
          onMouseDown={(event) => event.stopPropagation()} onClick={(event) => tell('close', id, event)}
          sx={{ flex: 'none', width: 20, height: 20, borderRadius: '4px', color: 'text.secondary', '&:hover': { bgcolor: 'action.selected', color: 'text.primary' } }}>
          <CloseOutlined sx={{ fontSize: 14 }} />
        </ButtonBase>
      ) : null}
    </Box>
  );
});

export function TabStrip({ tabList = [], activeId, onActivate, onClose, onMenu, onReorder, onRename, renameAskId = '', onRenameEnd, after = null, end = null, label, closeLabel, sx }) {
  const scroller = useRef(null);
  const [isOverflow, isOverflowSet] = useState(false);
  const [dragId, dragIdSet] = useState('');
  const [dropIndex, dropIndexSet] = useState(-1);
  // the tab whose name is being typed
  const [renameId, renameIdSet] = useState('');
  useEffect(() => {
    if (renameAskId && onRename && tabList.some((tab) => tab.id === renameAskId)) renameIdSet(renameAskId);
  }, [renameAskId]);
  // its field brought into sight
  useEffect(() => {
    if (renameId) scroller.current?.querySelector(`[data-tab-id="${CSS.escape(renameId)}"]`)?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [renameId]);
  const renameDone = (tab, name) => {
    renameIdSet('');
    onRenameEnd?.(tab.id);
    if (name !== null && name !== tab.label) onRename(tab.id, name);
    scroller.current?.querySelector(`[data-tab-id="${CSS.escape(tab.id)}"]`)?.focus();
  };

  useLayoutEffect(() => {
    const element = scroller.current;
    if (!element) return undefined;
    const measure = () => isOverflowSet(element.scrollWidth > element.clientWidth + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [tabList.length]);

  // the tab shown is in sight
  useEffect(() => {
    const element = scroller.current?.querySelector('[aria-selected="true"]');
    element?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [activeId, tabList.length]);

  const scrollBy = (step) => scroller.current?.scrollBy({ left: step * 180, behavior: 'smooth' });

  // where a dragged tab would be put: before the tab the pointer is on the left half of, after it on the right
  const dropIndexOf = (event) => {
    const elementList = [...(scroller.current?.querySelectorAll('[role="tab"]') ?? [])];
    for (let index = 0; index < elementList.length; index += 1) {
      const box = elementList[index].getBoundingClientRect();
      if (event.clientX < box.left + box.width / 2) return index;
    }
    return elementList.length;
  };

  // what a tab tells, by one function that stays the same while the tabs are drawn again and again: a tab
  // is given values alone, so it is drawn again only when one of them changed
  const told = useRef(null);
  told.current = (kind, id, event) => {
    const index = tabList.findIndex((tab) => tab.id === id);
    const tab = tabList[index];
    if (!tab) return;
    const isRenaming = id === renameId;
    if (kind === 'dragStart') { dragIdSet(id); event.dataTransfer.effectAllowed = 'move'; event.dataTransfer.setData('text/plain', tab.label ?? ''); }
    if (kind === 'dragEnd') { dragIdSet(''); dropIndexSet(-1); }
    if (kind === 'mouseDown') { if (event.button === 0) onActivate?.(id); if (event.button === 1 && onClose) event.preventDefault(); }
    if (kind === 'auxClick' && event.button === 1 && onClose && !isRenaming) { event.preventDefault(); onClose(id); }
    if (kind === 'contextMenu' && onMenu && !isRenaming) { event.preventDefault(); event.stopPropagation(); onMenu(id, { x: event.clientX, y: event.clientY }); }
    if (kind === 'doubleClick' && onRename && !isRenaming && !event.target.closest?.('.tab-strip-close')) renameIdSet(id);
    if (kind === 'keyDown' && !isRenaming) {
      const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
      const next = step ? tabList[index + step] : null;
      if (next) { onActivate?.(next.id); event.currentTarget.parentElement?.children[index + step]?.focus(); }
    }
    if (kind === 'close') { event.stopPropagation(); onClose(id); }
    if (kind === 'renameDone') renameDone(tab, event);
  };
  const tell = useCallback((kind, id, event) => told.current(kind, id, event), []);

  return (
    <Box role="tablist" aria-label={label} sx={{ display: 'flex', alignItems: 'stretch', height: TAB_STRIP_HEIGHT, flex: 'none', minWidth: 0, userSelect: 'none', borderBottom: 1, borderColor: 'divider', ...sx }}>
      <Box ref={scroller}
        onWheel={(event) => { if (scroller.current && Math.abs(event.deltaY) > Math.abs(event.deltaX)) scroller.current.scrollLeft += event.deltaY; }}
        onContextMenu={(event) => { if (onMenu && event.target === event.currentTarget) { event.preventDefault(); onMenu('', { x: event.clientX, y: event.clientY }); } }}
        onDragOver={(event) => { if (dragId) { event.preventDefault(); dropIndexSet(dropIndexOf(event)); } }}
        onDrop={(event) => {
          if (!dragId) return;
          event.preventDefault();
          const from = tabList.findIndex((tab) => tab.id === dragId);
          const to = dropIndexOf(event);
          // the place among the tabs once the dragged one is taken out
          const index = to > from ? to - 1 : to;
          if (from >= 0 && index !== from) onReorder?.(dragId, index);
          dragIdSet('');
          dropIndexSet(-1);
        }}
        sx={{ display: 'flex', alignItems: 'stretch', flex: '1 1 0', minWidth: 0, overflowX: 'auto', overflowY: 'hidden', scrollbarWidth: 'none', '&::-webkit-scrollbar': { display: 'none' } }}>
        {tabList.map((tab, index) => (
          <TabItem key={tab.id} id={tab.id} label={tab.label} title={tab.title} isMarked={Boolean(tab.isMarked)} Icon={tab.Icon}
            isActive={tab.id === activeId} isRenaming={tab.id === renameId} isDragged={dragId === tab.id}
            // where a dragged tab would be put, marked at an edge of this one
            dropEdge={dropIndex === index ? 'left' : dropIndex === tabList.length && index === tabList.length - 1 ? 'right' : ''}
            isDraggable={Boolean(onReorder)} isClosable={Boolean(onClose)} closeLabel={closeLabel ?? t('Close')} tell={tell} />
        ))}
        {after ? <Box sx={{ display: 'flex', alignItems: 'center', flex: 'none', px: '4px' }}>{after}</Box> : null}
      </Box>
      {isOverflow ? (
        <Box sx={{ display: 'flex', alignItems: 'center', flex: 'none', borderLeft: 1, borderColor: 'divider', px: '2px' }}>
          {[[-1, ChevronLeftOutlined, 'Scroll left'], [1, ChevronRightOutlined, 'Scroll right']].map(([step, StepIcon, word]) => (
            <ButtonBase key={word} disableRipple tabIndex={-1} aria-label={t(word)} title={t(word)} onMouseDown={(event) => event.preventDefault()} onClick={() => scrollBy(step)}
              sx={{ width: 20, height: 22, borderRadius: '4px', color: 'text.secondary', '&:hover': { bgcolor: 'action.hover', color: 'text.primary' } }}>
              <StepIcon sx={{ fontSize: 16 }} />
            </ButtonBase>
          ))}
        </Box>
      ) : null}
      {end ? <Box sx={{ display: 'flex', alignItems: 'center', flex: 'none', px: 0.5 }}>{end}</Box> : null}
    </Box>
  );
}
