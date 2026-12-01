// node --test mui/rank.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { rankBetween, rankCompare, rankIsValid, rankListBetween, rankMove, rankOrderCompare, rankSort } from './rank.js';

test('a rank is 0-9 and a-z, never ending with 0', () => {
	for (const rank of ['c', 'ci', '1', 'z', '0i', 'a5b']) assert.equal(rankIsValid(rank), true, rank);
	for (const rank of ['', '0', 'c0', 'C', 'c-d', ' c', 1, null, undefined]) assert.equal(rankIsValid(rank), false, String(rank));
});

test('ranks compare by code unit; the unranked come after', () => {
	assert.equal(rankCompare('c', 'ci'), -1);
	assert.equal(rankCompare('9', 'a'), -1);
	assert.equal(rankOrderCompare('z', ''), -1);
	assert.equal(rankOrderCompare('', 'a'), 1);
	assert.equal(rankOrderCompare('', undefined), 0);
});

test('a rank between two: the shortest near the middle', () => {
	assert.deepEqual(rankBetween('c', 'e'), { code: 0, data: 'd' });
	assert.deepEqual(rankBetween('c', 'd'), { code: 0, data: 'ci' });
	assert.deepEqual(rankBetween(), { code: 0, data: 'i' });
	assert.deepEqual(rankBetween('z'), { code: 0, data: 'zi' });
	assert.equal(rankBetween('c', 'c').code, -1);
	assert.equal(rankBetween('e', 'c').code, -1);
});

test('several ranks between two are spread evenly, in order, short', () => {
	const whole = rankListBetween('', '', 4).data;
	assert.equal(whole.length, 4);
	assert.ok(whole.every((rank) => rank.length === 1 && rankIsValid(rank)), whole.join());
	for (const [before, after, count] of [['c', 'd', 5], ['c', 'c1', 3], ['', '1', 40], ['zz', '', 100], ['a', 'b', 1300]]) {
		const list = rankListBetween(before, after, count).data;
		assert.equal(list.length, count);
		const all = [before, ...list, after].filter(Boolean);
		for (let index = 1; index < all.length; index += 1) assert.equal(rankCompare(all[index - 1], all[index]), -1, `${all[index - 1]} < ${all[index]}`);
		assert.ok(list.every(rankIsValid));
	}
	assert.equal(rankListBetween('d', 'c', 2).code, -1);
});

test('rankSort: the ranked by rank, the unranked after in the order given', () => {
	const rankByid = { a: '', b: 'k', c: '', d: 'c' };
	assert.deepEqual(rankSort(['a', 'b', 'c', 'd'], (id) => rankByid[id]), ['d', 'b', 'a', 'c']);
});

// a list as rank order sees it after the ranks are written
const orderAfter = (idList, rankById, written) => rankSort(idList, (id) => written[id] ?? rankById[id]);

test('nothing ranked yet: a thing moved to the top gets the one rank written', () => {
	const rankById = {};
	const answer = rankMove({ idList: ['a', 'b', 'c', 'd'], rankOf: (id) => rankById[id], movedIdList: ['d'], index: 0 });
	assert.deepEqual(Object.keys(answer.data.rankById), ['d']);
	assert.deepEqual(answer.data.idList, ['d', 'a', 'b', 'c']);
	assert.deepEqual(orderAfter(['a', 'b', 'c', 'd'], rankById, answer.data.rankById), ['d', 'a', 'b', 'c']);
});

test('moved down past the unranked: what it passes is ranked for the first time, what follows is not', () => {
	const rankById = {};
	const answer = rankMove({ idList: ['a', 'b', 'c', 'd', 'e'], rankOf: (id) => rankById[id], movedIdList: ['a'], index: 2 });
	assert.deepEqual(answer.data.idList, ['b', 'c', 'a', 'd', 'e']);
	assert.deepEqual(Object.keys(answer.data.rankById).sort(), ['a', 'b', 'c']);
	assert.deepEqual(orderAfter(['a', 'b', 'c', 'd', 'e'], rankById, answer.data.rankById), ['b', 'c', 'a', 'd', 'e']);
});

test('among the ranked: only the moved thing is written, between its neighbours', () => {
	const rankById = { a: 'c', b: 'h', c: 'p', d: 'w' };
	const answer = rankMove({ idList: ['a', 'b', 'c', 'd'], rankOf: (id) => rankById[id], movedIdList: ['d'], index: 1 });
	assert.deepEqual(Object.keys(answer.data.rankById), ['d']);
	assert.ok(rankCompare('c', answer.data.rankById.d) < 0 && rankCompare(answer.data.rankById.d, 'h') < 0);
});

test('several moved together keep their order', () => {
	const rankById = { a: 'c', b: 'h', c: 'p', d: 'w' };
	const answer = rankMove({ idList: ['a', 'b', 'c', 'd'], rankOf: (id) => rankById[id], movedIdList: ['c', 'd'], index: 0 });
	assert.deepEqual(answer.data.idList, ['c', 'd', 'a', 'b']);
	assert.deepEqual(orderAfter(['a', 'b', 'c', 'd'], rankById, answer.data.rankById), ['c', 'd', 'a', 'b']);
});

test('a thing from elsewhere put at the end of a list', () => {
	const rankById = { a: 'c', b: '' };
	const answer = rankMove({ idList: ['a', 'b'], rankOf: (id) => rankById[id], movedIdList: ['x'] });
	assert.deepEqual(answer.data.idList, ['a', 'b', 'x']);
	assert.deepEqual(Object.keys(answer.data.rankById).sort(), ['b', 'x']);
	assert.deepEqual(orderAfter(['a', 'b', 'x'], rankById, answer.data.rankById), ['a', 'b', 'x']);
});

test('two neighbours of the same rank: the whole list ranked anew', () => {
	const rankById = { a: 'c', b: 'h', c: 'h' };
	const answer = rankMove({ idList: ['a', 'b', 'c', 'd'], rankOf: (id) => rankById[id], movedIdList: ['d'], index: 2 });
	assert.deepEqual(answer.data.idList, ['a', 'b', 'd', 'c']);
	assert.deepEqual(orderAfter(['a', 'b', 'c', 'd'], rankById, answer.data.rankById), ['a', 'b', 'd', 'c']);
});

test('dragged again and again, the order stays the one asked and the ranks valid', () => {
	let seed = 11;
	const random = (count) => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % count; };
	const idList = Array.from({ length: 12 }, (unused, index) => `n${index}`);
	const rankById = {};
	let shown = [...idList];
	for (let round = 0; round < 400; round += 1) {
		const moved = shown[random(shown.length)];
		const index = random(shown.length);
		const answer = rankMove({ idList: shown, rankOf: (id) => rankById[id], movedIdList: [moved], index });
		Object.assign(rankById, answer.data.rankById);
		shown = rankSort(idList, (id) => rankById[id]);
		assert.deepEqual(shown, answer.data.idList, `round ${round}`);
		assert.ok(Object.values(rankById).every(rankIsValid));
	}
});
