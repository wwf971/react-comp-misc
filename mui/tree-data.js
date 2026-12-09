// What the tree of the app (TreeView.jsx) draws, worked out from the things it is given, and which
// folders that appear new it folds (IconTree.jsx too): nothing here draws, so it is tested without a
// browser (frontend/tests/tree.test.mjs).

// where a text holds the words searched for: [[from, to]], none when nothing is searched
export function matchRangeList(text, query) {
  const needle = (query ?? '').trim().toLowerCase();
  if (!needle) return [];
  const hay = String(text ?? '').toLowerCase();
  const out = [];
  for (let at = hay.indexOf(needle); at >= 0; at = hay.indexOf(needle, at + needle.length)) out.push([at, at + needle.length]);
  return out;
}


// The rows of a tree as they are drawn, from the top: each thing under its folder, a level deeper;
// what a folded folder holds is left out. With a search, only what matches, the folders it stands
// in (open, whatever the reader folded) and what a matching folder holds.
// Answers { rowList: [{ item, level, isFolder, isOpen, isMatch }], matchCount }
export function treeRowListBuild(itemList, foldedSet, query = '') {
  const childListBy = new Map();
  for (const item of itemList) {
    const key = item.parentId ?? null;
    if (!childListBy.has(key)) childListBy.set(key, []);
    childListBy.get(key).push(item);
  }
  const needle = query.trim().toLowerCase();
  const isMatchOf = (item) => needle !== '' && String(item.name ?? '').toLowerCase().includes(needle);
  // of each thing, whether something under it matches
  const insideBy = new Map();
  const insideOf = (item) => {
    if (insideBy.has(item.id)) return insideBy.get(item.id);
    insideBy.set(item.id, false);
    const found = (childListBy.get(item.id) ?? []).some((child) => isMatchOf(child) || insideOf(child));
    insideBy.set(item.id, found);
    return found;
  };
  const rowList = [];
  let matchCount = 0;
  const walk = (parentId, level, isUnderMatch) => {
    for (const item of childListBy.get(parentId) ?? []) {
      const isMatch = isMatchOf(item);
      if (needle && !isMatch && !insideOf(item) && !isUnderMatch) continue;
      if (isMatch) matchCount += 1;
      const isFolder = Boolean(item.isFolder);
      const isOpen = isFolder && (needle && insideOf(item) ? true : !foldedSet.has(item.id));
      rowList.push({ item, level, isFolder, isOpen, isMatch });
      if (isOpen) walk(item.id, level + 1, isUnderMatch || isMatch);
    }
  };
  walk(null, 0, false);
  return { rowList, matchCount };
}

// the ids holding a thing: its folder, the folder of that, up to the top (itemById: id to { parentId })
export function treeHolderSetOf(itemById, id) {
  const out = new Set();
  for (let at = itemById.get(id)?.parentId; at !== null && at !== undefined && !out.has(at); at = itemById.get(at)?.parentId) out.add(at);
  return out;
}

// Folders that appear new start folded (knownIdList of TreeView and IconTree). The caller keeps what the
// tree has shown (knownIdList; null while nothing is kept); the tree says
//   idList          what it keeps track of now: its folders (an icon tree: whatever has a fold or a dot)
//   seenSet         the ids of anything it has drawn since it was made: a folder that was a leaf a moment
//                   ago is no new folder
//   foldableIdSet   given: those of idList that a fold does something to now (a dot holds nothing)
//   keepOpenSet     what holds the one shown: never folded by this, so the one shown stays in sight
// Answers { foldIdList, knownIdList }: the new ones to fold, and the list to keep now (idList: what is
// gone is dropped, so it comes back folded), or null when it holds what the one given holds. With
// knownIdList null nothing is new: what is there the first time is taken as it is
export function treeFoldNewOf(idList, knownIdList, { seenSet = new Set(), foldableIdSet = null, keepOpenSet = new Set() } = {}) {
  if (!Array.isArray(knownIdList)) return { foldIdList: [], knownIdList: [...idList] };
  const knownSet = new Set(knownIdList);
  const nowSet = new Set(idList);
  const foldIdList = idList.filter((id) => !knownSet.has(id) && !seenSet.has(id) && !keepOpenSet.has(id) && (!foldableIdSet || foldableIdSet.has(id)));
  const isSame = knownSet.size === nowSet.size && idList.every((id) => knownSet.has(id));
  return { foldIdList, knownIdList: isSame ? null : [...nowSet] };
}

// the measures of a row of TreeView, which treeHeadMarkOf reads
export const ROW_HEIGHT = 28;
export const HEAD_PAD = 6;
export const ARROW = 16;
export const ARROW_GAP = 4;

// where the mark of a folder head stands in a TreeView (isHeadFolder): its middle from the top left of
// the tree, and about half its size, so a line drawn to it stops at its edge
export function treeHeadMarkOf({ rowHeight = ROW_HEIGHT, isHeadArrowShown = true } = {}) {
  return { x: HEAD_PAD + (isHeadArrowShown ? ARROW + ARROW_GAP : 0) + 8, y: rowHeight / 2, radius: 9 };
}
