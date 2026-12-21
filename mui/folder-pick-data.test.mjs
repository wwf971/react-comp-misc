// node --test mui/folder-pick-data.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { pathStepList } from './folder-pick-data.js';

test('a path of a drive is cut into its folders, from the drive down', () => {
	assert.deepEqual(pathStepList('C:\\Users\\me'), [{ label: 'C:\\', path: 'C:\\' }, { label: 'Users', path: 'C:\\Users' }, { label: 'me', path: 'C:\\Users\\me' }]);
	assert.deepEqual(pathStepList('Z:\\'), [{ label: 'Z:\\', path: 'Z:\\' }]);
	assert.deepEqual(pathStepList('Z:\\docs\\'), [{ label: 'Z:\\', path: 'Z:\\' }, { label: 'docs', path: 'Z:\\docs' }]);
});

test('a share is one step, and a path of slashes keeps its slashes', () => {
	assert.deepEqual(pathStepList('\\\\nas\\Data\\photos'), [{ label: '\\\\nas\\Data', path: '\\\\nas\\Data' }, { label: 'photos', path: '\\\\nas\\Data\\photos' }]);
	assert.deepEqual(pathStepList('/Users/me'), [{ label: '/', path: '/' }, { label: 'Users', path: '/Users' }, { label: 'me', path: '/Users/me' }]);
	assert.deepEqual(pathStepList('/'), [{ label: '/', path: '/' }]);
	assert.deepEqual(pathStepList(''), []);
});
