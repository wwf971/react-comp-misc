import { ScopedCssBaseline } from '@mui/material';
import { ThemeProvider } from '@mui/material/styles';
import { themeOfMode, usePageMode } from '../theme.js';
import './desk.css';

// The frame of a desk (../README.md#the-frame): an app in the whole window, drawn in Material UI in
// the look of the desktop apps built on react-doc: a bar at its top, a column of places at its left,
// the place shown beside it, and what floats over it (dialogs, a message) after. It knows nothing of
// what is shown: the caller gives the three parts, already drawn.
//
//   ┌ bar ─────────────────────────────────────────────┐
//   ├ side ───┬ children (the place shown, scrolling) ──┤
//   └─────────┴─────────────────────────────────────────┘
//   after: dialogs and messages, over the rest
//
//   className   the caller's own class beside desk-kit (its own rules, its own look of a part)
//   device      browser | mobile | desktop: what the window is (a portal's config.portal.device);
//               mobile puts the side above the place
//   lang        the language the words are in

export function DeskShell({ className = '', device, lang, bar, side, after, children }) {
	const mode = usePageMode();
	return (
		<ThemeProvider theme={themeOfMode(mode)}>
			<ScopedCssBaseline className={`desk-kit not-prose${className ? ` ${className}` : ''}`} data-device={device} lang={lang}>
				{bar}
				<div className="desk-kit-body">
					{side}
					<main className="desk-kit-main">{children}</main>
				</div>
				{after}
			</ScopedCssBaseline>
		</ThemeProvider>
	);
}
