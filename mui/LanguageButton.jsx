// The language of an app, at the right of its head: a small button naming the language shown (an icon
// of translation, its short name, a chevron), and the languages under it, the one shown ticked. General
// purpose: the caller keeps the choice and says the languages.
//
//   <LanguageButton languageList code onChoose sx? />
//
//   languageList   [{ code, label, short? }]: the languages offered, in their own words (日本語, English);
//                  short is drawn on the button (label when absent)
//   code           the language shown
//   onChoose(code) a language chosen
//   sx             of the button (a window whose head drags it gives its no-drag style here)
//
// Its word ("Language", under the pointer and to a screen reader) goes through the host's t.
import { useState } from 'react';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Popover from '@mui/material/Popover';
import Tooltip from '@mui/material/Tooltip';
import CheckOutlined from '@mui/icons-material/CheckOutlined';
import ExpandMore from '@mui/icons-material/ExpandMore';
import TranslateOutlined from '@mui/icons-material/TranslateOutlined';
import { t } from './host.js';
import { SteadyText } from './SteadyText.jsx';

export function LanguageButton({ languageList, code, onChoose, sx }) {
  const [anchor, setAnchor] = useState(null);
  const current = languageList.find((one) => one.code === code) ?? languageList[0];
  return (
    <>
      <Tooltip title={t('Language')} disableInteractive>
        <ButtonBase onClick={(event) => setAnchor(event.currentTarget)} aria-haspopup="listbox" aria-expanded={Boolean(anchor)} aria-label={t('Language')}
          sx={{ height: 26, pl: 0.75, pr: 0.25, gap: 0.5, flex: 'none', whiteSpace: 'nowrap', borderRadius: 1, border: 1, borderColor: 'divider', color: 'text.secondary', fontSize: 12, fontWeight: 500,
            '&:hover': { bgcolor: 'action.hover', color: 'text.primary' }, ...sx }}>
          <TranslateOutlined sx={{ fontSize: 14 }} />
          {current?.short ?? current?.label}
          <ExpandMore sx={{ fontSize: 15, transform: anchor ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s' }} />
        </ButtonBase>
      </Tooltip>
      <Popover open={Boolean(anchor)} anchorEl={anchor} onClose={() => setAnchor(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { mt: 0.75, p: 0.5, minWidth: 168, border: 1, borderColor: 'divider', boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)' } } }}>
        <Box role="listbox" aria-label={t('Language')}>
          {languageList.map((one) => (
            <ButtonBase key={one.code} role="option" aria-selected={one.code === code} onClick={() => { setAnchor(null); onChoose(one.code); }}
              sx={{ width: '100%', justifyContent: 'flex-start', gap: 1, px: 1, py: 0.75, borderRadius: 1, fontSize: 13, '&:hover': { bgcolor: 'action.hover' } }}>
              <Box sx={{ width: 16, display: 'flex' }}>{one.code === code && <CheckOutlined sx={{ fontSize: 15 }} />}</Box>
              <SteadyText isBold={one.code === code}>{one.label}</SteadyText>
            </ButtonBase>
          ))}
        </Box>
      </Popover>
    </>
  );
}
