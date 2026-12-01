// How an app built by vite takes react-comp-misc from a checkout of it (README.md#an-app-built-by-vite),
// rather than from its own node_modules: the app's vite config spreads these into resolve.alias and
// resolve.dedupe. Loaded by node with the config (commonjs), never bundled.
//
//   const { kitAliasList, kitDedupeList } = require(path.join(reactCompMisc, 'mui', 'vite.cjs'));
//   resolve: { alias: [...kitAliasList(reactCompMisc), …], dedupe: [...kitDedupeList(reactCompMisc), …] }
const path = require('node:path');

// the entries of the package by their names, each its own module: an app taking only the mui part
// never takes the mobx part's index with it, nor the desk's stylesheet, nor codemirror
function kitAliasList(dir) {
  return [
    { find: /^@wwf971\/react-comp-misc$/, replacement: path.join(dir, 'mobx', 'index.js') },
    { find: /^@wwf971\/react-comp-misc\/mobx$/, replacement: path.join(dir, 'mobx', 'index.js') },
    { find: /^@wwf971\/react-comp-misc\/mui$/, replacement: path.join(dir, 'mui', 'index.jsx') },
    { find: /^@wwf971\/react-comp-misc\/mui\/desk$/, replacement: path.join(dir, 'mui', 'desk', 'index.js') },
    { find: /^@wwf971\/react-comp-misc\/(mui|mobx)\/(.+)$/, replacement: `${dir}/$1/$2` },
  ];
}

// the libraries the kit draws with, which are the app's (its peer dependencies, and mobx): one copy of
// each, found from the app's root, never a second one found beside the kit
function kitDedupeList(dir) {
  const declared = require(path.join(dir, 'package.json'));
  return [...new Set([...Object.keys(declared.peerDependencies ?? {}), 'mobx', 'mobx-react-lite'])];
}

module.exports = { kitAliasList, kitDedupeList };
