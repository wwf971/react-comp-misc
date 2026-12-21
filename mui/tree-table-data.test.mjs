import test from 'node:test';
import assert from 'node:assert/strict';
import { treeTableDropGet } from './tree-table-data.js';

// a, F(open){ f1, G(open){ g1 }, f2 }, b, C(closed), E(open, empty)
const row = (key, parentKey, depth, more = {}) => ({ key, parentKey, depth, isFolder: false, isOpen: false, ...more });
const folder = { isFolder: true, isOpen: true };
const rowList = [row('a', null, 0), row('F', null, 0, folder), row('f1', 'F', 1), row('G', 'F', 1, folder), row('g1', 'G', 2), row('f2', 'F', 1), row('b', null, 0), row('C', null, 0, { isFolder: true }), row('E', null, 0, folder)];
const at = (key) => rowList.findIndex((one) => one.key === key);
const drop = (dragKey, overKey, part, depthWanted = rowList[at(dragKey)].depth, more = {}) => treeTableDropGet({ rowList, dragKey, index: at(overKey), part, depthWanted, ...more });

test('between two rows of one folder', () => {
  assert.deepEqual(drop('b', 'a', 0.1), { parentKey: null, beforeKey: 'a', depth: 0, lineIndex: 0 });
  assert.deepEqual(drop('a', 'b', 0.9), { parentKey: null, afterKey: 'b', depth: 0, lineIndex: 7 });
  assert.deepEqual(drop('f2', 'f1', 0.2), { parentKey: 'F', beforeKey: 'f1', depth: 1, lineIndex: 2 });
});

test('into a folder: its middle; its lower edge, open, is its first place', () => {
  assert.deepEqual(drop('a', 'C', 0.5), { isInto: true, parentKey: 'C' });
  assert.deepEqual(drop('a', 'F', 0.9), { parentKey: 'F', beforeKey: 'f1', depth: 1, lineIndex: 2 });
  assert.deepEqual(drop('a', 'C', 0.9), { parentKey: null, afterKey: 'C', depth: 0, lineIndex: 8 });
  assert.equal(drop('f1', 'F', 0.5), null, 'it is in it already');
});

test('where folders end, the pointer to the left asks for the folder further out', () => {
  // the edge between g1 and f2: after g1 in G, or after G in F
  assert.deepEqual(drop('b', 'g1', 0.9, 2), { parentKey: 'G', afterKey: 'g1', depth: 2, lineIndex: 5 });
  assert.deepEqual(drop('b', 'g1', 0.9, 1), { parentKey: 'F', afterKey: 'G', depth: 1, lineIndex: 5 });
  assert.deepEqual(drop('b', 'g1', 0.9, 0), { parentKey: 'F', afterKey: 'G', depth: 1, lineIndex: 5 }, 'no further than the row below');
  // the edge between f2 and b: the end of F, or after F
  assert.deepEqual(drop('a', 'f2', 0.9), { parentKey: null, afterKey: 'F', depth: 0, lineIndex: 6 });
  assert.deepEqual(drop('a', 'f2', 0.9, 1), { parentKey: 'F', afterKey: 'f2', depth: 1, lineIndex: 6 });
  assert.deepEqual(drop('a', 'b', 0.1, 1), { parentKey: 'F', afterKey: 'f2', depth: 1, lineIndex: 6 }, 'the same edge from below');
  // the last row of a folder, dragged down and out of it
  assert.deepEqual(drop('f2', 'f2', 0.9, 0), { parentKey: null, afterKey: 'F', depth: 0, lineIndex: 6 });
});

test('where it stands already nothing changes', () => {
  for (const [dragKey, overKey, part] of [['a', 'a', 0.1], ['a', 'a', 0.9], ['a', 'F', 0.1], ['b', 'b', 0.6], ['b', 'C', 0.1], ['f1', 'f1', 0.8], ['f1', 'G', 0.1], ['f1', 'F', 0.9], ['f2', 'f2', 0.9], ['g1', 'g1', 0.2], ['E', 'E', 0.9], ['b', 'f2', 0.9]]) {
    assert.equal(drop(dragKey, overKey, part), null, `${dragKey} over ${overKey} at ${part}`);
  }
});

test('a folder does not go into itself', () => {
  assert.equal(drop('F', 'f1', 0.2, 1), null);
  assert.equal(drop('F', 'G', 0.5), null);
  assert.equal(drop('F', 'F', 0.5), null);
  assert.equal(drop('G', 'g1', 0.9, 2), null);
});

test('a sorted folder takes a row at no place of its own; its own rows stay', () => {
  const isPlaced = (key) => key !== 'F';
  assert.deepEqual(drop('a', 'f1', 0.9, 1, { isPlaced }), { isInto: true, parentKey: 'F' });
  assert.equal(drop('f2', 'f1', 0.2, 1, { isPlaced }), null);
  assert.deepEqual(drop('f2', 'a', 0.2, 1, { isPlaced }), { parentKey: null, beforeKey: 'a', depth: 0, lineIndex: 0 });
  assert.deepEqual(drop('g1', 'b', 0.9, 2, { isPlaced: (key) => key !== null }), { isInto: true, parentKey: null }, 'out of every folder');
});

test('why it does not go there is said', () => {
  const whyNot = (key) => (key === null ? 'A note lives in a topic.' : '');
  assert.deepEqual(drop('f1', 'a', 0.2, 1, { whyNot }), { why: 'A note lives in a topic.', parentKey: null });
  assert.deepEqual(drop('f1', 'C', 0.5, 1, { whyNot }), { isInto: true, parentKey: 'C' });
});
