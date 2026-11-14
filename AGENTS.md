# Agent guide

`@wwf971/react-comp-misc` is a library of React render components (layouts, panels, lists, trees, menus, icons, editors), consumed by its root import. Other projects use its source directly, linked into their `node_modules` (no build step in between), so **a change here is live in every project that imports it at once**: keep public names and the shape of `data` / `config` / `onEvent` of an exported component compatible, or change the consumers in the same piece of work.

This file points to the guidance written for this project. Read the general documents before changing anything, and the documents of a component before changing that component.

## General guidance (`doc/`)

| Document | Read it when |
| --- | --- |
| [doc/comp_design.md](doc/comp_design.md) | always: the data-driven architecture (a MobX store holds the data and decides on every change request; a render component renders from `data` and `config` and reports through one `onEvent`), how containers forward both directions, how data is organized in a store, JavaScript rather than TypeScript, the public api, what the current codebase still does otherwise |
| [doc/comp_add.md](doc/comp_add.md) | adding a component: the workflow (design, source folder, export, demo) |
| [doc/comp_export.md](doc/comp_export.md) | exporting a component, or importing one in another project: root import only |
| [doc/comp_test_example.md](doc/comp_test_example.md) | writing the demo of a component on the dev test page: `DemoPanel`, `Example`, `Controls`, `CompDemoArea`, example groups and jump links, `JsonDisplay`, the simulated server, demo state in MobX stores |
| [src/third_party/shadcn/shadcn_useage.md](src/third_party/shadcn/shadcn_useage.md) | giving a component the look of shadcn/ui: plain css ported by hand, never Tailwind or Radix at run time |

The points most often missed:

- **A render component takes `data`, `config` and `onEvent`**, renders loyally from them and changes neither itself; every container between a store and a component forwards both directions ([comp_design.md](doc/comp_design.md)).
- **New source is `.jsx` / `.js`**; public types are declared in `src/index.d.ts` only.
- **Export from `src/index.js` only**, with matching declarations in `src/index.d.ts`; never a barrel `index.js` inside a component folder; consumers import from the package root, never from an inner path ([comp_export.md](doc/comp_export.md)).
- **Every component has a demo on the dev test page**: an `exampleXxx.jsx` beside it, built with the demo layout components of `src/dev/demo/`, one entry per component group in `src/test-page/examples.jsx`; the ui state of a demo lives in MobX stores, not `useState` ([comp_test_example.md](doc/comp_test_example.md)).

## Documents of components (beside their source)

A component with behavior that is easy to get wrong has documents in its own folder: one on its design and implementation (for changing it), and often one on using it (for a consumer; these files are named `*_useage.md`). Read both before touching the component, and keep them true after changing it.

| Component | Design / implementation | Using it |
| --- | --- | --- |
| `ConfigPanel` and its variants (`src/app/config-panel/`) | [comp_config.md](src/app/config-panel/comp_config.md) | [comp_config_useage.md](src/app/config-panel/comp_config_useage.md) |
| `PropEditor` (`src/app/prop-editor/`) | [comp_prop_editor.md](src/app/prop-editor/comp_prop_editor.md): controls before a title, alignment of key and value cells | |
| `Login`, `AuthStatusButton`, `createAuthStore` (`src/component/auth/`) | [comp_auth.md](src/component/auth/comp_auth.md) | |
| `Menu` (`src/component/menu/`) | [comp_menu.md](src/component/menu/comp_menu.md): right click while a menu is open, scrolling while open | |
| `TimelineEvent` (`src/component/timeline-event/`) | [comp_timeline_event.md](src/component/timeline-event/comp_timeline_event.md) | |
| `FolderView` (`src/layout/folder/`) | [comp_folder.md](src/layout/folder/comp_folder.md): selection order, column resize; [folder.md](src/layout/folder/folder.md): props and events | [comp_folder_useage.md](src/layout/folder/comp_folder_useage.md) |
| `JsonCompMobx` (`src/layout/json-mobx/`) | [json-mobx.md](src/layout/json-mobx/json-mobx.md), [json-mobx-drag.md](src/layout/json-mobx/json-mobx-drag.md) (drag move) | |
| `TabsOnTop`, `TabPanelDeferred` (`src/layout/tab/`) | [comp_tab.md](src/layout/tab/comp_tab.md) | |
| `TreeView` (`src/layout/tree/`), and `ItemTree` built on it (`src/app/side-list/`) | [comp_treeview.md](src/layout/tree/comp_treeview.md): drag to move | [comp_treeview_useage.md](src/layout/tree/comp_treeview_useage.md): the related components, context menu, expand and collapse, scrolling |
| `LaneLabel`, `useLaneLabelFollow` (`src/layout/lane-label/`) | no document: the header comments of `laneLabelPlacement.js` (the rules) and `laneLabelFollow.js` (what the follower writes, the contract of a lane) | the header comment of `LaneLabel.jsx` |

A component without a document is described by the comments of its source and by its demo (`exampleXxx.jsx` beside it). A new document of a component lies beside it, named like those above (`comp_{name}.md`, `comp_{name}_useage.md`), and gets a row in this table.

## Running

```bash
pnpm install
pnpm run dev      # the dev test page: every demo, one entry per component group
pnpm run build    # the static test page (published by gh-pages.sh)
```

There is no test runner. A pure module may carry a `*.test.js` beside it, run with `node --test <file>` (for instance `src/layout/lane-label/laneLabelPlacement.test.js`).
