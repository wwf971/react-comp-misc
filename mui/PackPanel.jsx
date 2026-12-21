// The two panels an app hands on and takes in its things with, as a file (a pack: one file holding one thing or
// many), each of two panes (TreePick). General purpose, all Material UI: they know nothing of what a pack holds, nor
// how it is written or read; that is the app's, given as an adapter (pack).
//
//   <PackExport pack chosenList? name? onClose />
//       a pack written: on the left what there is, as a tree; on the right what goes into the pack, in the order
//       the person puts it, each under the name it is given for the pack; under them, the box locking it.
//       chosenList: what is in it to start with (the thing of the page that asked, the things of a list): ids of
//       the tree, or what pack.idOf makes one of; name: its name to start with (of one thing: that thing's)
//   <PackImport pack seen source holder? onClose />
//       a pack read, before anything of it is written: the pack said first (its name, when it was written, its lock,
//       or the red warning of a locked pack changed since); on the left what it holds, each said against what
//       is here (new, the same, here and different); on the right what is taken in, under the name it gets here.
//       Only what is chosen is written. seen: what pack.inspect answered (below); source: handed to pack.importPack
//   <PackImportNote result onClose />
//       what an import said on its way, once it is done: { count: { added, replaced, copied, same, skipped }, noteList,
//       integrity }
//
// pack, what an app says of its packs:
//   exportKey, importKey, copyKey?     the busy keys of what it does (store.busy of the host)
//   treeRead()                         a promise of what there is: the items of TreePick ({ id, parentId, name, isFolder?,
//                                      problem? (cannot be read: not chosen), errorCount? (said as not complete) })
//   treeOf(entryList)                  what a pack holds as items of TreePick ({ …, state, why?, canReplace? })
//   exportPack({ entryList: [{ id, name? }], name, description, fileName, isLocked, …option })
//   importPack(source, { pickList, nameBy, onConflict, holder, …option })
//   unlockedCopy(source, name)         an unlocked copy of a locked pack written
//   fileNameOf(text, fallback)         a text made a name of a file; fileFallback
//   exportLead, namePlaceholder        words (English, put in the language shown)
//   iconOf, badgeOf, nameOf, textOf    (item) of a row: its mark, its badge, its name, the words beside it (textOf
//                                      of the export; an import says its state)
//   idOf(one), goesWithOf(item), goesWithText, missingOf(itemById, chosenList)   what goes with a thing into a
//                                      pack, and what the things chosen name that is not: [{ id, name }]
//   optionList                         more boxes under the panes of an export: [{ key, label, title?, isTicked }]
//   isReplaceable, conflictList        whether what is here can be replaced by the pack's, and the words of the choice
//                                      ([{ value: copy | replace, label, description }]; one of its own without them)
//   noticeOf?({ itemList, isImport })  what is to be said of the things chosen: [{ severity, text }]
//   ImportOption?({ seen, itemList, onConflict, holder, option, onOption })   more asked by an import, under its panes (itemList:
//                                      the things chosen); what it sets is handed on to importPack
import { useEffect, useMemo, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import LockOpenOutlined from '@mui/icons-material/LockOpenOutlined';
import { ActionButton, ExportIcon, FormDialog, ImportIcon, timeShort } from './index.jsx';
import { t } from './host.js';
import { PackLock } from './PackLock.jsx';
import { ChoiceCards } from './StepDialog.jsx';
import { TreePick } from './TreePick.jsx';
import { chosenAdd } from './tree-pick-data.js';

const PICK_HEIGHT = 372;
// a line under the panes that is there in every state, so nothing under it moves
const NOTE_SX = { minHeight: 34 };
const noneOf = () => [];

export const PACK_STATE_LABEL = { new: 'New here', same: 'The same as here', differs: 'Here already, and different', continues: 'Here with fewer versions: the later ones are added',
  earlier: 'Here already, with later versions' };
const STATE_NOTE = { same: 'The same as here: there is nothing to take.', earlier: 'Here already, with later versions of it: there is nothing to take.' };
const CONFLICT_LIST = [
  { value: 'copy', label: 'Keep both', description: 'What the pack holds is taken in beside the one here.' },
  { value: 'replace', label: 'Take the pack\'s', description: 'What the pack holds takes the place of the one here.' },
];

function TickBox({ label, title, checked, onChange }) {
  return <FormControlLabel control={<Checkbox size="small" checked={checked} onChange={(event) => onChange(event.target.checked)} />} label={<Typography sx={{ fontSize: 13.5 }} title={title}>{label}</Typography>} />;
}

// ---------- a pack written

export function PackExport({ pack, chosenList: given = [], name: nameGiven = '', onClose }) {
  const [itemList, setItemList] = useState(null);
  const [error, setError] = useState('');
  const [chosenList, setChosenList] = useState([]);
  const [isNamedTaken, setIsNamedTaken] = useState(true);
  const [isLocked, setIsLocked] = useState(false);
  const [option, setOption] = useState(() => Object.fromEntries((pack.optionList ?? []).map((one) => [one.key, Boolean(one.isTicked)])));
  const [name, setName] = useState(nameGiven);
  const [description, setDescription] = useState('');
  const { goesWithOf = noneOf, missingOf = noneOf, nameOf = (item) => item.name } = pack;
  const itemById = useMemo(() => new Map((itemList ?? []).map((item) => [item.id, item])), [itemList]);
  // what there is, read once; what the panel was given is in the pack to start with, with what goes with it
  useEffect(() => {
    let isCurrent = true;
    pack.treeRead().then((list) => {
      if (!isCurrent) return;
      const by = new Map(list.map((item) => [item.id, item]));
      const idList = given.map((one) => (typeof one === 'string' ? one : pack.idOf(one))).filter((id) => by.has(id) && !by.get(id).problem);
      setItemList(list);
      setChosenList(chosenAdd([], idList, (id) => goesWithOf(by.get(id)).filter((other) => by.has(other) && !by.get(other).problem)));
      // a pack of one thing is named after it, until a name is typed
      if (!nameGiven && idList.length === 1) setName(by.get(idList[0]).name || '');
    }).catch((failed) => { if (isCurrent) setError(failed.message); });
    return () => { isCurrent = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const shownList = useMemo(() => (itemList ?? []).map((item) => ({ ...item, name: nameOf(item) })), [itemList]); // eslint-disable-line react-hooks/exhaustive-deps
  const missingList = useMemo(() => missingOf(itemById, chosenList), [itemById, chosenList]); // eslint-disable-line react-hooks/exhaustive-deps
  const chosenItemList = chosenList.map((one) => itemById.get(one.id)).filter(Boolean);
  const problemList = chosenItemList.filter((item) => item.errorCount);
  const fileName = `${pack.fileNameOf(name.trim(), pack.fileFallback)}.zip`;
  const why = error ? error : !itemList ? t('Reading…') : !chosenList.length ? t('Tick at least one thing on the left.') : '';
  return (
    <FormDialog title={t('Export a pack')} width="lg" actionLabel={chosenList.length ? t('Export {count}', { count: chosenList.length }) : t('Export')} actionIcon={<ExportIcon />}
      busyKey={pack.exportKey} isDisabled={Boolean(why)} actionWhy={why} onClose={onClose}
      onAction={() => pack.exportPack({ entryList: chosenList.map((one) => ({ id: one.id, ...(one.name ? { name: one.name } : {}) })), name: name.trim(), description, fileName, isLocked, ...option })}
      lead={t(pack.exportLead)}>
      <Stack direction="row" spacing={1.5}>
        <TextField label={t('Name of the pack')} value={name} onChange={(event) => setName(event.target.value)} placeholder={t(pack.namePlaceholder)} slotProps={{ inputLabel: { shrink: true } }}
          helperText={t('The file: {file}', { file: fileName })} sx={{ flex: '1 1 0', minWidth: 0 }} />
        <TextField label={t('What it is for (said in the pack)')} value={description} onChange={(event) => setDescription(event.target.value)} slotProps={{ inputLabel: { shrink: true } }} sx={{ flex: '1 1 0', minWidth: 0 }} />
      </Stack>
      {error && <Alert severity="error" sx={{ py: 0 }}>{error}</Alert>}
      <TreePick itemList={shownList} chosenList={chosenList} onChange={setChosenList} height={PICK_HEIGHT} titleSource="In this tool" titleChosen="In the pack" isRenamable
        emptySource={itemList ? 'Nothing is written yet.' : 'Reading…'} emptyChosen="Nothing is in the pack yet: tick things on the left."
        iconOf={pack.iconOf} badgeOf={pack.badgeOf} textOf={pack.textOf} goesWithOf={isNamedTaken && pack.goesWithOf ? goesWithOf : undefined}
        whyNotOf={(item) => (item.problem ? t('Its file is not read: put it right first.') : '')} />
      <Box sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 3 }}>
        {pack.goesWithOf && <TickBox label={t(pack.goesWithText)} checked={isNamedTaken} onChange={setIsNamedTaken} />}
        <TickBox label={t('Lock the pack: it is never changed again, only copied unlocked')} checked={isLocked} onChange={setIsLocked}
          title={t('The hash of every file is kept in the pack, and every tool reading it checks them: a locked pack is never changed again, and never unlocked; only an unlocked copy of it can be made.')} />
        {(pack.optionList ?? []).map((one) => <TickBox key={one.key} label={t(one.label)} title={one.title ? t(one.title) : undefined} checked={option[one.key]} onChange={(isTicked) => setOption({ ...option, [one.key]: isTicked })} />)}
      </Box>
      <Stack spacing={0.75} sx={NOTE_SX}>
        {missingList.length > 0 && (
          <Alert severity="warning" sx={{ py: 0, alignItems: 'center' }}
            action={<ActionButton size="small" onClick={() => setChosenList(chosenAdd(chosenList, missingList.map((one) => one.id)))}>Add them</ActionButton>}>
            {t('Named by what is in the pack, and not in it: {names}. Whoever takes the pack in is told so, and it goes on without them.', { names: missingList.map((one) => one.name).join(', ') })}
          </Alert>
        )}
        {problemList.length > 0 && <Alert severity="warning" sx={{ py: 0 }}>{t('Not complete yet, and written as they are: {names}', { names: problemList.map(nameOf).join(', ') })}</Alert>}
        {(pack.noticeOf?.({ itemList: chosenItemList, isImport: false }) ?? []).map((one) => <Alert key={one.text} severity={one.severity ?? 'info'} sx={{ py: 0 }}>{one.text}</Alert>)}
      </Stack>
    </FormDialog>
  );
}

// ---------- a pack read

// What is new, or here and different, is chosen to start with; what is the same is not, and cannot be. When something
// chosen is here already and differs, what becomes of the one here is asked where the app replaces anything (keep
// both chosen to start with); an app that never replaces takes it in beside
export function PackImport({ pack, seen, source, holder = '', onClose }) {
  const { nameOf = (item) => item.name } = pack;
  const itemList = useMemo(() => pack.treeOf(seen.entryList).map((item) => ({ ...item, name: nameOf(item) })), [seen]); // eslint-disable-line react-hooks/exhaustive-deps
  const itemById = useMemo(() => new Map(itemList.map((item) => [item.id, item])), [itemList]);
  const whyNotOf = (item) => (item.why ? t(item.why) : STATE_NOTE[item.state] ? t(STATE_NOTE[item.state]) : '');
  const [chosenList, setChosenList] = useState(() => itemList.filter((item) => !item.isFolder && !whyNotOf(item)).map((item) => ({ id: item.id })));
  const [onConflict, setOnConflict] = useState('copy');
  const [option, setOption] = useState({});
  const chosenItemList = chosenList.map((one) => itemById.get(one.id)).filter(Boolean);
  const differList = chosenItemList.filter((item) => item.state === 'differs');
  const keptBesideList = differList.filter((item) => !pack.isReplaceable || !item.canReplace);
  const replaceableList = pack.isReplaceable ? differList.filter((item) => item.canReplace) : [];
  const written = seen.manifest?.written ?? {};
  const missingName = [...new Set((seen.missingList ?? []).filter((one) => !one.isHere).map((one) => one.name))];
  const integrity = seen.integrity ?? { isLocked: false };
  const leafList = itemList.filter((item) => !item.isFolder);
  const why = !leafList.length ? t('The pack holds nothing this version reads.') : !chosenList.length ? t(leafList.every(whyNotOf) ? 'Everything in the pack is here already.' : 'Tick what to take in on the left.') : '';
  const copied = seen.manifest?.copiedFrom;
  const { ImportOption } = pack;
  return (
    <FormDialog title={t('Import a pack')} width="lg" actionLabel={chosenList.length ? t('Import {count}', { count: chosenList.length }) : t('Import')} actionIcon={<ImportIcon />}
      busyKey={pack.importKey} isDisabled={Boolean(why)} actionWhy={why} onClose={onClose}
      onAction={() => pack.importPack(source, { onConflict, holder, pickList: chosenList.map((one) => one.id), nameBy: Object.fromEntries(chosenList.filter((one) => one.name).map((one) => [one.id, one.name])), ...option })}
      lead={[seen.manifest?.name || seen.fileName, written.time ? t('written {time}', { time: timeShort(written.time) }) : '', seen.manifest?.description].filter(Boolean).join(' · ')}>
      {/* a locked pack: its lock, quietly, or the red warning of one changed since it was locked, before anything else */}
      <PackLock integrity={integrity}
        action={integrity.isLocked ? <ActionButton size="small" variant="text" icon={<LockOpenOutlined />} busyKey={pack.copyKey} onClick={() => pack.unlockedCopy(source, seen.manifest?.name)}>{t('Make an unlocked copy…')}</ActionButton> : null} />
      {copied && <Typography variant="body2" color="text.secondary">{t('An unlocked copy of the locked pack {name} (hash {hash}).', { name: copied.name || '', hash: String(copied.packHash ?? '').slice(0, 12) })}</Typography>}
      {seen.isResourceFile && <Typography variant="body2" color="text.secondary">{t('A resource file of a version before packs: read as a pack of one.')}</Typography>}
      <TreePick itemList={itemList} chosenList={chosenList} onChange={setChosenList} height={PICK_HEIGHT} titleSource="In the pack" titleChosen="Taken in" isRenamable
        emptySource="It holds nothing this version reads." emptyChosen="Nothing is taken in yet: tick things on the left."
        iconOf={pack.iconOf} whyNotOf={whyNotOf} textOf={(item) => (item.isFolder ? '' : t(PACK_STATE_LABEL[item.state] ?? ''))}
        chosenTextOf={(item) => (item.state === 'differs' ? t(pack.isReplaceable && onConflict === 'replace' && item.canReplace ? 'replaces the one here' : 'kept beside the one here') : t(PACK_STATE_LABEL[item.state] ?? ''))} />
      {ImportOption && <ImportOption seen={seen} itemList={chosenItemList} onConflict={onConflict} holder={holder} option={option} onOption={(patch) => setOption({ ...option, ...patch })} />}
      <Stack spacing={0.75} sx={NOTE_SX}>
        {(seen.refusedList ?? []).map((one) => <Alert key={one.file} severity="warning" sx={{ py: 0 }}>{t('{file} is not read: {why}', { file: one.file, why: one.why })}</Alert>)}
        {missingName.length > 0 && (
          <Alert severity="info" sx={{ py: 0 }}>{t('Named by what the pack holds, and neither in it nor here: {names}. What names them says so, and goes on.', { names: missingName.join(', ') })}</Alert>
        )}
        {(pack.noticeOf?.({ itemList: chosenItemList, isImport: true }) ?? []).map((one) => <Alert key={one.text} severity={one.severity ?? 'info'} sx={{ py: 0 }}>{one.text}</Alert>)}
        {(seen.noteList ?? []).map((note, index) => <Typography key={index} variant="caption" color="text.secondary" component="div">{t(note)}</Typography>)}
      </Stack>
      {differList.length > 0 && (
        <>
          {/* asked only when one of them can be replaced */}
          {replaceableList.length > 0 && <Typography variant="subtitle2">{t('Here already, and different: {names}. What becomes of the ones here?', { names: differList.map((item) => item.name).join(', ') })}</Typography>}
          {replaceableList.length > 0 && (
            <ChoiceCards label={t('A resource already here')} value={onConflict} onChange={setOnConflict} columnCount={2}
              optionList={(pack.conflictList ?? CONFLICT_LIST).map((one) => ({ value: one.value, label: t(one.label), description: t(one.description) }))} />
          )}
          <Typography variant="caption" color="text.secondary" component="div">
            {keptBesideList.length > 0 && `${t('A resource here is never replaced by a pack: {names} is taken in beside the one here, under an id of its own.', { names: keptBesideList.map((item) => item.name).join(', ') })} `}
            {t('To keep the one here alone, take the thing out of the right.')}
          </Typography>
        </>
      )}
    </FormDialog>
  );
}

// what an import said on its way (what was left out, what was kept beside), once it is done
export function PackImportNote({ result, onClose }) {
  const count = result.count ?? {};
  return (
    <FormDialog title={t('Imported, with notes')} width="md" onClose={onClose}
      lead={t('{added} added, {replaced} replaced, {copied} taken in beside, {same} left as they are', { added: count.added ?? 0, replaced: count.replaced ?? 0, copied: count.copied ?? 0, same: (count.same ?? 0) + (count.skipped ?? 0) })}>
      <PackLock integrity={result.integrity} />
      <Box sx={{ maxHeight: 360, overflowY: 'auto', overscrollBehaviorY: 'contain' }}>
        <Stack spacing={0.75}>{(result.noteList ?? []).map((note, index) => <Typography key={index} variant="body2" sx={{ overflowWrap: 'anywhere' }}>· {t(note)}</Typography>)}</Stack>
      </Box>
    </FormDialog>
  );
}
