// The two panels an app hands on and takes in its things with, as a file (a pack: one file holding one thing or
// many), each of two panes (TreePick). General purpose, all Material UI: they know nothing of what a pack holds, nor
// how it is written or read; that is the app's, given as an adapter (pack).
//
//   <PackExport pack chosenList? name? onClose />
//       a pack written: on the left what there is, as a tree; on the right what goes into the pack, in the order
//       the person puts it, each under the name it is given for the pack; under them, the box locking it.
//       chosenList: what is in it to start with (the thing of the page that asked, the things of a list): ids of
//       the tree, or what pack.idOf makes one of; name: its name to start with (of one thing: that thing's).
//       An app whose things are also written as files of their own, with no pack around them (pack.plain), has the
//       choice of the two at the top (Written as): chosen, each thing is a file under a name the person sees and
//       changes in the list under the panes, which stands where the name of the pack stood (there is no pack to
//       name), and the box locking a pack is greyed, saying why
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
//   plain?                             the things chosen written as files of their own instead of a pack, each under a file name
//                                      of its own (an app that writes none leaves it out: the panel then asks nothing and writes a
//                                      pack). { label, description (its words, and what it does, under the pointer), lead? (of the
//                                      panel while it is chosen), packLabel?, packDescription? (the same of the pack), why? (it
//                                      cannot be chosen here, a text: greyed, saying it), extension ('.yaml': what every name ends
//                                      with), fileNameOf(name, item) (the name a file gets at first, without its extension),
//                                      fileNameProblem?(fileName) ('' or why a name is refused, English), optionList? (boxes of
//                                      this way alone) }.
//                                      exportPack is then given isPlain: true and each entry its fileName ([{ id, name?, fileName }])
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
import InputAdornment from '@mui/material/InputAdornment';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import DescriptionOutlined from '@mui/icons-material/DescriptionOutlined';
import FolderZipOutlined from '@mui/icons-material/FolderZipOutlined';
import LockOpenOutlined from '@mui/icons-material/LockOpenOutlined';
import { ActionButton, ExportIcon, FormDialog, ImportIcon, WhyDisabled, timeShort } from './index.jsx';
import { t } from './host.js';
import { PackLock } from './PackLock.jsx';
import { PageModeSwitch } from './PageModeSwitch.jsx';
import { plainFileList } from './pack-plain-data.js';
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

// disabledWhy: the box cannot be ticked, and says why (under the pointer, and to a screen reader)
function TickBox({ label, title, checked, onChange, disabledWhy = '' }) {
  const box = <FormControlLabel disabled={Boolean(disabledWhy)} control={<Checkbox size="small" checked={checked} onChange={(event) => onChange(event.target.checked)} />} label={<Typography sx={{ fontSize: 13.5 }} title={disabledWhy ? undefined : title}>{label}</Typography>} />;
  return disabledWhy ? <WhyDisabled why={disabledWhy}>{box}</WhyDisabled> : box;
}

// ---------- the things chosen as files of their own (pack.plain)

const FORM_PACK = 'pack';
const FORM_PLAIN = 'plain';
// the list of the files stands under the panes, which give it its room: the two together are as tall as the panes
// and the name of the pack are when a pack is written, so what is under them stays where it was
const FILE_LIST_HEIGHT = 132;
const PICK_HEIGHT_PLAIN = 270;
// a row of the list is as tight as a row of the panes over it
const FILE_ROW_HEIGHT = 28;
const FILE_FIELD_SX = { '& .MuiInputBase-root': { fontSize: 13.5, mt: '1px' }, '& .MuiInputBase-input': { py: '3px', height: 20 }, '& .MuiFormHelperText-root': { mt: '1px', mb: '3px', lineHeight: 1.3 },
  '& .MuiInputAdornment-root .MuiTypography-root': { fontSize: 13.5 } };

// the files written, one a thing chosen: its name, and the name of its file in a field
function PlainFileList({ fileList, extension, itemById, iconOf, onName }) {
  const endOf = (text) => (extension && !text.trim().toLowerCase().endsWith(extension.toLowerCase()) ? <InputAdornment position="end">{extension}</InputAdornment> : undefined);
  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'baseline', columnGap: 1.25, mb: 0.5, minWidth: 0 }}>
        <Typography variant="subtitle2" sx={{ flex: 'none' }}>{t('The files')}</Typography>
        <Typography variant="caption" color="text.secondary" noWrap>{t('One a thing, written into the folder chosen when exporting. A name is changed here.')}</Typography>
      </Box>
      <Box sx={{ height: FILE_LIST_HEIGHT, overflowY: 'auto', overscrollBehaviorY: 'contain', border: 1, borderColor: 'divider', borderRadius: 1.5, bgcolor: 'background.default', px: 1.25, py: 0.5 }}>
        {!fileList.length && <Typography variant="body2" color="text.disabled" sx={{ py: 0.5 }}>{t('Nothing is chosen yet: tick things on the left.')}</Typography>}
        {fileList.map((one) => (
          <Box key={one.id} sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.2fr)', columnGap: 1.5, alignItems: 'start', minHeight: FILE_ROW_HEIGHT }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, minWidth: 0, height: FILE_ROW_HEIGHT }}>
              {iconOf && itemById.has(one.id) && <Box sx={{ flex: 'none', display: 'flex' }}>{iconOf(itemById.get(one.id), {})}</Box>}
              <Typography variant="body2" noWrap title={one.name}>{one.name}</Typography>
            </Box>
            <TextField size="small" variant="standard" value={one.text} error={Boolean(one.problem)} helperText={one.problem ? t(one.problem) : undefined} sx={FILE_FIELD_SX}
              onChange={(event) => onName(one.id, event.target.value)} slotProps={{ htmlInput: { 'aria-label': t('The file name of {name}', { name: one.name }), spellCheck: false }, input: { endAdornment: endOf(one.text) } }} />
          </Box>
        ))}
      </Box>
    </Box>
  );
}

// ---------- a pack written

export function PackExport({ pack, chosenList: given = [], name: nameGiven = '', onClose }) {
  const [itemList, setItemList] = useState(null);
  const [error, setError] = useState('');
  const [chosenList, setChosenList] = useState([]);
  const [isNamedTaken, setIsNamedTaken] = useState(true);
  const [isLocked, setIsLocked] = useState(false);
  const { plain } = pack;
  const optionStart = (list) => Object.fromEntries((list ?? []).map((one) => [one.key, Boolean(one.isTicked)]));
  const [option, setOption] = useState(() => optionStart(pack.optionList));
  const [plainOption, setPlainOption] = useState(() => optionStart(plain?.optionList));
  // written as a pack, or (an app that has it) as files of their own; the names typed for those files
  const [form, setForm] = useState(FORM_PACK);
  const [fileNameBy, setFileNameBy] = useState({});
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
  const isPlain = Boolean(plain) && form === FORM_PLAIN;
  const fileList = isPlain ? plainFileList(chosenList, itemById, plain, fileNameBy, nameOf) : [];
  const fileProblem = fileList.find((one) => one.problem);
  const fileName = `${pack.fileNameOf(name.trim(), pack.fileFallback)}.zip`;
  const why = error ? error : !itemList ? t('Reading…') : !chosenList.length ? t('Tick at least one thing on the left.')
    : fileProblem ? t('The file of {name}: {problem}', { name: fileProblem.name, problem: t(fileProblem.problem) }) : '';
  const entryList = chosenList.map((one) => ({ id: one.id, ...(one.name ? { name: one.name } : {}) }));
  return (
    <FormDialog title={t(plain ? 'Export' : 'Export a pack')} width="lg" actionLabel={chosenList.length ? t('Export {count}', { count: chosenList.length }) : t('Export')} actionIcon={<ExportIcon />}
      busyKey={pack.exportKey} isDisabled={Boolean(why)} actionWhy={why} onClose={onClose}
      onAction={() => (isPlain
        ? pack.exportPack({ entryList: entryList.map((one, index) => ({ ...one, fileName: fileList[index].fileName })), name: '', description: '', fileName: '', isLocked: false, isPlain: true, ...option, ...plainOption })
        : pack.exportPack({ entryList, name: name.trim(), description, fileName, isLocked, ...option }))}
      lead={t(isPlain && plain.lead ? plain.lead : pack.exportLead)}>
      {plain && (
        <Box sx={{ display: 'flex', alignItems: 'center', columnGap: 1.5 }}>
          <Typography variant="subtitle2">{t('Written as')}</Typography>
          <PageModeSwitch label="Written as" value={form} onChange={setForm} modeList={[
            { value: FORM_PACK, label: plain.packLabel ?? 'A pack', icon: FolderZipOutlined, tip: plain.packDescription ?? 'One zip file holding everything chosen. It can be locked.' },
            { value: FORM_PLAIN, label: plain.label ?? 'Files of their own', icon: DescriptionOutlined, tip: plain.description ?? 'Each thing chosen is a file of its own in a folder. No pack is written.', disabledWhy: plain.why || undefined },
          ]} />
        </Box>
      )}
      {!isPlain && (
        <Stack direction="row" spacing={1.5}>
          <TextField label={t('Name of the pack')} value={name} onChange={(event) => setName(event.target.value)} placeholder={t(pack.namePlaceholder)} slotProps={{ inputLabel: { shrink: true } }}
            helperText={t('The file: {file}', { file: fileName })} sx={{ flex: '1 1 0', minWidth: 0 }} />
          <TextField label={t('What it is for (said in the pack)')} value={description} onChange={(event) => setDescription(event.target.value)} slotProps={{ inputLabel: { shrink: true } }} sx={{ flex: '1 1 0', minWidth: 0 }} />
        </Stack>
      )}
      {error && <Alert severity="error" sx={{ py: 0 }}>{error}</Alert>}
      <TreePick itemList={shownList} chosenList={chosenList} onChange={setChosenList} height={isPlain ? PICK_HEIGHT_PLAIN : PICK_HEIGHT} titleSource="In this tool" titleChosen={isPlain ? 'Written as files' : 'In the pack'} isRenamable
        emptySource={itemList ? 'Nothing is written yet.' : 'Reading…'} emptyChosen={isPlain ? 'Nothing is chosen yet: tick things on the left.' : 'Nothing is in the pack yet: tick things on the left.'}
        iconOf={pack.iconOf} badgeOf={pack.badgeOf} textOf={pack.textOf} goesWithOf={isNamedTaken && pack.goesWithOf ? goesWithOf : undefined}
        whyNotOf={(item) => (item.problem ? t('Its file is not read: put it right first.') : '')} />
      {isPlain && <PlainFileList fileList={fileList} extension={plain.extension ?? ''} itemById={itemById} iconOf={pack.iconOf} onName={(id, text) => setFileNameBy({ ...fileNameBy, [id]: text })} />}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 3 }}>
        {pack.goesWithOf && <TickBox label={t(pack.goesWithText)} checked={isNamedTaken} onChange={setIsNamedTaken} />}
        <TickBox label={t('Lock the pack: it is never changed again, only copied unlocked')} checked={isLocked && !isPlain} onChange={setIsLocked}
          disabledWhy={isPlain ? t('A lock is of a pack (the hash of every file kept in it): files of their own are not locked.') : ''}
          title={t('The hash of every file is kept in the pack, and every tool reading it checks them: a locked pack is never changed again, and never unlocked; only an unlocked copy of it can be made.')} />
        {(pack.optionList ?? []).map((one) => <TickBox key={one.key} label={t(one.label)} title={one.title ? t(one.title) : undefined} checked={option[one.key]} onChange={(isTicked) => setOption({ ...option, [one.key]: isTicked })} />)}
        {isPlain && (plain.optionList ?? []).map((one) => <TickBox key={one.key} label={t(one.label)} title={one.title ? t(one.title) : undefined} checked={plainOption[one.key]} onChange={(isTicked) => setPlainOption({ ...plainOption, [one.key]: isTicked })} />)}
      </Box>
      <Stack spacing={0.75} sx={NOTE_SX}>
        {missingList.length > 0 && (
          <Alert severity="warning" sx={{ py: 0, alignItems: 'center' }}
            action={<ActionButton size="small" onClick={() => setChosenList(chosenAdd(chosenList, missingList.map((one) => one.id)))}>Add them</ActionButton>}>
            {isPlain ? t('Named by what is written, and not written with it: {names}. Whoever takes the files in is told so, and it goes on without them.', { names: missingList.map((one) => one.name).join(', ') })
              : t('Named by what is in the pack, and not in it: {names}. Whoever takes the pack in is told so, and it goes on without them.', { names: missingList.map((one) => one.name).join(', ') })}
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
      {seen.isResourceFile && <Typography variant="body2" color="text.secondary">{t('A file of one thing alone, not a pack: read as a pack of one.')}</Typography>}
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
