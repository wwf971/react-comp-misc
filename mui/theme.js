// The Material UI theme of the kit (README.md#the-theme): every part of it is drawn in Material UI, and
// this theme gives them the look of react-doc: the neutral colors of fumadocs, the Geist font, dense
// controls of one height, thin outlines, no elevation. One look, in two ways of following light and dark:
//
//   theme              light and dark follow the system (prefers-color-scheme): an app in its own window
//   themeOfMode(mode)  the theme of one mode, 'light' or 'dark', made once: a page that has its own switch
//                      (a react-doc page sets the class "dark" on its root element: pageModeGet,
//                      usePageMode follow it); the desk (desk/DeskShell.jsx) is drawn so
//
// Both carry CSS variables (var(--mui-palette-…)), which the parts use in their styles.
import { useEffect, useState } from 'react';
import { createTheme } from '@mui/material/styles';

// the height of a field and of a small button, so they stand on one line wherever they meet
export const CONTROL_HEIGHT = 32;

const FONT = "'Geist Variable', -apple-system, BlinkMacSystemFont, 'Hiragino Sans', 'Yu Gothic UI', 'Noto Sans JP', sans-serif";

const PALETTE_BY_MODE = {
  light: {
    primary: { main: '#171717', contrastText: '#fafafa' },
    background: { default: '#f5f5f5', paper: '#fcfcfc' },
    text: { primary: '#0a0a0a', secondary: '#737373' },
    divider: 'rgba(204, 204, 204, 0.6)',
    info: { main: '#2b7fff' },
    success: { main: '#00a63e' },
    warning: { main: '#e17100' },
    error: { main: '#e7000b' },
  },
  dark: {
    primary: { main: '#fafafa', contrastText: '#171717' },
    background: { default: '#121212', paper: '#181818' },
    text: { primary: '#ebebeb', secondary: 'rgba(179, 179, 179, 0.85)' },
    divider: 'rgba(102, 102, 102, 0.3)',
  },
};

// what both ways share: the words, the corners, the components
const LOOK = {
  typography: {
    fontFamily: FONT,
    fontSize: 13,
    h4: { fontSize: '1.75rem', fontWeight: 600, letterSpacing: '-0.01em', lineHeight: 1.25 },
    h5: { fontSize: '1.35rem', fontWeight: 600, letterSpacing: '-0.01em', lineHeight: 1.3 },
    h6: { fontSize: '1.15rem', fontWeight: 600 },
    subtitle2: { fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 500 },
  },
  shape: { borderRadius: 6 },
  components: {
    // a Stack spaces what it holds by gaps, never by a margin on each item: a row that wraps starts its
    // next line where the first starts (with margins, a wrapped item keeps the margin it had beside another)
    MuiStack: { defaultProps: { useFlexGap: true } },
    // a field and a button have one height (CONTROL_HEIGHT), so they stand on one line wherever they meet
    MuiButton: { defaultProps: { size: 'small', variant: 'outlined', disableElevation: true }, styleOverrides: { root: { whiteSpace: 'nowrap' }, sizeSmall: { height: CONTROL_HEIGHT, paddingTop: 0, paddingBottom: 0 } } },
    MuiToggleButton: { styleOverrides: { sizeSmall: { height: CONTROL_HEIGHT, padding: '0 12px', textTransform: 'none' } } },
    // a field fills its place (a form); one standing in a row of controls says fullWidth={false}
    MuiTextField: { defaultProps: { size: 'small', fullWidth: true } },
    MuiOutlinedInput: { styleOverrides: {
      root: ({ ownerState }) => (ownerState.size === 'small' && !ownerState.multiline ? { minHeight: CONTROL_HEIGHT, fontSize: 13.5 } : {}),
      // a field with a mark before its words (a search) leaves the room before the words to the mark
      input: ({ ownerState }) => (ownerState.size === 'small' && !ownerState.multiline ? { boxSizing: 'border-box', height: CONTROL_HEIGHT, padding: ownerState.startAdornment ? '0 12px 0 0' : '0 12px' } : {}),
    } },
    MuiInputLabel: { styleOverrides: {
      root: ({ ownerState }) => (ownerState.size === 'small' && ownerState.variant === 'outlined' ? { fontSize: 13.5, ...(ownerState.shrink ? {} : { transform: `translate(12px, ${(CONTROL_HEIGHT - 19.4) / 2}px) scale(1)` }) } : {}),
    } },
    MuiAutocomplete: { styleOverrides: { inputRoot: { paddingTop: '0 !important', paddingBottom: '0 !important' }, input: { height: `${CONTROL_HEIGHT}px !important`, paddingTop: '0 !important', paddingBottom: '0 !important' } } },
    MuiSelect: { styleOverrides: { select: { display: 'flex', alignItems: 'center' } } },
    MuiChip: { defaultProps: { size: 'small', variant: 'outlined' }, styleOverrides: { root: { fontWeight: 500 } } },
    MuiTable: { defaultProps: { size: 'small' } },
    MuiTableCell: { styleOverrides: { sizeSmall: { padding: '6px 12px' }, head: ({ theme: t }) => ({ color: (t.vars || t).palette.text.secondary, fontWeight: 500, whiteSpace: 'nowrap' }) } },
    MuiCard: { defaultProps: { variant: 'outlined' } },
    MuiCardContent: { styleOverrides: { root: { padding: '10px 16px 14px', '&:last-child': { paddingBottom: 14 } } } },
    MuiLinearProgress: { styleOverrides: { root: { height: 6, borderRadius: 3 }, bar: { borderRadius: 3 } } },
    MuiListItemButton: { styleOverrides: { root: { borderRadius: 6 } } },
    MuiListItemIcon: { styleOverrides: { root: { minWidth: 30 } } },
    MuiAlert: { defaultProps: { variant: 'outlined' } },
    MuiDialog: { styleOverrides: { paper: { outline: 'none' }, container: { outline: 'none' } } },
    MuiDialogTitle: { styleOverrides: { root: { fontSize: '1.15rem', fontWeight: 600 } } },
  },
};

// light and dark as the system has them
export const theme = createTheme({
  cssVariables: { colorSchemeSelector: 'media' },
  colorSchemes: { light: { palette: PALETTE_BY_MODE.light }, dark: { palette: PALETTE_BY_MODE.dark } },
  ...LOOK,
});

const themeByMode = new Map();

// the theme of one mode ('light' | 'dark'), made once
export function themeOfMode(mode) {
  const modeKept = mode === 'dark' ? 'dark' : 'light';
  if (!themeByMode.has(modeKept)) themeByMode.set(modeKept, createTheme({ cssVariables: true, palette: { mode: modeKept, ...PALETTE_BY_MODE[modeKept] }, ...LOOK }));
  return themeByMode.get(modeKept);
}

// whether the page is drawn dark now: the class its theme switch sets on the root element
export function pageModeGet() {
  return typeof document !== 'undefined' && document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

// light or dark as the page is, followed when its theme switch is used
export function usePageMode() {
  const [mode, modeSet] = useState(pageModeGet);
  useEffect(() => {
    const observer = new MutationObserver(() => modeSet(pageModeGet()));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);
  return mode;
}
