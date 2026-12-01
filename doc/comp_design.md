Most components in this project are designed based on a rendering pipeline that decouples rendering and data management.

# About TypeScript

Implement components in **JavaScript** (`.jsx` / `.js`). Do not add new component source files as `.tsx` unless there is a strong reason.

# # Fully Data-Driven Frontend Architecture

Conform to a fully data-driven frontend architecture as shown below.

```
┌─────────────────────────────────────────────────────┐
│                    remote server                    │
│  ┌────────────────────────────────────────────┐     │
│  │ e.g. HTTP API                              │     │
│  └────────────────────────────────────────────┘     │
└─────────────────────────────────────────────────────┘
          ▲                        │
          │ network (e.g. HTTP)    │ websocket(optional)
          │                        ▼
┌─────────────────────────────────────────────────────┐
│                     Mobx Store                      │
│  ┌────────────────────────────────────────────┐     │
│  │ holds data; coordinates remote I/O         │     │
│  │ accepts or rejects each change request     │     │
│  └────────────────────────────────────────────┘     │
└─────────────────────────────────────────────────────┘
            │                    ▲                     
            │ data prop          │ change attempt callback
            ▼                    │                     
┌─────────────────────────────────────────────────────┐
│                  Render Components                  │
│  ┌────────────────────────────────────────────┐     │
│  │ render loyally based on data prop          │     │
│  └────────────────────────────────────────────┘     │
└─────────────────────────────────────────────────────┘
```

- Render Components render loyally based on the `data` prop. They send change requests upward (callbacks). Mobx store decides whether to accept each request and update their data; they may also talk to a remote server over the network.

- MobX Store holds the data, and render components subribe to the data they need via apis provided by mobx. Utilizing mobx observer, mobx store can change data object in-place(for example when server confirms change request), without the need to carefully ensure precise re-render in render components.

## Communication between render layer(Render Components) and data layer(Mobx Store)

Render Components might emit multiple types of events to parent and mobx store. Avoid having one callback for each type of event, and use one unified callback function `onEvent` to notify event handling logic in handler container or mobx store.

In a clean render component design, the render component receives only three major props: data, config, and onEvent. data is the object containing the content to be rendered. config contains variables that records component's current operation status, such as selected rows' id for a table component, and things like isLocked/isEditable. onEvent is a unified callback function through which the component notifies about edit request. data and config can be deeply nested objects, since mobx observer will automatically trace change of subscribed properties and trigger re-render correctly. 

### Container components must preserve the communication path

A render component is often rendered through one or more container components. For example, a folder view renders a custom column header, and the custom column header renders a property editor.

Every container in this path must forward both directions of communication:

```text
MobX store
  -> data and config
  -> FolderView
  -> custom column header
  -> property editor

property editor
  -> onEvent(change attempt)
  -> custom column header
  -> FolderView
  -> MobX store
```

The container should not become an accidental endpoint. When it renders a custom child component, it should normally pass:

- `data`: accepted values and display state;
- `config`: operation state such as `isLocked` or `isDisabled`;
- `onEvent`: the callback that returns the child's change attempt to the parent or store.

For example:

```jsx
<CellComp
  data={column.data}
  config={{ isLocked }}
  onEvent={(eventType, eventData) => onEvent?.(eventType, eventData)}
/>
```

This forwarding is especially important for render slots such as `compHeaderByColId`, `compBodyByColId`, popup content, and custom property values. The component type can be supplied correctly while its communication props are still missing.

If a controlled editor is visible and editable, but clicking does nothing, entered text returns to the old value, and rejection messages never appear, check the complete `onEvent` path first. These symptoms often mean the change attempt never reached the store. The input component itself may be working correctly: because the store remains the source of truth, the next render simply restores the last accepted value.

## Data organization inside mobx store

The architecture should be fully data-driven. So mobx store should not only hold data of resource objects, but also ui states/operational data of frontend components. Typical operation states includes but are not limited to:

- the current mode of component, such as display mode/edit mode/drag mode(some child components inside the component is being dragged to reorder/change its location), and pending mode where a change request has been submitted, but is waiting for server confirmation.

- display style, such as icon/grid/list display for a component that display resources instances like a file explorer.


If mobx store manages data of multiple resource instances, the data of different resource instances should always be keyed by id. Similarly, if mobx store manages operational data of multiple render components of same type, that appear on different places of frontend ui, they should not share data, but should have their own data, keyed by a random/pseudo frontend component id.

Exmaple:

```jsx
import { MetadataKeyValues } from '@wwf971/react-comp-misc';

<MetadataKeyValues
  data={{
    titleText: 'Metadata',
    rows: [
      { id: '1', key: 'owner', value: 'team-a' },
      { id: '2', key: 'version', value: 'v1' },
    ],
    selectedRowId: '1',
    messageState: null,
  }}
  config={{
    isLocked: false,
    isEditable: true,
    keyColWidth: '180px',
    requestTimeoutMs: 8000,
    // optional: hide the title or the Up/Down buttons (when rows are kept in a
    // derived order by the store), rename buttons
    // isTitleVisible: false, isMoveVisible: false,
    // labelTextByButtonId: { addAtEnd: 'Add' },
  }}
  // optional column captions: data.headerKeyText / data.headerValueText
  // optional extra controls on the button row: compActionsAfter={<button .../>}
  onEvent={async (eventType, eventData) => {
    if (eventType === 'cellUpdate') {
      // parent/store decides accept or reject
      return { code: 0, message: 'updated' };
    }
    return { code: 0 };
  }}
/>
```

See [test_example.md](./test_example.md) for how to register examples on the dev test page.


## Export Components from This Project

DO NOT CREATE a separate `index.js` or `index.ts` **inside a component folder** to re-export that folder.

Add the public export on the package entry only:

```javascript
export { default as BoolSlider } from "./component/button/BoolSlider.jsx";
```

Type-only re-exports for the package root go in `./src/index.d.ts` (same public names as `index.js`).

Import rules for consumers: [comp_export.md](./comp_export.md).


## Public API (runtime)

- Export every public symbol from **`./src/index.js`** only (see [Export Components from This Project](#export-components-from-this-project)).
- Importers use the package root: `import { TreeView } from '@wwf971/react-comp-misc'`.

This is **not** the same as forbidding `index.d.ts`. The rule below applies to **extra barrel files inside feature folders** (e.g. `database/index.js` inside a feature folder), not to the single package entrypoints at `mobx/`.

## Public API (types)

- Maintain **`./src/index.d.ts`** as the one type declaration file for the root export (`package.json` field `"types": "./src/index.d.ts"`).
- When you add a root export in `index.js`, add matching types in `index.d.ts`.
- Type-only symbols (helpers, prop types) also live in `index.d.ts`; do not create `index.ts` barrels under subfolders.

TypeScript consumers should rely on that file and **do not need** a local `react-comp-misc.d.ts` in their repo when they install the published package and import from the root.

If an app wires the library through Vite aliases to **source paths** or uses **non-root subpath imports** from `package.json` `exports`, it may still need local declarations for what it actually imports. That is an integration choice, not the default consumption model.

## Current codebase (not the target shape)

| Area | What exists today |
|------|-------------------|
| Most UI | `.jsx` / `.js` |
| Legacy / internal | Some `.tsx` (e.g. `database/DatabaseSetup.tsx`, `database/TableManage.tsx`, `layout/json/JsonContext.tsx`) |
| Menu | `.jsx` plus local `Menu.d.ts` / `MenuComp.d.ts` next to the component |
| Package `exports` | Root `.` plus several **subpath** entries (`./TreeView`, `./Menu`, …) in `package.json` — prefer root imports for new work |

New components should be `.jsx` and root-exported only. Migrating legacy `.tsx` and trimming subpath `exports` is optional cleanup, not required for every change.



# Test Examples

See `/doc/comp_test_example.md`.