// The menu bar of an app in its own window (README.md#the-chrome-of-a-window): File, Edit, View, … in
// one line at the top, each opening a menu of commands, as a desktop program has it. General purpose:
// what the menus hold and what each entry does is the caller's, and so is every word (given translated).
//
//   <MenuBar menuList={[{ id, label, itemList }]} label? after? end? />
//
//   menuList   [{ id, label, itemList }]; an item of itemList is one of
//                { id, label, keyLabel?, Icon?, isChecked?, isDisabled?, disabledWhy?, act() }   a command
//                { id, label, itemList }                                                         a menu under it
//                { kind: 'divider' }                                                             a line
//              keyLabel: the key that runs it, shown at the right (Ctrl+S); isChecked: a state that is on
//   label      what the bar is, for a screen reader
//   after      what stands right after the names (a few small buttons: undo, redo)
//   end        what stands at the right end of the line (the caller's)
//
// It behaves as the menu bar of a desktop program: a press opens a menu, and while one is open the
// pointer moving over another name opens that one; Escape or a press anywhere else closes it (the bar's
// empty room and what stands after the names or at the end included), and so does leaving the window;
// the arrows go along the names and into a menu. An entry greyed out says why under the pointer
// (disabledWhy). A press on the bar never takes the focus from what was typed in.
//
// A press the page never sees (on the frame of its window: the title bar, its buttons) is said by the
// caller: menuAllClose() closes every menu open (of the bar, at the pointer, of a BookmarkBar folder).
import { useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import ClickAwayListener from '@mui/material/ClickAwayListener';
import Divider from '@mui/material/Divider';
import ListItemIcon from '@mui/material/ListItemIcon';
import MenuItem from '@mui/material/MenuItem';
import MenuList from '@mui/material/MenuList';
import Paper from '@mui/material/Paper';
import Popover from '@mui/material/Popover';
import Popper from '@mui/material/Popper';
import Typography from '@mui/material/Typography';
import CheckOutlined from '@mui/icons-material/CheckOutlined';
import ChevronRightOutlined from '@mui/icons-material/ChevronRightOutlined';
import { pointMenuRightClick } from './menu-point.js';

export const MENU_BAR_HEIGHT = 28;

// every menu open now, by what closes it: closed when the window is left (another program taken), as a
// desktop program's menu is, and when the caller says a press fell where the page does not see it
const menuCloseSet = new Set();

export function menuAllClose() {
  for (const close of [...menuCloseSet]) close();
}

function useClosedWithWindow(close) {
  const closeNow = useRef(close);
  closeNow.current = close;
  useEffect(() => {
    const closeOne = () => closeNow.current?.();
    menuCloseSet.add(closeOne);
    window.addEventListener('blur', closeOne);
    return () => {
      menuCloseSet.delete(closeOne);
      window.removeEventListener('blur', closeOne);
    };
  }, []);
}

// the entries of one menu; an entry holding a menu opens it at its right while the pointer is on it.
// Exported for a menu of the same entries opened elsewhere (a folder of BookmarkBar)
export function MenuPanel({ itemList, onDone, isFocusTaken = true }) {
  const [subId, subIdSet] = useState('');
  const subAnchor = useRef(null);
  useClosedWithWindow(onDone);
  const hasMark = itemList.some((item) => item.Icon || item.isChecked !== undefined);
  return (
    <MenuList dense autoFocusItem={isFocusTaken} sx={{ py: 0.5, minWidth: 180, outline: 'none' }}>
      {itemList.map((item, index) => {
        if (item.kind === 'divider') return <Divider key={`divider-${index}`} sx={{ my: '4px !important' }} />;
        const ItemIcon = item.Icon;
        const isMenu = Array.isArray(item.itemList);
        return (
          <MenuItem key={item.id} disabled={item.isDisabled && !item.disabledWhy} aria-disabled={item.isDisabled || undefined} aria-haspopup={isMenu ? 'menu' : undefined}
            role={item.isChecked !== undefined ? 'menuitemcheckbox' : 'menuitem'} aria-checked={item.isChecked !== undefined ? Boolean(item.isChecked) : undefined}
            title={item.isDisabled ? item.disabledWhy : undefined}
            onMouseEnter={(event) => { subAnchor.current = event.currentTarget; subIdSet(isMenu && !item.isDisabled ? item.id : ''); }}
            onKeyDown={(event) => { if (isMenu && event.key === 'ArrowRight') { subAnchor.current = event.currentTarget; subIdSet(item.id); event.stopPropagation(); } }}
            onClick={(event) => {
              if (item.isDisabled) return;
              if (isMenu) { subAnchor.current = event.currentTarget; subIdSet(item.id); return; }
              onDone();
              item.act?.();
            }}
            sx={{ minHeight: 26, py: 0.25, pl: 1, pr: 1, gap: 0.75, fontSize: 13, ...(item.isDisabled ? { color: 'text.disabled', cursor: 'default', '&:hover': { bgcolor: 'transparent' } } : {}) }}>
            {hasMark ? (
              <ListItemIcon sx={{ minWidth: '18px !important', color: 'inherit', '& svg': { fontSize: 16 } }}>
                {item.isChecked ? <CheckOutlined /> : ItemIcon ? <ItemIcon /> : null}
              </ListItemIcon>
            ) : null}
            <Box component="span" sx={{ flex: 1, minWidth: 0, whiteSpace: 'nowrap' }}>{item.label}</Box>
            {item.keyLabel ? <Typography component="span" variant="caption" sx={{ pl: 3, color: 'text.secondary', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>{item.keyLabel}</Typography> : null}
            {isMenu ? <ChevronRightOutlined sx={{ fontSize: 16, color: 'text.secondary', mr: -0.5 }} /> : null}
            {isMenu && subId === item.id ? (
              <Popper open anchorEl={subAnchor.current} placement="right-start" sx={{ zIndex: 'modal' }}>
                <Paper variant="outlined" sx={{ boxShadow: 3, ml: '-2px' }} onKeyDown={(event) => { if (event.key === 'ArrowLeft' || event.key === 'Escape') { subIdSet(''); event.stopPropagation(); } }}>
                  <MenuPanel itemList={item.itemList} onDone={onDone} />
                </Paper>
              </Popper>
            ) : null}
          </MenuItem>
        );
      })}
    </MenuList>
  );
}

export function MenuBar({ menuList = [], label, after = null, end = null, height = MENU_BAR_HEIGHT, sx }) {
  const [openId, openIdSet] = useState('');
  const buttonById = useRef({});
  const close = () => openIdSet('');
  const open = menuList.find((menu) => menu.id === openId);
  // a menu that is no longer there (the caller's list changed) is closed
  useEffect(() => { if (openId && !open) openIdSet(''); }, [openId, open]);
  const stepTo = (step) => {
    const index = menuList.findIndex((menu) => menu.id === openId);
    const next = menuList[(index + step + menuList.length) % menuList.length];
    if (next) openIdSet(next.id);
  };
  return (
    <ClickAwayListener onClickAway={() => { if (openId) close(); }} mouseEvent="onMouseDown">
      <Box role="menubar" aria-label={label} sx={{ display: 'flex', alignItems: 'stretch', height, flex: 'none', minWidth: 0, px: 0.5, userSelect: 'none', ...sx }}
        onMouseDown={(event) => {
          // a press on the bar off the names (its empty room, what stands after them or at the end) is a
          // press elsewhere; one on its empty room keeps the focus where it was. A press in the open menu
          // comes here through the portal, from outside the bar: left alone
          if (!event.currentTarget.contains(event.target) || event.target.closest('[data-menu-name]')) return;
          if (event.target === event.currentTarget) event.preventDefault();
          if (openId) close();
        }}
        onKeyDown={(event) => {
          if (!openId) return;
          if (event.key === 'Escape') { close(); buttonById.current[openId]?.focus(); }
          if (event.key === 'ArrowRight') stepTo(1);
          if (event.key === 'ArrowLeft') stepTo(-1);
        }}>
        {menuList.map((menu) => (
          <ButtonBase key={menu.id} ref={(element) => { buttonById.current[menu.id] = element; }} role="menuitem" aria-haspopup="menu" aria-expanded={openId === menu.id}
            data-menu-name="" disableRipple
            onMouseDown={(event) => { event.preventDefault(); openIdSet(openId === menu.id ? '' : menu.id); }}
            onMouseEnter={() => { if (openId && openId !== menu.id) openIdSet(menu.id); }}
            onKeyDown={(event) => { if (!openId && (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown')) { event.preventDefault(); openIdSet(menu.id); } }}
            sx={{ px: 1, fontSize: 13, borderRadius: '4px', my: '2px', color: 'text.primary', bgcolor: openId === menu.id ? 'action.selected' : 'transparent',
              '&:hover': { bgcolor: openId === menu.id ? 'action.selected' : 'action.hover' }, '&.Mui-focusVisible': { outline: 2, outlineColor: 'primary.main', outlineOffset: -2 } }}>
            {menu.label}
          </ButtonBase>
        ))}
        {after ? <Box sx={{ display: 'flex', alignItems: 'center', flex: 'none', pl: 0.75, gap: '2px' }}>{after}</Box> : null}
        {end ? <Box sx={{ ml: 'auto', display: 'flex', alignItems: 'center', minWidth: 0 }}>{end}</Box> : null}
        {open ? (
          <Popper open anchorEl={buttonById.current[open.id]} placement="bottom-start" sx={{ zIndex: 'modal' }}>
            <Paper variant="outlined" sx={{ boxShadow: 3, mt: '1px' }}>
              <MenuPanel key={open.id} itemList={open.itemList ?? []} onDone={close} />
            </Paper>
          </Popper>
        ) : null}
      </Box>
    </ClickAwayListener>
  );
}

// the menu of something at the pointer (a right click on a row, a chip, the empty room): the entries
// of a menu of the bar (MenuPanel: a command, a menu under it, a line; a greyed entry says why), opened
// where the button was pressed, closed by a press elsewhere, Escape or a command chosen. A right click
// elsewhere while it is open closes it and opens the menu of what the pointer is on then (menu-point.js:
// one menu at a time).
//   <PointMenu at={{ x, y } | null} itemList onClose label? />
//   an entry may say isFocusLeft: what it does takes the focus (a field in place): it acts once the menu
//   gave the focus back
export function PointMenu({ at, itemList, onClose, label }) {
  // an entry whose act opens what takes the focus (isFocusLeft: a name typed in its place) acts once the
  // menu is gone and gave the focus back to where it was
  const itemListShown = itemList.map((item) => (item.isFocusLeft && item.act ? { ...item, act: () => { setTimeout(item.act, 0); } } : item));
  return (
    <Popover open={Boolean(at)} onClose={onClose} anchorReference="anchorPosition" anchorPosition={at ? { top: at.y, left: at.x } : undefined}
      transitionDuration={0} slotProps={{ paper: { variant: 'outlined', sx: { boxShadow: 3 }, 'aria-label': label } }}
      onContextMenu={(event) => pointMenuRightClick(event, onClose)}>
      {at ? <MenuPanel itemList={itemListShown} onDone={onClose} /> : null}
    </Popover>
  );
}
