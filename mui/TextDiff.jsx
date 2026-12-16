// Two versions of a text compared, as git shows a change: the lines kept, taken out and put in, each
// numbered on the side it is of; and one value changed, its pieces (what changed inside a text whose words
// mostly stayed). What a person reads to see what changed between two versions of something. The comparison
// is the caller's (computed where the versions are: hunks of lines, pieces of a text); this draws it.
//
// **Two layouts, the caller's choice** (layout): side by side (split: the version before at the left, the
// one after at the right, each side numbered, a line taken out beside the line put in for it, row by row:
// splitRowList of text-diff-rows.js; a side with nothing for a row hatched) or in one column (unified, the
// default: what was taken out above what was put in, as git prints a change).
//
//   <TextDiff hunkList layout? beforeTitle? afterTitle? empty? />
//     hunkList   [{ fromStart, fromCount, toStart, toCount, lineList: [line] }]
//     line       { kind: same | removed | added, text, from? (its number before), to? (after), isSpacing?, pieceList? }
//     layout     'unified' (the default) | 'split'
//     beforeTitle, afterTitle   what the two versions are called, over their sides (split: 'The version
//                before', 'The version after' when not given; unified: a line over the lines when given)
//   <DiffColumns sectionList layout? beforeTitle? afterTitle? isMono? isNumbered? />   any two versions drawn
//                as TextDiff draws its lines, in either layout: what a caller compares otherwise (the keys of
//                two versions of a document, a value on each side), consistent with the lines
//     sectionList  [{ key?, head?: node (a line across both sides: where its rows are), rowList: [row] }]
//     row          { key?, before?: side, after?: side }: both sides of kind same is a row kept (one line
//                  in one column); a side missing is room with nothing (hatched beside the other side)
//     side         { kind: same | removed | added, body: node, number?, isSpacing?, said? (under the pointer) }
//   <DiffPieces pieceList kind? />     one text: [{ text, kind: same | removed | added, isSpacing? }]; kind: the side
//                                      it is of (removed: before, added: after), its changed pieces tinted so
//   <SpacingText text />               a text whose spaces are made visible
//
// **A difference of spacing alone** (a space more, a tab for spaces, an empty line more: isSpacing) is drawn
// apart, never as a change of what the text says: grey instead of red or green, its spaces made visible
// (· a space, → a tab, ↵ an empty line), and said under the pointer. Lines are code: monospace, wrapped
// where they are wider than their side (nothing scrolls sideways). The titles stay in sight while the
// lines under them scroll.
import { useMemo } from 'react';
import Box from '@mui/material/Box';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import { t } from './host.js';
import { splitRowList } from './text-diff-rows.js';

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

// ---------- two versions in columns, or in one

const NUMBER_SX = { width: 44, flex: 'none', textAlign: 'right', pr: 1, color: 'text.disabled', userSelect: 'none', fontVariantNumeric: 'tabular-nums' };
const HALF_SX = { flex: '1 1 0', minWidth: 0 };

// a line of one side: its numbers (one beside its side, two in one column: before and after), its mark, its words
function SideLine({ side, numberList, sx }) {
  const isSpacing = Boolean(side.isSpacing);
  const line = (
    <Box sx={(theme) => ({ display: 'flex', alignItems: 'flex-start', minHeight: 20, ...lineSx(theme, side.kind, isSpacing), ...sx })}>
      {numberList?.map((number, index) => <Box key={index} component="span" sx={NUMBER_SX}>{number ?? ''}</Box>)}
      <Box component="span" aria-hidden sx={{ width: 16, flex: 'none', textAlign: 'center', userSelect: 'none', color: isSpacing ? 'text.disabled' : undefined }}>{isSpacing && side.kind !== 'same' ? '·' : MARK[side.kind]}</Box>
      <Box component="span" sx={{ flex: 1, minWidth: 0, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', pr: 1 }}>{side.body}</Box>
    </Box>
  );
  return side.said ? <Tooltip title={side.said} placement="top-start" disableInteractive>{line}</Tooltip> : line;
}

// the room of a side a row has nothing on (a line taken out with nothing put in for it): faintly hatched
const emptySideSx = (theme) => ({
  ...HALF_SX, minHeight: 20,
  backgroundImage: `repeating-linear-gradient(135deg, transparent 0 5px, ${alpha(theme.palette.text.primary, theme.palette.mode === 'dark' ? 0.08 : 0.05)} 5px 6px)`,
});

const SideDivider = () => <Box aria-hidden sx={{ width: '1px', flex: 'none', bgcolor: 'divider' }} />;

function SplitRow({ row, isNumbered }) {
  const half = (side) => (side
    ? <SideLine side={side} numberList={isNumbered ? [side.number] : null} sx={HALF_SX} />
    : <Box aria-hidden sx={emptySideSx} />);
  return (
    <Box sx={{ display: 'flex', alignItems: 'stretch' }}>
      {half(row.before)}
      <SideDivider />
      {half(row.after)}
    </Box>
  );
}

function UnifiedRow({ row, isNumbered }) {
  const { before, after } = row;
  if (before && after && before.kind === 'same') return <SideLine side={before} numberList={isNumbered ? [before.number, after.number] : null} />;
  return (
    <>
      {before && <SideLine side={before} numberList={isNumbered ? [before.number, null] : null} />}
      {after && <SideLine side={after} numberList={isNumbered ? [null, after.number] : null} />}
    </>
  );
}

// what the two versions are called: over their sides, or in one line over one column; kept in sight
function TitleRow({ layout, beforeTitle, afterTitle }) {
  const title = (mark, tone, words) => (
    <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.75, minWidth: 0, px: 1, py: 0.5 }}>
      <Box component="span" aria-hidden sx={{ color: `${tone}.main`, fontWeight: 600 }}>{mark}</Box>
      <Box component="span" sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>{words}</Box>
    </Box>
  );
  return (
    <Box sx={(theme) => ({ position: 'sticky', top: 0, zIndex: 1, display: 'flex', alignItems: 'stretch', bgcolor: 'background.paper', borderBottom: 1, borderColor: 'divider', fontFamily: theme.typography.fontFamily, fontSize: 12.5, fontWeight: 500 })}>
      {layout === 'split' ? (
        <>
          <Box sx={HALF_SX}>{title('−', 'error', beforeTitle)}</Box>
          <SideDivider />
          <Box sx={HALF_SX}>{title('+', 'success', afterTitle)}</Box>
        </>
      ) : (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 1.5 }}>
          {title('−', 'error', beforeTitle)}
          {title('+', 'success', afterTitle)}
        </Box>
      )}
    </Box>
  );
}

export function DiffColumns({ sectionList, layout = 'split', beforeTitle, afterTitle, isMono = false, isNumbered = false }) {
  const isSplit = layout === 'split';
  const Row = isSplit ? SplitRow : UnifiedRow;
  const hasTitle = Boolean(beforeTitle || afterTitle);
  return (
    // clipped, never scrolled: the titles stick to whatever scrolls it
    <Box sx={{ fontSize: 12.5, lineHeight: '20px', border: 1, borderColor: 'divider', borderRadius: 1.5, overflow: 'clip', ...(isMono ? { fontFamily: MONO } : {}) }}>
      {hasTitle && <TitleRow layout={layout} beforeTitle={beforeTitle} afterTitle={afterTitle} />}
      {(sectionList ?? []).map((section, index) => (
        <Box key={section.key ?? index} sx={{ borderTop: index ? 1 : 0, borderColor: 'divider' }}>
          {section.head != null && <Box sx={{ px: 1, py: 0.25, bgcolor: 'action.selected', color: 'text.secondary', fontSize: 12 }}>{section.head}</Box>}
          {section.rowList.map((row, at) => <Row key={row.key ?? at} row={row} isNumbered={isNumbered} />)}
        </Box>
      ))}
    </Box>
  );
}

// ---------- the lines of a text

// a line as a side of a row: its number on that side, its words (its pieces tinted when it changed inside),
// spacing alone said
const sideOfLine = (line, which) => {
  const isSpacing = Boolean(line.isSpacing);
  const body = line.pieceList?.length
    ? <DiffPieces pieceList={line.pieceList} kind={line.kind} />
    : isSpacing && !line.text.trim() ? <Box component="span" sx={{ opacity: 0.7 }}>↵</Box> : line.text;
  return {
    kind: line.kind, number: which === 'before' ? line.from : line.to, body, isSpacing,
    said: isSpacing ? t(line.text.trim() ? 'Spacing alone: the same words' : 'An empty line') : '',
  };
};

// a line in one column is a row of its own (as git prints it); a line kept, both sides
const unifiedRowList = (lineList) => lineList.map((line) => (line.kind === 'removed' ? { before: line } : line.kind === 'added' ? { after: line } : { before: line, after: line }));

export function TextDiff({ hunkList, layout = 'unified', beforeTitle, afterTitle, empty = 'The two are the same.' }) {
  const isSplit = layout === 'split';
  // the rows of each hunk, the lines laid in them (split: paired, side by side)
  const rowListList = useMemo(() => (hunkList ?? []).map((hunk) => (isSplit ? splitRowList(hunk.lineList) : unifiedRowList(hunk.lineList))), [hunkList, isSplit]);
  if (!hunkList?.length) return <Typography variant="body2" color="text.secondary" sx={{ py: 1 }}>{t(empty)}</Typography>;
  const sectionList = hunkList.map((hunk, index) => ({
    key: index,
    // where the hunk stands in each text, as git heads it
    head: <Box component="span" sx={{ userSelect: 'none' }}>{`@@ −${hunk.fromStart},${hunk.fromCount} +${hunk.toStart},${hunk.toCount} @@`}</Box>,
    rowList: rowListList[index].map((row) => ({ before: row.before && sideOfLine(row.before, 'before'), after: row.after && sideOfLine(row.after, 'after') })),
  }));
  return (
    <DiffColumns sectionList={sectionList} layout={layout} isMono isNumbered
      beforeTitle={beforeTitle ?? (isSplit ? t('The version before') : undefined)} afterTitle={afterTitle ?? (isSplit ? t('The version after') : undefined)} />
  );
}
