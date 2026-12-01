// What the components of the Material UI kit take from the app or the page they are drawn in (README.md#the-host):
// its words, its store, what it remembers, its kinds of things, and a few pieces only it can draw.
// Every app gives it once, before it draws anything, with hostSet; what is not given keeps the default
// below, which draws something sensible and does nothing more. A component reads it while it draws,
// so an observable given here (store.busy, the language t reads) is followed by an observer drawing it.
//
//   hostSet({
//     t(text, values)            every text a component draws (the app's own language); default: the
//                                English text, {name} replaced by values.name
//     store: {
//       busy: { [key]: boolean } a button busy while its key is (ActionButton busyKey)
//       go(path)                 a link to a thing of the app followed (ResourceLink)
//       graph: { get(path) }     what a path names: { kind, label, status } (ResourceLink)
//       dialogOpen(kind, param)  a dialog of the app asked for (RenameButton asks 'rename', { path, name })
//       noticeSet(tone, text)    a short message (LogList: a line copied)
//     }
//     resource: {
//       KIND: { [kind]: { icon, tone } }   icon a word of iconByName, tone a color of the palette
//       statusToneOf(status)     the tone of a state (a chip, a mark)
//       statusColorOf(status)    optional: the color of StatusChip for a state of the app's own (a
//                                color of the palette), else the kit's for the states of a run
//       pathIsRenamable(path)    whether a title offers Rename (Page)
//     }
//     uiState: { get(key), set(key, value), defaultOf(key) }   what is remembered of how the app was left
//                                (the widths of a table); default: kept in memory only
//     iconByName: { [word]: Component }   the icons a kind names (ResourceIcon); an app drawing card
//                                diagrams gives CARD_ICON_BY_NAME of react-doc's card diagram
//     DiagramStill               a component drawing a card diagram without a canvas (IconTree,
//                                LogicDiagram): an app drawing card diagrams gives it
//     folderPick()               async: a folder chosen by the person (its path), or null; given only
//                                where a folder can be chosen (FolderField shows its Choose… then)
//     EditValueInline            the field a name is typed in where it stands (DeskNameField): a page of
//                                react-doc gives react-doc's own
//   })
const textFill = (text, values) => (values ? String(text).replace(/\{(\w+)\}/g, (whole, name) => (values[name] === undefined ? whole : String(values[name]))) : text);

const memory = new Map();

export const host = {
  t: textFill,
  store: {
    busy: {},
    go: () => {},
    graph: { get: () => null },
    dialogOpen: () => {},
    noticeSet: () => {},
  },
  resource: {
    KIND: {},
    statusToneOf: () => null,
    pathIsRenamable: () => false,
  },
  uiState: {
    get: (key) => memory.get(key),
    set: (key, value) => { memory.set(key, value); },
    defaultOf: () => undefined,
  },
  iconByName: {},
  DiagramStill: null,
  folderPick: null,
  EditValueInline: null,
};

// what the app gives: any of the keys above; store, resource and uiState replace the default whole
export function hostSet(given) {
  for (const [key, value] of Object.entries(given ?? {})) {
    if (!(key in host)) throw new Error(`hostSet: ${key} is not a part of the host of the Material UI kit (mui/host.js)`);
    if (value !== undefined) host[key] = value;
  }
}

// the words of a component, in the app's language
export const t = (text, values) => host.t(text, values);
