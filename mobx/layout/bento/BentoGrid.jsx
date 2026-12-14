import { createContext, useContext, useLayoutEffect, useRef, useState } from 'react';
import { COL_WIDTH_DEFAULT, GAP_DEFAULT, colCountGet, rowSpanGet, spanGet } from './bentoGridLayout.js';
import './BentoGrid.css';

// A bento grid: boxes of different sizes fitted together in columns of one width, so much is seen at
// once on a wide screen, and the same boxes stacked one under another where there is room for one
// column (a phone, a narrow panel). Read comp_bento_grid.md.
//
//   <BentoGrid config={{ colWidth: 400, gap: 14 }} onEvent={(type, data) => …}>
//     <BentoItem colSpan={2}>the picture</BentoItem>
//     <BentoItem>the facts</BentoItem>
//     <BentoItem colSpan={{ 2: 2, 3: 1 }} rowSpan={{ 3: 2 }}>…</BentoItem>
//   </BentoGrid>
//
//   config.colWidth       the least width of a column, px (320). How many columns there are follows
//                         from the width the grid has: a column is never narrower than this, and
//                         wider by less than one column
//   config.gap            between the boxes, px (12)
//   config.colCountMax    no more columns than this, however wide (0: no most)
//   config.isColWidthFixed  every column exactly colWidth wide, the columns standing where
//                         config.align says (start | center | end), instead of sharing the width
//   config.rowHeight      px: rows of one height. 0 (the default): a row is as high as its highest
//                         box, and a box spanning rows as high as the rows it spans
//   config.isDense        a later box may fill a hole an earlier wide one left (true). false: the
//                         boxes keep their order on every width
//   config.isItemFill     the content of a box is as high as the box (true): boxes side by side end
//                         on one line
//   config.className      the host's class beside bento-grid
//   onEvent               ('colCountChange', { colCount }): how many columns there are now
//
//   <BentoItem colSpan rowSpan className>   a box: colSpan columns (never more than there are; one
//                         where there is one column), rowSpan rows (one where there is one column).
//                         Either may ask by the columns there are: { [colCount]: span }, the span of
//                         the largest key not above the columns there are, 1 below the smallest
//                         ({ 2: 2, 3: 1 }: the whole width of 2 columns, one column of 3 or more)

const BentoContext = createContext({ colCount: 1 });

export const BentoItem = ({ colSpan = 1, rowSpan = 1, className = '', children }) => {
  const { colCount } = useContext(BentoContext);
  const style = { gridColumn: `span ${spanGet(colSpan, colCount)}` };
  const rowCount = rowSpanGet(rowSpan, colCount);
  if (rowCount > 1) style.gridRow = `span ${rowCount}`;
  return (
    <div className={`bento-item${className ? ` ${className}` : ''}`} style={style}>
      {children}
    </div>
  );
};

const BentoGrid = ({ config = {}, onEvent, children }) => {
  const {
    colWidth = COL_WIDTH_DEFAULT, gap = GAP_DEFAULT, colCountMax = 0, isColWidthFixed = false, align = 'start',
    rowHeight = 0, isDense = true, isItemFill = true, className = '',
  } = config;
  const rootRef = useRef(null);
  const [colCount, colCountSet] = useState(1);
  const onEventRef = useRef(onEvent);
  onEventRef.current = onEvent;

  // the columns follow the width the grid has, measured before the browser paints and again whenever it changes
  useLayoutEffect(() => {
    const element = rootRef.current;
    if (!element) return undefined;
    const measure = () => {
      const next = colCountGet(element.clientWidth, { colWidth, gap, colCountMax });
      colCountSet((before) => {
        if (before !== next) onEventRef.current?.('colCountChange', { colCount: next });
        return next;
      });
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [colWidth, gap, colCountMax]);

  const rowHeightValue = Math.max(0, Number(rowHeight) || 0);
  const style = {
    gap: `${gap}px`,
    gridTemplateColumns: isColWidthFixed ? `repeat(${colCount}, ${colWidth}px)` : `repeat(${colCount}, minmax(0, 1fr))`,
    gridAutoRows: rowHeightValue > 0 ? `${rowHeightValue}px` : 'auto',
    gridAutoFlow: isDense ? 'row dense' : 'row',
    justifyContent: isColWidthFixed ? align : undefined,
  };
  return (
    <div
      ref={rootRef}
      className={`bento-grid${isItemFill ? ' is-item-fill' : ''}${className ? ` ${className}` : ''}`}
      style={style}
      data-col-count={colCount}
    >
      <BentoContext.Provider value={{ colCount }}>{children}</BentoContext.Provider>
    </div>
  );
};

export default BentoGrid;
