// Files of the same name where things are put (a folder they are moved or copied into): each pair side
// by side, what comes and what is there now (a picture of each when it is one, its size, when it was
// changed, a line of the caller's), and what is done with it, chosen for each pair or for all at once:
//
//   replace   what is there makes room for what comes
//   both      what comes is put beside it under another name (the pair's bothName, said under it)
//   skip      what comes is not put there
//
//   <FileClashList pairList value onChange choiceTitleOf? />
//     pairList          [{ id, coming: { name, size?, timeMs?, detail?, preview? }, there: { … }, bothName? }]
//                       preview: an address of a picture, drawn small; else the mark of a file
//     value             { [id]: 'replace' | 'both' | 'skip' }
//     onChange(next)    the whole of it, a pair or all of them chosen
//     choiceTitleOf(choice)   what a choice does, in the caller's words (replace: into the Recycle Bin)
//
// Its own words (Replace, Keep both, Skip, For all, …) go through the host's t.
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import EastOutlined from '@mui/icons-material/EastOutlined';
import InsertDriveFileOutlined from '@mui/icons-material/InsertDriveFileOutlined';
import { t } from './host.js';
import { sizeText } from './index.jsx';
import { timeOfMs } from './time-text.js';

export const FILE_CLASH_CHOICE_LIST = ['replace', 'both', 'skip'];
const CHOICE_WORD = { replace: 'Replace', both: 'Keep both', skip: 'Skip' };
const CUT = { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 };
const PREVIEW = 64;

// one side of a pair: its picture, its name, its size and time, the caller's line
function ClashSide({ side, head }) {
	return (
		<Box sx={{ flex: '1 1 0', minWidth: 0, display: 'flex', gap: 1.25, alignItems: 'flex-start' }}>
			<Box sx={{ width: PREVIEW, height: PREVIEW, flex: 'none', display: 'grid', placeItems: 'center', borderRadius: 1, border: 1, borderColor: 'divider', bgcolor: 'background.default', overflow: 'hidden' }}>
				{side.preview
					? <Box component="img" src={side.preview} alt="" draggable={false} sx={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
					: <InsertDriveFileOutlined sx={{ fontSize: 28, color: 'text.disabled' }} />}
			</Box>
			<Box sx={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 0.25 }}>
				<Typography component="span" sx={{ fontSize: 11.5, color: 'text.secondary' }}>{head}</Typography>
				<Typography component="span" title={side.name} sx={{ ...CUT, fontSize: 13.5, fontWeight: 600 }}>{side.name}</Typography>
				<Typography component="span" sx={{ ...CUT, fontSize: 12.5, color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}>
					{[side.size === null || side.size === undefined ? '' : sizeText(side.size), side.timeMs ? timeOfMs(side.timeMs) : ''].filter(Boolean).join(' · ')}
				</Typography>
				{side.detail ? <Typography component="span" sx={{ ...CUT, fontSize: 12.5, color: 'text.secondary' }}>{side.detail}</Typography> : null}
			</Box>
		</Box>
	);
}

export function FileClashList({ pairList, value, onChange, choiceTitleOf = () => '' }) {
	const allSet = (choice) => onChange(Object.fromEntries(pairList.map((pair) => [pair.id, choice])));
	return (
		<Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
			<Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
				<Typography variant="body2" color="text.secondary">{t('For all')}</Typography>
				{FILE_CLASH_CHOICE_LIST.map((choice) => (
					<Tooltip key={choice} title={choiceTitleOf(choice)} disableInteractive>
						<Button size="small" variant="outlined" onClick={() => allSet(choice)} sx={{ textTransform: 'none' }}>{t(CHOICE_WORD[choice])}</Button>
					</Tooltip>
				))}
			</Box>
			{pairList.map((pair) => {
				const choice = value[pair.id] ?? 'skip';
				return (
					<Box key={pair.id} role="group" aria-label={pair.coming.name} sx={{ border: 1, borderColor: 'divider', borderRadius: 1.5, p: 1.25, display: 'flex', flexDirection: 'column', gap: 1 }}>
						<Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
							<ClashSide side={pair.coming} head={t('Comes')} />
							<EastOutlined sx={{ fontSize: 20, color: 'text.disabled', flex: 'none' }} />
							<ClashSide side={pair.there} head={t('There now')} />
						</Box>
						<Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, flexWrap: 'wrap' }}>
							<ToggleButtonGroup size="small" exclusive value={choice} onChange={(event, next) => { if (next) onChange({ ...value, [pair.id]: next }); }} aria-label={pair.coming.name}>
								{FILE_CLASH_CHOICE_LIST.map((one) => (
									<ToggleButton key={one} value={one} sx={{ px: '10px !important', height: '28px !important', textTransform: 'none', whiteSpace: 'nowrap' }}>
										<Tooltip describeChild title={choiceTitleOf(one)} disableInteractive><span>{t(CHOICE_WORD[one])}</span></Tooltip>
									</ToggleButton>
								))}
							</ToggleButtonGroup>
							<Typography variant="body2" color="text.secondary" sx={{ ...CUT, flex: '1 1 0' }}>
								{choice === 'both' && pair.bothName ? t('Put beside it as {name}', { name: pair.bothName }) : choice === 'replace' ? t('What is there makes room for it') : t('It is not put there')}
							</Typography>
						</Box>
					</Box>
				);
			})}
		</Box>
	);
}
