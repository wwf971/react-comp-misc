// Two versions of a text compared, as git shows a change: the lines kept, taken out and put in, each
// numbered on the side it is of; and one value changed, its pieces (what changed inside a text whose words
// mostly stayed). What a person reads to see what changed between two versions of something. The comparison
// is the caller's (computed where the versions are: hunks of lines, pieces of a text); this draws it.
//
//   <TextDiff hunkList empty? />
//     hunkList   [{ fromStart, fromCount, toStart, toCount, lineList: [line] }]
//     line       { kind: same | removed | added, text, from? (its number before), to? (after), isSpacing?, pieceList? }
//   <DiffPieces pieceList kind? />     one text: [{ text, kind: same | removed | added, isSpacing? }]; kind: the side
//                                      it is of (removed: before, added: after), its changed pieces tinted so
//   <SpacingText text />               a text whose spaces are made visible
//
// **A difference of spacing alone** (a space more, a tab for spaces, an empty line more: isSpacing) is drawn
// apart, never as a change of what the text says: grey instead of red or green, its spaces made visible
// (· a space, → a tab, ↵ an empty line), and said under the pointer. Lines are code: monospace, wrapped
// where they are wider than the box (nothing scrolls sideways).
import Box from '@mui/material/Box';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import { t } from './host.js';

const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace';
const MARK = { same: ' ', removed: '−', added: '+' };

// the tint of a line or a piece: red taken out, green put in, grey spacing alone
const toneOf = (kind, isSpacing) => (isSpacing ? 'grey' : kind === 'added' ? 'success' : kind === 'removed' ? 'error' : '');

const lineSx = (theme, kind, isSpacing) => {
  const tone = toneOf(kind, isSpacing);
  if (!tone) return {};
  if (tone === 'grey') return { bgcolor: theme.palette.action.hover, color: theme.palette.text.secondary };
  return { bgcolor: alpha(theme.palette[tone].main, theme.palette.mode === 'dark' ? 0.16 : 0.09) };
};

const pieceSx = (theme, kind, isSpacing) => {
  const tone = toneOf(kind, isSpacing);
  if (!tone) return {};
  if (tone === 'grey') return { bgcolor: alpha(theme.palette.text.primary, 0.14), borderRadius: '2px', outline: `1px dashed ${alpha(theme.palette.text.primary, 0.35)}` };
  return { bgcolor: alpha(theme.palette[tone].main, theme.palette.mode === 'dark' ? 0.38 : 0.24), borderRadius: '2px' };
};

// a text with its spaces made visible: a space ·, a tab →, a line break ↵ (then the break)
export function SpacingText({ text }) {
  const part = String(text ?? '').split(/(\n)/);
  return (
    <>
      {part.map((one, index) => (one === '\n'
        ? <span key={index}><Box component="span" sx={{ opacity: 0.7 }}>↵</Box>{'\n'}</span>
        : <span key={index}>{one.replace(/ /g, '·').replace(/\t/g, '→')}</span>))}
    </>
  );
}

// one text, its pieces: the changed ones tinted (as the side they are of), a piece of spacing alone in grey
// with its spaces visible
export function DiffPieces({ pieceList, kind = 'added', isMono = false }) {
  return (
    <Box component="span" sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', ...(isMono ? { fontFamily: MONO } : {}) }}>
      {(pieceList ?? []).map((one, index) => {
        if (one.kind === 'same') return <span key={index}>{one.text}</span>;
        const isSpacing = Boolean(one.isSpacing) || !String(one.text).trim();
        return (
          <Box key={index} component="span" sx={(theme) => pieceSx(theme, one.kind === 'same' ? '' : kind, isSpacing)}>
            {isSpacing ? <SpacingText text={one.text} /> : one.text}
          </Box>
        );
      })}
    </Box>
  );
}

const NUMBER_SX = { width: 44, flex: 'none', textAlign: 'right', pr: 1, color: 'text.disabled', userSelect: 'none', fontVariantNumeric: 'tabular-nums' };

function DiffLine({ line }) {
  const isSpacing = Boolean(line.isSpacing);
  const said = isSpacing ? t(line.text.trim() ? 'Spacing alone: the same words' : 'An empty line') : '';
  const body = line.pieceList?.length
    ? <DiffPieces pieceList={line.pieceList} kind={line.kind} />
    : isSpacing && !line.text.trim() ? <Box component="span" sx={{ opacity: 0.7 }}>↵</Box> : line.text;
  const row = (
    <Box sx={(theme) => ({ display: 'flex', alignItems: 'flex-start', minHeight: 20, ...lineSx(theme, line.kind, isSpacing) })}>
      <Box component="span" sx={NUMBER_SX}>{line.from ?? ''}</Box>
      <Box component="span" sx={NUMBER_SX}>{line.to ?? ''}</Box>
      <Box component="span" aria-hidden sx={{ width: 16, flex: 'none', textAlign: 'center', userSelect: 'none', color: isSpacing ? 'text.disabled' : undefined }}>{isSpacing && line.kind !== 'same' ? '·' : MARK[line.kind]}</Box>
      <Box component="span" sx={{ flex: 1, minWidth: 0, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', pr: 1 }}>{body}</Box>
    </Box>
  );
  return said ? <Tooltip title={said} placement="top-start" disableInteractive>{row}</Tooltip> : row;
}

export function TextDiff({ hunkList, empty = 'The two are the same.' }) {
  if (!hunkList?.length) return <Typography variant="body2" color="text.secondary" sx={{ py: 1 }}>{t(empty)}</Typography>;
  return (
    <Box sx={{ fontFamily: MONO, fontSize: 12.5, lineHeight: '20px', border: 1, borderColor: 'divider', borderRadius: 1.5, overflow: 'hidden' }}>
      {hunkList.map((hunk, index) => (
        <Box key={index} sx={{ borderTop: index ? 1 : 0, borderColor: 'divider' }}>
          {/* where the hunk stands in each text, as git heads it */}
          <Box sx={{ px: 1, py: 0.25, bgcolor: 'action.selected', color: 'text.secondary', fontSize: 12, userSelect: 'none' }}>
            {`@@ −${hunk.fromStart},${hunk.fromCount} +${hunk.toStart},${hunk.toCount} @@`}
          </Box>
          {hunk.lineList.map((line, at) => <DiffLine key={at} line={line} />)}
        </Box>
      ))}
    </Box>
  );
}
