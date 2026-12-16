import { eventIsOwn } from '../menu-point.js';
import { useLayoutEffect, useRef } from 'react';
import { host } from '../host.js';

// A name typed where it is shown (../README.md#names-typed-in-place): the title of a place, or a
// row's name after Rename. The page's field of a value typed in place types it (host.js:
// EditValueInline; a react-doc page gives react-doc's own); these stop what would be a click on
// the row around it, and give it the focus with its whole name chosen when it was just asked for.

// what stops at a name being typed: a click in it is no click on its row (which would enter it), a
// pointer pressed in it no drag of the row
export const deskNameEventStop = {
	onClick: (event) => event.stopPropagation(),
	onMouseDown: (event) => event.stopPropagation(),
	onDoubleClick: (event) => event.stopPropagation(),
};

// focus given to a name drawn to be typed (a folder or a copy just made, Rename chosen), its whole
// name chosen so that typing replaces it
export function useDeskNameFocus(ref, isFocusedInitial) {
	useLayoutEffect(() => {
		const element = ref.current;
		if (!isFocusedInitial || !element) return;
		element.focus();
		const range = document.createRange();
		range.selectNodeContents(element);
		const selection = window.getSelection();
		selection?.removeAllRanges();
		selection?.addRange(range);
	}, [ref, isFocusedInitial]);
}

// a right click on a title opens its menu (menuPointSet({ x, y })), unless its name is being typed:
// the browser's own menu is then the one for the text (paste, …)
export function deskTitleMenuOpen(event, menuPointSet) {
	if (!eventIsOwn(event)) return;
	const field = event.target instanceof Element ? event.target.closest('[contenteditable]') : null;
	if (field && field === document.activeElement) return;
	event.preventDefault();
	menuPointSet({ x: event.clientX, y: event.clientY });
}

// a name typed in place: Enter or leaving keeps it (onCommit(name)), Escape keeps the one it had;
// onEnd() once it is left either way
//   value          the name as given ('' for none: placeholder then says the grey default)
//   className      desk-kit-title-name: a title, framed only while the pointer is on it or it is typed;
//                  desk-kit-name-edit (default): a row's, framed while it is there
export function DeskNameField({ value, placeholder, label, title, isFocusedInitial = false, className = 'desk-kit-name-edit', onCommit, onEnd }) {
	const ref = useRef(null);
	useDeskNameFocus(ref, isFocusedInitial);
	// without the page's field the name is shown as it is, and nothing is typed
	const EditValueInline = host.EditValueInline;
	if (!EditValueInline) return <span className={className}>{value || placeholder}</span>;
	return (
		<span className={className} {...deskNameEventStop}>
			<EditValueInline
				ref={ref}
				value={value}
				placeholder={placeholder}
				aria-label={label}
				title={title}
				onCommit={onCommit}
				onKeyDown={(event) => { if (event.key === 'Escape') onEnd?.(); }}
				onBlur={() => onEnd?.()}
			/>
		</span>
	);
}
