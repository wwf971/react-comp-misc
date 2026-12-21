// A color chosen among a few (the color of a pen, the fill of a shape): round swatches side by side, the
// one chosen ringed, a last one opening the system's picker for any other color. A choice that is no
// plain color (none, a pattern) stands as a swatch of its own, drawn by the caller. General purpose: the
// caller keeps the choice and says the colors and their words.
//
//   <ColorSwatches colorList value onChoose label specialList? isOtherShown? />
//   <ColorSwatchButton colorList value onChoose label specialList? isOtherShown? title? />
//
//   colorList      ['#e7000b', …]: the plain colors
//   specialList    [{ value, label, background, isFirst?, disabledWhy? }]: a choice that is no color, its
//                  swatch painted by `background` (CSS: a slash for none, a pattern); isFirst: before the
//                  colors, else after them; disabledWhy: greyed out, saying why under the pointer
//   value          what is chosen: a color, or the value of a special choice
//   onChoose(value, { isOther })   isOther: a color of the system's picker (it says each one as it is dragged)
//   label          what is chosen (Color, Fill): to a screen reader; the word of ColorSwatchButton
//   isOtherShown   the swatch of any other color (the system's picker; the default: shown)
//   title          ColorSwatchButton: what it says under the pointer (its label when absent)
//
// ColorSwatchButton is the same choice behind a small button showing the swatch chosen and its label,
// for a bar short of room: the swatches open under it, a choice closes them. Its own word ("Another
// color") goes through the host's t.
import { useState } from 'react';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Popover from '@mui/material/Popover';
import Tooltip from '@mui/material/Tooltip';
import ExpandMore from '@mui/icons-material/ExpandMore';
import { t } from './host.js';

const SWATCH = 20;
const isColor = (value) => /^#[0-9a-f]{3,8}$/i.test(String(value ?? ''));

function Swatch({ value, label, background, isChosen, disabledWhy, onChoose }) {
  const button = (
    <Box component="button" type="button" role="radio" aria-checked={isChosen} aria-label={label} aria-disabled={disabledWhy ? true : undefined}
      onMouseDown={(event) => event.preventDefault()} onClick={() => { if (!disabledWhy) onChoose(value); }}
      sx={{ width: SWATCH, height: SWATCH, p: 0, flex: 'none', borderRadius: '50%', background, cursor: disabledWhy ? 'default' : 'pointer', border: '1px solid rgba(0,0,0,0.35)',
        opacity: disabledWhy ? 0.35 : 1, outline: isChosen ? '2px solid' : 'none', outlineColor: 'info.main', outlineOffset: 1 }} />
  );
  return <Tooltip title={disabledWhy ? `${label}: ${disabledWhy}` : label} disableInteractive>{button}</Tooltip>;
}

export function ColorSwatches({ colorList, value, onChoose, label, specialList = [], isOtherShown = true, sx }) {
  const special = (one) => <Swatch key={one.value} value={one.value} label={one.label} background={one.background} isChosen={value === one.value} disabledWhy={one.disabledWhy} onChoose={onChoose} />;
  return (
    <Box role="radiogroup" aria-label={label} sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '4px', flex: 'none', ...sx }}>
      {specialList.filter((one) => one.isFirst).map(special)}
      {colorList.map((color) => <Swatch key={color} value={color} label={color} background={color} isChosen={value === color} onChoose={onChoose} />)}
      {specialList.filter((one) => !one.isFirst).map(special)}
      {isOtherShown ? (
        <Tooltip title={t('Another color')} disableInteractive>
          <Box component="input" type="color" aria-label={t('Another color')} value={isColor(value) ? value : '#000000'} onChange={(event) => onChoose(event.target.value, { isOther: true })}
            sx={{ width: SWATCH + 4, height: SWATCH + 4, p: 0, flex: 'none', border: 'none', bgcolor: 'transparent', cursor: 'pointer' }} />
        </Tooltip>
      ) : null}
    </Box>
  );
}

// the swatch a value is painted with: a color, or the special choice's own
const backgroundOf = (value, specialList) => specialList.find((one) => one.value === value)?.background ?? (isColor(value) ? value : 'transparent');

export function ColorSwatchButton({ colorList, value, onChoose, label, specialList = [], isOtherShown = true, title, sx }) {
  const [anchor, anchorSet] = useState(null);
  return (
    <>
      <Tooltip title={title ?? label} disableInteractive>
        <ButtonBase onMouseDown={(event) => event.preventDefault()} onClick={(event) => anchorSet(event.currentTarget)} aria-haspopup="true" aria-expanded={Boolean(anchor)} aria-label={label}
          sx={{ height: 28, pl: 0.75, pr: 0.25, gap: 0.75, flex: 'none', whiteSpace: 'nowrap', borderRadius: 1, border: 1, borderColor: 'divider', fontSize: 13, color: 'text.secondary',
            '&:hover': { bgcolor: 'action.hover', color: 'text.primary' }, ...sx }}>
          <Box component="span" sx={{ width: 16, height: 16, borderRadius: '50%', border: '1px solid rgba(0,0,0,0.35)', background: backgroundOf(value, specialList) }} />
          {label}
          <ExpandMore sx={{ fontSize: 16, transform: anchor ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s' }} />
        </ButtonBase>
      </Tooltip>
      <Popover open={Boolean(anchor)} anchorEl={anchor} onClose={() => anchorSet(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        slotProps={{ paper: { sx: { mt: 0.5, p: 1, border: 1, borderColor: 'divider', boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)' } } }}>
        <ColorSwatches colorList={colorList} value={value} label={label} specialList={specialList} isOtherShown={isOtherShown} sx={{ maxWidth: 8 * (SWATCH + 4) }}
          onChoose={(chosen, how) => { onChoose(chosen, how); if (!how?.isOther) anchorSet(null); }} />
      </Popover>
    </>
  );
}
