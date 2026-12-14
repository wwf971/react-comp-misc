// The buttons of a window whose title bar is the page's own line (a window without the system's title
// bar: the head of the page drags it), as Windows draws them: minimize, maximize or restore, close, each
// as tall as the line they end. General purpose: what each does is the caller's (its window's api), the
// kit only draws them and says what each is. macOS keeps its own buttons over the left end of the line,
// so a page there draws none of these and leaves that room free.
//
//   <WindowButtons isMaximized onMinimize onMaximizeToggle onClose height? />
//
//   isMaximized       the window fills the screen now: the middle button restores it
//   onMinimize, onMaximizeToggle, onClose    what each button does
//   height            the height of the line they end (40)
//
// Their look is the system's: 46 wide, a thin glyph, a grey on hover, red under close. They never take
// the focus from what was typed in (a press on a button of the window is no step of the page).
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import { t } from './host.js';

const GLYPH = {
  minimize: <path d="M0 5.5h10" />,
  maximize: <rect x="0.5" y="0.5" width="9" height="9" />,
  restore: (
    <>
      <rect x="0.5" y="2.5" width="7" height="7" />
      <path d="M2.5 2.5v-2h7v7h-2" />
    </>
  ),
  close: <path d="M0.5 0.5l9 9M9.5 0.5l-9 9" />,
};

function Glyph({ name }) {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1" shapeRendering={name === 'close' ? 'geometricPrecision' : 'crispEdges'}>
      {GLYPH[name]}
    </svg>
  );
}

function WindowButton({ name, label, onClick, height, isClose = false }) {
  return (
    <ButtonBase
      disableRipple
      aria-label={label}
      title={label}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      sx={{
        width: 46, height, flex: 'none', color: 'text.primary', borderRadius: 0,
        '&:hover': isClose ? { bgcolor: '#c42b1c', color: '#ffffff' } : { bgcolor: 'action.hover' },
        '&:active': isClose ? { bgcolor: '#c84031', color: '#ffffff' } : { bgcolor: 'action.selected' },
        '&.Mui-focusVisible': { outline: 2, outlineColor: 'primary.main', outlineOffset: -2 },
      }}
    >
      <Glyph name={name} />
    </ButtonBase>
  );
}

export function WindowButtons({ isMaximized = false, onMinimize, onMaximizeToggle, onClose, height = 40 }) {
  return (
    <Box role="group" aria-label={t('The window')} sx={{ display: 'flex', alignSelf: 'stretch', alignItems: 'stretch', flex: 'none' }}>
      <WindowButton name="minimize" label={t('Minimize')} onClick={onMinimize} height={height} />
      <WindowButton name={isMaximized ? 'restore' : 'maximize'} label={isMaximized ? t('Restore down') : t('Maximize')} onClick={onMaximizeToggle} height={height} />
      <WindowButton name="close" label={t('Close')} onClick={onClose} height={height} isClose />
    </Box>
  );
}
