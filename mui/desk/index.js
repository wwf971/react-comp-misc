// The desk (../README.md#the-desk): the frame of an app drawn as a desk in the whole window, a bar, places
// at the left, the place shown at the right, a table or icons of what a place holds, names typed where
// they stand. Its parts know nothing of what a desk holds and no language: the caller gives its places,
// its words and its actions.
//
//   import { DeskShell, DeskBar, … } from '@wwf971/react-comp-misc/mui/desk';
//   import { SearchField } from '@wwf971/react-comp-misc/mui';                 the field of its bar
//   import { PageModeSwitch } from '@wwf971/react-comp-misc/mui/PageModeSwitch.jsx';   its list or icons
//   import { Button, Typography, … } from '@wwf971/react-comp-misc/mui/material.js'; a page without MUI
//
// Its own entry: an app taking the rest of the kit never takes the desk's stylesheet with it.
export { DESK_SIDE_WIDTH, DeskShell } from './DeskShell.jsx';
export { DeskBar, DeskBarDivider, DeskBarSpace, DeskBarTitle, DeskDocPageButton, DeskLanguage } from './DeskBar.jsx';
export { DeskSide, DeskSideNote, DeskSideRow, DeskSideTitle, DeskSideTree } from './DeskSide.jsx';
export { DeskGitChip, DeskPath } from './DeskPlace.jsx';
export { DeskTable } from './DeskTable.jsx';
export { DeskIconGrid } from './DeskIconGrid.jsx';
export { DeskNameField, deskNameEventStop, deskTitleMenuOpen, useDeskNameFocus } from './DeskName.jsx';
export { deskDropPropsGet } from './desk-drop.js';
export { deskSpaceContextMenu, deskSpaceIs } from './desk-space.js';
// a menu opened at a point, one at a time on the page (../README.md#one-menu-at-a-time)
export { eventIsOwn, pointMenuProps, pointMenuRightClick } from '../menu-point.js';
