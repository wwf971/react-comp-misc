import { useState } from 'react';
// the folder view of the mobx part, by its own module: the rest of that part is never taken with it
import FolderView from '../../mobx/layout/folder/FolderView.jsx';

// The table of what a place of a desk holds (../README.md#the-table): FolderView of the mobx part,
// wired as a table of items is (rows of one height, widths resized, a click entering), in the look of a
// desk (desk.css: .desk-kit-table). Rows of one height, one height for the rows it has (scrolling
// inside past a screenful), columns resized by dragging their heads, a click on a row entering it, a
// right click asking the caller's menu, rows dragged to another place in the list or onto a row that
// takes them (a folder).
//
//   rowList        what it holds; rowIdOf(row) its id (a path), row.id by default
//   columnList     [{ id, label, width }], label in the caller's words
//   cellComp       the component of a cell: ({ data: { row, context }, colId }) => …
//   context        handed to every cell beside its row
//   isReorderAllowed      rows are dragged to another place in the list (onRowReorder(idList, index)):
//                         the list in the person's own order (ORDER_RANK of ../list-order.js), its
//                         ranks worked out by rankMove (../rank.js)
//   isDragAllowed         rows are dragged only onto what takes them (a folder row, a place of the
//                         desk): a list sorted by a column, whose order is not the person's
//   rowDropIntoCheck(id, idList)   whether a row takes the rows dragged onto its middle (onRowDropInto)
//   onRowClick(id), onRowContextMenu(id, { x, y }, event), onRowDragStart(idList), onRowDragEnd()
export function DeskTable({ rowList, rowIdOf = (row) => row.id, columnList, cellComp, context, rowHeight = 36, rowCountMax = 14, isReorderAllowed = false, isDragAllowed = false, rowDropIntoCheck, onRowClick, onRowContextMenu, onRowDragStart, onRowDragEnd, onRowDropInto, onRowReorder, children }) {
	const [widthById, widthByIdSet] = useState({});
	const rowById = new Map(rowList.map((row) => [rowIdOf(row), row]));
	const folderData = {
		columns: Object.fromEntries(columnList.map((column) => [column.id, { data: column.label }])),
		colsOrder: columnList.map((column) => column.id),
		rows: rowList.map((row) => ({ id: rowIdOf(row), data: {} })),
		rowIdsSelected: [],
		getRowData: (rowId) => ({ row: rowById.get(rowId), context }),
	};
	const folderConfig = {
		colSizeById: Object.fromEntries(columnList.map((column) => [column.id, { width: widthById[column.id] ?? column.width, minWidth: 80, resizable: true }])),
		colWidthById: Object.fromEntries(columnList.map((column) => [column.id, widthById[column.id] ?? column.width])),
		isLastColFilled: true,
		isListOnly: true,
		isStatusBarVisible: false,
		selectionMode: 'none',
		// one height for the rows it has, scrolling inside past a screenful
		bodyHeight: (Math.min(rowList.length, rowCountMax) + 1) * rowHeight + 2,
		compBodyByColId: () => cellComp,
		colResizeDragMode: 'preview',
		isContextMenuBuiltInDisabled: true,
		isRowReorderAllowed: isReorderAllowed,
		isRowDragAllowed: isDragAllowed,
		// onto the middle of a row taking them: into it
		rowDropIntoCheck: rowDropIntoCheck ? (rowId, rowIdList) => rowDropIntoCheck(rowId, rowIdList) : undefined,
	};
	const onEvent = async (eventType, eventData) => {
		if (eventType === 'colResize' && eventData?.colWidthByIdNext) widthByIdSet({ ...widthById, ...eventData.colWidthByIdNext });
		else if (eventType === 'rowClick' && rowById.has(eventData?.rowId)) {
			const answer = await onRowClick?.(eventData.rowId);
			if (answer) return answer;
		} else if (eventType === 'rowContextMenu' && rowById.has(eventData?.rowId) && onRowContextMenu) {
			// a table asking no menu leaves the browser's own
			eventData.event?.preventDefault?.();
			onRowContextMenu(eventData.rowId, { x: eventData.event.clientX, y: eventData.event.clientY }, eventData.event);
		} else if (eventType === 'rowDragStart') onRowDragStart?.(eventData.rowIds);
		else if (eventType === 'rowDragEnd') onRowDragEnd?.();
		else if (eventType === 'rowDropInto') return onRowDropInto?.(eventData.rowIds, eventData.targetRowId) ?? { code: 0 };
		else if (eventType === 'rowReorder' || eventType === 'rowReorderMultiple') {
			const rowIdList = eventType === 'rowReorder' ? [eventData.rowId] : eventData.rowIds;
			return onRowReorder?.(rowIdList, eventData.rowsOrderNext.indexOf(rowIdList[0])) ?? { code: 0 };
		}
		return { code: 0 };
	};
	return (
		<div className="desk-kit-table" style={{ '--desk-kit-row-height': `${rowHeight}px` }}>
			<FolderView data={folderData} config={folderConfig} onEvent={onEvent} />
			{children}
		</div>
	);
}
