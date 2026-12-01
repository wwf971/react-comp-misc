# ConfigPanel: Design and Implementation

The config panel is a family of render components that show a tree of config items and report every change attempt upward. It follows the data/config/onEvent pipeline of this project (see `/doc/comp_design.md`): the values live in `data`, the structure and the operational state in `config`, and the panel never changes either itself. For how to use the components, see `./comp_config_useage.md`.

## Files

```text
Config.jsx                   ConfigPanel: a list of fields and groups (mode "fields")
ConfigTab.jsx                ConfigPanelWithTabs: side tabs (mode "tabs")
ConfigTabGroup.jsx           ConfigPanelWithTabGroups: side tabs in named groups
ConfigSubtab.jsx             ConfigPanelWithSubtabs: horizontal subtabs at the top
ConfigRenderer.jsx           the one renderer behind all four: levels, fields, groups, tabs,
                             the custom control, the request status, invalid items
ConfigUtils.jsx              the runtime context, paths, value / state lookups, availability
ConfigBool / ConfigStr / ConfigStrList / ConfigNumber / ConfigSelect.jsx
                             the built-in controls; enum is rendered with SegmentedControl
ConfigValueWarning.jsx       the warning slot beside a value
ConfigHorizontalViewport.jsx a region that scrolls sideways with the wheel, without a scrollbar
Config.module.css, ConfigTabGroup.module.css, ConfigSubtab.module.css
exampleConfig.jsx            the demo panel of the dev test page
```

The four exported components only normalize their props (`normalizeConfigPanelProps`, which also accepts the former `configStruct` / `configValue` / `onChangeAttempt`) and call `ConfigRenderer` with a mode. Everything else is shared.

## Rendering a level

```text
ConfigRenderer
  ConfigRuntimeProvider { data, config, onEvent }     read by every control through useConfigRuntime
  ConfigNodeList(items, compPath, mode)
    level kind, from mode or from the items:
      side-tabs   any item is a tab / tab-group       ConfigSideTabs -> the active tab's children
      subtabs     every item is a subtab              ConfigSubtabs  -> the active subtab's children
      fields      otherwise                           ConfigFieldList: groups and field items
```

The content area of a tab and of a subtab keeps the place of its vertical scrollbar (`scrollbar-gutter: stable`), so switching between a short and a long tab never shifts the items sideways. A level decides its kind from its own items, so tabs can hold subtabs, subtabs can hold groups, and a nested panel needs no extra component. An item whose type does not fit its level is rendered as `ConfigInvalidItem`, a greyed row whose hover panel shows the expected kind and the item's json, instead of throwing.

**Paths.** Every node has a path: the panel's `compPath` (default `['root']`) followed by item ids. The active tab of a level is looked up in `config.operationStateByPath[pathText]` (then `config.activeTabId` / `activeSubtabId`, then the first tab), and the request state of a field in `config.requestStateByPath[itemPathText]` (or by item id). Events carry the paths, so the owner of `config` knows which node to update.

## Groups

A `group` renders its `label` (any node, so a badge or a button can sit in the title), then its `description` when given, then its children as one framed list (`isFrameVisible: false` for none). Its children are a level of their own, so a group holds fields, custom items and full-width items alike.

## Field items

A field row is the label and description on the left, the control on the right, each in its own `ConfigHorizontalViewport`. The control takes the width it needs and the label the rest (`.configControl` sizes to its content, `.configInfo` fills); only when both do not fit does the control shrink, the label keeping at least 30%. The text and the control are then clipped and scroll sideways with the wheel separately, and the row keeps one height. A control is therefore never cut while the row has room for it. `isFullWidth` drops the label column for a custom control that needs the whole width.

`ConfigFieldControl` picks the control: a custom component when the item has `comp` or `compName` (resolved by `config.compResolveFn` or `config.getComp`), otherwise by `type`. A control reads its value with `getConfigValue` (`data[item.id]`, else `item.defaultValue`) and is disabled when `getIsConfigControlDisabled` says so: the panel or the level is locked or not editable, the item is disabled, or a request for the item is pending.

Every control reports a change the same way, `valueChangeAttempt` with the paths, `valueId` and the new `value`; it never keeps the value. The owner answers by updating `data` (and, while it waits, `requestStateByPath`), and the control re-renders from it. `ConfigRequestStatus` shows a spinner while pending and an `Error` label whose hover panel carries the message and a Dismiss button (`config.onRequestDismiss(itemPathText)`).

### String list

`ConfigStrList` edits a `string[]`: one row per entry and an empty last row that adds one. Unlike `ConfigStr`, which reports every keystroke, a list commits only on Enter or when a row is left, because a list change is usually one request and a request per keystroke would replace the list while the user is still typing. The typed text of each row is a draft held by the control until then (`draftByIndex`); Escape drops it. A commit emits the whole new list: an edited entry replaced, an emptied entry removed, a new entry appended, duplicates dropped unless `isUnique: false`. The row buttons carry their text (Remove, Add) beside the icon and have one fixed width, so the inputs of all rows line up and a remove button is never mistaken for something else. They keep focus where it is on mouse down, so clicking Add commits the add row's draft once. The button icons are `flex: none`: a host stylesheet that limits `svg` widths would otherwise shrink them to nothing inside the flex button.

### Value warnings and jitter

`item.valueWarningGet(text, item)` lets the owner flag a value without rejecting it, for example a path that does not exist (yet). `ConfigStr` and every row of `ConfigStrList` call it on the text currently shown, the draft included, so the warning follows typing. The warning is `ConfigValueWarning`: a warning triangle (not a cross, which beside a list row would read as remove) whose tooltip is the message, in a slot that is always rendered at the same size and only toggles `visibility`. A warning appearing and disappearing on every keystroke therefore never moves the field or changes the row height. The slot exists only for items that define `valueWarningGet`, so other items keep their layout.

## Defaults

With `missingItemStrategy: 'setDefault'` (the default), the renderer walks the items after each render and emits `valueDefaultSetAttempt` for every field whose id is missing from `data` and that has a `defaultValue`; the owner decides whether to store it. `'reportError'` shows "Value missing in data" in the control instead.

## Adding a control type

Add the control file beside the others, read and report through `useConfigRuntime` the way `ConfigStr` does, add the type to `fieldTypeList` and to the switch of `ConfigFieldControl`, add it to `ConfigItemType` in `/src/index.d.ts`, and show it in `exampleConfig.jsx`. A control that is specific to one application should stay a custom component (`comp` / `compName`) instead.
