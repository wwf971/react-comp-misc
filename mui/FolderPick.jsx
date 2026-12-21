// A folder chosen in a panel (where things are moved or copied to): found by its name, through a
// search the caller runs (an index of the machine's drives), or gone to through the folders, from the
// places a person starts from and from any folder found. Two ways in one place of one height:
//
//   searching     the words, the folders found (each its name and the folder it is in); while nothing
//                 is typed, the places (gone to lately, the usual folders, the drives) under headings
//   in a folder   its path, each step a click; up; the folders it holds; a new folder made in it (its
//                 name typed in its place), gone into at once; back to the search, its words and what
//                 it found kept
//
// A folder found or a place opens in the second, and **the folder gone into is the one chosen**
// (value), said at the foot. The search can be out of reach (the program that searches is not
// running): it says why, with what makes it reachable beside it, and the folders are still gone through.
//
//   <FolderPick value onChange searchRun listRun placeList? groupLabelOf? placeLabelOf? searchWhy?
//               searchAction? placeholder? sx? />
//     value            the folder chosen ('' while none: the search is shown)
//     onChange(path)   a folder gone into
//     searchRun(text)  → Promise<{ rowList: [{ path, name, folder }], total }>; refused, its message is shown
//     listRun(path)    → Promise<{ path, name, parent, folderList: [{ name, path }], fileCount }>
//     makeRun(parent, name) → Promise<{ path }>: a folder made (absent: none is made here); refused, its
//                      message is shown
//     placeList        [{ path, label?, group }]: shown while nothing is typed, a heading a group
//     groupLabelOf(group), placeLabelOf(place)   the caller's words of a group, of a place (else its path)
//     searchWhy        why the search cannot be used now ('' when it can)
//     searchAction     { label, act }: what makes the search usable, beside why
//
// Its own words (Back to the search, Up, …) go through the host's t.
import { useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ButtonBase from '@mui/material/ButtonBase';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import ArrowBackOutlined from '@mui/icons-material/ArrowBackOutlined';
import ArrowUpwardOutlined from '@mui/icons-material/ArrowUpwardOutlined';
import CreateNewFolderOutlined from '@mui/icons-material/CreateNewFolderOutlined';
import ChevronRightOutlined from '@mui/icons-material/ChevronRightOutlined';
import FolderOutlined from '@mui/icons-material/FolderOutlined';
import { t } from './host.js';
import { SearchField } from './index.jsx';
import { RenameField } from './RenameField.jsx';
import { pathStepList } from './folder-pick-data.js';
import { SIDEWAYS_SCROLL_SX } from './SidewaysScroll.jsx';

const FOLDER_COLOR = '#f0a30a';
const CUT = { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 };

// a row of a folder: its mark, its name, what is said beside it
function FolderRow({ name, detail, onGo, title }) {
	return (
		<ButtonBase onClick={onGo} title={title} sx={{ display: 'flex', width: '100%', justifyContent: 'flex-start', gap: 1, px: 1.25, height: 30, flex: 'none', borderRadius: 1, textAlign: 'left', '&:hover, &.Mui-focusVisible': { bgcolor: 'action.hover' } }}>
			<FolderOutlined sx={{ fontSize: 18, color: FOLDER_COLOR, flex: 'none' }} />
			<Box component="span" sx={{ ...CUT, fontSize: 13.5, flex: 'none', maxWidth: detail ? '45%' : '100%' }}>{name}</Box>
			{detail ? <Box component="span" sx={{ ...CUT, fontSize: 12.5, color: 'text.secondary' }}>{detail}</Box> : null}
			<ChevronRightOutlined sx={{ fontSize: 16, color: 'text.disabled', ml: 'auto', flex: 'none' }} />
		</ButtonBase>
	);
}

function Note({ children, tone }) {
	return <Typography variant="body2" sx={{ px: 1.25, py: 1, color: tone === 'error' ? 'error.main' : 'text.secondary' }}>{children}</Typography>;
}

export function FolderPick({ value, onChange, searchRun, listRun, makeRun, placeList = [], groupLabelOf = (group) => group, placeLabelOf, searchWhy = '', searchAction, placeholder, sx }) {
	const [mode, modeSet] = useState(value ? 'folder' : 'search');
	const [text, textSet] = useState('');
	const [found, foundSet] = useState({ rowList: [], total: 0, problem: '', isBusy: false });
	const [shown, shownSet] = useState(null);
	const [isListing, listingSet] = useState(false);
	// a new folder's name being typed, and what refused the last one
	const [isMaking, makingSet] = useState(false);
	const [makeProblem, makeProblemSet] = useState('');
	const searchAsk = useRef(0);
	const listAsk = useRef(0);
	const bodyRef = useRef(null);
	const pathRef = useRef(null);

	// the search, a moment after the words stop changing; an older answer never takes a newer one's place
	useEffect(() => {
		const ask = ++searchAsk.current;
		if (searchWhy || !text.trim()) {
			foundSet({ rowList: [], total: 0, problem: '', isBusy: false });
			return undefined;
		}
		foundSet((now) => ({ ...now, isBusy: true }));
		const timer = setTimeout(() => {
			Promise.resolve(searchRun(text.trim()))
				.then((answer) => { if (ask === searchAsk.current) foundSet({ rowList: answer?.rowList ?? [], total: answer?.total ?? 0, problem: '', isBusy: false }); })
				.catch((error) => { if (ask === searchAsk.current) foundSet({ rowList: [], total: 0, problem: error?.message ?? String(error), isBusy: false }); });
		}, 160);
		return () => clearTimeout(timer);
	}, [text, searchWhy]);

	// a folder gone into: read, then chosen; one that cannot be read says why and is not chosen
	const go = (path) => {
		const ask = ++listAsk.current;
		modeSet('folder');
		makingSet(false);
		makeProblemSet('');
		listingSet(true);
		Promise.resolve(listRun(path))
			.then((answer) => {
				if (ask !== listAsk.current) return;
				shownSet(answer);
				listingSet(false);
				bodyRef.current?.scrollTo?.({ top: 0 });
				onChange(answer.path);
			})
			.catch((error) => {
				if (ask !== listAsk.current) return;
				shownSet({ path, parent: null, folderList: [], problem: error?.message ?? String(error) });
				listingSet(false);
			});
	};
	// a new folder made where one is, under the name typed, and gone into
	const make = (name) => {
		makingSet(false);
		if (!name || !shown?.path) return;
		Promise.resolve(makeRun(shown.path, name)).then((answer) => go(answer.path)).catch((error) => makeProblemSet(error?.message ?? String(error)));
	};
	// opened at the folder chosen before
	useEffect(() => { if (value) go(value); }, []);

	const stepList = shown ? pathStepList(shown.path) : [];
	// a long path shows its end, the folder gone into; its beginning is scrolled to
	useEffect(() => { const element = pathRef.current; if (element) element.scrollLeft = element.scrollWidth; }, [shown?.path, mode]);
	const groupList = [...new Set(placeList.map((place) => place.group))];
	return (
		<Box sx={{ display: 'flex', flexDirection: 'column', flex: '1 1 auto', minHeight: 280, border: 1, borderColor: 'divider', borderRadius: 1.5, overflow: 'hidden', ...sx }}>
			<Box sx={{ flex: 'none', p: 1, borderBottom: 1, borderColor: 'divider', bgcolor: 'background.default' }}>
				{mode === 'search' ? (
					<>
						<SearchField value={text} onChange={textSet} placeholder={placeholder ?? t('A folder by its name')} autoFocus fullWidth
							onKeyDown={(event) => { if (event.key === 'Enter' && found.rowList[0]) go(found.rowList[0].path); }} />
						{searchWhy ? (
							<Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.75 }}>
								<Typography variant="body2" color="text.secondary" sx={{ flex: 1, minWidth: 0 }}>{searchWhy}</Typography>
								{searchAction ? <Button size="small" variant="outlined" onClick={searchAction.act} sx={{ flex: 'none', textTransform: 'none' }}>{searchAction.label}</Button> : null}
							</Box>
						) : null}
					</>
				) : (
					<Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, minWidth: 0 }}>
						<Button size="small" startIcon={<ArrowBackOutlined />} onClick={() => modeSet('search')} sx={{ flex: 'none', textTransform: 'none' }}>{t('Back to the search')}</Button>
						<Tooltip title={t('Up')} disableInteractive>
							<span><IconButton size="small" aria-label={t('Up')} disabled={!shown?.parent} onClick={() => go(shown.parent)}><ArrowUpwardOutlined sx={{ fontSize: 18 }} /></IconButton></span>
						</Tooltip>

						<Box ref={pathRef} role="navigation" aria-label={t('Path')} sx={{ display: 'flex', alignItems: 'center', minWidth: 0, flexWrap: 'nowrap', ...SIDEWAYS_SCROLL_SX }}>
							{stepList.map((step, index) => (
								<Box key={step.path} sx={{ display: 'flex', alignItems: 'center', flex: 'none', maxWidth: 220 }}>
									{index ? <ChevronRightOutlined sx={{ fontSize: 15, color: 'text.disabled', flex: 'none' }} /> : null}
									<ButtonBase onClick={() => go(step.path)} disabled={index === stepList.length - 1} title={step.path}
										sx={{ ...CUT, px: 0.5, py: 0.25, borderRadius: 0.75, fontSize: 13, fontWeight: index === stepList.length - 1 ? 600 : 400, display: 'block', '&:hover': { bgcolor: 'action.hover' } }}>{step.label}</ButtonBase>
								</Box>
							))}
						</Box>
						{makeRun ? (
							<Button size="small" startIcon={<CreateNewFolderOutlined />} disabled={!shown?.path || Boolean(shown?.problem) || isListing}
								onClick={() => { makeProblemSet(''); makingSet(true); bodyRef.current?.scrollTo?.({ top: 0 }); }} sx={{ flex: 'none', ml: 'auto', textTransform: 'none' }}>{t('New folder')}</Button>
						) : null}
					</Box>
				)}
			</Box>
			<Box ref={bodyRef} sx={{ flex: '1 1 0', minHeight: 0, overflowY: 'auto', p: 0.5 }}>
				{mode === 'search' ? (
					text.trim() && !searchWhy ? (
						<>
							{found.problem ? <Note tone="error">{found.problem}</Note> : null}
							{found.rowList.map((row) => <FolderRow key={row.path} name={row.name} detail={row.folder} title={row.path} onGo={() => go(row.path)} />)}
							{!found.problem && !found.isBusy && !found.rowList.length ? <Note>{t('No folder of that name.')}</Note> : null}
							{found.total > found.rowList.length ? <Note>{t('{shown} of {total} shown: more words find fewer.', { shown: found.rowList.length, total: found.total })}</Note> : null}
						</>
					) : (
						groupList.map((group) => (
							<Box key={group} sx={{ mb: 0.75 }}>
								<Typography component="h4" sx={{ px: 1.25, pt: 0.75, pb: 0.25, fontSize: 12, fontWeight: 600, color: 'text.secondary' }}>{groupLabelOf(group)}</Typography>
								{placeList.filter((place) => place.group === group).map((place) => {
									const label = placeLabelOf?.(place);
									return <FolderRow key={`${group}|${place.path}`} name={label || place.path} detail={label ? place.path : ''} title={place.path} onGo={() => go(place.path)} />;
								})}
							</Box>
						))
					)
				) : isListing && !shown ? <Note>{t('Reading…')}</Note>
					: shown?.problem ? <Note tone="error">{shown.problem}</Note>
						: (
							<>
								{makeProblem ? <Note tone="error">{makeProblem}</Note> : null}
								{isMaking ? (
									<Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 1.25, height: 30 }}>
										<FolderOutlined sx={{ fontSize: 18, color: FOLDER_COLOR, flex: 'none' }} />
										<RenameField name={t('New folder')} label={t('Name of the new folder')} onDone={make} />
									</Box>
								) : null}
								{(shown?.folderList ?? []).map((folder) => <FolderRow key={folder.path} name={folder.name} title={folder.path} onGo={() => go(folder.path)} />)}
								{shown && !shown.folderList?.length && !isMaking ? <Note>{t('No folder in it.')}</Note> : null}
							</>
						)}
			</Box>
			<Box sx={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 1, px: 1.25, py: 0.75, borderTop: 1, borderColor: 'divider', fontSize: 13, minWidth: 0 }}>
				<Box component="span" sx={{ color: 'text.secondary', flex: 'none' }}>{t('Folder chosen')}</Box>
				{value
					? <><FolderOutlined sx={{ fontSize: 16, color: FOLDER_COLOR, flex: 'none' }} /><Box component="span" title={value} sx={{ ...CUT, fontWeight: 600 }}>{value}</Box></>
					: <Box component="span" sx={{ color: 'text.disabled' }}>{t('None yet: go into a folder.')}</Box>}
			</Box>
		</Box>
	);
}
