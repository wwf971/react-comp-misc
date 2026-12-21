// Which parts of a document are folded (DocumentSheet.jsx): all of them or none, but those a reader folded or opened
// one by one. A part inside a folded one is not drawn, so it cannot be listed: kept this way, folding everything needs
// no list of what there is.
//
//   fold     { isAllFolded, exceptList }    exceptList: the ids of the parts that are the other way round
export const FOLD_NONE = { isAllFolded: false, exceptList: [] };
export const FOLD_ALL = { isAllFolded: true, exceptList: [] };

export const foldIs = (fold, id) => Boolean(fold?.isAllFolded) !== Boolean(fold?.exceptList?.includes(id));

export const foldToggle = (fold, id) => {
  const exceptList = fold?.exceptList ?? [];
  return { isAllFolded: Boolean(fold?.isAllFolded), exceptList: exceptList.includes(id) ? exceptList.filter((one) => one !== id) : [...exceptList, id] };
};
