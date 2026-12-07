// Many rows read a page at a time (README.md#which-component): which rows of how many are shown, the
// page before and after, the first and the last, how many rows a page holds. General purpose: the caller
// keeps where the reader is (offset, limit) and reads the page; this bar only says and asks.
//
//   <PagerBar offset={0} limit={100} total={5432} onChange={({ offset, limit }) => …} isBusy? limitList? label? />
//   offset      the first row shown, from 0
//   limit       the rows of a page
//   total       how many rows there are (null: not known yet)
//   limitList   the sizes of a page offered (none: the size is not chosen here)
//   label       what is paged, for a screen reader (Rows of the result)
//
// It keeps one width whatever the numbers: the count is as wide as its largest form, so the buttons after
// it never move when a page turns.
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import ChevronLeft from '@mui/icons-material/ChevronLeft';
import ChevronRight from '@mui/icons-material/ChevronRight';
import FirstPage from '@mui/icons-material/FirstPage';
import LastPage from '@mui/icons-material/LastPage';
import { t } from './host.js';

export const PAGER_LIMIT_LIST = [50, 100, 200, 500];
const numberText = (value) => Number(value ?? 0).toLocaleString('en-US');

// the page a row is on and the offset of a page, clamped to the rows there are
export const pagerOffsetOf = (offset, limit, total) => {
	const size = Math.max(1, limit);
	const last = total > 0 ? Math.floor((total - 1) / size) * size : 0;
	return Math.max(0, Math.min(last, Math.floor(Math.max(0, offset) / size) * size));
};

function PagerButton({ title, why, disabled, onClick, children }) {
	// a button that cannot be used says why, where it stands: held by a box, since a disabled button takes no pointer
	return (
		<Tooltip title={disabled ? why : title}>
			<Box component="span" sx={{ display: 'inline-flex' }} tabIndex={disabled ? 0 : undefined} aria-label={disabled ? `${title}: ${why}` : undefined}>
				<IconButton size="small" aria-label={title} disabled={disabled} onClick={onClick}>{children}</IconButton>
			</Box>
		</Tooltip>
	);
}

export function PagerBar({ offset = 0, limit = 100, total = null, onChange, isBusy = false, limitList = PAGER_LIMIT_LIST, label = 'Rows', sx }) {
	const known = total !== null && total !== undefined;
	const count = known ? total : 0;
	const first = count === 0 ? 0 : offset + 1;
	const last = known ? Math.min(count, offset + limit) : offset + limit;
	const go = (next) => onChange({ offset: pagerOffsetOf(next, limit, count), limit });
	const isFirst = offset <= 0;
	const isLast = !known || offset + limit >= count;
	const busyWhy = t('The page is being read: a moment.');
	const firstWhy = isBusy ? busyWhy : t('This is the first page.');
	const lastWhy = isBusy ? busyWhy : known ? t('This is the last page.') : t('How many rows there are is not known yet.');
	// as wide as the widest it can say, so nothing after it moves when a page turns
	const widest = t('{first}–{last} of {total}', { first: numberText(count), last: numberText(count), total: numberText(count) });
	const said = known ? (count === 0 ? t('No rows') : t('{first}–{last} of {total}', { first: numberText(first), last: numberText(last), total: numberText(count) })) : t('{first}–{last}', { first: numberText(first), last: numberText(last) });
	return (
		<Box role="navigation" aria-label={t(label)} sx={{ display: 'flex', alignItems: 'center', gap: 0.5, flexWrap: 'wrap', rowGap: 0.5, ...sx }}>
			<PagerButton title={t('First page')} why={firstWhy} disabled={isBusy || isFirst} onClick={() => go(0)}><FirstPage fontSize="small" /></PagerButton>
			<PagerButton title={t('Previous page')} why={firstWhy} disabled={isBusy || isFirst} onClick={() => go(offset - limit)}><ChevronLeft fontSize="small" /></PagerButton>
			<Box sx={{ display: 'inline-grid', px: 0.75, fontSize: 13, fontVariantNumeric: 'tabular-nums', textAlign: 'center' }} aria-live="polite">
				<Typography component="span" sx={{ gridArea: '1 / 1', visibility: 'hidden', fontSize: 'inherit', whiteSpace: 'nowrap' }} aria-hidden="true">{widest}</Typography>
				<Typography component="span" sx={{ gridArea: '1 / 1', fontSize: 'inherit', whiteSpace: 'nowrap', color: isBusy ? 'text.disabled' : 'text.primary' }}>{said}</Typography>
			</Box>
			<PagerButton title={t('Next page')} why={lastWhy} disabled={isBusy || isLast} onClick={() => go(offset + limit)}><ChevronRight fontSize="small" /></PagerButton>
			<PagerButton title={t('Last page')} why={lastWhy} disabled={isBusy || isLast} onClick={() => go(count - 1)}><LastPage fontSize="small" /></PagerButton>
			{limitList?.length > 0 && (
				<Select size="small" variant="standard" disableUnderline value={limit} onChange={(event) => onChange({ offset: pagerOffsetOf(offset, Number(event.target.value), count), limit: Number(event.target.value) })}
					inputProps={{ 'aria-label': t('Rows a page') }} sx={{ ml: 1, fontSize: 13, fontVariantNumeric: 'tabular-nums' }}
					renderValue={(value) => t('{count} a page', { count: value })}>
					{[...new Set([...limitList, limit])].sort((one, two) => one - two).map((one) => <MenuItem key={one} value={one} sx={{ fontSize: 13, fontVariantNumeric: 'tabular-nums' }}>{t('{count} a page', { count: one })}</MenuItem>)}
				</Select>
			)}
		</Box>
	);
}
