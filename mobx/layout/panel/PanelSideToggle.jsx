import { useContext } from 'react';
import { observer } from 'mobx-react-lite';
import { PanelSideContext } from './PanelSide.jsx';
import './PanelSide.css';

// The button opening and closing the drawer of a PanelSide (comp_panel_side.md#the-toggle). It is
// drawn only while the side is a drawer: beside the main area there is nothing to open.
//
// Two ways to reach the PanelSide:
//   - under it (in its side or its main area): nothing to give, it reads the PanelSide around it
//   - anywhere else (a bar above it): the host's state as data (a PanelSideStore: { isOpen,
//     isNarrow, sideId }) and onEvent, the same the PanelSide is given
//
//   data      { isOpen, isNarrow, sideId }   absent: the PanelSide around it
//   config    labelOpen ('Show the side panel'), labelClose ('Hide the side panel'): its accessible
//             name and tooltip in each state; title (a tooltip of the host's instead); controlsId (the
//             id of the side, default data.sideId or the PanelSide's); isDisabled; className;
//             buttonClassName (the host's button look in place of the default)
//   children  what the button shows (default: an icon of a panel at the side)
//   onEvent   ('openChange', { isOpen, reason: 'toggle' })   given: the toggle reports to it alone;
//             absent: it opens and closes the PanelSide around it

export function PanelSideIcon({ size = 16, className = '' }) {
  return (
    <svg
      className={`panel-side-icon${className ? ` ${className}` : ''}`}
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <rect x="2" y="2.75" width="12" height="10.5" rx="1.75" stroke="currentColor" strokeWidth="1.4" />
      <line x1="6.25" y1="3" x2="6.25" y2="13" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

const PanelSideToggle = observer(function PanelSideToggle({ data, config = {}, children = null, onEvent }) {
  const context = useContext(PanelSideContext);
  const isNarrow = typeof data?.isNarrow === 'boolean' ? data.isNarrow : Boolean(context?.isNarrow);
  if (!isNarrow) return null;
  const isOpen = typeof data?.isOpen === 'boolean' ? data.isOpen : Boolean(context?.isOpen);
  const controlsId = `${config?.controlsId ?? data?.sideId ?? context?.sideId ?? ''}`.trim() || undefined;
  const label = isOpen ? (config?.labelClose ?? 'Hide the side panel') : (config?.labelOpen ?? 'Show the side panel');
  const buttonClassName = `${config?.buttonClassName ?? ''}`.trim() || 'panel-side-toggle-look';
  const className = ['panel-side-toggle', buttonClassName, config?.className].filter(Boolean).join(' ');
  const click = () => {
    const isOpenNext = !isOpen;
    if (onEvent) onEvent('openChange', { isOpen: isOpenNext, reason: 'toggle' });
    else if (isOpenNext) context?.open('toggle');
    else context?.close('toggle');
  };
  return (
    <button
      type="button"
      className={className}
      aria-expanded={isOpen}
      aria-controls={controlsId}
      aria-label={label}
      title={config?.title ?? label}
      disabled={config?.isDisabled === true}
      data-open={isOpen ? '' : undefined}
      onClick={click}
    >
      {children ?? <PanelSideIcon />}
    </button>
  );
});

export default PanelSideToggle;
