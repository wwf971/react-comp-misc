// node --test mui/text-diff-rows.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { PAIR_GRID_MAX, splitRowList } from './text-diff-rows.js';

const same = (text, from, to) => ({ kind: 'same', text, from, to });
const removed = (text, from) => ({ kind: 'removed', text, from });
const added = (text, to) => ({ kind: 'added', text, to });
// a line changed inside: its pieces, what stayed the same words on both sides
const changed = (kind, kept, own, at) => ({ kind, text: `${kept}${own}`, [kind === 'removed' ? 'from' : 'to']: at, pieceList: [{ text: kept, kind: 'same' }, { text: own, kind }] });
// a row said short: the text of each side, null where it is empty
const shape = (rowList) => rowList.map((row) => [row.before ? row.before.text : null, row.after ? row.after.text : null]);

test('a line kept is one row with the same line on both sides', () => {
  const line = same('name: a', 1, 1);
  const rowList = splitRowList([line]);
  assert.equal(rowList.length, 1);
  assert.equal(rowList[0].before, line);
  assert.equal(rowList[0].after, line);
});

test('lines taken out and put in stand beside each other in their order; what has nothing for it stands alone', () => {
  assert.deepEqual(shape(splitRowList([same('a', 1, 1), removed('b', 2), removed('c', 3), added('B', 2), same('d', 4, 3)])),
    [['a', 'a'], ['b', 'B'], ['c', null], ['d', 'd']]);
  assert.deepEqual(shape(splitRowList([removed('b', 1), added('B', 1), added('C', 2), added('D', 3)])), [['b', 'B'], [null, 'C'], [null, 'D']]);
  // only taken out, only put in
  assert.deepEqual(shape(splitRowList([removed('x', 1), removed('y', 2)])), [['x', null], ['y', null]]);
  assert.deepEqual(shape(splitRowList([added('x', 1)])), [[null, 'x']]);
  assert.deepEqual(splitRowList([]), []);
});

test('a line stands beside the line put in for it, those between alone', () => {
  // taken out alone, then a line put in again with other spacing (the backend's order: its pair, then the rest)
  const lineList = [removed('dropped: 1', 4), changed('removed', 'key: value', '  ', 5), changed('added', 'key: value', ' ', 5), added('new: 2', 6)];
  assert.deepEqual(shape(splitRowList(lineList)), [['dropped: 1', null], ['key: value  ', 'key: value '], [null, 'new: 2']]);
  // two lines changed inside, one taken out between them
  const two = [changed('removed', 'name: ', 'old', 1), removed('gone: x', 2), changed('removed', 'note: ', 'first', 3), changed('added', 'name: ', 'new', 1), changed('added', 'note: ', 'second', 2)];
  assert.deepEqual(shape(splitRowList(two)), [['name: old', 'name: new'], ['gone: x', null], ['note: first', 'note: second']]);
});

test('an empty line stands beside an empty line, never beside a line with words', () => {
  assert.deepEqual(shape(splitRowList([removed('', 3), removed('a: 1', 4), added('a: 2', 3), added('   ', 4)])), [['', null], ['a: 1', 'a: 2'], [null, '   ']]);
  assert.deepEqual(shape(splitRowList([removed('', 3), removed('a: 1', 4), added('  ', 3), added('a: 2', 4)])), [['', '  '], ['a: 1', 'a: 2']]);
});

test('every line stands once, each side in its own order, whatever the run', () => {
  const lineList = [];
  for (let k = 0; k < 30; k += 1) lineList.push(k % 7 === 0 ? removed('', k + 1) : k % 5 === 0 ? changed('removed', `key${k}: `, 'a', k + 1) : removed(`line ${k}`, k + 1));
  for (let k = 0; k < 20; k += 1) lineList.push(k % 6 === 0 ? added('', k + 1) : k % 5 === 0 ? changed('added', `key${k}: `, 'b', k + 1) : added(`other ${k}`, k + 1));
  const rowList = splitRowList([same('top', 0, 0), ...lineList, same('end', 31, 21)]);
  const changedOf = (side) => rowList.filter((row) => row[side] && row[side].kind !== 'same').map((row) => row[side][side === 'before' ? 'from' : 'to']);
  assert.deepEqual(changedOf('before'), Array.from({ length: 30 }, (_, k) => k + 1));
  assert.deepEqual(changedOf('after'), Array.from({ length: 20 }, (_, k) => k + 1));
  // the lines changed inside stand beside their own (key5, key10, key15 on both sides)
  for (const k of [5, 10, 15]) assert.ok(rowList.some((row) => row.before?.text === `key${k}: a` && row.after?.text === `key${k}: b`), `key${k}`);
  // never an empty line beside a line with words
  assert.ok(rowList.every((row) => !row.before || !row.after || !row.before.text.trim() === !row.after.text.trim()));
});

test('a run too large to align as a whole is aligned by its order alone', () => {
  const side = Math.ceil(Math.sqrt(PAIR_GRID_MAX)) + 1;
  const lineList = [...Array.from({ length: side }, (_, k) => removed(`r${k}`, k + 1)), ...Array.from({ length: side }, (_, k) => added(`a${k}`, k + 1))];
  const rowList = splitRowList(lineList);
  assert.equal(rowList.length, side);
  assert.deepEqual(shape(rowList.slice(0, 2)), [['r0', 'a0'], ['r1', 'a1']]);
});
