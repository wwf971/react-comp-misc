// The status bar of an app in its own window (README.md#the-chrome-of-a-window): one thin line at the
// bottom saying a few facts of what is shown (which of how many, its size, its zoom), each in a cell
// of its own. General purpose: what is said is the caller's, and every word.
//
//   <StatusBar cellList={[{ id, text, title?, width?, isGrow?, tone?, isMarked?, isBusy?, onClick? }]} end? label? />
//
//   cellList   a cell: its text; title: what is said under the pointer; width: a fixed width, so a
//              number changing does not move the cells after it; isGrow: the cell takes the room left
//              (a message); tone: error | warning | success | info, its color; isMarked: what the cell
//              names holds something not saved (the mark a tab of TabStrip has, before its text);
//              isBusy: what the cell names is being done (a small spinning circle before its text,
//              as long as the caller gives it); onClick: the cell is a button (a path opening its folder)
//   end        what stands at the right end of the line (the caller's)
//
// Numbers stand in figures of one width (tabular-nums): a cell does not shake while it counts.
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import CircularProgress from '@mui/material/CircularProgress';

export const STATUS_BAR_HEIGHT = 24;

export function StatusBar({ cellList = [], end = null, label, sx }) {
  return (
    <Box role="status" aria-label={label}
      sx={{ display: 'flex', alignItems: 'stretch', height: STATUS_BAR_HEIGHT, flex: 'none', minWidth: 0, fontSize: 12, color: 'text.secondary', borderTop: 1, borderColor: 'divider', fontVariantNumeric: 'tabular-nums', userSelect: 'none', ...sx }}>
      {cellList.map((cell, index) => {
        const cellSx = {
          display: 'flex', alignItems: 'center', justifyContent: 'flex-start', px: 1.25, minWidth: 0, flex: cell.isGrow ? '1 1 0' : 'none', width: cell.width, whiteSpace: 'nowrap', overflow: 'hidden',
          borderLeft: index > 0 ? 1 : 0, borderColor: 'divider', color: cell.tone ? `${cell.tone}.main` : 'inherit', fontSize: 'inherit', fontVariantNumeric: 'inherit',
        };
        const said = <Box component="span" sx={{ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}>{cell.text}</Box>;
        const text = cell.isBusy
          ? <><CircularProgress aria-hidden="true" size={10} thickness={5} color="inherit" sx={{ flex: 'none', mr: 0.75 }} />{said}</>
          : cell.isMarked
            ? <><Box aria-hidden="true" sx={{ flex: 'none', width: 7, height: 7, mr: 0.75, transform: 'rotate(45deg)', bgcolor: 'error.main', borderRadius: '1px' }} />{said}</>
            : said;
        return cell.onClick
          ? <ButtonBase key={cell.id} disableRipple title={cell.title} onClick={cell.onClick} sx={{ ...cellSx, '&:hover': { bgcolor: 'action.hover', color: 'text.primary' } }}>{text}</ButtonBase>
          : <Box key={cell.id} title={cell.title} sx={cellSx}>{text}</Box>;
      })}
      {end ? <Box sx={{ display: 'flex', alignItems: 'center', flex: 'none', ml: cellList.some((cell) => cell.isGrow) ? 0 : 'auto', px: 0.75, borderLeft: 1, borderColor: 'divider' }}>{end}</Box> : null}
    </Box>
  );
}
