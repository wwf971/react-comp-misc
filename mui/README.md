# The Material UI kit

`mui/` is the part of react-comp-misc drawn with Material UI: general components for apps and pages, in one look (the look of react-doc). The rest of the package, its components of React and MobX, is `mobx/` (its root import, `@wwf971/react-comp-misc`). The two parts are separate entries: **a project that takes only this kit never takes the mobx part's index with it**, and the kit takes from the mobx part only the few modules it draws with (the folder view under the desk's table), each by its own file.

<a id="which-component"></a>

## Which component for which need

**Before writing a piece of UI in an app or a page drawn with Material UI, find it here and use it**; what it lacks is added to it here, general. A hand-made table, tree, dialog, search field or switch beside these is a second copy to keep right, and drifts. The header comment of each file says what it is, what it keeps and what it takes. `/mui` is `@wwf971/react-comp-misc/mui`; a file is `@wwf971/react-comp-misc/mui/<file>`.

| need | component | from |
| --- | --- | --- |
| the page of a thing and its parts; its head kept in sight while it scrolls | `Page`, `Section`, `PartCard`, `TitleLine`, `HeadLine`, `StickyHead` (`Page` has it); cards in columns: `CardColumns` | `/mui`; `CardColumns.jsx` |
| rows in columns, widths resized by the reader and remembered | `DataTable` (`tableId`; `isFill`: as tall as a pane, its sideways scrollbar at the pane's bottom; `chosenKey`: a row, or several (a list), chosen and marked, the first scrolled into sight when the choice changes: the rows of a thing pointed at elsewhere), its row buttons `RowActions`; a cell that grows without moving its column: `CellFill`, `countPad` | `/mui` |
| many rows read a page at a time: which of how many are shown, the page before and after, the rows a page holds | `PagerBar` (the caller keeps `offset` and `limit` and reads the page; `pagerOffsetOf`) | `PagerBar.jsx` |
| <a id="rows-without-end"></a>**rows of any number** (a million files found), drawn only where they are seen and read a window at a time as the reader scrolls (`onRangeNeed`); selected as a file manager selects (a click, Ctrl/⌘, Shift, the arrows, Ctrl+A; ranges, so all of a million is one), opened by a double click or Enter, a menu on the right button, **dragged out** (the caller starts the system's drag); columns resized and sorted by their heads | `VirtualTable`; the selection and the scrolling, pure: `virtual-table-data.js` | `VirtualTable.jsx` |
| what a search matched marked in a text it found (a name, a path), by the browser's highlights: nothing wraps the marks, nothing moves | `MarkedText` (`markList`: ranges the search answered) | `MarkedText.jsx` |
| rows a person puts in order | `ReorderTable` (`disabledWhy`; a press on its handle or arrows never opens the row); the order kept as a rank per thing, written as few as can be: `rankMove` ([Ranks and order](#ranks)) | `ReorderTable.jsx`; `rank.js` |
| <a id="order-switch"></a>which order a list is shown in: the person's own (dragged) or by a column, either way up | `OrderSwitch`, the pure `orderApply` / `orderOf` ([Ranks and order](#order)) | `OrderSwitch.jsx`; `list-order.js` |
| a page in two modes (a canvas, its sections), or many things as icons or a list; things read or changed where they are shown (**View / Edit**, the edit mode of a desk or a portal: both states in sight, never one button whose words could be the state or the action) | `PageModeSwitch` with `pageModeListOf`, `viewModeListOf` or `editModeListOf` (`isIconOnly` in a narrow bar); a state of two sides (Off / On) with a list of its own; a side that cannot be chosen now greyed with why (`disabledWhy` of the mode) | `PageModeSwitch.jsx` |
| many things of one kind as icons or as a list, as a file manager shows files | `ItemGallery` (`look: document` for a thing that is a document; `onReorder`: tiles and rows dragged in the person's order) | `ItemGallery.jsx` |
| a thing read as a document, read only | `DocumentSheet`, `DocumentSection`, `DocumentPart` | `DocumentSheet.jsx` |
| something made through choices that decide what comes next | `StepDialog`: a questionnaire, one question a step; a question of a few answers: `ChoiceCards` | `StepDialog.jsx` |
| a form to create or edit something | `FormDialog` (`actionWhy`), `FormStack`, `SelectField` (searched where it opens), `NameField`, `CheckList`, `FolderField` | `/mui`; `FormFields.jsx` |
| details in a popup; a thing read whole in a popup | `DetailDialog`; `DetailDialog isLarge` | `/mui` |
| a number typed, stepped or dragged sideways (never a TextField of type number); typed finer than it steps (`precision`: a width typed as 1.25, moved by 0.5) | `NumberField` | `NumberField.jsx` |
| a list searched by words; a whole app found by words (a desk's bar); how the words are read beside them (case, regular expressions: small toggles, `end`) | `SearchField` (`className="desk-kit-find" fullWidth={false}` in a bar; `end`), the words read by `wordListOf` | `/mui`; `name-match.js` |
| **things kept to be taken again, as a browser's bookmark bar**: chips wrapping onto more lines, folders opening menus as deep as they go, dragged into another order or into a folder; after a line, a second group of no order of its own (what was used lately), dragged among the first to be kept | `BookmarkBar` (`onMove`, `onTailDrop`, `onMenu`); the order is the caller's (ranks: `rankMove`) | `BookmarkBar.jsx` |
| a button running an action, greyed out with its reason | `ActionButton` (`disabledWhy`), `WhyDisabled` around any other control; several actions behind one icon: `ActionMenu` (an entry's `detail`: a line under it, so entries of one kind read side by side; `isDividerBefore`: a rule between groups); **a usual action with its other choices beside it in one frame** (a split button: the button does the usual, the caret inside the frame opens every choice): `ActionMenu` with `primary`, greyed out with its reason by `disabled` + `disabledWhy` | `/mui` |
| <a id="a-menu-at-the-pointer"></a>the menu of something at the pointer (a right click on a row, a chip, the empty room): commands with their keys, menus under them, lines, a greyed entry saying why | `PointMenu` (`at`, `itemList`: the entries of `MenuBar`'s menus) | `MenuBar.jsx` |
| <a id="one-menu-at-a-time"></a>a menu of the app's own opened at a point (a Material UI `Menu` or `Popover` with its own lines: a right click on a row, a tile, a title, the empty space; a ⋯) | `pointMenuProps(point, onClose)` spread into it, never `anchorPosition` written by hand: **one menu is open at a time on the whole page**. `eventIsOwn(event)` for whatever opens a menu on a right click of its own ([One menu at a time](#one-menu-at-a-time-rule)) | `menu-point.js` (also from `/mui/desk`) |
| the icon of exporting (an arrow up, out of the tray) and of importing (an arrow down, into it), on a button, a menu entry or the action of a dialog | `ExportIcon`, `ImportIcon` (the props of an icon: `fontSize`, `sx`): never another arrow for either | `/mui` |
| what a locked file (a pack kept with the hash of every file it holds) is to its lock, wherever it is read: intact, one quiet line with a lock and its hash (copied by a click); changed since, a red warning saying what changed, above the rest. The check is the caller's | `PackLock` (`integrity`, `problemOf`, `action`), or its two halves `PackLockLine`, `PackLockAlert` | `PackLock.jsx` |
| <a id="a-bar-of-controls"></a>the controls of something drawn elsewhere, stood among the host's own (the bar of a mode of a react-doc frontend object, handed by `onBarChange`): buttons, a choice side by side, a menu whose entries have their own buttons, a line between groups | `ControlBar` (`controlList`, `message`; every word the caller's) | `ControlBar.jsx` |
| a state, label and value, progress, an empty place | `StatusChip`, `KeyValue`, `Bar`, `Empty`; chips narrowing a view: `BarChip`, `FilterChipSet` | `/mui` |
| naming a thing anywhere, with its mark; renaming it | `ResourceLink`, `ResourceLinkList`, `ResourceIcon`, `NameCell` (`isWrapAllowed`: a long name breaks in a table short of room); `RenameButton` | `/mui` |
| a name typed where it is shown (a row, a tab): its whole name chosen, Enter or leaving says it, Escape gives it up | `RenameField` (`TreeView` and `TabStrip` type their names with it) | `RenameField.jsx` |
| the few basic things of something, alike | `FactTileGrid`, `FactTile` | `FactTile.jsx` |
| words bold while chosen, as wide either way (never a `fontWeight` by a condition) | `SteadyText` | `SteadyText.jsx` |
| the language of an app, at the right of its head: a small button naming it (an icon of translation, its short name, a chevron) and the languages under it, the one shown ticked | `LanguageButton` (`languageList`, `code`, `onChoose`) | `LanguageButton.jsx` |
| <a id="the-chrome-of-a-window"></a>the frame of a classic desktop program, in an app with its own window: **a menu bar** (File, Edit, View: a menu opened by a press, the next one by the pointer moving on, closed by a press anywhere else, the bar's empty room included, or by leaving the window; an entry with its key at its right, a state ticked, a menu under it; what stands right after the names and at the right end is the caller's), **a toolbar of large buttons** (an icon over its word; a count on its icon, what waits there; a small arrow beside a button opens its menu; what finds no room stands under » instead of being cut), **the tabs of what is open** (a + right after the last tab, the caller's: `after`; closed by a cross or the middle button, a mark on a tab holding something not saved, dragged into another order, scrolled by the wheel and two arrows, a menu on a right click, **a name typed in its place**, asked by the caller's menu or a double click: `onRename`, `renameAskId`), **a status bar** (facts in cells of fixed widths, figures of one width) | `MenuBar`, `ToolRibbon`, `TabStrip`, `StatusBar`: every word and what each entry does is the caller's; an entry or a button greyed out says why (`disabledWhy`); a press the page does not see (on its window's title bar) is said by `menuAllClose()`, which closes every menu open | `MenuBar.jsx`, `ToolRibbon.jsx`, `TabStrip.jsx`, `StatusBar.jsx` |
| a key of the keyboard chosen by pressing it (the field of a table of shortcuts): a press starts listening, the next key with its modifiers is the key; Escape leaves it as it was, Backspace clears it; **or chosen with buttons** (its keyboard button: the modifiers as toggles, the keys the grammar knows in groups), for a key whose press never reaches the page (held by another program, or by the app's own key of the whole system); what is wrong with it (taken twice, refused by the system) said under it | `HotkeyField` (`keyOfEvent`, `labelOf`: how a key is written is the caller's grammar), `HotkeyPick` (the buttons alone); the arithmetic: `hotkey-table.js` | `HotkeyField.jsx` |
| <a id="a-table-of-shortcuts"></a>**the table of an app's shortcuts**: every command with its group and its keys (a first, a second), found by its name or a key typed ("ctrl shift t"), or by a key pressed; a key given to two commands said under both; where a command answers (in the window, everywhere) chosen beside it; back to the default keys | `HotkeyTable` (`rowList`, `onKeyChange`, `keyCanonical`, `scopeTitle`/`onScopeChange`, `onReset`; `hotkeyHasClash` refuses a save) | `HotkeyTable.jsx` |
| <a id="a-span-of-time"></a>**a span of time and a part of it kept** (a video cut, a recording trimmed): a ruler of times over a track, the part kept between two handles (brackets outside it), a pointer where the thing stands (pressed or dragged anywhere on the bar: scrubbing), marks along the track (key frames) to which the handles may snap; zoomed around the mouse by Ctrl + the wheel or its buttons and scrolled sideways, the view following the pointer; only what is in sight drawn, for spans of hours. **An animated image (gif) shown a frame at a time** and played by the same code as a video: its ref has a video's `currentTime`, `duration`, `paused`, `play()`, `pause()` and events | `TimelineBar` (`clockText`; the arithmetic: `timeline-data.js`), `AnimatedImage` (ImageDecoder; an `<img>` where there is none) | `TimelineBar.jsx`, `AnimatedImage.jsx` |
| the buttons of a window drawn without the system's title bar (its head line drags it): minimize, maximize or restore, close, as Windows draws them | `WindowButtons` (what each does is the caller's; macOS keeps its own buttons, leave their room) | `WindowButtons.jsx` |
| something wider than its place, scrolled sideways (never an `overflowX: auto` of its own) | `SidewaysScroll` (`DataTable` has it) | `SidewaysScroll.jsx` |
| two panes with an edge the reader drags | `PanelSplit` | `PanelSplit.jsx` |
| folders and what they hold: **the compact tree, the file tree** (searched, renamed, dragged; the menu of a thing on its row and **the menu of what can be made on its empty space**, `spaceMenuOf`, or both drawn by the caller, `onMenu`; a name asked to be typed, `renameAskId`; rows taking what is dragged from elsewhere, `dropPropsOf`; **things ticked**, a box a row and a folder ticked by what it holds, `tickOf` / `onTick`; **buttons on a row**, `actionOf`; a head that stays while the tree scrolls, `isHeadSticky`; **folders that appear new start folded**, what was open or folded staying so, `knownIdList` / `onKnownChange`) | `TreeView`; which folders are new, pure: `treeFoldNewOf` of `tree-data.js` | `TreeView.jsx` |
| many things chosen among many, keeping an order and a name of their own there (what is written somewhere, what is taken of something read): **on the left the tree of what there is, on the right what was chosen**, dragged into order, renamed in its place, taken out; what it starts with is the caller's | `TreePick` (`chosenList`, `whyNotOf`, `goesWithOf`, `isRenamable`); its sums, pure: `tree-pick-data.js` | `TreePick.jsx` |
| things in a hierarchy as marks joined by lines, folded on their forks (items that appear new start folded: `knownIdList` / `onKnownChange`) | `IconTree` (needs the host's `DiagramStill`) | `IconTree.jsx` |
| conditions joined by AND, OR, NOT, edited and drawn (never a second and/or/not tree) | `LogicEditor`, `LogicDiagram`, the pure `logic-expr.js` | `LogicEditor.jsx`, `LogicDiagram.jsx` |
| many things of one kind, each with a state (tasks, workers); as a table, a row a group: its name, its status in two lines (a word, then its numbers, a part a tone), its blocks | `BlockMap` (`columnTitle`, `group.status`, `group.statusPartList`, `group.blockText`; `block.mark`: a short text in a block, the worker on a task going) | `BlockMap.jsx` |
| names as tags under a search; names ticked under a search | `NameTagSearch`, `Highlight`; `NameTickList` | `NameTag.jsx`; `NameTickList.jsx` |
| lines a reader picks and copies; a text put on the clipboard | `LogList`; `textCopy` | `LogList.jsx` |
| small badges saying what a thing is | `TagList` | `TagList.jsx` |
| code written or read | `CodeEditor` (takes codemirror) | `CodeEditor.jsx` |
| two versions of a text compared as git shows a change (lines kept, taken out, put in, numbered on both sides; what changed inside a line), **side by side or in one column** (`layout`: `split`, the version before at the left and the one after at the right, a line taken out beside the line put in for it, row by row, a side with nothing for a row hatched; `unified`, the default, as git prints it), the two versions named over them and kept in sight; **anything else of two versions drawn the same way** (the keys of two versions of a document, a value on each side, under a head saying where); one value changed, its pieces; **a difference of spacing alone drawn apart** (grey, its spaces made visible) | `TextDiff` (`hunkList`, `layout`, `beforeTitle`, `afterTitle`), `DiffColumns` (`sectionList` of rows of two sides, `layout`), `DiffPieces` (`pieceList`), `SpacingText`: the comparison is the caller's; the rows of two sides: `splitRowList` of `text-diff-rows.js` | `TextDiff.jsx` |
| a time shown (with its zone), a size of bytes | `timeShort`, `sizeText`; a moment in ms (a file's time) in this machine's zone: `timeOfMs`; in a table that may be short of room, `TimeText` (breaks between date and clock) | `/mui`; `time-text.js` |
| an app in the whole window drawn as a desk: bar, places (rows, or a file tree of what the places hold), path, a table or icons of what a place holds, names typed in place, a right click on the empty space | `DeskShell`, `DeskBar`, `DeskSide`, `DeskPath`, `DeskTable`, `DeskIconGrid`, `DeskNameField`, `deskSpaceContextMenu`, … ([The desk](#the-desk)) | `/mui/desk` |
| the look: light and dark, dense controls of one height; the fonts of the language shown | `theme` (system), `themeOfMode` (a page's own switch), `themeLanguageSet` ([The theme](#the-theme)) | `theme.js` |

What the components need of the app they are in (its words, store, kinds, diagrams) is given once through [the host](#the-host); an app built by vite takes the kit as [An app built by vite](#an-app-built-by-vite) says.

<a id="pieces"></a>A control used the same way twice becomes a component here, with its line in the table above.

Two pairs do overlapping work and are separate pieces, as each does much the other does not: `TreeView` (a file tree: folds, search, rename, drag) and `DeskSideTree` (a few fixed places always open, with counts and drops: cabinets and drawers, *Everything*); **places a person makes, names and files (folders and what they hold) are a `TreeView` inside `DeskSide`**, never rows of `DeskSideTree` ([How a desk leads](#how-a-desk-leads)); `DataTable` (Material UI's table, widths kept by the host's `uiState`) and `DeskTable` (the folder view, rows dragged).

## Entry points

| import | what | takes with it |
| --- | --- | --- |
| `@wwf971/react-comp-misc/mui` (`index.jsx`) | the pieces every view is made of: `Page`, `Section`, `StickyHead`, `FormDialog`, `DetailDialog`, `DataTable`, `RowActions`, `ActionButton`, `ActionMenu`, `StatusChip`, `ResourceIcon`, `ResourceLink`, `SearchField`, `SelectField`, `KeyValue`, `Empty`, … | Material UI, mobx-react-lite |
| `@wwf971/react-comp-misc/mui/<File>.jsx` | a component of its own: `TreeView`, `IconTree`, `ItemGallery`, `PageModeSwitch`, `StepDialog`, `PanelSplit`, `ReorderTable`, `NumberField`, `NameTag`, `NameTickList`, `TagList`, `LogList`, `LogicEditor`, `LogicDiagram`, `BlockMap`, `DocumentSheet`, `FactTile`, `CardColumns`, `FormFields`, `SidewaysScroll`, `SteadyText`, `WindowButtons`, `MenuBar`, `ToolRibbon`, `TabStrip`, `StatusBar`, `HotkeyField`, `HotkeyTable`, `TimelineBar`, `AnimatedImage`, `LanguageButton`, `CodeEditor`, `OrderSwitch`, `PagerBar`, `TextDiff`, `VirtualTable`, `MarkedText`, `BookmarkBar`, `RenameField`; and their pure modules (`rank.js`, `list-order.js`, `tree-data.js`, `icon-tree-data.js`, `logic-expr.js`, `name-match.js`, `number-value.js`, `block-map-data.js`, `time-text.js`, `timeline-data.js`, `hotkey-table.js`, `virtual-table-data.js`, `text-diff-rows.js`) | only what that file imports: `CodeEditor.jsx` alone takes codemirror |
| `@wwf971/react-comp-misc/mui/desk` | [the desk](#the-desk) | its stylesheet, the folder view of the mobx part |
| `@wwf971/react-comp-misc/mui/theme.js` | [the theme](#the-theme) | |
| `@wwf971/react-comp-misc/mui/host.js` | [the host](#the-host): `hostSet` | |
| `@wwf971/react-comp-misc/mui/material.js` | Material UI as the kit has it | [Material UI from the kit](#material-ui-from-the-kit) |
| `@wwf971/react-comp-misc/mui/i18n-ja.js` | `JA_COMPONENTS`: the Japanese of the words the components draw themselves, keyed by the English text; an app joins it to its own dictionary | |
| `@wwf971/react-comp-misc/mui/i18n-zh.js` | `ZH_COMPONENTS`: their Chinese (simplified), the same keys as `JA_COMPONENTS`; a word added to a component gets both | |
| `mui/vite.cjs` (by its path) | `kitAliasList`, `kitDedupeList` for a vite config | [An app built by vite](#an-app-built-by-vite) |

## The host

The components draw words, follow a store, remember widths, name kinds of things by icons and draw a few things only the app can (a card diagram, a folder chosen in its window). They take all of that from the app they are in, given once before anything is drawn (`host.js`); a library imports nothing of the app it is in:

```js
import { hostSet } from '@wwf971/react-comp-misc/mui/host.js';
hostSet({ t, store, resource: { KIND, statusToneOf, pathIsRenamable }, uiState, iconByName, DiagramStill, folderPick, EditValueInline });
```

| key | what | who reads it | default |
| --- | --- | --- | --- |
| `t(text, values)` | every word a component draws, in the app's language | every component | the English text, `{name}` filled from `values` |
| `store` | `busy[key]`, `go(path)`, `graph.get(path)` (`{ kind, label, status }`), `dialogOpen(kind, param)` (`RenameButton`: `'rename'`, `{ path, name }`), `noticeSet(tone, text)` | `ActionButton`, `ResourceLink`, `RenameButton`, `LogList` | nothing busy, nothing followed |
| `resource` | `KIND[kind]` (`{ icon, tone }`), `statusToneOf(status)`, `pathIsRenamable(path)`; optional `statusColorOf(status)` (the color of a state of the app's own in a `StatusChip`) | `ResourceIcon`, `Page`, `StatusChip` | no kind; a plain mark; the colors of the states of a run |
| `uiState` | `get(key)`, `set(key, value)`, `defaultOf(key)`: what is remembered of how the app was left | `DataTable` (its column widths) | kept in memory |
| `iconByName` | the icon of each word a kind names | `ResourceIcon` | none: a dot |
| `DiagramStill` | a card diagram drawn without a canvas | `IconTree`, `LogicDiagram` | none: only their folds and slots, or nothing |
| `folderPick()` | async: a folder chosen by the person, or `null` | `FolderField` (its *Choose…*) | none: no button |
| `EditValueInline` | the field a name is typed in where it stands | `DeskNameField` | none: the name shown, not typed |

An app gives them in one module imported first by its entry (`src/kit-host.js`, before anything is drawn); a react-doc page gives what its parts need where it draws them (`hostSet({ EditValueInline })` with react-doc's own). **A component reads the host while it draws**, so what is observable there (`store.busy`, the language `t` reads) is followed by an observer drawing it.

## The theme

`theme.js`: the look of react-doc in Material UI, the neutral colors of fumadocs, the Geist font, dense controls of one height (`CONTROL_HEIGHT`, 32), thin outlines, no elevation.

- `theme`: light and dark as the system has them (`prefers-color-scheme`): an app in its own window.
- `themeOfMode(mode)`: the theme of `'light'` or `'dark'`, made once; `pageModeGet()` and `usePageMode()` say and follow the mode of a react-doc page (the class `dark` its switch sets on the root element). The desk is drawn so.

Both carry CSS variables (`var(--mui-palette-…)`), which the components use in their styles. A field fills its place (`fullWidth`); one standing in a row of controls says `fullWidth={false}`.

<a id="the-language-shown"></a>**The fonts follow the language shown: `themeLanguageSet(language)`** (`en`, `ja`, `zh`, `zh-TW`, `ko`), called by the app at its start and whenever its language changes. A Chinese text set in a Japanese font takes the characters Japanese lacks (the simplified 编 辑 请 关 闭 该) from another font, of other strokes and weight, and the line looks patched; a Japanese text in a Chinese font takes Chinese shapes of the kanji. So the language sets the `lang` of the root element and the fonts of its Chinese and Japanese characters first (`CJK_FONT_BY_LANGUAGE` and `cjkLanguageOf` of `font-cjk.js`, pure; the CSS variable `--kit-font-cjk` in the theme's font); an app that never calls it keeps the Japanese ones. What an app draws outside the theme in those characters (an SVG, a canvas) names the fonts of its text's own language from `CJK_FONT_BY_LANGUAGE`.

## The desk

The frame of an app in the whole window, drawn as a desk: a bar, places at the left, the place shown at the right, a table or icons of what a place holds, names typed where they stand. Most of an app that keeps things in places is how any such keeping can be shown, and the desk is that part.

```text
┌ DeskBar ─────────────────────────────────────────────────────────────────────┐
│ [switcher] │ DeskBarTitle  [SearchField]  [the caller's]  DeskBarSpace  [DeskLanguage] [DeskDocPageButton] │
├ DeskSide ─────┬ the place shown (children of DeskShell) ─────────────────────┤
│ DeskSideTree  │ DeskPath                          Everything › A › B         │
│  DeskSideTitle│ the caller's title, buttons, PageModeSwitch isIconOnly [≣|▦] │
│  DeskSideRow  │ DeskTable (FolderView)  or  DeskIconGrid                     │
│               │ DeskNameField: a name typed where it stands                  │
└───────────────┴──────────────────────────────────────────────────────────────┘
  DeskShell: themeOfMode of the page's mode, the frame, what floats over it (after)
```

**The desk knows nothing of what it holds and no language.** The caller gives its places, its words (already translated), its icons and its actions; a part answers with events (`onGo(path)`, `onRowClick(id)`, `onCommit(name)`).

| part | what it draws | file |
| --- | --- | --- |
| <a id="the-frame"></a>`DeskShell` | the frame: the theme of the page's mode (`usePageMode`), its scoped baseline, the bar, the side, the place shown scrolling by itself, `end` (a column of the app at the right of the place shown, in its row: a panel working with what is shown, sizing itself), and `after` (dialogs, a message) over them; `device: mobile` puts the side above; **the edge between the side and the place dragged** when the caller keeps its width (`sideWidth`, `onSideWidthChange`: `PanelSplit`, a double click gives `DESK_SIDE_WIDTH` back); a right click on the empty space of the place (`onSpaceContextMenu`) | `desk/DeskShell.jsx` |
| <a id="the-bar"></a>`DeskBar`, `DeskBarDivider`, `DeskBarTitle`, `DeskBarSpace`, `DeskLanguage`, `DeskDocPageButton` | the bar: what the app is and how much it holds, the language (a button naming it, the languages under it), the way to the pages of the doc page (its icon alone in a narrow window). Its field finding by words is `SearchField` (`className="desk-kit-find"`, `fullWidth={false}`), which gives way first in a narrow window | `desk/DeskBar.jsx` |
| <a id="the-side"></a>`DeskSide`, `DeskSideTitle`, `DeskSideTree`, `DeskSideRow`, `DeskSideNote` | the places at the left, a column: rows of an icon, a name (grey while not given), a word under it, a count, indented by depth, a node's `childList` under it; a title may carry the caller's small button (`action`: what adds to the rows under it); **a `TreeView` stands in it for the places that hold what the place shown lists** (`sx={{ flex: '1 0 auto' }}`: the room under its rows is its empty space); a right click on the side's own empty space (`onSpaceContextMenu`) | `desk/DeskSide.jsx` |
| <a id="a-place"></a>`DeskPath`, `DeskGitChip` | over a place: the way down to it (every step a click away, and a place to drop on), whether git keeps it; list or icons is `PageModeSwitch` with `isIconOnly` and `viewModeListOf` | `desk/DeskPlace.jsx` |
| <a id="the-table"></a>`DeskTable` | what a place holds as rows: the folder view of the mobx part wired as react-doc asks a table of items to be (rows of one height, one height for the rows it has, columns resized, a click entering, a right click asking the caller's menu, rows dragged to another place in the list (`isReorderAllowed`: the person's own order) or onto a row taking them (`isDragAllowed` alone: a list sorted by a column)) | `desk/DeskTable.jsx` |
| <a id="the-icons"></a>`DeskIconGrid` | what a place holds as tiles, as a file manager's icon view: a large icon on a ground of its tone, its name on two lines, a short line under it; a click enters, a right click asks the menu, a tile is dragged onto a tile or any place taking it, or between two tiles (`isReorderAllowed`, `onReorder`) | `desk/DeskIconGrid.jsx` |
| <a id="names-typed-in-place"></a>`DeskNameField`, `deskNameEventStop`, `useDeskNameFocus`, `deskTitleMenuOpen` | a name typed where it stands (the host's `EditValueInline`): Enter or leaving keeps it, Escape puts it back, a click in it is no click on its row; given the focus with its whole name chosen when it was just asked for; a right click on a title opens its menu unless the name is typed | `desk/DeskName.jsx` |
| <a id="dragging"></a>`deskDropPropsGet` | the props making an element a place things are dropped on: lit while it would take the drop (`data-drop-over`), answering the browser's drag and drop; a row of a `TreeView` takes them through `dropPropsOf` | `desk/desk-drop.js` |
| <a id="the-empty-space"></a>`deskSpaceContextMenu`, `deskSpaceIs` | a right click on the empty space of a place or of the side: on nothing that asked its own menu (a row, a tile, a title: they stop the browser's), no control, no link, no words typed or chosen, not the head of the table (`data-desk-no-space` marks anything else as no space). `DeskShell` and `DeskSide` take `onSpaceContextMenu({ x, y }, event)`; the caller draws its menu there | `desk/desk-space.js` |
| the classes `desk-kit-*` | the layout, the bar, the side, a grid of cards (`desk-kit-card-grid`), the table and the icons in the look of a desk, a folder's color (`desk-kit-folder-icon`), a name not given (`desk-kit-name-default`), a name typed (`desk-kit-name-edit`, `desk-kit-title-name`), a drop (`desk-kit-drop`), a menu (`desk-kit-menu`). Drawn in a react-doc page, they read its tokens (`--color-fd-*`) | `desk/desk.css` |

**The parts read no state of the caller while they draw.** A part is a plain component: it is drawn by the caller's observer, but what it reads while it draws is not seen by that observer. So what depends on the caller's state is worked out by the caller in its own render and handed in as data: what a place takes while something is dragged (`dropProps` of a node, a step, a tile, each `deskDropPropsGet(…)`), a name drawn while it is typed (`nameNode` of a tile). A function the part would call while drawing (`dropPropsGet(node)`) reads the state where no observer looks, and the place never lights when a drag starts. What a part calls on an event (`onGo`, `rowDropIntoCheck` while a row is dragged) may read anything.

<a id="how-a-desk-leads"></a>**How a desk leads a person** (what its parts are made for; an app of another frame keeps the same three):

- **The side is the place shown, as a tree, and nothing else.** Where the places are things a person makes, names and files (folders and what they hold), the side lists the same things as the list beside it, in the same order (the person's own, the ranks), each once: a file tree (`TreeView`), a row entered by a click, folded by its arrow, dragged to another place, renamed on its row, with the menu the thing has everywhere. Nothing stands in the side that the lists do not hold, and nothing is pinned there as a second way to a thing listed beside it: a reader who sees a thing twice asks which is the real one. A few fixed places over the tree (*Everything*) are rows of `DeskSideTree`.
- **A right click on the empty space offers what can be made there.** The room under the rows of a list, of the tiles, of the tree: a menu of what is made in the place shown (a new folder, a new thing of each kind), as a file manager's does; making something needs no row to start from and no walk to a button. The same lines stand in the menu of a folder, for what is made in it. A name is typed where the thing was asked for (made from the tree: on its row of the tree; made in the list: on its row of the list).
- **Nothing is changed outside edit mode.** Where the host has an edit mode (a react-doc page: its portal's Edit), making, naming, filing, putting in order and removing all need it, and **with it off nothing that would change a thing is shown**: no button to make, no drag, a name read and not typed, no menu on the empty space (all it holds is what can be made there). A page that cannot write (one built and deployed) never has it on: whoever visits it reads. The parts take it as data: `onSpaceContextMenu`, `onRename`, `onMove`, `isReorderAllowed`, `isDragAllowed` left out or false, a title's `action` null. A control that stays and is greyed out still says why.
- **A thing keeps its menu whether edit mode is on or off** (2026-12-15: a right click on a row that did nothing, or gave the browser's menu, read as a page that did not work). The menu of a row, a tile, a title is there in both: with edit mode off it holds what reads (open it, copy where it is, look at what it keeps), with it on those and what changes it. So `onRowContextMenu`, `onContextMenu` and `onMenu` are given in both, and the caller's menu leaves out what changes; only a thing with nothing to read has none (`hasMenuOf` of `TreeView`: no ⋯ on its row, the right button left to the browser).
- <a id="one-menu-at-a-time-rule"></a>**One menu at a time.** A right click made while a menu is open closes that menu and opens the menu of what the pointer is on then: never a second menu beside the first, whatever parts of the page the two are of (the side and the list, the empty space and a row). It goes wrong by itself, so it is built in: **React carries an event of a menu (a portal) to whatever drew the menu**, so a right click on the room an open menu covers reaches the list or the empty space behind it in the code, which opens its own menu too. Every menu at a point is opened with `pointMenuProps` (`menu-point.js`: the click is not carried on, the menu closes, and the click is given to what lies under the pointer), and whatever opens a menu on a right click asks `eventIsOwn(event)` first (the kit's own do: `deskSpaceContextMenu`, `TreeView`, `VirtualTable`, `DeskIconGrid`, `deskTitleMenuOpen`). A dialog or a popover drawn from inside a list is covered by the same check: a right click in it never opens the menu of the list behind it.

## Ranks and order

<a id="ranks"></a>**The order a person gives a list is kept as ranks** (`rank.js`, pure): a rank per thing, a text of 0-9 a-z never ending in 0, compared as texts are, in the manner of LexoRank. Between two ranks there is always another, so a thing moved gets a rank between its new neighbours and nothing else is renumbered. The format is react-doc's (`@wwf971/react-doc/rank`) and the Python `rank.py` of the apps' backends: a rank written by one is read by the others.

**A thing is ranked the first time its order has to be kept.** A list nobody has ordered has no ranks; the unranked come after the ranked, in the caller's own order (`rankSort`). `rankMove({ idList, rankOf, movedIdList, index })` answers the ranks to write: the moved get ranks between their new neighbours, the unranked they pass get ranks too (ordered for the first time), the rest is left alone; only two neighbours of the same rank make it rank the whole list anew. `rankListBetween` spreads several ranks evenly between two.

<a id="order"></a>**Which order a list is shown in is the reader's** (`list-order.js`, `OrderSwitch`): the mode `ORDER_RANK` (the person's own: dragging puts things in order) or a mode sorting by a value of each thing (a column), either way up; the caller offers its modes (`[{ id, label, tip?, valueOf? }]`, its words), keeps the one chosen (a viewer's preference: the browser's storage) and sorts by it (`orderApply`). While a list is sorted by a column its rows are not put between others (the ranks are not the order shown): `DeskTable` takes `isDragAllowed` alone then, so a row is still dropped onto a folder.

Which lists take the person's order: a list of things a person makes and names whose order means nothing of its own. A list whose order is its meaning keeps it (the actions of a check, run in their order; layers of config, by precedence; the first connection of a database, its default; what is computed; runs, versions, logs, by when).

<a id="order-todo"></a>**TODO: the orders of the apps' lists.** The desk's lists (`DeskTable`, `DeskIconGrid`) offer the orders through `OrderSwitch`; the lists of the apps (`ReorderTable`, `ItemGallery`, `DataTable` of things kept by rank) are only dragged for now. Later they offer the same modes: kept by rank, shown sorted by a column whose order ignores the ranks (and drags nothing between rows while it does), the choice the reader's, remembered as the widths of a table are (`uiState`).

## Material UI from the kit

**One copy of Material UI draws a page**, or its theme reaches only the controls of the copy it was made with. Where the kit's files find `@mui/material` depends on who builds them:

- **An app with Material UI of its own** (an Electron app) dedupes it ([An app built by vite](#an-app-built-by-vite)): the kit's files take the app's copy.
- **A react-doc page** (a doc page, a package of it) installs no Material UI: the kit's files take react-comp-misc's own (its `devDependencies`, installed beside it), and the page draws its own controls with the same copy, from `material.js` (Material UI re-exported), never from `@mui/material` itself, which would be a second copy or none:

```js
import { DeskShell, DeskBar, DeskTable } from '@wwf971/react-comp-misc/mui/desk';
import { Button, Typography } from '@wwf971/react-comp-misc/mui/material.js';
```

Its icons, where a page draws its own, are its own (lucide in react-doc); the kit's parts draw theirs with `@mui/icons-material`.

## An app built by vite

An app builds the kit from a checkout of react-comp-misc (the copy react-doc uses), not from its own `node_modules`. Its vite config takes two lists from `mui/vite.cjs`:

```js
const { kitAliasList, kitDedupeList } = requireHere(path.join(reactCompMisc, 'mui', 'vite.cjs'));
resolve: { alias: [...kitAliasList(reactCompMisc), …], dedupe: [...kitDedupeList(reactCompMisc), …] }
```

- `kitAliasList`: `@wwf971/react-comp-misc` (the mobx part's index, what a module of react-doc imports), `/mobx`, `/mui`, `/mui/desk`, and any file under `mui/` or `mobx/`, each its own module.
- `kitDedupeList`: the libraries the kit draws with (its `peerDependencies`, and mobx): one copy of each, the app's.

The libraries are the app's: Material UI, emotion, mobx-react-lite; codemirror (and its languages) only where `CodeEditor.jsx` is used.
