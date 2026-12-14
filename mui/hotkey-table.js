// The arithmetic of the fields and the table of shortcuts (HotkeyField.jsx, HotkeyTable.jsx), apart from
// what draws them: the keys offered to be chosen with buttons, the keyboard event such a choice stands
// for, a row found by what is typed, a key given to two rows. Pure: tested by hotkey-table.test.mjs.
// General purpose: how a key is written is the caller's grammar, reached through its own keyOfEvent.

// The keys a person may choose with buttons, as a keyboard event names them ({ key, code }), in groups;
// the caller's grammar decides which it knows (keyPickListOf)
export const KEY_PICK_GROUP_LIST = [
  { id: 'letter', title: 'Letters', keyList: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((letter) => ({ key: letter.toLowerCase(), code: `Key${letter}` })) },
  { id: 'digit', title: 'Digits', keyList: '0123456789'.split('').map((digit) => ({ key: digit, code: `Digit${digit}` })) },
  { id: 'function', title: 'Function keys', keyList: Array.from({ length: 24 }, (_, index) => ({ key: `F${index + 1}`, code: `F${index + 1}` })) },
  {
    id: 'move', title: 'Moving and editing', keyList: [
      ['Escape', 'Escape'], ['Enter', 'Enter'], [' ', 'Space'], ['Tab', 'Tab'], ['Backspace', 'Backspace'], ['Delete', 'Delete'], ['Insert', 'Insert'],
      ['ArrowUp', 'ArrowUp'], ['ArrowDown', 'ArrowDown'], ['ArrowLeft', 'ArrowLeft'], ['ArrowRight', 'ArrowRight'],
      ['Home', 'Home'], ['End', 'End'], ['PageUp', 'PageUp'], ['PageDown', 'PageDown'], ['PrintScreen', 'PrintScreen'], ['Pause', 'Pause'],
    ].map(([key, code]) => ({ key, code })),
  },
  {
    id: 'symbol', title: 'Symbols', keyList: [
      ['`', 'Backquote'], ['-', 'Minus'], ['=', 'Equal'], ['[', 'BracketLeft'], [']', 'BracketRight'], ['\\', 'Backslash'],
      [';', 'Semicolon'], ["'", 'Quote'], [',', 'Comma'], ['.', 'Period'], ['/', 'Slash'],
    ].map(([key, code]) => ({ key, code })),
  },
];

export const KEY_MODIFIER_LIST = ['ctrl', 'shift', 'alt', 'meta'];

// the keyboard event a key chosen with buttons stands for: what a press of it would have said
export function keyEventMake({ key, code }, modifierSet = new Set()) {
  return {
    type: 'keydown', key, code, repeat: false, location: 0, isComposing: false,
    ctrlKey: modifierSet.has('ctrl'), shiftKey: modifierSet.has('shift'), altKey: modifierSet.has('alt'), metaKey: modifierSet.has('meta'),
    getModifierState: (name) => ({ Control: modifierSet.has('ctrl'), Shift: modifierSet.has('shift'), Alt: modifierSet.has('alt'), Meta: modifierSet.has('meta') }[name] ?? false),
  };
}

// the groups of keys the caller's grammar knows (keyOfEvent answers a key for them alone, unmodified)
export function keyPickListOf(keyOfEvent) {
  return KEY_PICK_GROUP_LIST.map((group) => ({ ...group, keyList: group.keyList.filter((one) => {
    try {
      return Boolean(keyOfEvent?.(keyEventMake(one)));
    } catch {
      return false;
    }
  }) })).filter((group) => group.keyList.length);
}

// A row of a table of keys found by what is typed: every word in one of its names, or the text one of
// its keys however it is written ("Ctrl+Shift+T", "ctrl shift t" and "ctrl+shift+t" find the same key).
// nameList: the names of the row; keyList: its keys, each as written and as shown; keyCanonical(text):
// the text read as a key of the caller's grammar ('' when it is none), found exactly
export function hotkeyRowMatches(text, { nameList, keyList }, keyCanonical) {
  const wordList = String(text ?? '').toLowerCase().split(/\s+/).filter(Boolean);
  if (!wordList.length) return true;
  const name = nameList.join(' ').toLowerCase();
  if (wordList.every((word) => name.includes(word))) return true;
  const canonical = (said) => { try { return keyCanonical?.(String(said).trim()) || ''; } catch { return ''; } };
  const asKey = canonical(text);
  if (asKey && keyList.some((key) => canonical(key) === asKey)) return true;
  const squeeze = (said) => String(said ?? '').toLowerCase().replace(/[\s+]/g, '');
  const said = squeeze(text);
  return keyList.some((key) => squeeze(key) === said || (said.length > 1 && squeeze(key).startsWith(said)));
}

// the keys given to more than one row: { [key]: [id, …] } of every key, a clash where its list is longer than one
export function hotkeyRowIdListByKey(rowList) {
  const out = {};
  for (const row of rowList) for (const key of row.keyList ?? []) if (key) (out[key] ??= []).push(row.id);
  return out;
}

export const hotkeyHasClash = (rowList) => Object.values(hotkeyRowIdListByKey(rowList)).some((idList) => new Set(idList).size > 1);
