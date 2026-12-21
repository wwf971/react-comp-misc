// Where a row dragged over a table drawn as a tree would go (TreeTable.jsx). Pure: tested by
// tree-table-data.test.mjs.
//
//   rowList        [{ key, parentKey, depth, isFolder, isOpen }]: the rows as they are drawn, one under
//                  the other; what a folder holds follows it while it is open
//   dragKey        the row dragged
//   index, part    the row the pointer is on, and how far down in it (0 its top, 1 its bottom)
//   depthWanted    how deep the pointer asks for: the depth of the row dragged, and a step more or less
//                  for each indent the pointer went to the right or the left since
//   isPlaced(parentKey)   whether the things of a folder stand where a person puts them. where they do
//                  not (they are sorted), a row is put into it and finds its place by itself
//   whyNot(parentKey)     why the row does not go into that folder ('' : it does)
//
// -> null                                   nothing would change, or there is no such row
//    { why, parentKey }                     it does not go there, and why
//    { isInto: true, parentKey }            into the folder, at no place of its own
//    { parentKey, beforeKey?, afterKey?, lineIndex, depth }   between two rows: right before, or right
//                                           after, one it then stands with; the line is drawn over the
//                                           row lineIndex (rowList.length: under the last), from depth on
export function treeTableDropGet({ rowList, dragKey, index, part, depthWanted = 0, isPlaced = () => true, whyNot = () => '' }) {
  const rowByKey = new Map(rowList.map((row) => [row.key, row]));
  const dragged = rowByKey.get(dragKey);
  const over = rowList[index];
  if (!dragged || !over) return null;
  // a folder never goes into itself, nor into what it holds
  const isWithin = (key) => {
    for (let at = key; at !== null && at !== undefined; at = rowByKey.get(at)?.parentKey) if (at === dragKey) return true;
    return false;
  };
  const into = (parentKey) => {
    if (isWithin(parentKey)) return null;
    const why = whyNot(parentKey);
    if (why) return { why, parentKey };
    return parentKey === dragged.parentKey ? null : { isInto: true, parentKey };
  };
  // the middle of a folder is the folder
  if (over.isFolder && part > 0.25 && part < 0.75) return over.key === dragKey ? null : into(over.key);

  // else the edge between two rows
  const lineIndex = part < 0.5 ? index : index + 1;
  const above = rowList[lineIndex - 1];
  const below = rowList[lineIndex];
  // the places at this edge, each in one folder: first in the folder above when it is open; else after
  // the row above, and after each folder that ends here, out to the folder of the row below
  const placeList = [];
  if (!above) placeList.push({ parentKey: below.parentKey, beforeKey: below.key, depth: below.depth });
  else if (above.isOpen && below?.parentKey === above.key) placeList.push({ parentKey: above.key, beforeKey: below.key, depth: below.depth });
  else {
    const depthMin = below?.depth ?? 0;
    for (let row = above; row && row.depth >= depthMin; row = rowByKey.get(row.parentKey)) placeList.push({ parentKey: row.parentKey, afterKey: row.key, depth: row.depth });
  }
  const place = placeList.reduce((best, one) => (Math.abs(one.depth - depthWanted) < Math.abs(best.depth - depthWanted) ? one : best));
  if (isWithin(place.parentKey)) return null;
  if (!isPlaced(place.parentKey)) return into(place.parentKey);
  const why = whyNot(place.parentKey);
  if (why) return { why, parentKey: place.parentKey };
  // where it stands already: beside itself, or beside the one it stands beside
  if (place.parentKey === dragged.parentKey) {
    const siblingList = rowList.filter((row) => row.parentKey === dragged.parentKey);
    const at = siblingList.findIndex((row) => row.key === dragKey);
    if ([dragKey, siblingList[at + 1]?.key].includes(place.beforeKey) && place.beforeKey !== undefined) return null;
    if ([dragKey, siblingList[at - 1]?.key].includes(place.afterKey) && place.afterKey !== undefined) return null;
  }
  return { ...place, lineIndex };
}
