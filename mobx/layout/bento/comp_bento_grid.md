# BentoGrid

Boxes of different sizes fitted together in columns of one width: much is seen at once on a wide screen, and the same boxes stand one under another where there is room for one column (a phone, a narrow panel). The grid places the boxes; how each looks is the host's.

```jsx
import { BentoGrid, BentoItem } from '@wwf971/react-comp-misc';

<BentoGrid config={{ colWidth: 400, gap: 14 }}>
  <BentoItem colSpan={2}>the picture</BentoItem>
  <BentoItem>the facts</BentoItem>
  <BentoItem colSpan={2}>a table</BentoItem>
  <BentoItem>settings</BentoItem>
</BentoGrid>
```

## How many columns

The grid measures its own width (not the window's: a grid in a narrow panel of a wide window has the columns of the panel) and holds as many columns of `colWidth` as fit with the gaps between them, at least one and at most `colCountMax`. The columns share the width, so each is between `colWidth` and less than one more column wide; `isColWidthFixed` keeps every column exactly `colWidth` wide instead, the columns standing where `align` says.

| config | | |
| --- | --- | --- |
| `colWidth` | 320 | the least width of a column, px |
| `gap` | 12 | between the boxes, px |
| `colCountMax` | 0 | no more columns than this (0: no most) |
| `isColWidthFixed`, `align` | false, `start` | columns of exactly `colWidth`, standing at `start`, `center` or `end` |
| `rowHeight` | 0 | px: rows of one height. 0: a row is as high as its highest box, and a box spanning rows as high as the rows it spans |
| `isDense` | true | a later box may fill a hole an earlier wide one left; false: the order holds on every width |
| `isItemFill` | true | the content of a box is as high as the box, so boxes side by side end on one line |
| `className` | | the host's class beside `bento-grid` |

`onEvent('colCountChange', { colCount })` says how many columns there are when that changes.

## A box

`<BentoItem colSpan rowSpan className>`. A box asking for more columns than there are takes them all; where there is one column every box takes it, so the boxes stack **in the order they are written**. Write them in the order a reader on a phone should meet them, and give each the width it needs to be read: a box of a table or a picture 2 columns, a box of a few facts 1.

`rowSpan` lets a tall box stand beside several shorter ones: a long form at the right of three tables, rather than beside one table with an empty space under it. Where there is one column it is 1.

### A span by the columns there are

A box that reads well at one column of three may be too narrow beside its neighbour when there are two. `colSpan` and `rowSpan` may therefore ask by the columns there are: an object `{ [colCount]: span }`, whose span of the largest key not above the columns there are is taken (1 below the smallest key).

```jsx
<BentoGrid config={{ colWidth: 360, gap: 14, colCountMax: 3 }}>
  <BentoItem colSpan={2}>the picture</BentoItem>
  <BentoItem colSpan={{ 2: 2, 3: 1 }}>the facts</BentoItem>
  <BentoItem colSpan={2}>a table</BentoItem>
  <BentoItem colSpan={{ 2: 2, 3: 1 }} rowSpan={{ 3: 3 }}>a long form</BentoItem>
  <BentoItem colSpan={2}>a second table</BentoItem>
  <BentoItem colSpan={2}>a third table</BentoItem>
</BentoGrid>
```

With three columns the facts stand at the right of the picture and the long form at the right of the three tables; with two, every box takes the whole width, one under another, so no short box stands beside a long one with an empty space under it; with one, the same.

The arithmetic is `bentoGridLayout.js` (`colCountGet`, `spanAt`, `spanGet`, `rowSpanGet`), tested in `bentoGridLayout.test.js`.
