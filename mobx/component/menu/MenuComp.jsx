import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import MenuCore from './MenuCore.jsx';
import './Menu.css';

const MenuComp = ({
  data = {},
  config = {},
  onEvent,
}) => {
  const items = Array.isArray(data?.items) ? data.items : [];
  const isOpen = config?.isOpen !== false;
  const isBackdropScrollPassThrough = config?.isBackdropScrollPassThrough === true;

  const requestClose = () => {
    onEvent?.('closeRequest', {});
  };

  const requestBackdropContextMenu = (event) => {
    event.preventDefault();
    event.stopPropagation();
    onEvent?.('backdropContextMenu', { event });
  };

  const requestBackdropClick = (event) => {
    event.stopPropagation();
    onEvent?.('backdropClick', { event });
    requestClose();
  };

  const requestMenuEvent = (eventType, eventData) => {
    onEvent?.(eventType, eventData);
  };

  useEffect(() => {
    if (!isBackdropScrollPassThrough) return undefined;

    const handlePointerDown = (event) => {
      if (event.target?.closest?.('.menu-core-root')) return;
      requestClose();
    };

    document.addEventListener('pointerdown', handlePointerDown, true);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown, true);
    };
  }, [isBackdropScrollPassThrough]);

  if (!isOpen) {
    return null;
  }

  // where the menu is mounted: the body, or what the host names (config.container). a menu opened
  // from inside something shown in the top layer of the browser (a popover, a modal dialog) is
  // mounted inside it: anything mounted in the body stands under the top layer, whatever its z-index
  const container = config?.container instanceof Element && config.container.isConnected ? config.container : document.body;

  return createPortal((
    <>
      <div
        className={`menu-backdrop ${isBackdropScrollPassThrough ? 'is-scroll-pass-through' : ''}`.trim()}
        onClick={isBackdropScrollPassThrough ? undefined : requestBackdropClick}
        onContextMenu={isBackdropScrollPassThrough ? undefined : requestBackdropContextMenu}
      />
      <MenuCore
        data={{
          items,
          emptyText: data?.emptyText,
        }}
        config={config}
        onEvent={requestMenuEvent}
      />
    </>
  ), container);
};

export default MenuComp;
