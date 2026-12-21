// The steps of a folder's path, each a folder gone back to by a click (FolderPick). Pure.
//
//   pathStepList(path)   [{ label, path }]: from the root down to the folder itself
//     C:\Users\me         C:\ · Users · me
//     \\host\share\a      \\host\share · a           (a share is one step: nothing above it is gone to)
//     /Users/me           / · Users · me
//
// The path is kept as it was written (a mapped drive stays Z:\, never its server): each step is the
// path cut after one more of its names, in its own separators.

export function pathStepList(path) {
	const said = String(path ?? '');
	if (!said) return [];
	const isWindows = /^[A-Za-z]:/.test(said) || said.startsWith('\\\\') || said.startsWith('//');
	const separator = isWindows ? (said.includes('\\') ? '\\' : '/') : '/';
	const partList = said.split(/[\\/]+/).filter(Boolean);
	let rootLabel;
	let root;
	let rest;
	if (said.startsWith('\\\\') || said.startsWith('//')) {
		// a share: \\host\share is where it starts
		rootLabel = `${separator}${separator}${partList.slice(0, 2).join(separator)}`;
		root = rootLabel;
		rest = partList.slice(2);
	} else if (isWindows) {
		rootLabel = `${partList[0]}${separator}`;
		root = rootLabel;
		rest = partList.slice(1);
	} else {
		rootLabel = '/';
		root = '/';
		rest = partList;
	}
	const stepList = [{ label: rootLabel, path: root }];
	let now = root;
	for (const part of rest) {
		now = now.endsWith(separator) ? `${now}${part}` : `${now}${separator}${part}`;
		stepList.push({ label: part, path: now });
	}
	return stepList;
}
