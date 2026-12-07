import React, { useState, useRef, useEffect, useLayoutEffect, useCallback, useMemo } from 'react';
import { observer } from 'mobx-react-lite';
import './KeyValues.css';
import {
  createKeyValuesCellChangeHandler,
  normalizeKeyValuesProps,
} from './keyValuesPropsNormalize.js';

/**
 * Default Text component for displaying text data
 */
const DefaultTextComp = ({ 
  data, 
  onChangeAttempt, 
  isEditable, 
  field,
  index,
  itemRef
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const editRef = useRef(null);
  const originalValueRef = useRef('');
  const clickPositionRef = useRef(null);

  // Helper function to find closest character index
  const getClosestCharIndex = (element, targetPageX) => {
    if (!element) return 0;
    
    const textLength = element.textContent?.length || 0;
    if (textLength === 0) return 0;
    
    const range = document.createRange();
    const textNode = element.firstChild;
    
    if (!textNode || textNode.nodeType !== Node.TEXT_NODE) return 0;
    
    let closestIndex = 0;
    let minDistance = Infinity;
    
    for (let pos = 0; pos <= textLength; pos++) {
      try {
        range.setStart(textNode, pos);
        range.collapse(true);
        
        const rect = range.getBoundingClientRect();
        const pageX = rect.left + window.scrollX;
        const distance = Math.abs(pageX - targetPageX);
        
        if (distance < minDistance) {
          minDistance = distance;
          closestIndex = pos;
        }
        
        if (pageX > targetPageX) {
          break;
        }
      } catch (e) {
        continue;
      }
    }
    
    return closestIndex;
  };

  useEffect(() => {
    if (isEditing && editRef.current && clickPositionRef.current !== null) {
      const charIndex = getClosestCharIndex(editRef.current, clickPositionRef.current);
      
      const range = document.createRange();
      const selection = window.getSelection();
      const textNode = editRef.current.firstChild;
      
      if (textNode && textNode.nodeType === Node.TEXT_NODE) {
        range.setStart(textNode, charIndex);
        range.collapse(true);
        selection.removeAllRanges();
        selection.addRange(range);
      }
      
      clickPositionRef.current = null;
    }
  }, [isEditing]);

  const handleClick = (event) => {
    if (!isEditable) return;
    
    const selection = window.getSelection();
    if (selection && selection.toString().length > 0) {
      return;
    }
    
    originalValueRef.current = String(data);
    clickPositionRef.current = event.pageX;
    setIsEditing(true);
  };

  const handleBlur = () => {
    if (editRef.current) {
      const newValue = editRef.current.textContent;
      
      if (newValue !== originalValueRef.current && onChangeAttempt) {
        onChangeAttempt(index, field, newValue);
      }
    }
    
    setIsEditing(false);
    originalValueRef.current = '';
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleBlur();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      if (editRef.current) {
        editRef.current.textContent = originalValueRef.current;
      }
      setIsEditing(false);
      originalValueRef.current = '';
    }
  };

  return (
    <span 
      ref={editRef}
      className={`keyvalues-text ${isEditing ? 'editing' : ''}`}
      contentEditable={isEditing}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      onClick={handleClick}
      suppressContentEditableWarning={true}
    >
      {data}
    </span>
  );
};

// Memoize to prevent re-renders when data unchanged
const MemoizedDefaultTextComp = React.memo(DefaultTextComp, (prev, next) => {
  return prev.data === next.data && 
         prev.isEditable === next.isEditable &&
         prev.onChangeAttempt === next.onChangeAttempt &&
         prev.itemRef === next.itemRef;
});

// Parses a pixel length ('92px' or 92) into a number; returns null for anything else.
function cssPxNumber(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value !== 'string' || !value.trim().endsWith('px')) return null;
  const parsed = parseFloat(value);
  return Number.isFinite(parsed) ? parsed : null;
}

// Resolves the logical left-to-right offset of clipped cell content.
// A missing stored offset falls back to an alignment default: right-aligned content
// starts fully scrolled so its right edge is visible, centered content starts at the
// middle, left-aligned content starts at 0 so its left edge is visible.
function clipOffsetResolve(offsetStored, align, offsetMax) {
  if (typeof offsetStored !== 'number' || !Number.isFinite(offsetStored)) {
    if (align === 'right') return offsetMax;
    if (align === 'center') return Math.round(offsetMax / 2);
    return 0;
  }
  return Math.max(0, Math.min(offsetMax, offsetStored));
}

// A key or value cell whose content is clipped when it does not fit.
// The outer div stays fixed and clips overflow; the inner wrapper keeps its natural
// content width and is shifted with translateX(-offsetX), so no scrollbar appears.
// Hovering the cell and rotating the mouse wheel changes the offset within
// [0, offsetMax], where offsetMax = inner content width - outer visible width.
// When the row provides onUiStateChange, the offset is controlled through
// item.uiState.offsetXByField[field] (the complete next uiState is emitted);
// otherwise the cell keeps the offset in local state.
const KeyValuesClipCell = observer(function KeyValuesClipCell({
  className,
  style,
  field,
  align,
  item,
  isClip,
  contentWrapRef,
  children,
}) {
  const outerRef = useRef(null);
  const innerRef = useRef(null);
  const [offsetMax, setOffsetMax] = useState(0);
  const [offsetLocal, setOffsetLocal] = useState(null);

  const isControlled = typeof item?.onUiStateChange === 'function';
  const offsetStored = isControlled ? item?.uiState?.offsetXByField?.[field] : offsetLocal;
  const offsetX = isClip ? clipOffsetResolve(offsetStored, align, offsetMax) : 0;
  const isOverflow = isClip && offsetMax > 0;

  // Latest values for the native wheel listener, which is registered only once.
  const wheelStateRef = useRef({});
  wheelStateRef.current = { item, isControlled, offsetMax, offsetX };

  useLayoutEffect(() => {
    if (!isClip) {
      setOffsetMax(0);
      return undefined;
    }
    const outerEl = outerRef.current;
    const innerEl = innerRef.current;
    if (!outerEl || !innerEl) return undefined;
    const measure = () => {
      const outerStyle = window.getComputedStyle(outerEl);
      const paddingX = (parseFloat(outerStyle.paddingLeft) || 0) + (parseFloat(outerStyle.paddingRight) || 0);
      const outerWidth = outerEl.clientWidth - paddingX;
      // The inner wrapper has width max-content, so its rect is the natural content
      // width (translateX does not change the rect width).
      const innerWidth = innerEl.getBoundingClientRect().width;
      const overflowX = innerWidth - outerWidth;
      setOffsetMax(overflowX > 1 ? Math.round(overflowX) : 0);
    };
    measure();
    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(outerEl);
    resizeObserver.observe(innerEl);
    return () => resizeObserver.disconnect();
  }, [isClip]);

  useEffect(() => {
    if (!isClip) return undefined;
    const outerEl = outerRef.current;
    if (!outerEl) return undefined;
    const handleWheel = (event) => {
      const current = wheelStateRef.current;
      if (current.offsetMax <= 0) return;
      // Elements that implement their own wheel scrolling (marked with
      // data-wheel-self) keep handling the event themselves.
      if (event.target instanceof Element && event.target.closest('[data-wheel-self]')) return;
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      if (!delta) return;
      const offsetNext = Math.max(0, Math.min(current.offsetMax, current.offsetX + delta));
      if (offsetNext === current.offsetX) return;
      event.preventDefault();
      if (current.isControlled) {
        current.item.onUiStateChange({
          ...(current.item.uiState || {}),
          offsetXByField: { ...(current.item.uiState?.offsetXByField || {}), [field]: offsetNext },
        });
      } else {
        setOffsetLocal(offsetNext);
      }
    };
    // A manual non-passive listener is required: React registers wheel events as
    // passive, which would make event.preventDefault() a no-op.
    outerEl.addEventListener('wheel', handleWheel, { passive: false });
    return () => outerEl.removeEventListener('wheel', handleWheel);
  }, [isClip, field]);

  const InnerTag = field === 'key' ? 'span' : 'div';
  const innerClassName = field === 'key'
    ? 'keyvalues-cell-clip-inner key-cell-content-wrap'
    : 'keyvalues-cell-clip-inner value-cell-content-wrap';
  return (
    <div
      ref={outerRef}
      className={`${className}${isOverflow ? ' is-clip-overflow' : ''}`}
      style={style}
    >
      <InnerTag
        ref={(element) => {
          innerRef.current = element;
          if (contentWrapRef) contentWrapRef(element);
        }}
        className={innerClassName}
        style={isOverflow ? { transform: `translateX(${-offsetX}px)` } : undefined}
      >
        {children}
      </InnerTag>
    </div>
  );
});

const KeyValuesCompInner = ({
  data = {},
  config = {},
  onEvent,
}) => {
  const normalized = normalizeKeyValuesProps({ data, config, onEvent });
  const {
    rows,
    selectedRowId,
    isEditable,
    isKeyEditable,
    isValueEditable,
    alignCol,
    keyColWidth,
    keyColWidthEffective,
    keyColMinWidth,
    keyColMaxWidth,
    keyCellContentAlign,
    valueCellContentAlign,
    isWrap,
    isDividerDraggable,
    selectionMode,
    compResolveFn,
    rowIdResolveFn,
  } = normalized;

  const [keyColWidthLocal, setKeyColWidthLocal] = useState(null);
  const [isDividerDragging, setIsDividerDragging] = useState(false);
  const containerRef = useRef(null);
  const generatedRowIdMapRef = useRef(new WeakMap());
  const generatedRowIdCounterRef = useRef(1);
  const internalMouseDownRef = useRef(false);
  const keyRefs = useRef([]);
  const listRef = useRef(null);
  const resizeObserverRef = useRef(null);
  const measureTimeoutRef = useRef(null);
  const lastMeasuredWidthRef = useRef(0);
  const measureAttemptsRef = useRef(0);
  const isDraggingRef = useRef(false);
  const dragHandlersRef = useRef({ onMove: null, onUp: null });

  const canEditKey = isEditable && isKeyEditable;
  const canEditValue = isEditable && isValueEditable;
  const cellOverflowClass = isWrap ? 'cell-wrap' : 'cell-clip';
  const normalizedKeyCellContentAlign = ['left', 'right', 'center'].includes(keyCellContentAlign)
    ? keyCellContentAlign
    : 'right';
  const keyCellContentAlignClass = `key-cell-content-align-${normalizedKeyCellContentAlign}`;
  const normalizedValueCellContentAlign = ['left', 'right', 'center'].includes(valueCellContentAlign)
    ? valueCellContentAlign
    : 'left';
  const valueCellContentAlignClass = `value-cell-content-align-${normalizedValueCellContentAlign}`;
  const isSelectionEnabled = selectionMode === 'single';
  const effectiveSelectedRowId = selectedRowId ?? null;
  const resolveRowId = useCallback((item) => {
    if (rowIdResolveFn) {
      const rowId = rowIdResolveFn(item);
      return rowId === undefined || rowId === null ? null : rowId;
    }
    if (item && typeof item === 'object' && item.id !== undefined && item.id !== null) {
      return item.id;
    }
    if (item && typeof item === 'object') {
      const generatedMap = generatedRowIdMapRef.current;
      if (!generatedMap.has(item)) {
        generatedMap.set(item, `generated_row_${generatedRowIdCounterRef.current}`);
        generatedRowIdCounterRef.current += 1;
      }
      return generatedMap.get(item);
    }
    return null;
  }, [rowIdResolveFn]);

  const emitSelectedRowIdChange = useCallback((nextSelectedRowId) => {
    if (onEvent) {
      onEvent('selectedRowIdChange', { selectedRowId: nextSelectedRowId });
    }
  }, [onEvent]);

  const emitKeyColWidthChange = useCallback((nextKeyColWidthEffective) => {
    if (onEvent) {
      onEvent('keyColWidthChange', { keyColWidthEffective: nextKeyColWidthEffective });
    }
  }, [onEvent]);

  // Stable across renders (the latest onEvent is read when it is called): the measuring below and
  // the divider drag keep it, and a parent passing a new onEvent at every render measures nothing again.
  const emitKeyColWidthChangeRef = useRef(emitKeyColWidthChange);
  emitKeyColWidthChangeRef.current = emitKeyColWidthChange;
  const setKeyColWidthValue = useCallback((nextWidth) => {
    setKeyColWidthLocal(nextWidth);
    emitKeyColWidthChangeRef.current(nextWidth);
  }, []);

  const keyColWidthValue = keyColWidthEffective ?? keyColWidthLocal;

  const handleRowMouseDownCapture = useCallback((rowId, event) => {
    if (!isSelectionEnabled) return;
    if (rowId === null) return;
    internalMouseDownRef.current = true;
    setTimeout(() => {
      internalMouseDownRef.current = false;
    }, 0);
    const targetElement = event.target;
    if (!(targetElement instanceof Element)) {
      emitSelectedRowIdChange(rowId);
      return;
    }
    if (
      targetElement.closest(
        '.edit-icon-button, .editable-value-icon, button, input, select, textarea, a, [role="button"], [contenteditable="true"]'
      )
    ) {
      return;
    }
    emitSelectedRowIdChange(rowId);
  }, [isSelectionEnabled, emitSelectedRowIdChange]);

  const handleRowContextMenuCapture = useCallback((rowId) => {
    if (!isSelectionEnabled) return;
    if (rowId === null) return;
    internalMouseDownRef.current = true;
    setTimeout(() => {
      internalMouseDownRef.current = false;
    }, 0);
    emitSelectedRowIdChange(rowId);
  }, [isSelectionEnabled, emitSelectedRowIdChange]);

  const startDividerDrag = useCallback((event) => {
    event.preventDefault();
    const list = listRef.current;
    if (!list) return;
    isDraggingRef.current = true;
    setIsDividerDragging(true);

    const onMove = (moveEvent) => {
      const rect = list.getBoundingClientRect();
      const newWidth = moveEvent.clientX - rect.left;
      const clamped = Math.max(40, Math.min(rect.width - 40, newWidth));
      setKeyColWidthValue(`${Math.round(clamped)}px`);
    };

    const onUp = () => {
      isDraggingRef.current = false;
      setIsDividerDragging(false);
      window.removeEventListener('mousemove', dragHandlersRef.current.onMove);
      window.removeEventListener('mouseup', dragHandlersRef.current.onUp);
      dragHandlersRef.current = { onMove: null, onUp: null };
    };

    dragHandlersRef.current = { onMove, onUp };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }, []);

  useEffect(() => {
    return () => {
      const { onMove, onUp } = dragHandlersRef.current;
      if (onMove) window.removeEventListener('mousemove', onMove);
      if (onUp) window.removeEventListener('mouseup', onUp);
    };
  }, []);

  useEffect(() => {
    if (!isSelectionEnabled) {
      return;
    }
    const handleDocumentMouseDown = (event) => {
      if (internalMouseDownRef.current) return;
      const container = containerRef.current;
      if (!container) return;
      if (typeof event.composedPath === 'function') {
        const path = event.composedPath();
        if (Array.isArray(path) && path.includes(container)) return;
      } else {
        const targetElement = event.target;
        if (targetElement instanceof Node && container.contains(targetElement)) return;
      }
      emitSelectedRowIdChange(null);
    };
    document.addEventListener('mousedown', handleDocumentMouseDown);
    return () => {
      document.removeEventListener('mousedown', handleDocumentMouseDown);
    };
  }, [isSelectionEnabled, emitSelectedRowIdChange]);

  const resolveComp = useCallback((compName, context) => {
    if (!compName || !compResolveFn) {
      return MemoizedDefaultTextComp;
    }
    const resolvedComp = compResolveFn(compName, context);
    return resolvedComp || MemoizedDefaultTextComp;
  }, [compResolveFn]);

  const onChangeAttempt = useMemo(
    () => createKeyValuesCellChangeHandler(onEvent, resolveRowId, rows),
    [onEvent, resolveRowId, rows],
  );

  // Measure the natural width of each key cell and find the maximum
  // Keeps measuring until width stabilizes (for custom components that take time to render)
  const measureMaxWidth = useCallback((isRetry = false) => {
    // Check if refs are populated
    const validRefs = keyRefs.current.filter(ref => ref && ref.closest('.keyvalues-cell'));
    
    // If refs aren't ready yet and we're in retry mode, retry
    if (validRefs.length === 0 && isRetry && measureAttemptsRef.current < 20) {
      measureAttemptsRef.current++;
      measureTimeoutRef.current = setTimeout(() => {
        measureMaxWidth(true);
      }, 150);
      return;
    }
    
    let maxWidth = 0;

    // Every key is measured in one layout: the paddings of the cells are read first, then a clone
    // of each key is put into one box out of sight and the box laid out once. (A clone appended,
    // measured and removed one key at a time laid the whole page out once per key: tens of
    // milliseconds for a form of a dozen rows beside a large page.)
    const entryList = validRefs.map((ref) => {
      const cellStyle = window.getComputedStyle(ref.closest('.keyvalues-cell'));
      const paddingX = (parseFloat(cellStyle.paddingLeft) || 0) + (parseFloat(cellStyle.paddingRight) || 0);
      return { ref, paddingX, clone: null };
    });
    if (entryList.length > 0) {
      const box = document.createElement('div');
      box.setAttribute('aria-hidden', 'true');
      box.style.cssText = 'position:fixed;left:-10000px;top:-10000px;visibility:hidden;pointer-events:none;contain:layout style;display:flex;flex-direction:column;align-items:flex-start;width:max-content;';
      entryList.forEach((entry) => {
        const clone = entry.ref.cloneNode(true);
        clone.style.width = 'max-content';
        clone.style.minWidth = '0';
        clone.style.maxWidth = 'none';
        clone.style.transform = 'none';
        clone.style.whiteSpace = 'nowrap';
        clone.style.wordBreak = 'normal';
        clone.style.display = 'inline-flex';
        clone.querySelectorAll('*').forEach((element) => {
          element.style.width = 'auto';
          element.style.maxWidth = 'none';
          element.style.whiteSpace = 'nowrap';
          element.style.wordBreak = 'normal';
          element.style.display = 'inline-block';
        });
        entry.clone = clone;
        box.appendChild(clone);
      });
      document.body.appendChild(box);
      entryList.forEach((entry) => {
        const cellWidth = Math.ceil(entry.clone.getBoundingClientRect().width + entry.paddingX);
        if (cellWidth > maxWidth) {
          maxWidth = cellWidth;
        }
      });
      document.body.removeChild(box);
    }
    
    if (maxWidth > 0) {
      const minWidthPx = cssPxNumber(keyColMinWidth);
      const maxWidthPx = cssPxNumber(keyColMaxWidth);
      if (minWidthPx !== null) maxWidth = Math.max(maxWidth, minWidthPx);
      if (maxWidthPx !== null) maxWidth = Math.min(maxWidth, maxWidthPx);
      // Check if width has stabilized
      const hasWidthChanged = Math.abs(maxWidth - lastMeasuredWidthRef.current) > 1;
      lastMeasuredWidthRef.current = maxWidth;
      
      setKeyColWidthValue(`${maxWidth}px`);
      
      // If this is initial measurement and width is changing, keep measuring
      if (isRetry && hasWidthChanged && measureAttemptsRef.current < 20) {
        measureAttemptsRef.current++;
        measureTimeoutRef.current = setTimeout(() => {
          measureMaxWidth(true);
        }, 150);
      } else {
        measureAttemptsRef.current = 0;
      }
    } else if (isRetry && measureAttemptsRef.current < 20) {
      // Width is still 0 but we're in retry mode, keep trying
      measureAttemptsRef.current++;
      measureTimeoutRef.current = setTimeout(() => {
        measureMaxWidth(true);
      }, 150);
    }
  }, [setKeyColWidthValue, keyColMinWidth, keyColMaxWidth]);

  // What the width of the column of keys depends on: the rows, their keys and how each key is
  // drawn. A parent drawing again with a new array of the same rows measures nothing again (a form
  // drawn at every frame measured at every frame); a key whose drawing changes size in place is
  // caught by the ResizeObserver below. A key that is no text counts by its identity.
  const keyObjectIdMapRef = useRef(new WeakMap());
  const keyObjectIdCounterRef = useRef(1);
  const keyMeasureSignature = rows.map((item, index) => {
    const key = item?.key;
    let keyText = '';
    if (key !== null && key !== undefined && (typeof key === 'object' || typeof key === 'function')) {
      const idMap = keyObjectIdMapRef.current;
      if (!idMap.has(key)) {
        idMap.set(key, keyObjectIdCounterRef.current);
        keyObjectIdCounterRef.current += 1;
      }
      keyText = `\u0003${idMap.get(key)}`;
    } else if (key !== null && key !== undefined) {
      keyText = String(key);
    }
    const rowId = resolveRowId(item);
    return `${rowId === null ? `#${index}` : String(rowId)}\u0001${item?.keyCompName ?? ''}\u0001${keyText}`;
  }).join('\u0002');

  // Calculate minimum key column width when keyColWidth is 'min'
  // useLayoutEffect prevents first-paint divider jitter for sync-measurable content.
  useLayoutEffect(() => {
    // Clean up any pending measurements
    if (measureTimeoutRef.current) {
      clearTimeout(measureTimeoutRef.current);
      measureTimeoutRef.current = null;
    }
    
    if (resizeObserverRef.current) {
      resizeObserverRef.current.disconnect();
      resizeObserverRef.current = null;
    }

    if (!alignCol) {
      setKeyColWidthLocal(null);
      return;
    }

    if (keyColWidthEffective) {
      return;
    }
    
    if (keyColWidth !== 'min') {
      setKeyColWidthLocal(keyColWidth);
      return;
    }
    
    if (rows.length === 0) {
      setKeyColWidthLocal(null);
      return;
    }

    resizeObserverRef.current = new ResizeObserver(() => {
      if (isDraggingRef.current) return;
      if (measureTimeoutRef.current) {
        clearTimeout(measureTimeoutRef.current);
      }
      measureTimeoutRef.current = setTimeout(() => measureMaxWidth(false), 50);
    });
    
    keyRefs.current.forEach(ref => {
      if (ref && resizeObserverRef.current) {
        resizeObserverRef.current.observe(ref);
      }
    });

    // Initial measurement with delay to ensure custom components are fully rendered
    // Use multiple animation frames to ensure all rendering is complete
    // Then start adaptive measurement that retries until width stabilizes
    lastMeasuredWidthRef.current = 0;
    measureAttemptsRef.current = 0;

    // First synchronous pass: this can run before paint and removes default-position flash.
    measureMaxWidth(false);
    
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          measureTimeoutRef.current = setTimeout(() => {
            measureMaxWidth(true); // Enable retry mode for initial measurement
          }, 50); // Short initial delay before starting adaptive measurement
        });
      });
    });

    return () => {
      if (resizeObserverRef.current) {
        resizeObserverRef.current.disconnect();
        resizeObserverRef.current = null;
      }
      if (measureTimeoutRef.current) {
        clearTimeout(measureTimeoutRef.current);
        measureTimeoutRef.current = null;
      }
      measureAttemptsRef.current = 0;
      lastMeasuredWidthRef.current = 0;
    };
  // rows are read through keyMeasureSignature: their keys, not the identity of the array
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keyMeasureSignature, alignCol, keyColWidth, keyColWidthEffective, measureMaxWidth]);

  return (
    <div className="keyvalues-container" ref={containerRef}>
      {rows.length === 0 ? (
        <div className="keyvalues-empty">No data</div>
      ) : (
        <div
          className={`keyvalues-list${isDividerDragging ? ' divider-dragging' : ''}`}
          ref={listRef}
        >
          {isDividerDraggable && alignCol && keyColWidthValue && (
            <div
              className={`keyvalues-divider-handle${isDividerDragging ? ' dragging' : ''}`}
              style={{ left: keyColWidthValue }}
              onMouseDown={startDividerDrag}
            />
          )}
          {rows.map((item, index) => {
            const rowId = resolveRowId(item);
            const keyContext = { item, index, field: 'key' };
            const valueContext = { item, index, field: 'value' };
            const KeyComp = resolveComp(item.keyCompName, keyContext);
            const ValueComp = resolveComp(item.valueCompName, valueContext);

            return (
              <div 
                key={rowId === null ? `row_${index}` : `row_${String(rowId)}`} 
                className={`keyvalues-row${alignCol && keyColWidthValue ? ' show-divider' : ''}${isSelectionEnabled && rowId !== null && rowId === effectiveSelectedRowId ? ' selected-row' : ''}${canEditKey || canEditValue ? ' is-row-editable' : ''} ${String(item?.rowClassName || '')}`}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  ...(alignCol && keyColWidthValue ? { '--key-col-width': keyColWidthValue } : {})
                }}
                onMouseDownCapture={(event) => handleRowMouseDownCapture(rowId, event)}
                onContextMenuCapture={() => handleRowContextMenuCapture(rowId)}
              >
                <KeyValuesClipCell
                  className={`keyvalues-cell key-cell ${cellOverflowClass} ${keyCellContentAlignClass} ${canEditKey ? 'editable' : ''}`}
                  style={alignCol && keyColWidthValue ? { width: keyColWidthValue, flexShrink: 0 } : undefined}
                  field="key"
                  align={normalizedKeyCellContentAlign}
                  item={item}
                  isClip={!isWrap}
                  contentWrapRef={(el) => { keyRefs.current[index] = el; }}
                >
                  <KeyComp 
                    data={item.key}
                    onChangeAttempt={onChangeAttempt}
                    isEditable={canEditKey}
                    field="key"
                    index={index}
                    rowId={rowId}
                    itemRef={item}
                  />
                </KeyValuesClipCell>
                <KeyValuesClipCell
                  className={`keyvalues-cell value-cell ${cellOverflowClass} ${valueCellContentAlignClass} ${canEditValue ? 'editable' : ''}`}
                  style={alignCol ? { flex: 1 } : undefined}
                  field="value"
                  align={normalizedValueCellContentAlign}
                  item={item}
                  isClip={!isWrap}
                >
                  <ValueComp 
                    data={item.value}
                    onChangeAttempt={onChangeAttempt}
                    isEditable={canEditValue}
                    field="value"
                    index={index}
                    rowId={rowId}
                    itemRef={item}
                  />
                </KeyValuesClipCell>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

const KeyValuesComp = observer(KeyValuesCompInner);

export default KeyValuesComp;
export { DefaultTextComp, MemoizedDefaultTextComp };

