// The empty space of a desk (../README.md#the-empty-space): the room of a place, or of the places at the
// left, where nothing stands. A right click there asks the caller's menu of what can be made there (a new
// folder, a new thing), as a file manager's does: making something needs no row to start from.
//
//   deskSpaceContextMenu(onSpaceContextMenu)   the onContextMenu of the element whose empty room it is:
//                   calls onSpaceContextMenu({ x, y }, event) for a right click on nothing: not on a row, a
//                   tile or a title that asked its own menu (they stop the browser's: defaultPrevented), not
//                   on a control, a link or words being typed (the browser's menu is theirs), not on what
//                   says it is no space (data-desk-no-space), not on the head of the desk's table, and not
//                   on a menu or a dialog drawn from inside it (eventIsOwn of ../menu-point.js: React carries
//                   their events here, and a menu of the space would open beside the one already open)
import { eventIsOwn } from '../menu-point.js';

const NOT_SPACE = 'button, a[href], input, textarea, select, label, [contenteditable], [role="button"], [role="menuitem"], [role="treeitem"], [role="tab"], [data-desk-no-space], .desk-kit-table .folder-header';

export function deskSpaceIs(event) {
	if (event.defaultPrevented || !eventIsOwn(event)) return false;
	const target = event.target instanceof Element ? event.target : null;
	if (!target || target.closest(NOT_SPACE)) return false;
	// words chosen with the pointer: the browser's menu copies them
	const selection = target.ownerDocument.defaultView?.getSelection?.();
	return !selection || selection.isCollapsed || !target.contains(selection.anchorNode);
}

export function deskSpaceContextMenu(onSpaceContextMenu) {
	if (!onSpaceContextMenu) return undefined;
	return (event) => {
		if (!deskSpaceIs(event)) return;
		event.preventDefault();
		onSpaceContextMenu({ x: event.clientX, y: event.clientY }, event);
	};
}
