// Things chosen out of a tree into a list of one's own: on the left what there is, as a tree of folders
// folded and opened; on the right what was chosen, in the order the person puts it, each under the name it is
// given there. General purpose, all Material UI: it knows nothing of what its things are. What is prepared
// to be written somewhere (an export), what is taken of something read (an import), any choice of many
// among many that keeps an order.
//
//   <TreePick itemList chosenList onChange
//             height? titleSource? titleChosen? emptySource? emptyChosen? searchPlaceholder?
//             iconOf? textOf? badgeOf? whyNotOf? goesWithOf? onLook?
//             isRenamable? chosenTextOf? chosenBadgeOf? foldedIdListStart? />
//
//   itemList      [{ id, parentId, name, isFolder? }]: the tree (TreeView's own form). What is no folder is
//                 chosen; a folder ticks and unticks everything under it
//   chosenList    [{ id, name? }]: what was chosen, in its order; name: what it is called there (its own
//                 name without one). Kept by the caller, so it starts with whatever the caller puts in it
//   onChange(nextChosenList)
//   whyNotOf(item)    why a thing cannot be chosen ('' when it can): its box greyed, the reason under the pointer
//   goesWithOf(item)  the ids of what is chosen with it (what it names): added right after it, and taken
//                 out one by one like anything else
//   onLook(item)  given: a button (ⓘ) on every row that is no folder, on both sides, showing what the thing is (the
//                 caller's: a dialog over this one), so it is read before it is chosen and after; nothing is ticked by it
//   isRenamable   a thing chosen is given another name in its place (its pencil, F2, its menu): the name it
//                 has in the tree stays said beside it
//   iconOf, textOf, badgeOf   as TreeView's, for both sides; chosenTextOf, chosenBadgeOf(item, chosen): the
//                 words at the end of a chosen row, the mark after its name
//
// Both panes keep one height (height) and scroll inside; the tree is searched by its button; a chosen row
// is dragged to another place, renamed, and taken out by its cross. **One taken out and chosen again goes back to
// the place and the name it had**, so a tick undone changes nothing; taking everything out starts anew.
import { useMemo, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import CloseOutlined from '@mui/icons-material/CloseOutlined';
import EditOutlined from '@mui/icons-material/EditOutlined';
import InfoOutlined from '@mui/icons-material/InfoOutlined';
import { t } from './host.js';
import { TreeView } from './TreeView.jsx';
import { chosenAdd, chosenMove, chosenPlaceKeep, chosenRemove, chosenRename, leafListUnder, tickOfFolder } from './tree-pick-data.js';

const PANE_SX = { flex: '1 1 0', minWidth: 0, display: 'flex', flexDirection: 'column', border: 1, borderColor: 'divider', borderRadius: 1.5, bgcolor: 'background.default', overflow: 'hidden' };
const SCROLL_SX = { flex: 1, minHeight: 0, overflowY: 'auto', overscrollBehaviorY: 'contain', p: 0.5 };
const ROW_BUTTON_SX = { p: 0.25, color: 'text.secondary' };

export function TreePick({ itemList, chosenList, onChange, height = 380, titleSource = 'What there is', titleChosen = 'Chosen', emptySource = 'Nothing to choose from.',
  emptyChosen = 'Nothing is chosen yet: tick things on the left.', searchPlaceholder = 'Find by name', iconOf, textOf, badgeOf, whyNotOf, goesWithOf, onLook, isRenamable = false, chosenTextOf, chosenBadgeOf,
  foldedIdListStart = [] }) {
  const [foldedIdList, setFoldedIdList] = useState(foldedIdListStart);
  const [renameAskId, setRenameAskId] = useState(null);
  const itemById = useMemo(() => new Map(itemList.map((item) => [item.id, item])), [itemList]);
  const chosenSet = useMemo(() => new Set(chosenList.map((one) => one.id)), [chosenList]);
  const canChoose = (item) => !item.isFolder && !(whyNotOf?.(item) ?? '');
  const goesWith = (id) => { const item = itemById.get(id); return item ? (goesWithOf?.(item) ?? []).filter((other) => itemById.has(other) && canChoose(itemById.get(other))) : []; };
  // where things taken out stood: [{ id, name? }], what is chosen among them
  const placeRef = useRef([]);
  const takeOut = (idList) => {
    placeRef.current = chosenPlaceKeep(placeRef.current, chosenList);
    onChange(chosenRemove(chosenList, idList));
  };
  const tick = (item, isTicked) => {
    const idList = item.isFolder ? leafListUnder(itemList, item.id).filter((one) => (isTicked ? canChoose(one) : true)).map((one) => one.id) : [item.id];
    if (!isTicked) { takeOut(idList); return; }
    placeRef.current = chosenPlaceKeep(placeRef.current, chosenList);
    // nothing left, and one thing ticked after another: a new order is being made, not the one before
    if (!chosenList.length && !item.isFolder) placeRef.current = placeRef.current.filter((one) => one.id === item.id);
    onChange(chosenAdd(chosenList, idList, goesWith, placeRef.current));
  };
  const tickOf = (item) => {
    if (item.isFolder) return tickOfFolder(itemList, item.id, chosenSet, canChoose);
    const why = whyNotOf?.(item) ?? '';
    return why && !chosenSet.has(item.id) ? { isTicked: false, why } : chosenSet.has(item.id);
  };
  // what was chosen as rows of a flat tree: a thing gone from the tree since is still listed, to be taken out
  const chosenItemList = useMemo(() => chosenList.map((one) => ({ ...(itemById.get(one.id) ?? { id: one.id, name: one.id }), parentId: null, isFolder: false,
    name: one.name || itemById.get(one.id)?.name || one.id, nameOwn: itemById.get(one.id)?.name ?? '', chosen: one })), [chosenList, itemById]);
  const sourceOf = (row) => itemById.get(row.id) ?? row;
  // what a thing is, shown by the caller: a row of either side, but one gone from the tree since
  const lookButton = (row) => (onLook && !row.isFolder && itemById.has(row.id) ? (
    <Tooltip title={t('See what it is')} disableInteractive>
      <IconButton size="small" tabIndex={-1} aria-label={t('See what {name} is', { name: row.name })} onClick={(event) => { event.stopPropagation(); onLook(itemById.get(row.id)); }} sx={ROW_BUTTON_SX}><InfoOutlined sx={{ fontSize: 15 }} /></IconButton>
    </Tooltip>
  ) : null);
  return (
    <Box sx={{ display: 'flex', gap: 1.5, height, minHeight: 0 }}>
      <Box sx={PANE_SX}>
        <Box sx={SCROLL_SX}>
          <TreeView itemList={itemList} selectedId={null} foldedIdList={foldedIdList} onFoldedChange={setFoldedIdList} title={t(titleSource)} isHeadSticky isSearchable searchPlaceholder={searchPlaceholder} empty={emptySource}
            label={titleSource} iconOf={iconOf} textOf={textOf} badgeOf={badgeOf} tickOf={tickOf} onTick={tick} isDimmedOf={(item) => !item.isFolder && !canChoose(item) && !chosenSet.has(item.id)}
            titleOf={(item) => (item.isFolder ? undefined : whyNotOf?.(item) || undefined)} actionOf={onLook ? lookButton : undefined}
            onOpen={(item) => { if (canChoose(item) || chosenSet.has(item.id)) tick(item, !chosenSet.has(item.id)); }} />
        </Box>
      </Box>
      <Box sx={PANE_SX}>
        <Box sx={SCROLL_SX}>
          <TreeView itemList={chosenItemList} selectedId={null} foldedIdList={[]} onFoldedChange={() => {}} label={titleChosen} empty={emptyChosen} isHeadSticky
            title={`${t(titleChosen)} · ${chosenList.length}`}
            action={chosenList.length > 0 && (
              <Tooltip title={t('Take everything out')} disableInteractive>
                <IconButton size="small" aria-label={t('Take everything out')} onClick={() => { placeRef.current = []; onChange([]); }} sx={{ p: 0.375, color: 'text.secondary' }}><CloseOutlined sx={{ fontSize: 16 }} /></IconButton>
              </Tooltip>
            )}
            iconOf={iconOf ? (row, state) => iconOf(sourceOf(row), state) : undefined}
            badgeOf={(row) => chosenBadgeOf?.(sourceOf(row), row.chosen) ?? badgeOf?.(sourceOf(row)) ?? null}
            // under another name there: the name it has in the tree stays said
            noteOf={(row) => (row.chosen.name && row.nameOwn && row.chosen.name !== row.nameOwn ? t('was {name}', { name: row.nameOwn }) : '')}
            textOf={(row) => chosenTextOf?.(sourceOf(row), row.chosen) ?? textOf?.(sourceOf(row)) ?? ''}
            onMove={(row, place) => onChange(chosenMove(chosenList, row.id, place))}
            onRename={isRenamable ? (row, name) => onChange(chosenRename(chosenList, row.id, name, row.nameOwn)) : undefined} renameAskId={renameAskId} onRenameEnd={() => setRenameAskId(null)}
            actionOf={(row) => (
              <>
                {lookButton(row)}
                {isRenamable && (
                  <Tooltip title={t('Name it for here')} disableInteractive>
                    <IconButton size="small" tabIndex={-1} aria-label={t('Name {name} for here', { name: row.name })} onClick={() => setRenameAskId(row.id)} sx={ROW_BUTTON_SX}><EditOutlined sx={{ fontSize: 14 }} /></IconButton>
                  </Tooltip>
                )}
                <Tooltip title={t('Take it out')} disableInteractive>
                  <IconButton size="small" tabIndex={-1} aria-label={t('Take {name} out', { name: row.name })} onClick={() => takeOut([row.id])} sx={ROW_BUTTON_SX}><CloseOutlined sx={{ fontSize: 15 }} /></IconButton>
                </Tooltip>
              </>
            )} />
          {chosenList.length > 1 && <Typography variant="caption" color="text.disabled" component="div" sx={{ px: 1, pt: 0.75 }}>{t('Drag a row to put it in another place.')}</Typography>}
        </Box>
      </Box>
    </Box>
  );
}
