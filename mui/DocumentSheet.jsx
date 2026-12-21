// A thing read as a document: general purpose. A sheet of paper on the page or in a dialog: a title, a line saying what it is (its version, where it
// came from), what it says first, then its sections, each numbered, as the chapters of a document; a
// part of a section numbered under it (2.3). Nothing on it is changed: a document is read
// (a thing written as a document, a version of it, what a run froze of it).
//
//   <DocumentSheet title mark meta lead stamp>
//     <DocumentSection number title lead action>
//       <DocumentPart number title sub tone badge>…</DocumentPart>
//     </DocumentSection>
//   </DocumentSheet>
//   mark    what stands before the title (a ResourceIcon); stamp: what stands at the top right of the
//           sheet, as a stamp on a page (Frozen, Version 3)
//   meta    the line under the title: what it is, said in a few words, each a part of an array
//   tone    a part's mark at its left edge: what it says of the part (warning, error, disabled)
//
// **Its sections and parts fold** when they are given an id (foldId, its own in the document): the arrow before a
// title, or the title itself, folds what is under it, the title and what is said of it (sub, badge) staying, and two
// buttons at the head of the sheet fold or open everything. The sheet keeps what is folded, or the caller does (fold,
// onFoldChange: document-fold-data.js), so it is as it was left when the document is shown again. foldedNote: a few
// words after the title of a folded section, saying what it holds (31 actions)
import { createContext, useContext, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import ChevronRightOutlined from '@mui/icons-material/ChevronRightOutlined';
import UnfoldLessOutlined from '@mui/icons-material/UnfoldLessOutlined';
import UnfoldMoreOutlined from '@mui/icons-material/UnfoldMoreOutlined';
import { FOLD_ALL, FOLD_NONE, foldIs, foldToggle } from './document-fold-data.js';
import { t } from './host.js';

const TONE_COLOR = { warning: 'warning.main', error: 'error.main', disabled: 'text.disabled', info: 'info.main' };

const FoldContext = createContext(null);

// whether what stands under a title is folded, and what folds it; null: it does not fold
function useFold(id) {
  const held = useContext(FoldContext);
  return held && id ? { isFolded: foldIs(held.fold, id), toggle: () => held.onFoldChange(foldToggle(held.fold, id)) } : null;
}

// a title that folds what is under it: its arrow in the margin, so the title stands where it does without one
function FoldTitle({ fold, left, children, sx }) {
  if (!fold) return <Box sx={sx}>{children}</Box>;
  return (
    <ButtonBase onClick={fold.toggle} aria-expanded={!fold.isFolded} disableRipple
      sx={[{ position: 'relative', textAlign: 'left', justifyContent: 'flex-start', font: 'inherit', color: 'inherit', borderRadius: 0.5, '&:hover .document-fold': { color: 'text.primary' }, '&.Mui-focusVisible': { boxShadow: (theme) => `0 0 0 2px ${theme.palette.primary.main}55` } }, sx]}>
      <ChevronRightOutlined className="document-fold" aria-hidden sx={{ position: 'absolute', left, top: '50%', mt: '-10px', fontSize: 20, color: 'text.disabled', transform: fold.isFolded ? 'none' : 'rotate(90deg)', transition: 'transform 0.12s' }} />
      {children}
    </ButtonBase>
  );
}

export function DocumentSheet({ title, mark, meta = [], lead, stamp, children, maxWidth = 1040, isFoldable = false, fold: foldGiven, onFoldChange }) {
  const [foldOwn, setFoldOwn] = useState(FOLD_NONE);
  const fold = foldGiven ?? foldOwn;
  const foldSet = onFoldChange ?? setFoldOwn;
  return (
    <FoldContext.Provider value={isFoldable ? { fold, onFoldChange: foldSet } : null}>
    <Box sx={{ py: 1, px: { xs: 0, sm: 1 } }}>
      <Box component="article" sx={{ position: 'relative', maxWidth, mx: 'auto', bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: '4px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.06), 0 6px 24px rgba(0,0,0,0.05)', px: { xs: 3, sm: 6 }, pt: 5, pb: 6 }}>
        {stamp && <Box sx={{ position: 'absolute', top: 20, right: 24 }}>{stamp}</Box>}
        <Box component="header" sx={{ pb: 2.5, mb: 1, borderBottom: '1px solid', borderColor: 'divider', pr: stamp ? 16 : 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
            {mark}
            <Typography component="h1" sx={{ fontSize: 26, fontWeight: 650, lineHeight: 1.3, overflowWrap: 'anywhere', minWidth: 0 }}>{title}</Typography>
          </Box>
          {meta.filter(Boolean).length > 0 && (
            <Box sx={{ mt: 1, display: 'flex', flexWrap: 'wrap', columnGap: 1, rowGap: 0.25, color: 'text.secondary', fontSize: 13, fontVariantNumeric: 'tabular-nums' }}>
              {meta.filter(Boolean).map((one, index) => (
                <Box key={index} component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}>
                  {index > 0 && <Box component="span" aria-hidden sx={{ color: 'text.disabled' }}>·</Box>}
                  {one}
                </Box>
              ))}
            </Box>
          )}
          {lead && <Typography sx={{ mt: 1.75, fontSize: 15, lineHeight: 1.65, maxWidth: 760 }}>{lead}</Typography>}
        </Box>
        {isFoldable && (
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5, mb: -3 }}>
            <Button size="small" variant="text" startIcon={<UnfoldMoreOutlined />} onClick={() => foldSet(FOLD_NONE)} sx={{ color: 'text.secondary', fontSize: 12.5 }}>{t('Open all')}</Button>
            <Button size="small" variant="text" startIcon={<UnfoldLessOutlined />} onClick={() => foldSet(FOLD_ALL)} sx={{ color: 'text.secondary', fontSize: 12.5 }}>{t('Fold all')}</Button>
          </Box>
        )}
        {children}
      </Box>
    </Box>
    </FoldContext.Provider>
  );
}

export function DocumentSection({ number, title, lead, action, foldId, foldedNote, children }) {
  const fold = useFold(foldId);
  return (
    <Box component="section" sx={{ mt: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1.5, mb: lead ? 0.5 : 1.5 }}>
        <Typography component="h2" sx={{ fontSize: 18, fontWeight: 650, flex: '0 1 auto', minWidth: 0 }}>
          <FoldTitle fold={fold} left={-26} sx={{ display: 'flex', alignItems: 'baseline', gap: 1.5, fontSize: 'inherit', fontWeight: 'inherit' }}>
            {number !== undefined && <Box component="span" sx={{ color: 'text.secondary', fontVariantNumeric: 'tabular-nums', minWidth: 22 }}>{number}</Box>}
            <Box component="span" sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>{title}</Box>
          </FoldTitle>
        </Typography>
        {fold?.isFolded && foldedNote && <Typography component="span" variant="body2" color="text.secondary">{foldedNote}</Typography>}
        <Box sx={{ flex: 1 }} />
        {action}
      </Box>
      {lead && !fold?.isFolded && <Typography variant="body2" color="text.secondary" sx={{ mb: 1.75, pl: number !== undefined ? 4.25 : 0, maxWidth: 760, lineHeight: 1.6 }}>{lead}</Typography>}
      {!fold?.isFolded && <Box sx={{ pl: number !== undefined ? 4.25 : 0 }}>{children}</Box>}
    </Box>
  );
}

export function DocumentPart({ number, title, sub, tone, badge, foldId, children }) {
  const fold = useFold(children ? foldId : undefined);
  return (
    <Box sx={{ position: 'relative', py: 1.75, borderTop: '1px solid', borderColor: 'divider', '&:first-of-type': { borderTop: 'none', pt: 0.5 } }}>
      {tone && <Box aria-hidden sx={{ position: 'absolute', left: -14, top: 16, bottom: 14, width: 3, borderRadius: 2, bgcolor: TONE_COLOR[tone] ?? tone }} />}
      <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1.25, flexWrap: 'wrap' }}>
        <Typography component="h3" sx={{ fontSize: 15, fontWeight: 600, overflowWrap: 'anywhere', minWidth: 0 }}>
          <FoldTitle fold={fold} left={-36} sx={{ display: 'flex', alignItems: 'baseline', gap: 1.25, fontSize: 'inherit', fontWeight: 'inherit' }}>
            {number !== undefined && <Box component="span" sx={{ fontSize: 14.5, color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}>{number}</Box>}
            <Box component="span" sx={{ minWidth: 0 }}>{title}</Box>
          </FoldTitle>
        </Typography>
        {badge}
      </Box>
      {sub && <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25, fontSize: 12.5 }}>{sub}</Typography>}
      {children && !fold?.isFolded && <Box sx={{ mt: 1.25 }}>{children}</Box>}
    </Box>
  );
}
