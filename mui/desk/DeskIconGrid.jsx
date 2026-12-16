import { eventIsOwn } from '../menu-point.js';
import { useState } from 'react';
import { ButtonBase } from '@mui/material';

// What a place of a desk holds drawn as icons (../README.md#the-icons), as a file manager's icon
// view: a tile per thing, a large icon over its name, in the order the place keeps them. A click
// enters it, a right click asks the caller's menu; a tile is dragged onto a tile that takes it (a
// folder), or onto any place of the desk taking it (deskDropPropsGet), as a row of the table is; in the
// person's own order it is also put between two tiles, a line showing where.
//
//   itemList        [{ id, label, icon, detail?, tone?, isNameDefault?, isDraggable?, dropProps?, nameNode? }]:
//                   icon an element drawn large (the caller sizes it: 34 fits), tone a color of its tile (blue,
//                   teal, green, amber, red, violet, slate, folder), detail a short line under the name;
//                   dropProps what makes a tile take what is dragged (deskDropPropsGet), nameNode its name
//                   drawn otherwise (being typed): both worked out in the caller's render, as its state
//   onOpen(id), onContextMenu(id, { x, y }, event)
//   onDragStart(idList), onDragEnd()     a tile taken and let go (the caller keeps what is dragged)
//   isReorderAllowed, onReorder(idList, index)   a tile let go beside another (its left or right
//                   third; the middle of a tile taking it is into it): the index among the tiles without it
//   label            what the grid is, for a screen reader
export function DeskIconGrid({ itemList, onOpen, onContextMenu, onDragStart, onDragEnd, isReorderAllowed = false, onReorder, label }) {
	// the tile dragged from this grid, and where it would go: { id, side: 'before' | 'after' }
	const [dragId, dragIdSet] = useState('');
	const [insert, insertSet] = useState(null);
	const isReordering = isReorderAllowed && Boolean(onReorder) && Boolean(dragId);
	const dragEnd = () => {
		dragIdSet('');
		insertSet(null);
		onDragEnd?.();
	};
	const reorderDrop = () => {
		const stayList = itemList.map((item) => item.id).filter((id) => id !== dragId);
		const at = stayList.indexOf(insert.id);
		if (at >= 0) void onReorder([dragId], at + (insert.side === 'after' ? 1 : 0));
	};
	return (
		<div className="desk-kit-icon-grid" role="list" aria-label={label}>
			{itemList.map((item) => {
				const dropProps = item.dropProps ?? {};
				const isDraggable = Boolean(onDragStart) && item.isDraggable !== false;
				// beside a tile (its left or right third, or anywhere on one taking nothing): between two
				// tiles; the middle of a tile taking it: into it, as without reordering
				const cellDragOver = (event) => {
					if (!isReordering) return dropProps.onDragOver?.(event);
					const rect = event.currentTarget.getBoundingClientRect();
					const x = (event.clientX - rect.left) / rect.width;
					if (dropProps.onDragOver && x > 1 / 3 && x < 2 / 3 && item.id !== dragId) {
						insertSet(null);
						return dropProps.onDragOver(event);
					}
					event.preventDefault();
					event.dataTransfer.dropEffect = 'move';
					dropProps.onDragLeave?.({ currentTarget: event.currentTarget, relatedTarget: null });
					const side = x < 0.5 ? 'before' : 'after';
					if (insert?.id !== item.id || insert?.side !== side) insertSet({ id: item.id, side });
					return undefined;
				};
				const cellDrop = (event) => {
					if (isReordering && insert) {
						event.preventDefault();
						reorderDrop();
						insertSet(null);
						return undefined;
					}
					return dropProps.onDrop?.(event);
				};
				const isInsertShown = isReordering && insert?.id === item.id && item.id !== dragId;
				return (
					<div key={item.id} role="listitem" className={`desk-kit-icon-cell${item.dropProps ? ' desk-kit-drop' : ''}`}
						{...dropProps} onDragOver={cellDragOver} onDrop={cellDrop}
						data-insert={isInsertShown ? insert.side : undefined}>
						<ButtonBase className="desk-kit-icon-tile" title={item.detail ? `${item.label}\n${item.detail}` : item.label}
							draggable={isDraggable || undefined}
							onDragStart={isDraggable ? (event) => { event.dataTransfer.effectAllowed = 'move'; event.dataTransfer.setData('text/plain', item.id); dragIdSet(item.id); onDragStart([item.id]); } : undefined}
							onDragEnd={isDraggable ? dragEnd : undefined}
							onClick={() => onOpen?.(item.id)}
							onContextMenu={onContextMenu ? (event) => { if (!eventIsOwn(event)) return; event.preventDefault(); onContextMenu(item.id, { x: event.clientX, y: event.clientY }, event); } : undefined}>
							<span className="desk-kit-icon-picture" data-tone={item.tone || undefined} aria-hidden="true">{item.icon}</span>
							<span className={`desk-kit-icon-name${item.isNameDefault ? ' desk-kit-name-default' : ''}`}>{item.nameNode ?? item.label}</span>
							{item.detail ? <span className="desk-kit-icon-detail">{item.detail}</span> : null}
						</ButtonBase>
					</div>
				);
			})}
		</div>
	);
}
