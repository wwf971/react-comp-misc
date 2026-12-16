// A name changed in its place (README.md#which-component): the field standing where the name is
// shown (a row of a tree, a tab), its whole name chosen so that typing replaces it. Enter or leaving
// it says the new name, Escape gives it up (onDone(null)); a name left empty is given up too. What a
// name may be, and what becomes of it, is the caller's.
//
//   <RenameField name onDone label? sx? />
//
//   name           the name as it is now
//   onDone(name)   once: the new name, trimmed, or null when given up
//   label          what a screen reader says of the field (default: Name)
//   sx             the room it takes where it stands (its look stays: a thin line of the primary color)
import { useRef, useState } from 'react';
import InputBase from '@mui/material/InputBase';
import { t } from './host.js';

export function RenameField({ name, onDone, label, sx }) {
  const [value, setValue] = useState(name);
  const isDoneRef = useRef(false);
  const done = (next) => { if (!isDoneRef.current) { isDoneRef.current = true; onDone(next); } };
  return (
    <InputBase autoFocus value={value} onChange={(event) => setValue(event.target.value)} onFocus={(event) => event.target.select()}
      onClick={(event) => event.stopPropagation()} onPointerDown={(event) => event.stopPropagation()} onMouseDown={(event) => event.stopPropagation()}
      onDoubleClick={(event) => event.stopPropagation()} onDragStart={(event) => { event.preventDefault(); event.stopPropagation(); }}
      onKeyDown={(event) => {
        event.stopPropagation();
        if (event.nativeEvent.isComposing) return;
        if (event.key === 'Enter') { event.preventDefault(); done(value.trim() || null); }
        if (event.key === 'Escape') { event.preventDefault(); done(null); }
      }}
      onBlur={() => done(value.trim() || null)} inputProps={{ 'aria-label': label ?? t('Name'), spellCheck: false }}
      sx={{ flex: 1, minWidth: 0, fontSize: 13, px: 0.5, mr: 0.5, borderRadius: 0.5, bgcolor: 'background.paper', boxShadow: 'inset 0 0 0 1.5px var(--mui-palette-primary-main)', '& input': { p: 0, height: 20 }, ...sx }} />
  );
}
