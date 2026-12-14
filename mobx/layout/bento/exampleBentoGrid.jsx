import { useState } from 'react';
import BentoGrid, { BentoItem } from './BentoGrid.jsx';
import { DemoPanel, Example, Explanation, CompDemoArea } from '../../dev/demo/DemoLayout.jsx';
import './exampleBentoGrid.css';

// boxes named by what each holds; the facts and the long form ask by the columns there are
const boxList = [
  { id: 'picture', text: 'A picture', note: '2 columns', colSpan: 2 },
  { id: 'fact', text: 'A few facts', note: '1 column of 3; the whole width of 2', colSpan: { 2: 2, 3: 1 } },
  { id: 'table', text: 'A table', note: '2 columns', colSpan: 2 },
  { id: 'form', text: 'A long form', note: '1 column and 3 rows of 3; the whole width of 2', colSpan: { 2: 2, 3: 1 }, rowSpan: { 3: 3 }, isTall: true },
  { id: 'table-2', text: 'A second table', note: '2 columns', colSpan: 2 },
  { id: 'table-3', text: 'A third table', note: '2 columns', colSpan: 2 },
];

const WIDTH_LIST = [360, 760, 1150];

const BentoGridExample = () => {
  const [width, widthSet] = useState(1150);
  const [colCount, colCountSet] = useState(0);
  return (
    <Example title="BentoGrid">
      <div className="bento-example-bar">
        {WIDTH_LIST.map((one) => (
          <button key={one} type="button" aria-pressed={one === width} onClick={() => widthSet(one)}>{one}px</button>
        ))}
        <span>{colCount} column{colCount === 1 ? '' : 's'}</span>
      </div>
      <CompDemoArea>
        <div style={{ width }}>
          <BentoGrid config={{ colWidth: 360, gap: 12, colCountMax: 3 }} onEvent={(type, data) => { if (type === 'colCountChange') colCountSet(data.colCount); }}>
            {boxList.map((box) => (
              <BentoItem key={box.id} colSpan={box.colSpan} rowSpan={box.rowSpan}>
                <div className={`bento-example-box${box.isTall ? ' is-tall' : ''}`}>
                  <b>{box.text}</b>
                  <span>{box.note}</span>
                </div>
              </BentoItem>
            ))}
          </BentoGrid>
        </div>
      </CompDemoArea>
    </Example>
  );
};

const BentoGridExamplesPanel = () => (
  <DemoPanel>
    <Explanation titleText="BentoGrid">
      Boxes of different sizes in columns of one least width: as many columns as the width of the grid holds, a box
      never wider than there are columns, and one column (the boxes stacked in their order) where there is room for one.
      A span may ask by the columns there are: the long form stands at the right of three tables in 3 columns, and
      takes the whole width in 2.
    </Explanation>
    <BentoGridExample />
  </DemoPanel>
);

export const bentoGridExamples = {
  BentoGrid: {
    component: null,
    description: 'Boxes of different sizes fitted in columns; stacked on a narrow width',
    example: BentoGridExamplesPanel,
  },
};

export default BentoGridExamplesPanel;
