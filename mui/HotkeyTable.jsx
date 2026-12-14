// The table of the shortcuts of an app (README.md#the-chrome-of-a-window): every command with its keys,
// a command found by its name or a key typed, or by a key pressed; each key set by pressing it or with
// buttons (HotkeyField), a key given to two commands said on both, where a command answers (in the
// window, or everywhere) chosen beside it when the caller has such a choice. General purpose: the
// commands, their words and the grammar of keys are the caller's; the table keeps no key of its own.
//
//   <HotkeyTable rowList onKeyChange keyOfEvent labelOf keyCanonical? keyCount? onScopeChange? scopeTitle?
//                messageOf? onReset? intro? footer? tableId? isMac? />
//
//   rowList        [{ id, group, label, nameList?, keyList: [key, …], scopeList?, scope?, scopeText? }]
//                  group, label: as shown; nameList: more names it is found by (in another language, its
//                  id); keyList: its keys in the caller's grammar; scopeList [{ value, label, title? }]:
//                  where it may answer, scope the one chosen; scopeText: what is said instead when the
//                  command has no choice
//   onKeyChange(id, index, key)   a key set ('' cleared)
//   keyOfEvent(event), labelOf(key)   the grammar (HotkeyField); keyCanonical(text): a text read as a key
//                  ('' when none), so "ctrl shift t" finds Ctrl+Shift+T
//   keyCount       how many keys a command may have (default 2): a second one only after a first
//   onScopeChange(id, value)      a scope chosen; scopeTitle: the title of its column (no column without)
//   messageOf(id, key)            what else is wrong with a key (the system refused it): under its field
//   onReset()      the link back to the default keys; intro: what is said above, before it; footer: under
//
// A key given to two commands says so under both fields ("Also the key of …"); the caller refuses to
// save while hotkeyHasClash(rowList) (hotkey-table.js).
import { useState } from 'react';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { HotkeyField } from './HotkeyField.jsx';
import { hotkeyRowIdListByKey, hotkeyRowMatches } from './hotkey-table.js';
import { t } from './host.js';
import { DataTable, SearchField, WhyDisabled } from './index.jsx';

export function HotkeyTable({
  rowList = [], onKeyChange, keyOfEvent, labelOf = (key) => key, keyCanonical, keyCount = 2, onScopeChange, scopeTitle,
  messageOf, onReset, intro, footer, tableId = 'hotkey-table', isMac,
}) {
  const [search, searchSet] = useState('');
  const [keyFind, keyFindSet] = useState('');
  const idListByKey = hotkeyRowIdListByKey(rowList);
  const labelById = Object.fromEntries(rowList.map((row) => [row.id, row.label]));
  const messageFor = (row, key) => {
    if (!key) return '';
    const other = [...new Set(idListByKey[key] ?? [])].filter((id) => id !== row.id);
    if (other.length) return t('Also the key of: {command}', { command: other.map((id) => labelById[id]).join(', ') });
    return messageOf?.(row.id, key) ?? '';
  };
  const shownList = rowList.filter((row) => {
    if (keyFind && !(row.keyList ?? []).includes(keyFind)) return false;
    return hotkeyRowMatches(search, {
      nameList: [row.label, row.group, ...(row.nameList ?? [])].filter(Boolean),
      keyList: (row.keyList ?? []).flatMap((key) => (key ? [key, labelOf(key)] : [])),
    }, keyCanonical);
  });
  const columnList = [
    { key: 'group', title: 'Group', render: (row) => row.group, widthSample: 'Capture00' },
    { key: 'label', title: 'Command', render: (row) => row.label },
    ...Array.from({ length: keyCount }, (_, index) => ({
      key: `key${index}`, title: index === 0 ? 'Key' : index === 1 ? 'Second key' : t('Key {number}', { number: index + 1 }), widthMin: 210,
      render: (row) => (
        <HotkeyField aria-label={`${row.label}: ${index === 0 ? t('Key') : index === 1 ? t('Second key') : t('Key {number}', { number: index + 1 })}`}
          value={row.keyList?.[index] ?? ''} keyOfEvent={keyOfEvent} labelOf={labelOf} width={190} isMac={isMac}
          isDisabled={index > 0 && !row.keyList?.[index - 1]} disabledWhy={t('Give it a first key before a second one.')}
          message={messageFor(row, row.keyList?.[index])} onChange={(key) => onKeyChange?.(row.id, index, key)} />
      ),
    })),
    ...(scopeTitle ? [{
      key: 'scope', title: scopeTitle, widthMin: 210, isNoWrap: true,
      render: (row) => {
        if (!row.scopeList?.length) return <Typography variant="body2" color="text.secondary">{row.scopeText ?? ''}</Typography>;
        const hasKey = Boolean(row.keyList?.[0]);
        const group = (
          <ToggleButtonGroup size="small" exclusive value={row.scope ?? row.scopeList[0].value} disabled={!hasKey} aria-label={`${row.label}: ${scopeTitle}`}
            onChange={(event, next) => { if (next) onScopeChange?.(row.id, next); }}>
            {row.scopeList.map((one) => (
              <ToggleButton key={one.value} value={one.value} title={one.title} sx={{ height: '26px !important', px: '8px !important', whiteSpace: 'nowrap' }}>{one.label}</ToggleButton>
            ))}
          </ToggleButtonGroup>
        );
        return hasKey ? group : <WhyDisabled why={t('It has no key yet.')}>{group}</WhyDisabled>;
      },
    }] : []),
  ];
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
      {intro || onReset ? (
        <Typography variant="body2" color="text.secondary">
          {t('Press a field, then the key; or choose it with the keyboard button in the field. Backspace clears a key.')}
          {intro ? ` ${intro}` : ''}
          {onReset ? <>{' '}<ButtonBase disableRipple onClick={onReset} sx={{ color: 'info.main', fontSize: 'inherit', verticalAlign: 'baseline' }}>{t('Back to the default keys')}</ButtonBase></> : null}
        </Typography>
      ) : null}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
        <SearchField value={search} onChange={searchSet} placeholder={t('Search by name or key (Ctrl+D)')} fullWidth={false} sx={{ width: 300 }} />
        <Typography variant="body2" color="text.secondary">{t('or by the key:')}</Typography>
        <HotkeyField aria-label={t('Find a command by its key')} value={keyFind} keyOfEvent={keyOfEvent} labelOf={labelOf} width={190} isMac={isMac} onChange={keyFindSet} />
        <Typography variant="body2" color="text.secondary" sx={{ ml: 'auto', fontVariantNumeric: 'tabular-nums' }}>{t('{count} of {total}', { count: shownList.length, total: rowList.length })}</Typography>
      </Box>
      {shownList.length
        ? <DataTable tableId={tableId} columnList={columnList} rowList={shownList} rowKey={(row) => row.id} />
        : <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>{keyFind ? t('No command has the key {key}.', { key: labelOf(keyFind) }) : t('No command matches.')}</Typography>}
      {footer ? <Typography variant="caption" color="text.secondary" sx={{ overflowWrap: 'anywhere' }}>{footer}</Typography> : null}
    </Box>
  );
}
