import { Alert, Box, List, ListItemButton, ListItemIcon, ListItemText, Typography } from '@mui/material';

// The column of places at the left of a desk (../README.md#the-side): rows of places, each a click
// away, under titles of their own; a place holding others has its rows under it, indented by depth.
// What the places are (partitions, drawers, folders) is the caller's; a row says its icon, its name,
// a word under it, how much it holds, and whether it is the place shown.
//
//   <DeskSide label="Cabinets and drawers">
//     <DeskSideTree nodeList={[{ path: '/', label: 'Archive', icon, count }]} pathSelected={…} onGo={…} />
//     <DeskSideTitle>Cabinets</DeskSideTitle>
//     <DeskSideTree nodeList={cabinetList} … />          a node's childList is drawn under it
//   </DeskSide>
//
// The parts read no state of the caller while they draw: what depends on it (what a place takes while
// something is dragged, a name being typed) is worked out by the caller and handed in as data.

export function DeskSide({ label, children }) {
	return <nav className="desk-kit-side" aria-label={label}>{children}</nav>;
}

export function DeskSideTitle({ children }) {
	return <Typography className="desk-kit-side-title" variant="caption" color="text.secondary">{children}</Typography>;
}

// a line said under the rows: nothing kept yet, a problem of what the places are read from
export function DeskSideNote({ tone, children }) {
	if (tone) return <Alert severity={tone} sx={{ m: 1, fontSize: 12 }}>{children}</Alert>;
	return <Typography variant="body2" color="text.secondary" sx={{ p: 1.5 }}>{children}</Typography>;
}

// the indent of a row by its depth (0: none), in the spacing of the theme
const indentOf = (depth) => (depth > 0 ? 2.5 + depth * 1.5 : undefined);

// one place:
//   icon         drawn before its name (an element: the caller sizes it)
//   label        its name; isNameDefault: a name not given, drawn in grey
//   secondary    a word under its name; count: how much it holds, at its right
//   dropProps    what makes it take what is dragged (deskDropPropsGet)
export function DeskSideRow({ icon, label, secondary, count, depth = 0, isSelected = false, isNameDefault = false, onClick, onContextMenu, dropProps }) {
	return (
		<ListItemButton className={dropProps ? 'desk-kit-drop' : undefined} sx={{ pl: indentOf(depth) }} selected={isSelected} onClick={onClick} onContextMenu={onContextMenu} {...(dropProps ?? {})}>
			{icon ? <ListItemIcon>{icon}</ListItemIcon> : null}
			<ListItemText primary={label} secondary={secondary}
				slotProps={{ primary: { className: isNameDefault ? 'desk-kit-name-default' : undefined }, secondary: { sx: { fontSize: 11 } } }} />
			{count !== undefined && count !== null ? <span className="desk-kit-count">{count}</span> : null}
		</ListItemButton>
	);
}

// places and the places under them:
//   nodeList       [{ path, label, icon, secondary?, count?, isNameDefault?, dropProps?, childList? }]
//                  dropProps: what makes a node take what is dragged (deskDropPropsGet), worked out by the
//                  caller in its own render (an observer: what is dragged is its state, read there)
//   pathSelected   the place lit (the place shown, or the place a thing shown lies in)
//   onGo(path)     a row clicked; onContextMenu(node, event): a right click on a row
export function DeskSideTree({ nodeList, pathSelected, onGo, onContextMenu, depth = 0 }) {
	if (!nodeList?.length) return null;
	return (
		<List dense disablePadding>
			{nodeList.map((node) => (
				<Box key={node.path}>
					<DeskSideRow icon={node.icon} label={node.label} secondary={node.secondary} count={node.count} depth={depth}
						isSelected={pathSelected === node.path} isNameDefault={node.isNameDefault}
						onClick={() => onGo(node.path)} onContextMenu={onContextMenu ? (event) => onContextMenu(node, event) : undefined}
						dropProps={node.dropProps} />
					<DeskSideTree nodeList={node.childList} pathSelected={pathSelected} onGo={onGo} onContextMenu={onContextMenu} depth={depth + 1} />
				</Box>
			))}
		</List>
	);
}
