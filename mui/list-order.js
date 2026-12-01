import { rankSort } from './rank.js';

// The orders a list of things is shown in (README.md#order): the person's own, given by dragging and
// kept as ranks (rank.js), or sorted by a value of each thing, either way up. The caller says which
// orders its list offers and remembers the one chosen as it likes; OrderSwitch chooses it. Pure.
//
//   modeList   [{ id, label, tip?, valueOf?(row) }]: the mode ORDER_RANK is the person's own order
//              (no valueOf, no direction); any other is sorted by valueOf, text as people read it
//              (numbers in it by their value), what has no value last whichever way up
//   order      { mode, isDescending }

export const ORDER_RANK = 'rank';

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

const isEmpty = (value) => value === undefined || value === null || value === '';

function valueCompare(valueA, valueB) {
	if (typeof valueA === 'number' && typeof valueB === 'number') return valueA - valueB;
	return collator.compare(String(valueA), String(valueB));
}

// an order as remembered, kept when its list offers its mode, else the first mode of the list
export function orderOf(value, modeList) {
	const mode = modeList.find((one) => one.id === value?.mode) ?? modeList[0];
	if (!mode) return { mode: ORDER_RANK, isDescending: false };
	return { mode: mode.id, isDescending: mode.id !== ORDER_RANK && value?.mode === mode.id && Boolean(value?.isDescending) };
}

export const orderIsRank = (order) => (order?.mode ?? ORDER_RANK) === ORDER_RANK;

// the rows in an order. ORDER_RANK: by rankOf(row), the unranked after in the order given (the
// caller's own order of what nobody ordered yet); otherwise by the mode's value, rows of the same
// value in the order given
export function orderApply(rowList, order, modeList, { rankOf } = {}) {
	const chosen = orderOf(order, modeList);
	if (chosen.mode === ORDER_RANK) return rankOf ? rankSort(rowList, rankOf) : [...rowList];
	const mode = modeList.find((one) => one.id === chosen.mode);
	if (!mode?.valueOf) return [...rowList];
	const sign = chosen.isDescending ? -1 : 1;
	return rowList.map((row, index) => ({ row, index, value: mode.valueOf(row) }))
		.sort((itemA, itemB) => {
			const isEmptyA = isEmpty(itemA.value);
			const isEmptyB = isEmpty(itemB.value);
			if (isEmptyA || isEmptyB) return (isEmptyA === isEmptyB ? 0 : isEmptyA ? 1 : -1) || itemA.index - itemB.index;
			return sign * valueCompare(itemA.value, itemB.value) || itemA.index - itemB.index;
		})
		.map(({ row }) => row);
}
