// node --test mui/pack-plain-data.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { plainFileList } from './pack-plain-data.js';

const ITEM_BY_ID = new Map([['a', { id: 'a', name: 'Legacy' }], ['b', { id: 'b', name: 'Legacy' }], ['c', { id: 'c', name: 'Cloud: as read' }]]);
const PLAIN = {
	extension: '.yaml',
	fileNameOf: (name) => name.replace(/[:/]/g, '-') || 'thing',
	fileNameProblem: (fileName) => (fileName.includes('/') ? 'A file name cannot contain /.' : ''),
};
const said = (list) => list.map((one) => [one.fileName, one.text, one.isTyped, one.problem]);

test('a file is named after its thing, under the name given for the export when there is one, and no two alike', () => {
	const list = plainFileList([{ id: 'a' }, { id: 'b' }, { id: 'c', name: 'Cloud' }, { id: 'gone' }], ITEM_BY_ID, PLAIN);
	assert.deepEqual(said(list), [['Legacy.yaml', 'Legacy.yaml', false, ''], ['Legacy (2).yaml', 'Legacy (2).yaml', false, ''], ['Cloud.yaml', 'Cloud.yaml', false, ''], ['gone.yaml', 'gone.yaml', false, '']]);
	assert.deepEqual(list.map((one) => one.name), ['Legacy', 'Legacy', 'Cloud', 'gone']);
	assert.deepEqual(said(plainFileList([{ id: 'c' }], ITEM_BY_ID, PLAIN)), [['Cloud- as read.yaml', 'Cloud- as read.yaml', false, '']]);
});

test('a name typed is kept as it is typed, its extension added, and the others are made apart from it', () => {
	const list = plainFileList([{ id: 'a' }, { id: 'b' }, { id: 'c' }], ITEM_BY_ID, PLAIN, { b: 'legacy', c: ' source.YAML ' });
	assert.deepEqual(said(list), [['Legacy (2).yaml', 'Legacy (2).yaml', false, ''], ['legacy.yaml', 'legacy', true, ''], ['source.YAML', ' source.YAML ', true, '']]);
});

test('a name left empty, a name the app refuses and a name another file has are said, whatever the case', () => {
	const list = plainFileList([{ id: 'a' }, { id: 'b' }, { id: 'c' }], ITEM_BY_ID, PLAIN, { a: 'Same', b: 'same.yaml', c: '  ' });
	assert.deepEqual(list.map((one) => one.problem), ['Another file has this name.', 'Another file has this name.', 'Enter a file name.']);
	assert.equal(plainFileList([{ id: 'a' }], ITEM_BY_ID, PLAIN, { a: 'a/b' })[0].problem, 'A file name cannot contain /.');
	// an app that checks no name and names no extension
	assert.deepEqual(said(plainFileList([{ id: 'a' }], ITEM_BY_ID, { fileNameOf: (name) => name }, { a: 'x' })), [['x', 'x', true, '']]);
});
