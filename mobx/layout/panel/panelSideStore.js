import { makeAutoObservable } from 'mobx';

// The state of a PanelSide kept by its host (comp_panel_side.md#controlled): whether the drawer is
// open, whether the side is a drawer now, the id of the side. Given as `data` to PanelSide and to
// PanelSideToggle, its `handleEvent` as their `onEvent`, so the toggle may stand anywhere (in a bar
// above the PanelSide), and the host opens and closes the drawer itself (closed after a choice).
//
//   isOpen        the drawer is asked open; it is shown open only while the side is a drawer
//   isNarrow      the side is a drawer now (what PanelSide measured: 'narrowChange')
//   isDrawerOpen  both: the drawer is over the main area
//   sideId        the id of the element of the side, for aria-controls of the toggle
let sideCount = 0;

class PanelSideStore {
  isOpen = false;

  isNarrow = false;

  sideId = '';

  constructor({ isOpen = false, sideId = '' } = {}) {
    sideCount += 1;
    this.isOpen = isOpen === true;
    this.sideId = `${sideId}`.trim() || `panel-side-${sideCount}`;
    makeAutoObservable(this, { sideId: false }, { autoBind: true });
  }

  get isDrawerOpen() {
    return this.isNarrow && this.isOpen;
  }

  open() {
    this.isOpen = true;
  }

  close() {
    this.isOpen = false;
  }

  toggle() {
    this.isOpen = !this.isOpen;
  }

  // what PanelSide and PanelSideToggle report: every change is taken
  handleEvent(eventType, eventData = {}) {
    if (eventType === 'openChange') {
      this.isOpen = eventData.isOpen === true;
      return { code: 0 };
    }
    if (eventType === 'narrowChange') {
      this.isNarrow = eventData.isNarrow === true;
      return { code: 0 };
    }
    return { code: -1, message: `unknown event: ${eventType}` };
  }
}

export function createPanelSideStore(option) {
  return new PanelSideStore(option);
}
