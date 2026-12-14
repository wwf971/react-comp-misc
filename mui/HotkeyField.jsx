// A key of the keyboard chosen by pressing it, or with buttons (README.md#the-chrome-of-a-window): the
// field of a table of shortcuts. A press on it starts listening, the next key pressed with its modifiers
// is the key, and the field says it as the system writes it (Ctrl+Shift+T). A press may never reach the
// page (another program holds the key, or the app's own key of the whole system runs first): the
// keyboard button beside it chooses the key with buttons instead (HotkeyPick: the modifiers as toggles,
// the keys the grammar knows in groups). General purpose: how a key is written is the caller's grammar,
// given as two functions; the field keeps no key of its own.
//
//   <HotkeyField value onChange keyOfEvent labelOf message? isDisabled? disabledWhy? placeholder? width? isPickable? isMac? />
//
//   value            the key now, in the caller's grammar ('' none)
//   onChange(key)    a key pressed while it listened ('' when it was cleared)
//   keyOfEvent(event)  the key a keyboard event is, in the caller's grammar; '' / undefined for what is
//                    no key yet (a modifier held alone)
//   labelOf(key)     how a key is shown
//   message          what is wrong with the key (taken by another command, refused by the system),
//                    said under the field in the color of an error
//   isPickable       the keyboard button choosing the key with buttons (default: on)
//   isMac            the modifiers named as a Mac names them (⌃ ⇧ ⌥ ⌘); default: as this machine is
//
// While it listens: Escape leaves the key as it was, Backspace or Delete alone clears it, anything else
// is the key (so Tab, Enter and the arrows can be bound; the focus is left by a press elsewhere or
// Escape). The modifiers held are shown while no key is pressed yet.
import { useMemo, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ButtonBase from '@mui/material/ButtonBase';
import Popover from '@mui/material/Popover';
import ToggleButton from '@mui/material/ToggleButton';
import Typography from '@mui/material/Typography';
import CloseOutlined from '@mui/icons-material/CloseOutlined';
import KeyboardOutlined from '@mui/icons-material/KeyboardOutlined';
import { keyEventMake, KEY_MODIFIER_LIST, keyPickListOf } from './hotkey-table.js';
import { t } from './host.js';
import { WhyDisabled } from './index.jsx';
import { CONTROL_HEIGHT } from './theme.js';

const isMacHere = () => typeof navigator !== 'undefined' && /mac|iphone|ipad/i.test(String(navigator.userAgentData?.platform ?? navigator.platform ?? ''));
const MODIFIER_LABEL = { ctrl: 'Ctrl', shift: 'Shift', alt: 'Alt', meta: 'Win' };
const MODIFIER_LABEL_MAC = { ctrl: '⌃ Control', shift: '⇧ Shift', alt: '⌥ Option', meta: '⌘ Command' };

// A key chosen with buttons: the modifiers as toggles, then a key of the groups the caller's grammar
// knows; what they make is shown in the grammar's own words before it is taken. The body of the
// popover of HotkeyField, usable alone.
//   <HotkeyPick keyOfEvent labelOf onPick(key) onCancel isMac? />
export function HotkeyPick({ keyOfEvent, labelOf = (key) => key, onPick, onCancel, isMac = isMacHere() }) {
  const [modifierSet, modifierSetSet] = useState(() => new Set());
  const [chosen, chosenSet] = useState(null);
  const groupList = useMemo(() => keyPickListOf(keyOfEvent), [keyOfEvent]);
  const keyOf = (one, set) => { try { return keyOfEvent?.(keyEventMake(one, set)) || ''; } catch { return ''; } };
  const result = chosen ? keyOf(chosen, modifierSet) : '';
  const whyNot = !chosen ? t('Choose a key.') : !result ? t('The keys of the app cannot say this combination.') : '';
  const modifierToggle = (name) => modifierSetSet((now) => {
    const next = new Set(now);
    if (next.has(name)) next.delete(name);
    else next.add(name);
    return next;
  });
  const chip = { minWidth: 30, height: 28, px: '6px !important', fontSize: 12, lineHeight: 1, textTransform: 'none', fontVariantNumeric: 'tabular-nums' };
  return (
    <Box role="group" aria-label={t('Choose the key')} sx={{ display: 'flex', flexDirection: 'column', gap: 1.25, p: 1.5, width: 460, maxWidth: '90vw' }}>
      <Typography variant="body2" sx={{ fontWeight: 600 }}>{t('Choose the key')}</Typography>
      <Box>
        <Typography variant="caption" color="text.secondary" component="div" sx={{ mb: 0.5 }}>{t('Held with it')}</Typography>
        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
          {KEY_MODIFIER_LIST.map((name) => (
            <ToggleButton key={name} size="small" value={name} selected={modifierSet.has(name)} onChange={() => modifierToggle(name)} sx={{ ...chip, px: '10px !important' }}>
              {(isMac ? MODIFIER_LABEL_MAC : MODIFIER_LABEL)[name]}
            </ToggleButton>
          ))}
        </Box>
      </Box>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, maxHeight: 300, overflowY: 'auto', overscrollBehaviorY: 'contain' }}>
        {groupList.map((group) => (
          <Box key={group.id}>
            <Typography variant="caption" color="text.secondary" component="div" sx={{ mb: 0.5 }}>{t(group.title)}</Typography>
            <Box role="radiogroup" aria-label={t(group.title)} sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
              {group.keyList.map((one) => (
                <ToggleButton key={one.code} size="small" value={one.code} role="radio" aria-checked={chosen?.code === one.code} selected={chosen?.code === one.code}
                  onChange={() => chosenSet(one)} sx={chip}>{labelOf(keyOf(one, new Set()))}</ToggleButton>
              ))}
            </Box>
          </Box>
        ))}
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, pt: 1, borderTop: 1, borderColor: 'divider' }}>
        <Typography variant="body2" aria-live="polite" sx={{ flex: 1, minWidth: 0, fontVariantNumeric: 'tabular-nums', color: result ? 'text.primary' : 'text.secondary' }}>
          {result ? labelOf(result) : whyNot}
        </Typography>
        <Button size="small" onClick={onCancel}>{t('Cancel')}</Button>
        <WhyDisabled why={whyNot}>
          <Button size="small" variant="contained" disabled={Boolean(whyNot)} onClick={() => onPick?.(result)}>{t('Use this key')}</Button>
        </WhyDisabled>
      </Box>
    </Box>
  );
}

const modifierText = (event) => [event.ctrlKey ? 'Ctrl' : '', event.shiftKey ? 'Shift' : '', event.altKey ? 'Alt' : '', event.metaKey ? 'Meta' : ''].filter(Boolean).join('+');

export function HotkeyField({ value = '', onChange, keyOfEvent, labelOf = (key) => key, message = '', isDisabled = false, disabledWhy = '', placeholder, width = 190, isPickable = true, isMac, 'aria-label': ariaLabel }) {
  const [isListening, isListeningSet] = useState(false);
  const [isPicking, isPickingSet] = useState(false);
  const [held, heldSet] = useState('');
  const root = useRef(null);
  const stop = () => { isListeningSet(false); heldSet(''); };
  const field = (
    <Box sx={{ display: 'inline-flex', flexDirection: 'column', width, maxWidth: '100%' }}>
      <Box ref={root} role="button" tabIndex={isDisabled ? -1 : 0} aria-label={ariaLabel} aria-disabled={isDisabled || undefined} aria-invalid={Boolean(message) || undefined}
        onClick={() => { if (!isDisabled) isListeningSet(true); }}
        onBlur={stop}
        onKeyDown={(event) => {
          if (isDisabled) return;
          if (!isListening) {
            if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); isListeningSet(true); }
            return;
          }
          event.preventDefault();
          event.stopPropagation();
          const isBare = !event.ctrlKey && !event.altKey && !event.metaKey && !event.shiftKey;
          if (isBare && event.key === 'Escape') { stop(); return; }
          if (isBare && (event.key === 'Backspace' || event.key === 'Delete')) { stop(); if (value) onChange?.(''); return; }
          const key = keyOfEvent?.(event.nativeEvent ?? event);
          if (!key) { heldSet(modifierText(event)); return; }
          stop();
          if (key !== value) onChange?.(key);
        }}
        onKeyUp={(event) => { if (isListening) heldSet(modifierText(event)); }}
        sx={{
          display: 'flex', alignItems: 'center', gap: 0.5, height: CONTROL_HEIGHT, px: 1, borderRadius: '6px', border: 1, cursor: isDisabled ? 'default' : 'pointer', fontSize: 13, outline: 'none',
          borderColor: message ? 'error.main' : isListening ? 'primary.main' : 'divider', boxShadow: isListening ? (theme) => `0 0 0 1px ${(theme.vars || theme).palette.primary.main}` : 'none',
          bgcolor: isListening ? 'action.hover' : 'transparent', color: isDisabled ? 'text.disabled' : 'text.primary',
          '&:hover': isDisabled ? {} : { borderColor: message ? 'error.main' : 'text.secondary' }, '&:focus-visible': { borderColor: 'primary.main' },
        }}>
        <Box component="span" sx={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums', color: isListening || !value ? 'text.secondary' : 'inherit' }}>
          {isListening ? (held ? `${held}+…` : t('Press a key…')) : value ? labelOf(value) : (placeholder ?? t('No key'))}
        </Box>
        {value && !isDisabled && !isListening ? (
          <ButtonBase disableRipple tabIndex={-1} aria-label={t('Clear')} title={t('Clear')} onMouseDown={(event) => event.preventDefault()} onClick={(event) => { event.stopPropagation(); onChange?.(''); }}
            sx={{ flex: 'none', width: 18, height: 18, borderRadius: '4px', color: 'text.secondary', '&:hover': { bgcolor: 'action.selected', color: 'text.primary' } }}>
            <CloseOutlined sx={{ fontSize: 13 }} />
          </ButtonBase>
        ) : null}
        {isPickable && keyOfEvent && !isDisabled && !isListening ? (
          <ButtonBase disableRipple aria-label={t('Choose the key with buttons')} title={t('Choose the key with buttons')} onMouseDown={(event) => event.preventDefault()}
            onClick={(event) => { event.stopPropagation(); isPickingSet(true); }}
            sx={{ flex: 'none', width: 22, height: 20, borderRadius: '4px', color: 'text.secondary', '&:hover': { bgcolor: 'action.selected', color: 'text.primary' } }}>
            <KeyboardOutlined sx={{ fontSize: 16 }} />
          </ButtonBase>
        ) : null}
      </Box>
      <Popover open={isPicking} anchorEl={root.current} onClose={() => isPickingSet(false)} anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }} transformOrigin={{ vertical: 'top', horizontal: 'left' }}>
        {isPicking ? (
          <HotkeyPick keyOfEvent={keyOfEvent} labelOf={labelOf} isMac={isMac ?? isMacHere()} onCancel={() => isPickingSet(false)}
            onPick={(key) => { isPickingSet(false); if (key && key !== value) onChange?.(key); }} />
        ) : null}
      </Popover>
      {message ? <Typography variant="caption" color="error" role="alert" sx={{ mt: '2px', lineHeight: 1.3 }}>{message}</Typography> : null}
    </Box>
  );
  return isDisabled && disabledWhy ? <WhyDisabled why={disabledWhy}>{field}</WhyDisabled> : field;
}
