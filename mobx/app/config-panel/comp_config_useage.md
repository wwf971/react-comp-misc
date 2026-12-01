The following are the points to be careful about, or that are recommended, when utilizing `ConfigPanel` and the series of components in the same folder (`ConfigPanelWithTabs`, `ConfigPanelWithTabGroups`, `ConfigPanelWithSubtabs`). For the design and implementation, see `./comp_config.md`.

You can also refer to `./exampleConfig.jsx`, for examples that demonstrate how the features can be used.

## Props

```jsx
import { ConfigPanel } from '@wwf971/react-comp-misc';

<ConfigPanel
  data={configData}          // { [itemId]: value }, the values; usually a mobx observable
  config={{
    compPath: ['root'],      // the path of the panel; every event carries paths below it
    items: [...],            // the tree of items, see below
    operationStateByPath: {},  // per path: activeTabId, activeSubtabId, isLocked, isEditable
    requestStateByPath: {},    // per item path: { status: 'pending' | 'error', message }
    onRequestDismiss: (itemPathText) => {},
    getComp: (compName) => Component,   // custom controls by name
  }}
  onEvent={(eventType, eventData) => {}}
/>
```

The panel changes nothing by itself. Keep `data` and `config` in a mobx store (make them observable), and update them in `onEvent`.

## Items

```js
{ id: 'general', type: 'group', label: 'General', description: '...', children: [...] }  // a framed group (isFrameVisible: false for none)
{ id: 'name', type: 'string', label: 'Name', description: '...', defaultValue: '' }
{ id: 'count', type: 'number', defaultValue: 10 }
{ id: 'isOn', type: 'boolean', defaultValue: true }
{ id: 'theme', type: 'select', options: ['light', 'dark'] }                      // a dropdown
{ id: 'tone', type: 'enum', options: ['soft', 'clear'] }                         // a segmented control
{ id: 'folderList', type: 'stringList', placeholder: 'add a folder', defaultValue: [] }
{ id: 'perm', type: 'custom', compName: 'permissionMulti' }                       // or comp: Component
{ id: 'tabA', type: 'tab', name: 'A', children: [...] }                          // side tabs
{ id: 'groupA', type: 'tab-group', name: 'Group', children: [tabs] }
{ id: 'subA', type: 'subtab', name: 'A', children: [...] }                       // horizontal subtabs
```

Common item properties: `label`, `description`, `defaultValue`, `isFullWidth` (no label column, for a wide custom control), `isDisabled` with `disabledReason` (greyed out, the reason as tooltip), `isHidden`.

A group's `label` may be a node (a name with a badge, a title with a button) and its `description` a line under it. Prefer building a settings screen from groups and items, with custom items only for what no built-in type shows, over wrapping a `ConfigPanel` in markup of your own: the groups then look and space like the rest of the panel.

A custom control receives `{ item, value, isDisabled, onValueChange, itemPath, compPath, ...item.compProps }` and calls `onValueChange(valueNext)`.

## Events

| event | when | eventData |
| --- | --- | --- |
| `valueChangeAttempt` | a control changes a value | `valueId`, `value`, `itemPath(Text)`, `compPath(Text)` |
| `valueDefaultSetAttempt` | an item with `defaultValue` has no value in `data` | the same |
| `activeTabChange` | a side tab is clicked | `tabId`, `compPathText` (the level) |
| `activeSubtabChange` | a subtab is clicked | `subtabId`, `compPathText` |

For a tab change, store the id in `operationStateByPath[compPathText].activeTabId` (or `activeSubtabId`). For a value change that goes to a server, set `requestStateByPath[itemPathText] = { status: 'pending' }`, then delete it on success or set `{ status: 'error', message }` on failure; the panel shows a spinner, then an error label the user can hover and dismiss.

## String lists

A `stringList` value is an array of strings. The user edits an entry in place, empties it or presses its Remove button, and types in the last row to add one. The control reports the whole new list once, on Enter or when a row is left, not on every keystroke, so it is safe to send each `valueChangeAttempt` to a server. Entries are kept unique unless `isUnique: false`. Do not store a draft yourself: until the commit, the typed text belongs to the control.

## Warnings beside a value

Give a `string` or `stringList` item `valueWarningGet(text, item)` to flag a value without rejecting it, for example a folder that does not exist:

```js
{
  id: 'assetFolderList',
  type: 'stringList',
  valueWarningGet: (text) => (folderSet.has(text) ? '' : `${text} does not exist`),
}
```

It is called with the text currently shown, while the user types as well, so keep it cheap and synchronous (look the value up in data you already have; do not fetch). Return `''` for no warning. The warning icon sits in a slot that is reserved whether or not a warning is shown, so warnings that appear and disappear while typing do not move the field.

## Narrow panels

The label column and the control column each scroll sideways with the mouse wheel when the panel is narrow (see the Narrow example); do not add `overflow-x` to the rows yourself.
