// A place of a desk that takes what is dragged (../README.md#dragging): a folder at the left, a step
// of the path, a folder row or tile. The caller says whether something is dragged, whether this place
// takes it and what a drop does; the props light the place while it would take the drop
// (data-drop-over, drawn by .desk-kit-drop) and answer the events of the browser's drag and drop.
//
//   isActive    something of the desk is dragged now (else no prop at all: nothing to answer)
//   isOver      the pointer is over this place, by the caller's state
//   isTaken()   whether this place takes what is dragged
//   onOver()    the pointer came over it; onLeave() it left; onDrop() it was let go here
export function deskDropPropsGet({ isActive, isOver, isTaken, onOver, onLeave, onDrop }) {
	if (!isActive) return {};
	return {
		'data-drop-over': isOver && isTaken() ? '' : undefined,
		onDragOver: (event) => {
			if (!isTaken()) return;
			event.preventDefault();
			event.dataTransfer.dropEffect = 'move';
			onOver();
		},
		onDragLeave: (event) => {
			if (!event.currentTarget.contains(event.relatedTarget)) onLeave();
		},
		onDrop: (event) => {
			event.preventDefault();
			void onDrop();
		},
	};
}
