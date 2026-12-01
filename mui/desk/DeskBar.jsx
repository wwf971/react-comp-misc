import { useState } from 'react';
import { Box, Button, ButtonBase, Divider, Popover, Tooltip, Typography } from '@mui/material';
import CheckOutlined from '@mui/icons-material/CheckOutlined';
import ExpandMoreOutlined from '@mui/icons-material/ExpandMoreOutlined';
import MenuBookOutlined from '@mui/icons-material/MenuBookOutlined';
import TranslateOutlined from '@mui/icons-material/TranslateOutlined';

// The bar of a desk (../README.md#the-bar): what the app is and finding in it, what is done with
// it beside the field, then what concerns the app as a whole at the right (its language, the way to
// the pages of its doc page). Every word is the caller's: the parts know no language.
//
//   <DeskBar>
//     <PortalSwitcher /> <DeskBarDivider /> <DeskBarTitle title="Documents" count="18 files" />
//     <SearchField className="desk-kit-find" fullWidth={false} … /> [the caller's buttons] <DeskBarSpace /> <DeskLanguage … /> <DeskDocPageButton … />
//   </DeskBar>
//
// In a narrow window the field gives way first; every other control keeps its size and its one line,
// and the way to the pages keeps only its icon.

export function DeskBar({ label, children }) {
	return <header className="desk-kit-bar" aria-label={label}>{children}</header>;
}

export function DeskBarDivider() {
	return <Divider orientation="vertical" flexItem sx={{ my: 1 }} />;
}

// what the app is: its name, and how much it holds (a text, the caller's words)
export function DeskBarTitle({ title, count }) {
	return (
		<>
			<Typography variant="subtitle2" noWrap>{title}</Typography>
			{count ? <Typography variant="body2" color="text.secondary" noWrap>{count}</Typography> : null}
		</>
	);
}

// what grows between the left and the right of the bar
export function DeskBarSpace() {
	return <span className="desk-kit-space" />;
}

// the field finding by words is SearchField of the kit (../index.jsx), className="desk-kit-find"
// fullWidth={false}: it gives way first in a narrow window

// the way out of the app to the pages of its doc page (config.portal.docOpen): its icon alone in a
// narrow window, its name staying its tooltip and label
export function DeskDocPageButton({ label, title, onClick }) {
	return (
		<Tooltip title={title ?? label}>
			<Button className="desk-kit-doc-page" variant="text" startIcon={<MenuBookOutlined sx={{ fontSize: 15 }} />} aria-label={label} onClick={onClick}><span className="desk-kit-doc-page-label">{label}</span></Button>
		</Tooltip>
	);
}

// the language of the app: a button naming it, the languages under it. The caller keeps the choice
//   languageList   [{ code, label, short }]: the languages offered, short drawn on the button
//   code           the one shown; onChoose(code) when another is chosen
//   label          the word "Language", in the language shown
export function DeskLanguage({ languageList, code, onChoose, label = 'Language' }) {
	const [anchor, anchorSet] = useState(null);
	const current = languageList.find((one) => one.code === code) ?? languageList[0];
	return (
		<>
			<Tooltip title={label} disableInteractive>
				<ButtonBase className="desk-kit-language" onClick={(event) => anchorSet(event.currentTarget)} aria-haspopup="listbox" aria-expanded={Boolean(anchor)} aria-label={label}>
					<TranslateOutlined sx={{ fontSize: 15 }} aria-hidden="true" />
					<span>{current?.short}</span>
					<ExpandMoreOutlined sx={{ fontSize: 15 }} aria-hidden="true" className="desk-kit-language-chevron" data-open={anchor ? '' : undefined} />
				</ButtonBase>
			</Tooltip>
			<Popover open={Boolean(anchor)} anchorEl={anchor} onClose={() => anchorSet(null)} disablePortal anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }} slotProps={{ paper: { className: 'desk-kit-language-list' } }}>
				<Box role="listbox" aria-label={label}>
					{languageList.map((one) => (
						<ButtonBase key={one.code} role="option" aria-selected={one.code === code} className="desk-kit-language-option" onClick={() => { anchorSet(null); onChoose(one.code); }}>
							<span className="desk-kit-language-check">{one.code === code ? <CheckOutlined sx={{ fontSize: 15 }} aria-hidden="true" /> : null}</span>
							<span lang={one.code}>{one.label}</span>
						</ButtonBase>
					))}
				</Box>
			</Popover>
		</>
	);
}
