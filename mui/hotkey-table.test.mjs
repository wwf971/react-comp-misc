// node --test mui/hotkey-table.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { hotkeyHasClash, hotkeyRowIdListByKey, hotkeyRowMatches, keyEventMake, keyPickListOf } from './hotkey-table.js';

// a grammar of a test: ctrl+shift+t, the letters and digits and a few named keys alone
const keyOfEvent = (event) => {
  const name = /^Key[A-Z]$/.test(event.code) ? event.code.slice(3).toLowerCase() : /^Digit\d$/.test(event.code) ? event.code.slice(5) : { Escape: 'escape', ArrowUp: 'up', F5: 'f5' }[event.key] ?? '';
  if (!name) return '';
  return [event.ctrlKey && 'ctrl', event.shiftKey && 'shift', event.altKey && 'alt', event.metaKey && 'meta', name].filter(Boolean).join('+');
};
const keyCanonical = (text) => {
  const partList = String(text).toLowerCase().split(/[\s+]+/).filter(Boolean);
  const order = ['ctrl', 'shift', 'alt', 'meta'];
  const key = partList.filter((part) => !order.includes(part));
  return key.length === 1 ? [...order.filter((one) => partList.includes(one)), key[0]].join('+') : '';
};

test('a key chosen with buttons is the event a press of it would be, in the grammar of the caller', () => {
  assert.equal(keyOfEvent(keyEventMake({ key: 't', code: 'KeyT' }, new Set(['shift', 'ctrl']))), 'ctrl+shift+t');
  const event = keyEventMake({ key: 'ArrowUp', code: 'ArrowUp' }, new Set(['alt']));
  assert.equal(event.getModifierState('Alt'), true);
  assert.equal(keyOfEvent(event), 'alt+up');
  // only the keys the grammar knows are offered
  const groupList = keyPickListOf(keyOfEvent);
  assert.deepEqual(groupList.map((group) => group.id), ['letter', 'digit', 'function', 'move']);
  assert.deepEqual(groupList.find((group) => group.id === 'move').keyList.map((one) => one.key), ['Escape', 'ArrowUp']);
  assert.equal(groupList.find((group) => group.id === 'letter').keyList.length, 26);
});

test('a row is found by a word of its names or by its key however it is written', () => {
  const row = { nameList: ['Reopen the closed tab', 'Tab'], keyList: ['ctrl+shift+t', 'Ctrl+Shift+T'] };
  for (const text of ['', 'reopen', 'closed tab', 'ctrl+shift+t', 'Ctrl Shift T', 'shift ctrl t']) assert.equal(hotkeyRowMatches(text, row, keyCanonical), true, text);
  for (const text of ['capture', 'ctrl+t', 'alt+shift+t']) assert.equal(hotkeyRowMatches(text, row, keyCanonical), false, text);
});

test('a key given to two rows is a clash', () => {
  const rowList = [{ id: 'a', keyList: ['ctrl+d', 'f5'] }, { id: 'b', keyList: ['ctrl+d'] }, { id: 'c', keyList: [''] }];
  assert.deepEqual(hotkeyRowIdListByKey(rowList), { 'ctrl+d': ['a', 'b'], f5: ['a'] });
  assert.equal(hotkeyHasClash(rowList), true);
  assert.equal(hotkeyHasClash(rowList.slice(0, 1)), false);
});
