// What TreePick (TreePick.jsx) works out of its tree and of what was chosen: nothing here draws, so it is
// tested without a browser.
//
//   leafListUnder(itemList, folderId)      the things under a folder that are no folders, in the order they stand
//   tickOfFolder(itemList, folderId, chosenSet, canChoose)   true | false | 'some' | null (nothing to choose in it)
//   chosenAdd(chosenList, idList, goesWithOf)     those added at the end, each followed by what goes with it
//   chosenRemove(chosenList, idList)
//   chosenMove(chosenList, id, { beforeId, afterId })   one put right before another, right after one, or last
//   chosenRename(chosenList, id, name, nameOwn)   the name it is given there; its own name again takes the name away

const childListBy = (itemList) => {
  const by = new Map();
  for (const item of itemList) {
    const key = item.parentId ?? null;
    if (!by.has(key)) by.set(key, []);
    by.get(key).push(item);
  }
  return by;
};

export function leafListUnder(itemList, folderId) {
  const by = childListBy(itemList);
  const out = [];
  const walk = (parentId) => {
    for (const item of by.get(parentId) ?? []) {
      if (item.isFolder) walk(item.id);
      else out.push(item);
    }
  };
  walk(folderId);
  return out;
}

export function tickOfFolder(itemList, folderId, chosenSet, canChoose = () => true) {
  const leafList = leafListUnder(itemList, folderId).filter((item) => canChoose(item) || chosenSet.has(item.id));
  if (!leafList.length) return null;
  const count = leafList.filter((item) => chosenSet.has(item.id)).length;
  return count === 0 ? false : count === leafList.length ? true : 'some';
}

// idList added at the end in their order, each followed by what goes with it (goesWithOf(id): ids, taken
// through: what goes with what goes with it); one chosen already stays where it is
export function chosenAdd(chosenList, idList, goesWithOf = () => []) {
  const seen = new Set(chosenList.map((one) => one.id));
  const out = [...chosenList];
  const add = (id, depth) => {
    if (seen.has(id) || depth > 32) return;
    seen.add(id);
    out.push({ id });
    for (const other of goesWithOf(id) ?? []) add(other, depth + 1);
  };
  for (const id of idList) add(id, 0);
  return out;
}

export function chosenRemove(chosenList, idList) {
  const gone = new Set(idList);
  return chosenList.filter((one) => !gone.has(one.id));
}

export function chosenMove(chosenList, id, { beforeId, afterId } = {}) {
  const moved = chosenList.find((one) => one.id === id);
  if (!moved) return chosenList;
  const rest = chosenList.filter((one) => one.id !== id);
  const beside = beforeId ?? afterId;
  const at = beside === undefined || beside === null ? -1 : rest.findIndex((one) => one.id === beside);
  if (at < 0) return [...rest, moved];
  const index = beforeId !== undefined && beforeId !== null ? at : at + 1;
  return [...rest.slice(0, index), moved, ...rest.slice(index)];
}

export function chosenRename(chosenList, id, name, nameOwn = '') {
  const said = String(name ?? '').trim();
  return chosenList.map((one) => {
    if (one.id !== id) return one;
    const { name: _before, ...rest } = one;
    return said && said !== nameOwn ? { ...rest, name: said } : rest;
  });
}
