// The toolbar of an app in its own window, with large buttons (README.md#the-chrome-of-a-window): an
// icon over its word, as a classic desktop program has it, so a command is found by its picture and
// read by its name. General purpose: what the buttons are and do is the caller's, and every word.
//
//   <ToolRibbon itemList={[…]} label? moreLabel? />
//
//   itemList   an item is one of
//                { id, label, Icon, color?, title?, isDisabled?, disabledWhy?, isPressed?, badge?, act({ anchorElement }), menuList? }
//                { kind: 'divider' }
//              Icon: a component drawn at 26px (an icon of @mui/icons-material, or the caller's own);
//              color: the color of the icon (a palette word or a CSS color); isPressed: a mode that is on;
//              badge: a count on the corner of the icon (what waits there), none when 0, or a short word (5 s);
//              menuList [{ id, label, keyLabel?, Icon?, isChecked?, isDisabled?, act() } | { kind: 'divider' }]:
//              a small arrow beside the button opens them (the button itself still runs act; with no act
//              the whole button opens the menu)
//   moreLabel  what the button of the items that found no room is called (the caller's word)
//
// The items that find no room in the line (a narrow window) are not cut: they stand in a menu under
// "»" at its right end. A button greyed out says why under the pointer. A press never takes the focus
// from what was typed in.
import { Fragment, useLayoutEffect, useRef, useState } from 'react';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Divider from '@mui/material/Divider';
import ListItemIcon from '@mui/material/ListItemIcon';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import ArrowDropDownOutlined from '@mui/icons-material/ArrowDropDownOutlined';
import CheckOutlined from '@mui/icons-material/CheckOutlined';
import KeyboardDoubleArrowRightOutlined from '@mui/icons-material/KeyboardDoubleArrowRightOutlined';
import { WhyDisabled } from './index.jsx';

export const TOOL_RIBBON_HEIGHT = 62;

const colorOf = (color) => (!color ? 'text.primary' : /^(primary|secondary|info|success|warning|error)$/.test(color) ? `${color}.main` : color);

function MenuEntryList({ menuList, onDone }) {
  const hasMark = menuList.some((entry) => entry.Icon || entry.isChecked !== undefined);
  return menuList.map((entry, index) => {
    if (entry.kind === 'divider') return <Divider key={`divider-${index}`} sx={{ my: '4px !important' }} />;
    const EntryIcon = entry.Icon;
    return (
      <MenuItem key={entry.id} dense disabled={entry.isDisabled} onClick={() => { onDone(); entry.act?.(); }} sx={{ minHeight: 28, fontSize: 13, gap: 0.5 }}>
        {hasMark ? <ListItemIcon sx={{ minWidth: '20px !important', color: entry.color ? colorOf(entry.color) : 'inherit', '& svg': { fontSize: 17 } }}>{entry.isChecked ? <CheckOutlined /> : EntryIcon ? <EntryIcon /> : null}</ListItemIcon> : null}
        <Box component="span" sx={{ flex: 1 }}>{entry.label}</Box>
        {entry.keyLabel ? <Typography component="span" variant="caption" sx={{ pl: 3, color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}>{entry.keyLabel}</Typography> : null}
      </MenuItem>
    );
  });
}

function RibbonButton({ item, isHidden }) {
  const [anchor, anchorSet] = useState(null);
  const root = useRef(null);
  const ItemIcon = item.Icon;
  const hasMenu = (item.menuList ?? []).length > 0;
  const isMenuOnly = hasMenu && !item.act;
  const press = (event) => event.preventDefault();
  const face = {
    color: item.isDisabled ? 'text.disabled' : 'text.primary', borderRadius: '5px', border: '1px solid transparent',
    ...(item.isPressed ? { bgcolor: 'action.selected', borderColor: 'divider' } : {}),
    '&:hover': item.isDisabled ? {} : { bgcolor: item.isPressed ? 'action.selected' : 'action.hover', borderColor: 'divider' },
    '&.Mui-focusVisible': { outline: 2, outlineColor: 'primary.main', outlineOffset: -2 },
  };
  const main = (
    <ButtonBase disableRipple disabled={item.isDisabled} aria-pressed={item.isPressed} aria-haspopup={isMenuOnly ? 'menu' : undefined} tabIndex={isHidden ? -1 : 0}
      onMouseDown={press} onClick={(event) => (isMenuOnly ? anchorSet(root.current) : item.act?.({ anchorElement: event.currentTarget }))}
      sx={{ ...face, flexDirection: 'column', justifyContent: 'center', gap: '1px', minWidth: 54, height: TOOL_RIBBON_HEIGHT - 8, px: 0.75, ...(hasMenu && !isMenuOnly ? { borderTopRightRadius: 0, borderBottomRightRadius: 0 } : {}) }}>
      <Box sx={{ display: 'flex', alignItems: 'center', height: 28, color: item.isDisabled ? 'text.disabled' : colorOf(item.color), '& svg': { fontSize: 26 } }}>
        {ItemIcon && item.badge
          ? <Badge badgeContent={item.badge} max={99} color="info" sx={{ '& .MuiBadge-badge': { fontSize: 10, height: 16, minWidth: 16, px: '4px', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' } }}><ItemIcon /></Badge>
          : ItemIcon ? <ItemIcon /> : null}
        {isMenuOnly ? <ArrowDropDownOutlined sx={{ fontSize: '16px !important', ml: '-2px', mr: '-6px', color: 'text.secondary' }} /> : null}
      </Box>
      <Typography component="span" sx={{ fontSize: 12, lineHeight: '16px', whiteSpace: 'nowrap' }}>{item.label}</Typography>
    </ButtonBase>
  );
  const whole = (
    <Box ref={root} sx={{ display: 'inline-flex', alignItems: 'stretch', flex: 'none', visibility: isHidden ? 'hidden' : 'visible' }} data-ribbon-item={item.id}>
      {item.isDisabled && item.disabledWhy ? <WhyDisabled why={item.disabledWhy}>{main}</WhyDisabled> : item.title ? <Tooltip title={item.title} disableInteractive enterDelay={600}>{main}</Tooltip> : main}
      {hasMenu && !isMenuOnly ? (
        <ButtonBase disableRipple disabled={item.isDisabled} aria-haspopup="menu" aria-label={`${item.label} ▾`} tabIndex={isHidden ? -1 : 0} onMouseDown={press} onClick={() => anchorSet(root.current)}
          sx={{ ...face, width: 14, height: TOOL_RIBBON_HEIGHT - 8, borderTopLeftRadius: 0, borderBottomLeftRadius: 0, color: 'text.secondary' }}>
          <ArrowDropDownOutlined sx={{ fontSize: 16 }} />
        </ButtonBase>
      ) : null}
      {hasMenu ? (
        <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => anchorSet(null)} slotProps={{ list: { dense: true } }}>
          <MenuEntryList menuList={item.menuList} onDone={() => anchorSet(null)} />
        </Menu>
      ) : null}
    </Box>
  );
  return whole;
}

export function ToolRibbon({ itemList = [], label, moreLabel = '»', sx }) {
  const root = useRef(null);
  // how many items stand in the line; the rest are under "»"
  const [shownCount, shownCountSet] = useState(itemList.length);
  const [moreAnchor, moreAnchorSet] = useState(null);
  useLayoutEffect(() => {
    const element = root.current;
    if (!element) return undefined;
    const measure = () => {
      const childList = [...element.querySelectorAll(':scope > [data-ribbon-slot]')];
      const room = element.clientWidth;
      const fits = (count, reserve) => count === 0 || childList[count - 1].offsetLeft + childList[count - 1].offsetWidth <= room - reserve;
      let count = childList.length;
      if (!fits(count, 0)) {
        // room kept for "»"
        while (count > 0 && !fits(count, 30)) count -= 1;
      }
      shownCountSet(count);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [itemList]);
  const hiddenList = itemList.slice(shownCount).filter((item) => item.kind !== 'divider');
  return (
    <Box ref={root} role="toolbar" aria-label={label}
      sx={{ position: 'relative', display: 'flex', alignItems: 'center', gap: '2px', height: TOOL_RIBBON_HEIGHT, flex: 'none', minWidth: 0, px: 0.75, overflow: 'hidden', userSelect: 'none', ...sx }}>
      {itemList.map((item, index) => (
        <Fragment key={item.id ?? `divider-${index}`}>
          {item.kind === 'divider'
            ? <Box data-ribbon-slot="" sx={{ flex: 'none', alignSelf: 'stretch', display: 'flex', px: '3px', visibility: index >= shownCount ? 'hidden' : 'visible' }}><Divider orientation="vertical" flexItem sx={{ my: 1 }} /></Box>
            : <Box data-ribbon-slot="" sx={{ flex: 'none', display: 'flex' }}><RibbonButton item={item} isHidden={index >= shownCount} /></Box>}
        </Fragment>
      ))}
      {hiddenList.length ? (
        <>
          <ButtonBase disableRipple aria-label={moreLabel} aria-haspopup="menu" title={moreLabel} onMouseDown={(event) => event.preventDefault()} onClick={(event) => moreAnchorSet(event.currentTarget)}
            sx={{ position: 'absolute', right: 4, top: 4, bottom: 4, width: 22, borderRadius: '5px', color: 'text.secondary', '&:hover': { bgcolor: 'action.hover' } }}>
            <KeyboardDoubleArrowRightOutlined sx={{ fontSize: 16 }} />
          </ButtonBase>
          <Menu anchorEl={moreAnchor} open={Boolean(moreAnchor)} onClose={() => moreAnchorSet(null)} slotProps={{ list: { dense: true } }}>
            <MenuEntryList onDone={() => moreAnchorSet(null)} menuList={hiddenList.flatMap((item) => [
              ...(item.act ? [{ id: item.id, label: item.label, Icon: item.Icon, color: item.color, isDisabled: item.isDisabled, isChecked: item.isPressed ? true : undefined, act: () => item.act({ anchorElement: root.current }) }] : []),
              ...(item.menuList ?? []).filter((entry) => entry.kind !== 'divider').map((entry) => ({ ...entry, id: `${item.id}/${entry.id}`, label: item.act ? entry.label : `${item.label}: ${entry.label}` })),
            ])} />
          </Menu>
        </>
      ) : null}
    </Box>
  );
}
