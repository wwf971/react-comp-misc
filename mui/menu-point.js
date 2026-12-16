// A menu opened at a point (README.md#one-menu-at-a-time): the menu of something a person pressed the right
// button on, or of its ⋯. **One of them is open at a time, whatever part of the page each is of**: a right
// click made while one is open closes it, and opens the menu of what the pointer is on then, as a file
// manager does. Two things keep it so:
//
//   pointMenuProps(point, onClose)   the props of a Material UI Menu or Popover opened at a point
//                   ({ x, y } | null): where it stands, and what a right click on it does (pointMenuRightClick).
//                   Every menu at a point of the kit and of an app is opened with them:
//                     <Menu {...pointMenuProps(point, onClose)}> … </Menu>
//   pointMenuRightClick(event, onClose)   a right click that falls on an open menu, or on the room it
//                   covers (its backdrop: the whole page): never the browser's menu, never carried on to
//                   what drew the menu (below); the menu closes, and a click on the room is given to what
//                   lies under the pointer, whose own menu then opens in its place
//   eventIsOwn(event)   whether an event came from inside the element handling it. **React carries an
//                   event of a menu, a dialog or a popover to the elements that drew it** (a portal: it
//                   stands elsewhere on the page, and still bubbles through its parents in the code), so a
//                   right click on an open menu reaches the row, the list or the empty space that opened
//                   it, which would open a second menu beside the first. Whatever opens a menu on a right
//                   click asks this first, and leaves alone what did not come from its own room

export function eventIsOwn(event) {
	const here = event.currentTarget;
	const target = event.target;
	return !(here instanceof Element) || !(target instanceof Node) || here.contains(target);
}

export function pointMenuRightClick(event, onClose) {
	event.preventDefault();
	event.stopPropagation();
	const root = event.currentTarget;
	const target = event.target instanceof Element ? event.target : null;
	const isOnRoom = Boolean(target) && (target === root || Boolean(target.closest('.MuiBackdrop-root')));
	const { clientX, clientY, screenX, screenY, ctrlKey, shiftKey, altKey, metaKey } = event;
	onClose?.();
	if (!isOnRoom || !(root instanceof Element)) return;
	// what the pointer is on, under the menu and the room it covers: its right click, as if no menu had been open
	const page = root.ownerDocument;
	const under = page.elementsFromPoint(clientX, clientY).find((element) => !root.contains(element));
	if (!under) return;
	under.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, composed: true, view: page.defaultView, button: 2, buttons: 2,
		clientX, clientY, screenX, screenY, ctrlKey, shiftKey, altKey, metaKey }));
}

export function pointMenuProps(point, onClose) {
	return {
		open: Boolean(point),
		anchorReference: 'anchorPosition',
		anchorPosition: point ? { top: point.y, left: point.x } : undefined,
		onClose,
		disableRestoreFocus: true,
		onContextMenu: (event) => pointMenuRightClick(event, onClose),
	};
}
