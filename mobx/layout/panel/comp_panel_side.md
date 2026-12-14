# PanelSide

A side panel beside a main area that becomes a drawer over it where there is no room for both: a list of things beside the thing chosen, a tree beside what it opens, filters beside results. `PanelSide` lays the two out, `PanelSideToggle` opens and closes the drawer, `createPanelSideStore` keeps their state for a host that wants it. Source: `PanelSide.jsx`, `PanelSideToggle.jsx`, `panelSideStore.js`, the rules as plain functions in `panelSideRule.js` (tested by `panelSideRule.test.js`), the look in `PanelSide.css`; the demo is the entry Panels of the dev page (`examplePanelSide.jsx`).

```text
 wide: its box above narrowWidth                narrow: at or under it
┌ side ───────┐┌ main ─────────────────┐       ┌ main ────────────┐      ┌ side ──────┐▒▒▒▒▒▒┐
│ a list      ││ what is chosen in it  │       │ [≡] what is      │      │ a list     │▒▒▒▒▒▒│
│             ││                       │  ──►  │     chosen       │ [≡]  │            │▒▒▒▒▒▒│
│             ││                       │       │                  │ ──►  │ a drawer   │▒▒▒▒▒▒│
└─────────────┘└───────────────────────┘       └──────────────────┘      └────────────┘▒▒▒▒▒▒┘
                                                 closed: the toggle        open: the rest dimmed
                                                 shows                     and out of reach
```

## Narrow: by its own width

The side is a drawer while the box of the `PanelSide` is at most `config.narrowWidth` wide (720px by default): the width of the component's own box, measured with a `ResizeObserver`, not the width of the window. The same component fills a window on a phone, stands in a column of a wide page, or in a dialog, and what matters each time is the room it has. Pick `narrowWidth` as the side's width plus the least width the main area is still useful at (a list of 300px and a main area of 420px: 720). `config.mode` forces one way: `'inline'` (never a drawer) or `'drawer'` (always one).

Before its box is measured (the first render) the side stands inline; the measure happens before the first paint, so nothing jumps. Whenever the side changes between inline and drawer, an open drawer is closed (a phone turned sideways and back does not find it open), and `narrowChange` is reported, once also at the first measure, before the first paint.

## Opening and closing

- **The toggle** (`PanelSideToggle`) opens and closes it. It is drawn only while the side is a drawer, with `aria-expanded` and `aria-controls` naming the side.
- **Closed by** a click on the dimmed rest, **Escape** (pressed in the drawer, on its toggle, or with nothing focused; a part of the drawer that takes Escape for itself marks it handled with `preventDefault` and the drawer stays), **a swipe toward its edge** (at least 56px, clearly more along that way than across, so a scroll of the list is never taken for one; `config.isSwipeOff` turns it off), and **by the host**: after a choice made in it.
- **Focus** moves into the drawer as it opens (the drawer itself, `role="dialog"` named by `config.sideLabel`), and back to where it was (the toggle) as it closes, if it was still in the drawer. The main area under the open drawer and the closed drawer are `inert`: out of reach of the keyboard and of assistive technology.
- **It moves** with a css transition (`--panel-side-duration`, 220ms), only once it stood still in its place: never while the side changes between inline and drawer. With `prefers-reduced-motion: reduce` it does not move.

## Controlled or not

**Controlled**: `data.isOpen` is given (a boolean). The component never changes it: it reports `('openChange', { isOpen, reason })` and the host decides. A `PanelSideStore` is such a data, its `handleEvent` such an `onEvent`; give the same to the toggle, which may then stand anywhere, in a bar above the `PanelSide` too:

```jsx
import { PanelSide, PanelSideToggle, createPanelSideStore } from '@wwf971/react-comp-misc';

const side = useMemo(() => createPanelSideStore(), []);
// the bar of the host, above the PanelSide
<PanelSideToggle data={side} onEvent={side.handleEvent} config={{ labelOpen: 'Show the notes', labelClose: 'Hide the notes' }} />
// its body
<PanelSide
  data={side}
  onEvent={side.handleEvent}
  config={{ narrowWidth: 720, sideWidth: 300, gap: 16, sideLabel: 'Notes' }}
  compSide={<NoteList onChoose={(id) => { noteOpen(id); side.close(); }} />}
>
  <Note />
</PanelSide>
```

The store holds `isOpen`, `isNarrow` (what the component measured), `isDrawerOpen` (both), `sideId` (one of its own, for `aria-controls`), and `open()`, `close()`, `toggle()` for the host. A host wanting more (the list open when nothing is chosen on a phone) handles `narrowChange` itself, then hands the event on to the store.

**Uncontrolled**: no `data.isOpen`. The component keeps it (closed at first, open with `config.isOpenDefault`) and still reports `openChange`. A `PanelSideToggle` under it needs nothing given; anything under it reaches it with `usePanelSide()`: `{ isNarrow, isOpen, sideId, open(reason), close(reason), toggle(reason) }`, so a list in the drawer closes it after a choice.

## Props

`PanelSide`

| | |
| --- | --- |
| `data.isOpen` | the drawer is open (controlled); absent: kept by the component |
| `data.sideId` | the id of the side, where a store names it |
| `config.mode` | `'auto'` (default), `'inline'`, `'drawer'` |
| `config.narrowWidth` | at or under this width of its box (px) the side is a drawer; 720 |
| `config.side` | `'start'` (default: the left of a left-to-right page) or `'end'` |
| `config.sideWidth`, `config.drawerWidth`, `config.gap` | a number is px, a string a css length; they set the variables below |
| `config.sideLabel` | what the drawer is called to assistive technology ('Side panel') |
| `config.sideId` | the id of the side element (default: `data.sideId`, else one of its own) |
| `config.isOpenDefault`, `config.isSwipeOff`, `config.isFocusReturnOff` | |
| `config.className`, `config.sideClassName`, `config.mainClassName`, `config.style` | the host's classes on the box, the side, the main area |
| `compSide` | what the side holds; `children`: what the main area holds |
| `onEvent` | `('openChange', { isOpen, reason })`, reason `toggle`, `backdrop`, `escape`, `swipe`, `app` (or the host's word), `narrow`, `wide`; `('narrowChange', { isNarrow, width })` |

`PanelSideToggle`

| | |
| --- | --- |
| `data` | `{ isOpen, isNarrow, sideId }` (a `PanelSideStore`); absent: the `PanelSide` around it |
| `config.labelOpen`, `config.labelClose` | its accessible name and tooltip in each state ('Show the side panel', 'Hide the side panel') |
| `config.title`, `config.controlsId`, `config.isDisabled`, `config.className` | |
| `config.buttonClassName` | the host's button look in place of the default (`panel-side-toggle-look`) |
| `children` | what it shows; default `PanelSideIcon` (a panel at the side) |
| `onEvent` | `('openChange', { isOpen, reason: 'toggle' })`; given, the toggle reports to it alone |

## The look

The side and the main area are flex columns: what they hold takes `flex: 1 1 0` to fill them and scrolls inside itself. Beside each other the side is `--panel-side-width` wide. As a drawer it lies over the whole box of the `PanelSide`, its padding too, at its start edge: a host whose box has a padding (the frame of an app) gives the drawer its inner room with `--panel-side-drawer-padding`.

The stylesheet sets none of its variables, so a host gives them on any element around it (its page, its frame) or on its own class: `--panel-side-width` (280px), `--panel-side-gap` (0), `--panel-side-drawer-width` (`min(320px, 86%)`), `--panel-side-drawer-padding` (0), `--panel-side-drawer-background` (#fff), `--panel-side-drawer-border`, `--panel-side-drawer-shadow`, `--panel-side-backdrop`, `--panel-side-duration` (220ms), `--panel-side-layer` (the drawer's z-index in the box: 20; while narrow the box is a stacking context of its own), and `--panel-side-toggle-border`, `-hover`, `-focus` for the default look of the toggle.
