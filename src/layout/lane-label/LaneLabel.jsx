import React from 'react';
import { UpIcon, DownIcon } from '../../icon/DirectionIcons.jsx';
import './LaneLabel.css';

// The label of a lane of a scrolled list, kept where it can be read while the
// list scrolls: at the middle of the view while the lane spans it, at its own
// place while it is seen there, else a small indicator (its text and an arrow
// toward it) at the edge of the lane's visible part. The rules:
// laneLabelPlacement.js; what moves it: useLaneLabelFollow on the scroll
// container (laneLabelFollow.js). Without a follower it is a plain label.
//
// Put it as the only child of the lane: an element spanning the band (a flex
// or grid item stretched over the rows), itself a flex or grid container, so
// the label fills it. The label stays in the flow: the lane is never shorter
// than the label.
//
// data:
//   text      the label as text: the indicator shows it (and the label, without content)
//   content   optional: the label as drawn (a highlighted match, an icon beside it)
// config:
//   isTextVertical   true: the text written top to bottom (writing-mode vertical-rl),
//                    the label and the indicator alike
//   className        added to the root
//   arrowSize        px of the arrow of the indicator (default 10)
export default function LaneLabel({ data = {}, config = {} }) {
  const { text = '', content } = data;
  const { isTextVertical = false, className = '', arrowSize = 10 } = config;
  const classNameRoot = ['lane-label', isTextVertical ? 'is-text-vertical' : '', className].filter(Boolean).join(' ');
  return (
    <span className={classNameRoot} data-lane-label="">
      <span className="lane-label-main" data-lane-label-main="">{content ?? text}</span>
      <span className="lane-label-indicator" data-lane-label-indicator="" aria-hidden="true">
        <span className="lane-label-indicator-arrow is-up"><UpIcon width={arrowSize} height={arrowSize} /></span>
        <span className="lane-label-indicator-text">{text}</span>
        <span className="lane-label-indicator-arrow is-down"><DownIcon width={arrowSize} height={arrowSize} /></span>
      </span>
    </span>
  );
}
