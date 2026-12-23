// The things an export chose, written as files of their own instead of a pack (PackPanel.jsx, pack.plain): the name of
// the file of each. Pure: nothing of React, of the host or of an app.
//
//   plainFileList(chosenList, itemById, plain, typedBy?, nameOf?)   [{ id, name, fileName, text, isTyped, problem }]

// The file of each thing chosen, in their order: [{ id, name, fileName, text, isTyped, problem }]. A name typed for
// one (typedBy: { id: text }) is kept as it is typed; the others are named after their things (the name given for
// the export, else their own), a number after it when another file has that name. fileName: with its extension;
// text: what its field shows (what was typed, else fileName); problem: why it cannot be written so (English, ''
// when it can): what the app refuses of a name, a name left empty, a name another file has, whatever its case (a
// folder of Windows holds one of them)
export function plainFileList(chosenList, itemById, plain, typedBy = {}, nameOf = (item) => item.name) {
  const extension = plain.extension ?? '';
  const full = (text) => (!extension || text.toLowerCase().endsWith(extension.toLowerCase()) ? text : `${text}${extension}`);
  const typedOf = (id) => (typedBy[id] === undefined ? null : full(String(typedBy[id]).trim()));
  const countBy = new Map();
  for (const one of chosenList) {
    const typed = typedOf(one.id);
    if (typed !== null) countBy.set(typed.toLowerCase(), (countBy.get(typed.toLowerCase()) ?? 0) + 1);
  }
  const taken = new Set(countBy.keys());
  return chosenList.map((one) => {
    const item = itemById.get(one.id);
    const name = one.name || (item ? nameOf(item) : '') || one.id;
    const typed = typedOf(one.id);
    if (typed !== null) {
      const problem = !String(typedBy[one.id]).trim() ? 'Enter a file name.' : (plain.fileNameProblem?.(typed) || (countBy.get(typed.toLowerCase()) > 1 ? 'Another file has this name.' : ''));
      return { id: one.id, name, fileName: typed, text: String(typedBy[one.id]), isTyped: true, problem };
    }
    const stem = plain.fileNameOf(name, item);
    let fileName = `${stem}${extension}`;
    for (let count = 2; taken.has(fileName.toLowerCase()); count += 1) fileName = `${stem} (${count})${extension}`;
    taken.add(fileName.toLowerCase());
    return { id: one.id, name, fileName, text: fileName, isTyped: false, problem: plain.fileNameProblem?.(fileName) ?? '' };
  });
}
