import React, { useEffect, useRef, useState } from 'react';
import './Menu.css';
import { pointAnchorGet } from './point-follow.js';

const SubmenuIcon = () => (
  <svg className="menu-core-submenu-icon" viewBox="0 0 8 12" aria-hidden="true">
    <path d="M2 2L6 6L2 10" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const getItemId = (item, index) => {
  return `${item?.id ?? index}`;
};

const isItemDisabled = (item) => {
  return Boolean(item?.isDisabled);
};

const getItemLabel = (item) => {
  return item?.label ?? item?.id ?? '';
};

const getItemChildren = (item) => {
  return Array.isArray(item?.children) ? item.children : [];
};

const getCompStyle = (item) => {
  const style = {};
  const preferredWidth = Number(item?.preferredWidth);
  const preferredHeight = Number(item?.preferredHeight);
  if (Number.isFinite(preferredWidth) && preferredWidth > 0) {
    style['--menu-core-component-width'] = `${preferredWidth}px`;
  }
  if (Number.isFinite(preferredHeight) && preferredHeight > 0) {
    style['--menu-core-component-min-height'] = `${preferredHeight}px`;
  }
  return style;
};

// where the menu stands: its top left corner on the point, below it where it fits; else above it (its bottom
// on pos.yAbove: the top of the button it opened from, or the point), the side chosen once kept while it is
// open (sideRef), so a menu following its anchor stays with it instead of being held at an edge of the window;
// moved inside the window only where neither fits
const resolvePos = (pos = {}, menuEl = null, isViewportYClamped = true, sideRef = null) => {
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;
  const rect = menuEl?.getBoundingClientRect?.();
  const width = rect?.width ?? 0;
  const height = rect?.height ?? 0;
  const x = Number(pos.x ?? 0);
  const y = Number(pos.y ?? 0);
  const yAbove = Number(pos.yAbove ?? y);
  if (sideRef && !sideRef.current && height > 0) {
    sideRef.current = y + height <= viewportHeight - 2 || yAbove - height < 2 ? 'below' : 'above';
  }
  const yPlaced = sideRef?.current === 'above' ? yAbove - height : y;
  return {
    x: Math.max(2, Math.min(x, viewportWidth - width - 2)),
    y: isViewportYClamped
      ? Math.max(2, Math.min(yPlaced, viewportHeight - height - 2))
      : yPlaced,
  };
};

const isRectsIntersecting = (rectA, rectB) => {
  const aLeft = rectA.left;
  const aTop = rectA.top;
  const aRight = rectA.right ?? rectA.left;
  const aBottom = rectA.bottom ?? rectA.top;
  return aRight > rectB.left
    && aLeft < rectB.right
    && aBottom > rectB.top
    && aTop < rectB.bottom;
};

// A menu opened at a point with no anchor of its own (a right click, a point under a button) stays at that
// point of what lies under it while what holds it scrolls (point-follow.js, comp_menu.md#menu-behavior-when-scrolling-when-menu-is-open):
// the element under the point as the menu opens, its own root and backdrop passed over, is its anchor
const menuAnchorAtPointGet = (pos, menuEl) => pointAnchorGet(pos, {
  isSkipped: (element) => Boolean(menuEl?.contains(element)) || Boolean(element.classList?.contains('menu-backdrop')),
});

const isMenuAnchorVisible = (anchor) => {
  const rect = anchor?.getRect?.();
  if (!rect) return false;

  const visibilityRoot = anchor?.getVisibilityRoot?.();
  if (!visibilityRoot) return true;

  const rootRect = visibilityRoot.getBoundingClientRect();
  return isRectsIntersecting(rect, rootRect);
};

const MenuCore = ({
  data = {},
  config = {},
  onEvent,
}) => {
  const menuRef = useRef(null);
  const [itemHoverIdInternal, setItemHoverIdInternal] = useState(null);
  const [submenuPosOpenInternal, setSubmenuPosOpenInternal] = useState(null);
  const [adjustPos, setAdjustPos] = useState(config?.posOpen ?? { x: 0, y: 0 });
  const [trackedPos, setTrackedPos] = useState(config?.posOpen ?? { x: 0, y: 0 });
  const anchorRef = useRef(config?.anchor ?? null);
  // the side of its point it stands on, chosen as it opens (below, else above), kept while it is open
  const sideRef = useRef(null);
  anchorRef.current = config?.anchor ?? null;
  const items = Array.isArray(data?.items) ? data.items : [];
  const emptyText = `${data?.emptyText ?? ''}` || 'No items';
  const posOpen = config?.posOpen ?? { x: 0, y: 0 };
  const hasAnchor = Boolean(config?.anchor?.getRect);
  const minWidth = config?.minWidth ?? 120;
  const className = `${config?.className ?? ''}`.trim();
  const itemClassName = `${config?.itemClassName ?? ''}`.trim();
  const disabledItemClassName = `${config?.disabledItemClassName ?? ''}`.trim();
  const isClickPropagationStopped = Boolean(config?.isClickPropagationStopped);
  const isViewportYClamped = config?.isViewportYClamped !== false;
  const isHoverControlled = config && ('itemHoverId' in config || 'submenuPosOpen' in config);
  const itemHoverId = isHoverControlled ? (config?.itemHoverId ?? null) : itemHoverIdInternal;
  const submenuPosOpen = isHoverControlled ? (config?.submenuPosOpen ?? null) : submenuPosOpenInternal;

  const requestItemHoverChange = (nextItemHoverId, nextSubmenuPosOpen) => {
    if (!isHoverControlled) {
      setItemHoverIdInternal(nextItemHoverId);
      setSubmenuPosOpenInternal(nextSubmenuPosOpen);
    }
    onEvent?.('itemHoverChange', {
      itemHoverId: nextItemHoverId,
      submenuPosOpen: nextSubmenuPosOpen,
    });
  };

  useEffect(() => {
    if (!isHoverControlled) {
      setItemHoverIdInternal(null);
      setSubmenuPosOpenInternal(null);
    }
    onEvent?.('itemHoverChange', {
      itemHoverId: null,
      submenuPosOpen: null,
    });
  }, [posOpen.x, posOpen.y, trackedPos.x, trackedPos.y, isHoverControlled]);

  useEffect(() => {
    sideRef.current = null;
    // no anchor given: the element under the point it opens at (menuAnchorAtPointGet)
    const anchorAtPoint = hasAnchor ? null : menuAnchorAtPointGet(posOpen, menuRef.current);
    if (!hasAnchor && !anchorAtPoint) {
      setTrackedPos(posOpen);
      return undefined;
    }
    const anchorGet = () => anchorRef.current ?? anchorAtPoint;

    const updateTrackedPos = () => {
      const anchor = anchorGet();
      if (!isMenuAnchorVisible(anchor)) {
        onEvent?.('closeRequest', {});
        return;
      }
      const rect = anchor.getRect();
      const offsetY = anchor.offsetY ?? 0;
      const height = rect.height ?? ((rect.bottom ?? rect.top) - rect.top);
      setTrackedPos({
        x: rect.left + (anchor.offsetX ?? 0),
        y: rect.top + offsetY,
        // opened under its anchor (a menu below a button): above it, it stands above the anchor, not over it
        yAbove: offsetY >= height - 1 ? rect.top - 2 : rect.top + offsetY,
      });
    };

    updateTrackedPos();
    window.addEventListener('scroll', updateTrackedPos, true);
    window.addEventListener('resize', updateTrackedPos);

    const anchor = anchorGet();
    const targetEl = anchor?.getTargetEl?.() ?? null;
    const visibilityRoot = anchor?.getVisibilityRoot?.() ?? null;
    let intersectionObserver = null;
    if (targetEl && visibilityRoot && typeof IntersectionObserver !== 'undefined') {
      intersectionObserver = new IntersectionObserver((entries) => {
        const entry = entries[0];
        if (!entry?.isIntersecting) {
          onEvent?.('closeRequest', {});
          return;
        }
        updateTrackedPos();
      }, {
        root: visibilityRoot,
        threshold: 0,
      });
      intersectionObserver.observe(targetEl);
    }

    return () => {
      window.removeEventListener('scroll', updateTrackedPos, true);
      window.removeEventListener('resize', updateTrackedPos);
      intersectionObserver?.disconnect();
    };
  }, [hasAnchor, posOpen.x, posOpen.y, items.length]);

  useEffect(() => {
    const menuEl = menuRef.current;
    if (!menuEl) return;
    // the point it stands at: where its anchor is now (given, or found under the point it opened at)
    const resolvedPos = trackedPos;
    setAdjustPos(resolvePos(resolvedPos, menuEl, isViewportYClamped, sideRef));
  }, [hasAnchor, posOpen.x, posOpen.y, trackedPos.x, trackedPos.y, trackedPos.yAbove, items.length, isViewportYClamped]);

  const requestItemClick = (item, event) => {
    if (isClickPropagationStopped) {
      event.stopPropagation();
    }
    if (event.button !== 0) return;
    if (isItemDisabled(item)) return;
    if (getItemChildren(item).length > 0) return;
    onEvent?.('itemClick', {
      itemId: item.id ?? '',
      item,
    });
  };

  const requestItemHover = (item, index, event) => {
    if (isItemDisabled(item) || getItemChildren(item).length <= 0) {
      requestItemHoverChange(null, null);
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    requestItemHoverChange(getItemId(item, index), {
      x: rect.right + 2,
      y: rect.top,
    });
  };

  return (
    <div
      ref={menuRef}
      className={`menu-core-root ${className}`}
      style={{
        left: adjustPos.x,
        top: adjustPos.y,
        minWidth,
      }}
      onContextMenu={(event) => {
        event.preventDefault();
        event.stopPropagation();
        onEvent?.('backdropContextMenu', { event });
      }}
    >
      {items.length > 0 ? (
        items.map((item, index) => {
          const itemId = getItemId(item, index);
          const children = getItemChildren(item);
          const isDisabled = isItemDisabled(item);
          const ItemComp = item?.comp ?? null;
          const isContainer = ItemComp && item?.isContainer === true;
          const itemContent = (
            <span className="menu-core-item-label">
              {ItemComp ? (
                <span className="menu-core-item-component" style={getCompStyle(item)}>
                  <ItemComp {...(item?.compProps ?? {})} />
                </span>
              ) : getItemLabel(item)}
            </span>
          );
          return (
            <React.Fragment key={itemId}>
              {isContainer ? (
                <div
                  className={`menu-core-item is-container ${itemClassName}`.trim()}
                  onMouseEnter={() => requestItemHoverChange(null, null)}
                >
                  {itemContent}
                </div>
              ) : <button
                className={`menu-core-item ${itemClassName} ${children.length > 0 ? 'has-submenu' : ''} ${isDisabled ? `disabled ${disabledItemClassName}` : ''}`}
                type="button"
                aria-disabled={isDisabled ? 'true' : 'false'}
                onClick={(event) => requestItemClick(item, event)}
                onMouseEnter={(event) => requestItemHover(item, index, event)}
              >
                {itemContent}
                {children.length > 0 ? <SubmenuIcon /> : null}
              </button>}
              {itemHoverId === itemId && submenuPosOpen && children.length > 0 ? (
                <MenuCore
                  data={{
                    items: children,
                    emptyText,
                  }}
                  config={{
                    posOpen: submenuPosOpen,
                    minWidth,
                    itemClassName,
                    disabledItemClassName,
                    isClickPropagationStopped,
                  }}
                  onEvent={onEvent}
                />
              ) : null}
            </React.Fragment>
          );
        })
      ) : (
        <div className="menu-core-empty">{emptyText}</div>
      )}
    </div>
  );
};

export default MenuCore;
