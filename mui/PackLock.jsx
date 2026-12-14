// What a locked thing is to its lock: a file kept with the hash of everything it holds, checked when it is
// read (README.md#which-component). The checking is the caller's; this draws what it found:
//
//   PackLockLine    locked and intact: one quiet line with a lock, "Locked {time} · hash {first 12}", the whole
//                   hash under the pointer and copied by a click
//   PackLockAlert   locked and changed since: a red warning saying what changed, above everything else the
//                   caller shows of it. A warning, never a refusal: what is read of it is still shown
//   PackLock        whichever of the two holds (nothing when it is not locked), and beside it what the caller
//                   offers (action: a button, e.g. "Make an unlocked copy…")
//
// integrity: { isLocked, packHash } | { isLocked: true, isIntact, packHash, packHashLocked, lockTime, problemList }.
// problemOf(text): the words of a problem the checker said (the caller's own dictionary), else t
import { observer } from 'mobx-react-lite';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Tooltip from '@mui/material/Tooltip';
import LockOutlined from '@mui/icons-material/LockOutlined';
import { t } from './host.js';
import { textCopy } from './LogList.jsx';
import { timeShort } from './time-text.js';

export const hashShort = (hash) => String(hash ?? '').slice(0, 12);

export const PackLockLine = observer(function PackLockLine({ integrity, sx }) {
  if (!integrity?.isLocked || !integrity.isIntact) return null;
  return (
    <Tooltip title={t('The hash of the pack: {hash}. A click copies it.', { hash: integrity.packHash })} disableInteractive>
      <ButtonBase onClick={(event) => textCopy(integrity.packHash, event.currentTarget, t('The hash of the pack is copied.'))}
        sx={{ alignSelf: 'flex-start', display: 'inline-flex', alignItems: 'center', gap: 0.5, px: 0.5, mx: -0.5, borderRadius: 1, fontFamily: 'inherit', fontSize: 12.5,
          fontVariantNumeric: 'tabular-nums', color: 'text.secondary', textAlign: 'left', '&:hover': { color: 'text.primary' }, ...sx }}>
        <LockOutlined sx={{ fontSize: 15 }} />
        {t('Locked {time} · hash {hash}', { time: timeShort(integrity.lockTime), hash: hashShort(integrity.packHash) })}
      </ButtonBase>
    </Tooltip>
  );
});

export const PackLockAlert = observer(function PackLockAlert({ integrity, problemOf, action = null, sx }) {
  if (!integrity?.isLocked || integrity.isIntact) return null;
  const word = problemOf ?? ((text) => t(text));
  // the words between two problems are a word of the language too ('; ', '、')
  const problems = (integrity.problemList ?? []).map((one) => word(one)).join(t('{a}; {b}', { a: '', b: '' }));
  const time = integrity.lockTime ? timeShort(integrity.lockTime) : '';
  return (
    <Alert severity="error" action={action}
      sx={{ py: 0, alignItems: 'center', '& .MuiAlert-message': { minWidth: 0, maxHeight: 132, overflowY: 'auto', overscrollBehaviorY: 'contain', overflowWrap: 'anywhere', userSelect: 'text' }, ...sx }}>
      {time
        ? t('This pack was locked {time} and has been changed since: {problems}. What it holds is not what was locked.', { time, problems })
        : t('This pack was locked and has been changed since: {problems}. What it holds is not what was locked.', { problems })}
    </Alert>
  );
});

export const PackLock = observer(function PackLock({ integrity, problemOf, action = null, sx }) {
  if (!integrity?.isLocked) return null;
  if (!integrity.isIntact) return <PackLockAlert integrity={integrity} problemOf={problemOf} action={action} sx={sx} />;
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0, ...sx }}>
      <PackLockLine integrity={integrity} />
      {action}
    </Box>
  );
});
