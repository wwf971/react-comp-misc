# Agent guide

`@wwf971/react-comp-misc` is a library of React render components (layouts, panels, lists, trees, menus, icons, editors), consumed by its root import. Other projects use its source directly, linked into their `node_modules` (no build step in between), so **a change here is live in every project that imports it at once**: keep public names and the shape of `data` / `config` / `onEvent` of an exported component compatible, or change the consumers in the same piece of work.

This file points to the guidance written for this project. Read the general documents before changing anything, and the documents of a component before changing that component.

## Two parts

| folder | what | imported as | its guide |
| --- | --- | --- | --- |
| `mobx/` | the components of React and MobX | the root import `@wwf971/react-comp-misc` (also `/mobx`, and `/mobx/<path>` for one module) | this file, `doc/` |
| `mui/` | the Material UI kit: general components for apps and pages drawn with Material UI, its theme, the desk, the host through which an app gives what the components need of it | `@wwf971/react-comp-misc/mui`, `/mui/desk`, `/mui/<File>.jsx` | [mui/README.md](mui/README.md), its table [Which component for which need](mui/README.md#which-component) |

**The parts are separate entries, so a project taking one never takes the other's index with it**: the root index never imports `mui/`, and a module of `mui/` takes a module of `mobx/` by its own file (`../mobx/layout/folder/FolderView.jsx`), never by the root import. Keep it so: a component of one part used by the other is imported by its path. Material UI, emotion and codemirror are peer dependencies (optional): the app's own copy, deduped (`mui/vite.cjs`); they are dev dependencies here so that a react-doc page (which has no Material UI of its own) finds one copy beside the kit.

## Which component for which need

This table is the mobx part's. **An app or a page drawn with Material UI** takes its components from the Material UI kit instead: [its own table](mui/README.md#which-component).

The components here exist so that other projects do not build them again. **An agent working in another project (a react-doc package, an app) who needs one of these pieces of UI uses the component here, from the root import, and does not write its own**: a hand-made `<table>` with its own head and widths, a tree, tabs or a menu of its own is a second copy to keep right, and drifts. A need nothing here answers is met by adding a component here ([doc/comp_add.md](doc/comp_add.md)), not inside that project.

| Need | Component | Read first |
| --- | --- | --- |
| a table or a list of items, its columns resized and moved, its head on top while its rows scroll | `FolderView` (`config.bodyHeight`, `compBodyByColId`, `colWidthById` + `colResize`, `colsOrder` + `colReorder`, `selectionMode`) | [comp_folder_useage.md](mobx/layout/folder/comp_folder_useage.md), [folder.md](mobx/layout/folder/folder.md) |
| a tree; a side list | `TreeView`, `ItemTree`; `ItemList` | [comp_treeview_useage.md](mobx/layout/tree/comp_treeview_useage.md) |
| a side panel beside a main area that becomes a drawer over it where there is no room (a phone), and the button opening it | `PanelSide`, `PanelSideToggle`, `createPanelSideStore` | [comp_panel_side.md](mobx/layout/panel/comp_panel_side.md) |
| tabs | `TabsOnTop`, `TabPanelDeferred` | [comp_tab.md](mobx/layout/tab/comp_tab.md) |
| a menu: a right click, a drop-down | `Menu`, `MenuContext`, `MenuDropDown` | [comp_menu.md](mobx/component/menu/comp_menu.md) |
| a choice among a few | `SegmentedControl` | |
| settings; the properties of a thing | `ConfigPanel` and its variants; `PropEditor` | [comp_config_useage.md](mobx/app/config-panel/comp_config_useage.md); [comp_prop_editor.md](mobx/app/prop-editor/comp_prop_editor.md) |
| key and value pairs | `KeyValues`, `MetadataKeyValues` | |
| json shown or edited | `JsonComp`, `JsonCompMobx` | [json-mobx.md](mobx/layout/json-mobx/json-mobx.md) |
| a row wider than its place, moved by the wheel; a toolbar of groups | `ScrollHorizontal`; `Toolbar` | |
| boxes of different sizes fitted together in columns, stacked on a narrow width (a bento grid) | `BentoGrid`, `BentoItem` | [comp_bento_grid.md](mobx/layout/bento/comp_bento_grid.md) |
| a button copying a text, saying for a moment that it did | `CopyButton` | the head of `mobx/component/button/CopyButton.jsx` |
| the label of a band of a scrolled list | `LaneLabel`, `useLaneLabelFollow` | the header comments of `mobx/layout/lane-label/` |
| a value edited in place, a number, a color, a date | `EditableValueComp`, `NumValue`, `ColorPicker`, `DateSelector` | |
| a timeline | `TimelineLinear`, `TimelineEvent` | [comp_timeline_event.md](mobx/component/timeline-event/comp_timeline_event.md) |
| sign-in; who is signed in, as one control (the account's dropdown, or Sign in) | `Login`, `createAuthStore`; `AccountMenu` (`AuthStatusButton` is it for the token flow of `createAuthStore`) | [comp_auth.md](mobx/component/auth/comp_auth.md) |
| icons | the icons exported here (`UpIcon`, `CrossIcon`, …) | |

In a react-doc page, some pieces are the page's own and are taken from `@wwf971/react-doc` instead: the dialog of a component (`PanelPopup` of react-doc, the page's panel contract), a popover under a control (`AnchoredPopover`), the buttons beside a thing edited in place (`EditButtonGroup`), a value typed in place (the cell edit layer); and a path bar over the places of a tree of paths is the path-based view of react-doc's package cloud-dev-vis (`PathNavBar`). React-doc's `AGENTS.md` lists them ("Reuse before building").

## General guidance (`doc/`)

| Document | Read it when |
| --- | --- |
| [doc/comp_design.md](doc/comp_design.md) | always: the data-driven architecture (a MobX store holds the data and decides on every change request; a render component renders from `data` and `config` and reports through one `onEvent`), how containers forward both directions, how data is organized in a store, JavaScript rather than TypeScript, the public api, what the current codebase still does otherwise |
| [doc/comp_add.md](doc/comp_add.md) | adding a component: the workflow (design, source folder, export, demo) |
| [doc/comp_export.md](doc/comp_export.md) | exporting a component, or importing one in another project: root import only |
| [doc/comp_test_example.md](doc/comp_test_example.md) | writing the demo of a component on the dev test page: `DemoPanel`, `Example`, `Controls`, `CompDemoArea`, example groups and jump links, `JsonDisplay`, the simulated server, demo state in MobX stores |
| [mobx/third_party/shadcn/shadcn_useage.md](mobx/third_party/shadcn/shadcn_useage.md) | giving a component the look of shadcn/ui: plain css ported by hand, never Tailwind or Radix at run time |

The points most often missed:

- **A render component takes `data`, `config` and `onEvent`**, renders loyally from them and changes neither itself; every container between a store and a component forwards both directions ([comp_design.md](doc/comp_design.md)).
- **New source is `.jsx` / `.js`**; public types are declared in `mobx/index.d.ts` only.
- **Export from `mobx/index.js` only**, with matching declarations in `mobx/index.d.ts`; never a barrel `index.js` inside a component folder; consumers import from the package root, never from an inner path ([comp_export.md](doc/comp_export.md)).
- **Every component has a demo on the dev test page**: an `exampleXxx.jsx` beside it, built with the demo layout components of `mobx/dev/demo/`, one entry per component group in `mobx/test-page/examples.jsx`; the ui state of a demo lives in MobX stores, not `useState` ([comp_test_example.md](doc/comp_test_example.md)).

## Documents of components (beside their source)

A component with behavior that is easy to get wrong has documents in its own folder: one on its design and implementation (for changing it), and often one on using it (for a consumer; these files are named `*_useage.md`). Read both before touching the component, and keep them true after changing it.

| Component | Design / implementation | Using it |
| --- | --- | --- |
| `ConfigPanel` and its variants (`mobx/app/config-panel/`) | [comp_config.md](mobx/app/config-panel/comp_config.md) | [comp_config_useage.md](mobx/app/config-panel/comp_config_useage.md) |
| `PropEditor` (`mobx/app/prop-editor/`) | [comp_prop_editor.md](mobx/app/prop-editor/comp_prop_editor.md): controls before a title, alignment of key and value cells | |
| `Login`, `AccountMenu`, `AuthStatusButton`, `createAuthStore` (`mobx/component/auth/`) | [comp_auth.md](mobx/component/auth/comp_auth.md) | |
| `Menu` (`mobx/component/menu/`) | [comp_menu.md](mobx/component/menu/comp_menu.md): right click while a menu is open, scrolling while open | |
| `TimelineEvent` (`mobx/component/timeline-event/`) | [comp_timeline_event.md](mobx/component/timeline-event/comp_timeline_event.md) | |
| `FolderView` (`mobx/layout/folder/`) | [comp_folder.md](mobx/layout/folder/comp_folder.md): selection order, column resize; [folder.md](mobx/layout/folder/folder.md): props and events | [comp_folder_useage.md](mobx/layout/folder/comp_folder_useage.md) |
| `JsonCompMobx` (`mobx/layout/json-mobx/`) | [json-mobx.md](mobx/layout/json-mobx/json-mobx.md), [json-mobx-drag.md](mobx/layout/json-mobx/json-mobx-drag.md) (drag move) | |
| `TabsOnTop`, `TabPanelDeferred` (`mobx/layout/tab/`) | [comp_tab.md](mobx/layout/tab/comp_tab.md) | |
| `PanelSide`, `PanelSideToggle` (`mobx/layout/panel/`) | [comp_panel_side.md](mobx/layout/panel/comp_panel_side.md): narrow by its own width, opening and closing, focus, controlled or not, its variables | |
| `TreeView` (`mobx/layout/tree/`), and `ItemTree` built on it (`mobx/app/side-list/`) | [comp_treeview.md](mobx/layout/tree/comp_treeview.md): drag to move | [comp_treeview_useage.md](mobx/layout/tree/comp_treeview_useage.md): the related components, context menu, expand and collapse, scrolling |
| `LaneLabel`, `useLaneLabelFollow` (`mobx/layout/lane-label/`) | no document: the header comments of `laneLabelPlacement.js` (the rules) and `laneLabelFollow.js` (what the follower writes, the contract of a lane) | the header comment of `LaneLabel.jsx` |

A component without a document is described by the comments of its source and by its demo (`exampleXxx.jsx` beside it). A new document of a component lies beside it, named like those above (`comp_{name}.md`, `comp_{name}_useage.md`), and gets a row in this table.

## Running

```bash
pnpm install
pnpm run dev      # the dev test page: every demo, one entry per component group
pnpm run build    # the static test page (published by gh-pages.sh)
```

There is no test runner. A pure module may carry a `*.test.js` beside it, run with `node --test <file>` (for instance `mobx/layout/lane-label/laneLabelPlacement.test.js`).
