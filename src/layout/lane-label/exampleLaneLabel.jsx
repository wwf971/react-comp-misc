import { useMemo } from 'react';
import { observer } from 'mobx-react-lite';
import LaneLabel from './LaneLabel.jsx';
import { useLaneLabelFollow } from './laneLabelFollow.js';
import { createStoreLaneLabelExample } from './exampleLaneLabelStore.js';
import {
  DemoPanel,
  Example,
  Explanation,
  Controls,
  ControlGroup,
  ControlItem,
  CompDemoArea,
} from '../../dev/demo/DemoLayout.jsx';
import './exampleLaneLabel.css';

// lanes named by what each shows while the list scrolls
const laneList = [
  { id: 'one-row', text: 'One row', itemCount: 4 },
  { id: 'taller-than-view', text: 'Taller than the view', itemCount: 90 },
  { id: 'short', text: 'Short', itemCount: 10 },
  { id: 'much-taller', text: 'Much taller', itemCount: 170 },
  { id: 'medium', text: 'Medium', itemCount: 28 },
  { id: 'last', text: 'Last', itemCount: 14 },
];

const LaneLabelExamplesPanel = () => (
  <DemoPanel>
    <Explanation titleText="LaneLabel">
      <ul>
        <li>The label of a lane of a scrolled list (a group of rows), kept readable while the list scrolls.</li>
        <li><strong>The lane spans the view</strong>: the label stands at the middle of the view and follows the scroll.</li>
        <li><strong>The label at its own place</strong> (the middle of the lane) <strong>is seen at least 75%</strong>: it stays there.</li>
        <li><strong>It is seen less than 25%</strong>: a small grey text with an arrow toward the label stands at the edge of the lane, and leaves the view with the lane. Between 25% and 75% the label keeps the look it had, so it does not flicker.</li>
        <li><code>useLaneLabelFollow</code> gives the ref of the scroll container; each lane holds one <code>LaneLabel</code>. The rules are a pure function, <code>getLaneLabelPlacement</code>.</li>
      </ul>
    </Explanation>
    <LaneLabelExample />
  </DemoPanel>
);

const LaneLabelExample = observer(function LaneLabelExample({ store }) {
  const storeLocal = useMemo(() => (store ? null : createStoreLaneLabelExample()), [store]);
  const storeUsed = store || storeLocal;
  const refScroll = useLaneLabelFollow({ isEnabled: storeUsed.isFollowEnabled });
  const isTextVertical = storeUsed.isTextVertical;

  return (
    <Example title="Lanes of a scrolled list">
      <Explanation>Scroll the list. Turn following off to see the labels at their own places, as a plain list draws them.</Explanation>
      <Controls>
        <ControlGroup labelText="Labels">
          <ControlItem labelText="Follow the scroll">
            <input
              type="checkbox"
              checked={storeUsed.isFollowEnabled}
              onChange={(event) => storeUsed.handleEvent('followEnabledSet', { isEnabled: event.target.checked })}
            />
          </ControlItem>
          <ControlItem labelText="Vertical text">
            <input
              type="checkbox"
              checked={isTextVertical}
              onChange={(event) => storeUsed.handleEvent('textVerticalSet', { isVertical: event.target.checked })}
            />
          </ControlItem>
        </ControlGroup>
      </Controls>
      <CompDemoArea footText="The list is a plain element with overflow-y: auto; each lane is a grid row, its first cell holding the LaneLabel.">
        <div className={`lane-label-demo-scroll${isTextVertical ? ' is-text-vertical' : ''}`} ref={refScroll}>
          {laneList.map((lane) => (
            <div className="lane-label-demo-lane" key={lane.id}>
              <div className="lane-label-demo-lane-cell" title={lane.text}>
                <LaneLabel data={{ text: lane.text }} config={{ isTextVertical }} />
              </div>
              <div className="lane-label-demo-item-list">
                {Array.from({ length: lane.itemCount }, (_, index) => (
                  <span className="lane-label-demo-item" key={index}>{`${lane.text} ${index + 1}`}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </CompDemoArea>
    </Example>
  );
});

export const laneLabelExamples = {
  LaneLabel: {
    component: null,
    description: 'The label of a lane of a scrolled list, kept readable while it scrolls',
    example: LaneLabelExamplesPanel,
  },
};
