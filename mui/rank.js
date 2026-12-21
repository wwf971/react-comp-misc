// Ranks (README.md#ranks): strings that put things in an order by comparison alone, in the manner of
// LexoRank (fractional indexing). The order a person gives a list by dragging is kept as a rank per
// thing: a thing moved gets a rank between its new neighbours and nothing else is renumbered.
//
// A rank is written with the digits 0-9 and the letters a-z and never ends with 0. Two ranks compare
// character by character, by code unit (never by the locale): "c" < "ci" < "d" < "d5" < "e". Read as
// the digits of a fraction in base 36 after the point, every rank lies in (0, 1), and between any two
// ranks there is always another one. The trailing 0 is excluded because "c0" would be "c" again.
// Pure: no React, no Material UI, so a backend written in JavaScript or a test takes it alone.
//
// A thing without a rank comes after every ranked thing, in the caller's own order (rankSort): a list
// nobody has ordered yet has no ranks at all, and a thing gets its rank the first time the order it
// stands in has to be kept (rankMove).

export const RANK_DIGIT_TEXT = '0123456789abcdefghijklmnopqrstuvwxyz';

// the pattern of a rank, as text (a schema, a config key holding ranks)
export const RANK_PATTERN_TEXT = '^[0-9a-z]*[1-9a-z]$';
const RANK_PATTERN = new RegExp(RANK_PATTERN_TEXT);
const BASE = 36n;

export function rankIsValid(rank) {
	return typeof rank === 'string' && RANK_PATTERN.test(rank);
}

// code-unit order: -1, 0, 1
export function rankCompare(rankA, rankB) {
	if (rankA === rankB) return 0;
	return rankA < rankB ? -1 : 1;
}

// two things by rank: a ranked one before an unranked one, two ranked ones by rank; 0 when neither is
// ranked or both have the same rank, so the caller's own order decides. a rank that is not valid
// counts as no rank.
export function rankOrderCompare(rankA, rankB) {
	const isRankedA = rankIsValid(rankA);
	const isRankedB = rankIsValid(rankB);
	if (isRankedA && isRankedB) return rankCompare(rankA, rankB);
	if (isRankedA) return -1;
	if (isRankedB) return 1;
	return 0;
}

// why two ranks do not bound a range ('' when they do): each '' (an open end) or a rank, the first
// before the second
function rangeProblemGet(rankBefore, rankAfter) {
	for (const rank of [rankBefore, rankAfter]) {
		if (rank !== '' && !rankIsValid(rank)) return `"${rank}" is not a rank (${RANK_PATTERN_TEXT})`;
	}
	if (rankBefore !== '' && rankAfter !== '' && rankCompare(rankBefore, rankAfter) >= 0) return `"${rankBefore}" does not come before "${rankAfter}"`;
	return '';
}

// a rank strictly between two: rankBefore < result < rankAfter. '' (or nothing) stands for an open
// end: rankBetween('', 'c') is before "c", rankBetween('c') after it, rankBetween() the middle of the
// whole range. The shortest such rank near the middle.
// -> { code: 0, data: rank } | { code: -1, message }
export function rankBetween(rankBefore = '', rankAfter = '') {
	const problem = rangeProblemGet(rankBefore, rankAfter);
	if (problem) return { code: -1, message: problem };
	return { code: 0, data: rankMidpoint(rankBefore, rankAfter === '' ? null : rankAfter) };
}

// the digits between a (possibly '') and b (null: the end of the range). the common prefix is kept (a
// padded with 0); then either the first digits leave room for one between them, or the first digit of
// a is kept and a digit is looked for after it
function rankMidpoint(rankA, rankB) {
	if (rankB !== null) {
		let indexCommon = 0;
		while ((rankA[indexCommon] ?? '0') === rankB[indexCommon]) indexCommon += 1;
		if (indexCommon > 0) return rankB.slice(0, indexCommon) + rankMidpoint(rankA.slice(indexCommon), rankB.slice(indexCommon));
	}
	const digitA = rankA === '' ? 0 : RANK_DIGIT_TEXT.indexOf(rankA[0]);
	const digitB = rankB === null ? RANK_DIGIT_TEXT.length : RANK_DIGIT_TEXT.indexOf(rankB[0]);
	if (digitB - digitA > 1) return RANK_DIGIT_TEXT[Math.round((digitA + digitB) / 2)];
	// consecutive first digits: b itself cut to its first digit, when that is still after a; otherwise
	// the first digit of a and a digit after the rest of a
	if (rankB !== null && rankB.length > 1) return rankB.slice(0, 1);
	return RANK_DIGIT_TEXT[digitA] + rankMidpoint(rankA.slice(1), null);
}

// a rank as a whole number of `width` digits, and back (trailing zeros dropped)
const rankValueOf = (rank, width) => [...rank.padEnd(width, '0')].reduce((sum, digit) => sum * BASE + BigInt(RANK_DIGIT_TEXT.indexOf(digit)), 0n);
const rankOfValue = (value, width) => value.toString(36).padStart(width, '0').replace(/0+$/, '');

// count ranks between two, in order, spread evenly over the room between them: as few digits as that
// room allows. One is rankBetween's.
// -> { code: 0, data: [rank] } | { code: -1, message }
export function rankListBetween(rankBefore = '', rankAfter = '', count = 1) {
	const problem = rangeProblemGet(rankBefore, rankAfter);
	if (problem) return { code: -1, message: problem };
	if (count <= 0) return { code: 0, data: [] };
	if (count === 1) return { code: 0, data: [rankBetween(rankBefore, rankAfter).data] };
	const need = BigInt(count + 1);
	for (let width = Math.max(1, rankBefore.length, rankAfter.length); ; width += 1) {
		const low = rankValueOf(rankBefore, width);
		const high = rankAfter === '' ? BASE ** BigInt(width) : rankValueOf(rankAfter, width);
		if (high - low < need) continue;
		const step = (high - low) / need;
		return { code: 0, data: Array.from({ length: count }, (unused, index) => rankOfValue(low + step * BigInt(index + 1), width)) };
	}
}

// things in rank order: the ranked by rank, the unranked after them, each group keeping the order it
// was given in (a stable sort)
export function rankSort(list, rankOf) {
	return list.map((one, index) => ({ one, index, rank: rankOf(one) }))
		.sort((itemA, itemB) => rankOrderCompare(itemA.rank, itemB.rank) || itemA.index - itemB.index)
		.map(({ one }) => one);
}

// things moved to an index of a list kept in rank order: the ranks to write, as few as can be.
//
//   idList        the ids of the list as it stands in rank order (rankSort): the ranked, then the unranked
//   rankOf(id)    its rank now; anything that is not a rank is none
//   movedIdList   the ids moved, in the order they go in; an id not in the list comes from elsewhere
//   index         where they go in the list without them (absent: the end)
//
// A moved thing gets a rank between its new neighbours. The unranked things before the place it goes
// to get ranks too, after the last ranked one: they are ordered for the first time. Nothing else is
// written. Only when two neighbours leave no room (the same rank twice) is the whole list ranked anew.
// -> { code: 0, data: { rankById: { [id]: rank }, idList: the order after } } | { code: -1, message }
export function rankMove({ idList, rankOf, movedIdList, index }) {
	const movedSet = new Set(movedIdList);
	const stayList = idList.filter((id) => !movedSet.has(id));
	const at = Math.max(0, Math.min(index ?? stayList.length, stayList.length));
	const idListNext = [...stayList.slice(0, at), ...movedIdList, ...stayList.slice(at)];
	const rankNowOf = (id) => (rankIsValid(rankOf(id)) ? rankOf(id) : '');
	// the ranked things of the list, before the first unranked one
	let rankedCount = 0;
	while (rankedCount < stayList.length && rankNowOf(stayList[rankedCount]) !== '') rankedCount += 1;
	const rankById = {};
	const write = (idWrittenList, rankList) => idWrittenList.forEach((id, order) => {
		if (rankNowOf(id) !== rankList[order]) rankById[id] = rankList[order];
	});
	let answer;
	if (at <= rankedCount) {
		// among the ranked: between its two neighbours
		const before = at > 0 ? rankNowOf(stayList[at - 1]) : '';
		const after = at < rankedCount ? rankNowOf(stayList[at]) : '';
		answer = rankListBetween(before, after, movedIdList.length);
		if (answer.code === 0) write(movedIdList, answer.data);
	} else {
		// past the ranked: what lies before it is ordered for the first time, then the moved
		const before = rankedCount > 0 ? rankNowOf(stayList[rankedCount - 1]) : '';
		const orderedList = [...stayList.slice(rankedCount, at), ...movedIdList];
		answer = rankListBetween(before, '', orderedList.length);
		if (answer.code === 0) write(orderedList, answer.data);
	}
	if (answer.code !== 0) {
		// no room between two neighbours: every thing of the list ranked anew, in its new order
		const spread = rankListBetween('', '', idListNext.length).data;
		for (const key of Object.keys(rankById)) delete rankById[key];
		write(idListNext, spread);
	}
	return { code: 0, data: { rankById, idList: idListNext } };
}

// a list put into an order: the ranks to write so that it stands as idList says, as few as can be.
// The longest run of ranks that go up already keeps them; the others get ranks between.
// -> { code: 0, data: { rankById: { [id]: rank } } } | { code: -1, message }
export function rankArrange({ idList, rankOf }) {
	const rankNowList = idList.map((id) => (rankIsValid(rankOf(id)) ? rankOf(id) : ''));
	// the longest rising run: tailList[length - 1] is the index its smallest last rank stands at
	const tailList = [];
	const beforeList = new Array(idList.length).fill(-1);
	rankNowList.forEach((rank, index) => {
		if (rank === '') return;
		let low = 0;
		let high = tailList.length;
		while (low < high) {
			const middle = (low + high) >> 1;
			if (rankCompare(rankNowList[tailList[middle]], rank) < 0) low = middle + 1;
			else high = middle;
		}
		if (low > 0) beforeList[index] = tailList[low - 1];
		tailList[low] = index;
	});
	const keptSet = new Set();
	for (let index = tailList.at(-1) ?? -1; index >= 0; index = beforeList[index]) keptSet.add(index);
	const rankById = {};
	for (let index = 0; index < idList.length;) {
		if (keptSet.has(index)) { index += 1; continue; }
		let end = index;
		while (end < idList.length && !keptSet.has(end)) end += 1;
		const answer = rankListBetween(index > 0 ? rankNowList[index - 1] : '', end < idList.length ? rankNowList[end] : '', end - index);
		if (answer.code !== 0) return answer;
		answer.data.forEach((rank, order) => { rankById[idList[index + order]] = rank; });
		index = end;
	}
	return { code: 0, data: { rankById } };
}
