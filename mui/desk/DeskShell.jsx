import { ScopedCssBaseline } from '@mui/material';
import { ThemeProvider } from '@mui/material/styles';
import { themeOfMode, usePageMode } from '../theme.js';
import { PanelSplit } from '../PanelSplit.jsx';
import { deskSpaceContextMenu } from './desk-space.js';
import './desk.css';

// The frame of a desk (../README.md#the-frame): an app in the whole window, drawn in Material UI in
// the look of the desktop apps built on react-doc: a bar at its top, a column of places at its left,
// the place shown beside it, and what floats over it (dialogs, a message) after. It knows nothing of
// what is shown: the caller gives the three parts, already drawn.
//
//   ┌ bar ─────────────────────────────────────────────────────┐
//   ├ side ───┬ children (the place shown, scrolling) ──┬ end ──┤
//   └─────────┴─────────────────────────────────────────┴───────┘
//   after: dialogs and messages, over the rest
//
//   end         what stands at the right of the place shown, in its row, as tall as it: a column of
//               the app that is no place (a panel working with what is shown). It sizes itself; the
//               place shown takes the rest. Absent: none
//
//   className   the caller's own class beside desk-kit (its own rules, its own look of a part)
//   device      browser | mobile | desktop: what the window is (a portal's config.portal.device);
//               mobile puts the side above the place
//   lang        the language the words are in
//   onSpaceContextMenu({ x, y }, event)   a right click on the empty space of the place shown (desk-space.js):
//               the caller's menu of what can be made there
//   sideWidth, onSideWidthChange(width)   given: the edge between the side and the place is dragged
//               (PanelSplit), the width the reader's, kept by the caller (the browser's storage) and handed
//               back; a double click on the edge gives the default back. Not on a mobile device

export const DESK_SIDE_WIDTH = 248;

export function DeskShell({ className = '', device, lang, bar, side, end, after, onSpaceContextMenu, sideWidth, onSideWidthChange, children }) {
	const mode = usePageMode();
	const place = <main className="desk-kit-main" onContextMenu={deskSpaceContextMenu(onSpaceContextMenu)}>{children}</main>;
	// the place shown with what stands at its right: one row, so that what stands there measures the row it is in
	const main = end ? <div className="desk-kit-main-row">{place}{end}</div> : place;
	const isSideResized = Boolean(onSideWidthChange) && Boolean(side) && device !== 'mobile';
	return (
		<ThemeProvider theme={themeOfMode(mode)}>
			<ScopedCssBaseline className={`desk-kit not-prose${className ? ` ${className}` : ''}`} data-device={device} lang={lang}>
				{bar}
				{isSideResized ? (
					<PanelSplit direction="row" first={side} second={main} sizeOf="first" size={sideWidth ?? DESK_SIDE_WIDTH} onSizeChange={onSideWidthChange}
						sizeMin={180} sizeMax={560} otherMin={360} sizeDefault={DESK_SIDE_WIDTH} label="Resize the places at the left" sx={{ flex: '1 1 auto' }} />
				) : (
					<div className="desk-kit-body">
						{side}
						{main}
					</div>
				)}
				{after}
			</ScopedCssBaseline>
		</ThemeProvider>
	);
}
