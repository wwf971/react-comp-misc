// A bar of things kept to be taken again, as a browser's bookmark bar: chips in one line, wrapping
// onto more lines when there are many; a folder is a chip opening a menu of what it holds (folders in
// it open beside, as deep as they go); the chips are dragged into another order, or onto a folder to
// go into it. After them, set apart by a line, a second group (what was used lately): chips of no
// order of their own, which are dragged among the first to be kept there. General: what a chip is,
// what opening it means and how an order is kept (ranks) are the caller's, every word given.
//
//   <BookmarkBar itemList activeId? onOpen onMove? tailList? onTailOpen? onTailDrop? onMenu?
//                iconOf? tailIcon? titleOf? empty? folderEmpty? label? />
//
//   itemList     [{ id, parentId, isFolder?, label }]: every chip and what folders hold, in the order
//                each stands in its folder (parentId null: on the bar)
//   activeId     the one taken now: marked
//   onOpen(item)                a chip, or an entry of a folder's menu, clicked
//   onMove(item, { parentId, beforeId, afterId })   a chip dropped: right before or after another, or
//                into a folder (the last there: neither); undefined: chips are not dragged
//   tailList     [{ id, label, title? }]: the second group; onTailOpen(tail) its click
//   onTailDrop(tail, { parentId, beforeId, afterId })   a chip of the second group dropped among the first
//   onMenu(target, { x, y }, group)   the right button: on a chip (group 'item' or 'tail', target the
//                item or the tail) or on the bar's empty room (group 'space', target null); the caller
//                draws its menu
//   iconOf(item)  the mark of a chip (default: a folder, a bookmark); tailIcon: of the second group's
//   titleOf(item) what is said under the pointer
import { useRef, useState } from 'react';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import ClickAwayListener from '@mui/material/ClickAwayListener';
import Paper from '@mui/material/Paper';
import Popper from '@mui/material/Popper';
import Typography from '@mui/material/Typography';
import BookmarkBorderOutlined from '@mui/icons-material/BookmarkBorderOutlined';
import ExpandMoreOutlined from '@mui/icons-material/ExpandMoreOutlined';
import FolderOutlined from '@mui/icons-material/FolderOutlined';
import HistoryOutlined from '@mui/icons-material/HistoryOutlined';
import { t } from './host.js';
import { MenuPanel } from './MenuBar.jsx';

const DRAG_TYPE = 'application/x-kit-bookmark-bar';
const CHIP_HEIGHT = 24;

export function BookmarkBar({ itemList, activeId = null, onOpen, onMove, tailList = [], onTailOpen, onTailDrop, onMenu, iconOf, tailIcon, titleOf, empty = '', folderEmpty = 'Empty', label }) {
  const [folderOpen, setFolderOpen] = useState(null); // { id, anchor }
  const [drop, setDrop] = useState(null); // { targetId, position: before | after | into | end }
  const dragRef = useRef(null); // { group, id }
  const rootList = itemList.filter((item) => !item.parentId);
  const childrenOf = (id) => itemList.filter((item) => item.parentId === id);

  const menuItemListOf = (folderId) => {
    const list = childrenOf(folderId);
    if (!list.length) return [{ id: `${folderId}-empty`, label: t(folderEmpty), isDisabled: true }];
    return list.map((item) => (item.isFolder
      ? { id: item.id, label: item.label, Icon: FolderOutlined, itemList: menuItemListOf(item.id) }
      : { id: item.id, label: item.label, Icon: BookmarkBorderOutlined, act: () => onOpen?.(item) }));
  };

  const dropOf = (event, item) => {
    const box = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - box.left) / Math.max(1, box.width);
    if (item.isFolder && ratio > 0.25 && ratio < 0.75 && dragRef.current?.id !== item.id) return { targetId: item.id, position: 'into' };
    return { targetId: item.id, position: ratio < 0.5 ? 'before' : 'after' };
  };
  const placeOf = (where) => {
    if (!where) return null;
    if (where.position === 'end') return { parentId: null, afterId: rootList.at(-1)?.id };
    const target = itemList.find((item) => item.id === where.targetId);
    if (!target) return null;
    if (where.position === 'into') return { parentId: target.id };
    return where.position === 'before' ? { parentId: target.parentId ?? null, beforeId: target.id } : { parentId: target.parentId ?? null, afterId: target.id };
  };
  const dropDo = (event, where) => {
    event.preventDefault();
    event.stopPropagation();
    const dragged = dragRef.current;
    dragRef.current = null;
    setDrop(null);
    const place = placeOf(where);
    if (!dragged || !place) return;
    if (place.beforeId === dragged.id || place.afterId === dragged.id || place.parentId === dragged.id) return;
    if (dragged.group === 'item') {
      const item = itemList.find((one) => one.id === dragged.id);
      if (item) onMove?.(item, place);
    } else {
      const tail = tailList.find((one) => one.id === dragged.id);
      if (tail) onTailDrop?.(tail, place);
    }
  };
  const isDraggable = (group) => (group === 'item' ? Boolean(onMove) : Boolean(onTailDrop));
  const dragStart = (event, group, id) => {
    dragRef.current = { group, id };
    event.dataTransfer.setData(DRAG_TYPE, id);
    event.dataTransfer.effectAllowed = 'move';
    setFolderOpen(null);
  };

  const chip = (item, group) => {
    const isFolder = group === 'item' && item.isFolder;
    const isActive = group === 'item' && item.id === activeId;
    const isOpen = folderOpen?.id === item.id;
    const dropHere = group === 'item' && drop?.targetId === item.id ? drop.position : null;
    const icon = group === 'tail' ? (tailIcon ?? <HistoryOutlined />) : (iconOf?.(item) ?? (isFolder ? <FolderOutlined /> : <BookmarkBorderOutlined />));
    return (
      <ButtonBase key={`${group}-${item.id}`} draggable={isDraggable(group)} disableRipple
        title={group === 'tail' ? item.title : titleOf?.(item)}
        aria-haspopup={isFolder ? 'menu' : undefined} aria-expanded={isFolder ? isOpen : undefined} aria-pressed={group === 'item' && !isFolder ? isActive : undefined}
        onClick={(event) => {
          if (isFolder) { setFolderOpen(isOpen ? null : { id: item.id, anchor: event.currentTarget }); return; }
          if (group === 'tail') onTailOpen?.(item); else onOpen?.(item);
        }}
        onContextMenu={(event) => { if (!onMenu) return; event.preventDefault(); event.stopPropagation(); onMenu(item, { x: event.clientX, y: event.clientY }, group); }}
        onDragStart={(event) => dragStart(event, group, item.id)}
        onDragEnd={() => { dragRef.current = null; setDrop(null); }}
        onDragOver={group === 'item' ? (event) => {
          if (!dragRef.current) return;
          event.preventDefault();
          event.stopPropagation();
          event.dataTransfer.dropEffect = 'move';
          const where = dropOf(event, item);
          if (where.targetId !== drop?.targetId || where.position !== drop?.position) setDrop(where);
        } : undefined}
        onDrop={group === 'item' ? (event) => dropDo(event, dropOf(event, item)) : undefined}
        sx={{ height: CHIP_HEIGHT, maxWidth: 220, px: 0.75, gap: 0.5, borderRadius: '6px', fontSize: 12.5, flex: 'none', justifyContent: 'flex-start',
          color: group === 'tail' ? 'text.secondary' : 'text.primary',
          bgcolor: isActive || isOpen || dropHere === 'into' ? 'action.selected' : 'transparent',
          outline: dropHere === 'into' ? '1px solid' : 'none', outlineColor: 'primary.main',
          boxShadow: dropHere === 'before' ? 'inset 2px 0 0 var(--mui-palette-primary-main)' : dropHere === 'after' ? 'inset -2px 0 0 var(--mui-palette-primary-main)' : 'none',
          '&:hover': { bgcolor: 'action.hover' }, '& svg': { fontSize: 15, flex: 'none', color: isFolder ? 'warning.main' : group === 'tail' ? 'text.disabled' : 'text.secondary' } }}>
        {icon}
        <Box component="span" sx={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: isActive ? 600 : 400 }}>{item.label}</Box>
        {isFolder ? <ExpandMoreOutlined sx={{ fontSize: '13px !important', ml: -0.25 }} /> : null}
      </ButtonBase>
    );
  };

  return (
    <Box role="toolbar" aria-label={label}
      onContextMenu={(event) => { if (!onMenu || event.target !== event.currentTarget) return; event.preventDefault(); onMenu(null, { x: event.clientX, y: event.clientY }, 'space'); }}
      onDragOver={(event) => {
        if (!dragRef.current || event.target !== event.currentTarget) return;
        event.preventDefault();
        if (drop?.position !== 'end') setDrop({ targetId: null, position: 'end' });
      }}
      onDragLeave={(event) => { if (event.target === event.currentTarget && drop?.position === 'end') setDrop(null); }}
      onDrop={(event) => { if (event.target === event.currentTarget) dropDo(event, { position: 'end' }); }}
      sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '2px', px: 0.75, py: '3px', minHeight: CHIP_HEIGHT + 6,
        boxShadow: drop?.position === 'end' ? 'inset -2px 0 0 var(--mui-palette-primary-main)' : 'none' }}>
      {rootList.map((item) => chip(item, 'item'))}
      {tailList.length ? <Box aria-hidden sx={{ width: '1px', height: 16, bgcolor: 'divider', mx: 0.75, flex: 'none' }} /> : null}
      {tailList.map((tail) => chip(tail, 'tail'))}
      {!rootList.length && !tailList.length && empty ? <Typography variant="body2" color="text.secondary" sx={{ fontSize: 12.5, px: 0.5, pointerEvents: 'none' }}>{empty}</Typography> : null}
      {folderOpen ? (
        <Popper open anchorEl={folderOpen.anchor} placement="bottom-start" sx={{ zIndex: 'modal' }}>
          <ClickAwayListener onClickAway={(event) => { if (!folderOpen.anchor.contains(event.target)) setFolderOpen(null); }}>
            <Paper variant="outlined" sx={{ boxShadow: 3, mt: '2px' }} onKeyDown={(event) => { if (event.key === 'Escape') setFolderOpen(null); }}>
              <MenuPanel itemList={menuItemListOf(folderOpen.id)} onDone={() => setFolderOpen(null)} />
            </Paper>
          </ClickAwayListener>
        </Popper>
      ) : null}
    </Box>
  );
}
