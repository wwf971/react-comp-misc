// The arithmetic of BentoGrid, pure (bentoGridLayout.test.js): how many columns a width holds, and
// how many columns and rows an item takes.
//
//   colCountGet(width, { colWidth, gap, colCountMax })  -> the columns of colWidth (the least width of a
//       column) and gap that fit in width, at least 1, at most colCountMax (0: no most)
//   spanAt(span, colCount)  -> what a span asks for where there are colCount columns: a number asks the
//       same on every width; { [colCount]: span } asks by the columns there are, the span of the largest
//       key not above colCount ({ 2: 2, 3: 1 }: 2 where there are 2 columns, 1 where there are 3 or
//       more, 1 below the smallest key)
//   spanGet(span, colCount)  -> the columns an item asking for span takes where there are colCount:
//       never more than there are (an item asking 3 in 2 columns takes 2; in 1 column every item
//       takes 1, so a narrow window stacks the items in their order)
//   rowSpanGet(rowSpan, colCount)  -> the rows an item takes: what it asks for, 1 where there is one
//       column (the items stacked, each as high as what it holds)

export const COL_WIDTH_DEFAULT = 320;
export const GAP_DEFAULT = 12;

export function colCountGet(width, { colWidth = COL_WIDTH_DEFAULT, gap = GAP_DEFAULT, colCountMax = 0 } = {}) {
  const widthValue = Number(width) || 0;
  const colWidthValue = Math.max(1, Number(colWidth) || COL_WIDTH_DEFAULT);
  const gapValue = Math.max(0, Number(gap) || 0);
  let count = Math.floor((widthValue + gapValue) / (colWidthValue + gapValue));
  count = Math.max(1, count);
  const max = Math.floor(Number(colCountMax) || 0);
  return max > 0 ? Math.min(count, max) : count;
}

export function spanAt(span, colCount) {
  if (span && typeof span === 'object') {
    const count = Math.max(1, Math.floor(Number(colCount) || 1));
    let keyBest = 0;
    let value = 1;
    for (const [key, one] of Object.entries(span)) {
      const keyValue = Math.floor(Number(key) || 0);
      if (keyValue >= 1 && keyValue <= count && keyValue > keyBest) {
        keyBest = keyValue;
        value = one;
      }
    }
    return Math.max(1, Math.floor(Number(value) || 1));
  }
  return Math.max(1, Math.floor(Number(span) || 1));
}

export function spanGet(span, colCount) {
  const count = Math.max(1, Math.floor(Number(colCount) || 1));
  return Math.min(spanAt(span, count), count);
}

export function rowSpanGet(rowSpan, colCount) {
  const count = Math.max(1, Math.floor(Number(colCount) || 1));
  return count === 1 ? 1 : spanAt(rowSpan, count);
}
